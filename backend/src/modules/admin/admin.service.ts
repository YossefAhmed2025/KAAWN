import type { Prisma as PrismaTypes } from '@prisma/client';
import { prisma, Prisma } from '../../config/database.js';
import { toMoney } from '../../shared/utils/helpers.js';
import type { OrderStatus } from '../orders/orders.validator.js';

/**
 * Revenue counts only orders that actually earned money: anything cancelled is
 * excluded, and so is a cash-on-delivery order that has not been paid yet.
 */
const REVENUE_WHERE = {
  status: { not: 'CANCELLED' },
  paymentStatus: 'PAID',
} satisfies PrismaTypes.OrderWhereInput;

export interface BestSellingProduct {
  productId: string | null;
  name: string;
  slug: string | null;
  mainImage: string | null;
  price: PrismaTypes.Decimal | null;
  stock: number | null;
  unitsSold: number;
  revenue: PrismaTypes.Decimal;
}

export interface OrderStatusBreakdownRow {
  status: OrderStatus;
  count: number;
  value: PrismaTypes.Decimal;
}

/**
 * Aggregated figures for the admin dashboard.
 *
 * All the independent reads are issued in a single `$transaction` so every
 * number on the dashboard describes the same consistent snapshot.
 */
export async function getDashboardStats({
  recentLimit = 8,
  bestSellerLimit = 5,
}: { recentLimit?: number; bestSellerLimit?: number } = {}) {
  const [
    totalUsers,
    totalAdmins,
    totalProducts,
    activeProducts,
    outOfStockProducts,
    totalCategories,
    totalOrders,
    pendingOrders,
    revenueAggregate,
    allTimeAggregate,
    recentOrders,
    bestSellerGroups,
  ] = await prisma.$transaction([
    prisma.user.count(),
    prisma.user.count({ where: { role: 'ADMIN' } }),
    prisma.product.count(),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({ where: { stock: { lte: 0 } } }),
    prisma.category.count(),
    prisma.order.count(),
    prisma.order.count({ where: { status: 'PENDING' } }),
    prisma.order.aggregate({ where: REVENUE_WHERE, _sum: { total: true }, _count: true }),
    prisma.order.aggregate({ where: { status: { not: 'CANCELLED' } }, _sum: { total: true } }),
    prisma.order.findMany({
      take: recentLimit,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        orderNumber: true,
        total: true,
        status: true,
        paymentStatus: true,
        paymentMethod: true,
        createdAt: true,
        user: { select: { id: true, fullName: true, email: true } },
        _count: { select: { items: true } },
      },
    }),
    // Best sellers are derived from OrderItem, which holds the historical
    // snapshot, so a renamed or deleted product still reports correctly.
    prisma.orderItem.groupBy({
      by: ['productId'],
      where: { order: { status: { not: 'CANCELLED' } } },
      _sum: { quantity: true, subtotal: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: bestSellerLimit,
    }),
  ]);

  // Enrich the grouped best sellers with product details.
  const sellerIds = bestSellerGroups
    .map((group) => group.productId)
    .filter((id): id is string => Boolean(id));

  const sellerProducts = sellerIds.length
    ? await prisma.product.findMany({
        where: { id: { in: sellerIds } },
        select: { id: true, name: true, slug: true, mainImage: true, price: true, stock: true },
      })
    : [];
  const productById = new Map(sellerProducts.map((product) => [product.id, product]));

  const bestSellingProducts: BestSellingProduct[] = bestSellerGroups.map((group) => {
    const product = group.productId ? productById.get(group.productId) : undefined;
    return {
      productId: group.productId,
      name: product?.name ?? 'Deleted product',
      slug: product?.slug ?? null,
      mainImage: product?.mainImage ?? null,
      price: product?.price ?? null,
      stock: product?.stock ?? null,
      unitsSold: group._sum.quantity ?? 0,
      revenue: toMoney(group._sum.subtotal ?? 0),
    };
  });

  const paidRevenue = toMoney(revenueAggregate._sum.total ?? 0);
  const paidOrderCount = revenueAggregate._count ?? 0;

  return {
    totals: {
      users: totalUsers,
      admins: totalAdmins,
      customers: totalUsers - totalAdmins,
      products: totalProducts,
      activeProducts,
      outOfStockProducts,
      categories: totalCategories,
      orders: totalOrders,
      pendingOrders,
    },
    revenue: {
      // Money already collected.
      total: paidRevenue,
      // Includes unpaid cash-on-delivery orders still in flight.
      pipeline: toMoney(allTimeAggregate._sum.total ?? 0),
      paidOrders: paidOrderCount,
      averageOrderValue:
        paidOrderCount > 0
          ? toMoney(new Prisma.Decimal(paidRevenue).div(paidOrderCount))
          : toMoney(0),
    },
    recentOrders: recentOrders.map(({ _count, ...order }) => ({
      ...order,
      itemCount: _count.items,
    })),
    bestSellingProducts,
  };
}

/** Orders grouped by status, for the dashboard's status breakdown. */
export async function getOrderStatusBreakdown(): Promise<OrderStatusBreakdownRow[]> {
  const groups = await prisma.order.groupBy({
    by: ['status'],
    _count: { _all: true },
    _sum: { total: true },
  });

  return groups.map((group) => ({
    status: group.status,
    count: group._count._all,
    value: toMoney(group._sum.total ?? 0),
  }));
}
