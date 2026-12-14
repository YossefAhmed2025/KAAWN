import { useState } from 'react'
import { Link, Navigate, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Heart, Package, ShoppingBag, TriangleAlert, Wallet } from 'lucide-react'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import OrderTimeline from '../components/dashboard/OrderTimeline'
import OrderRow from '../components/dashboard/OrderRow'
import StatusBadge from '../components/dashboard/StatusBadge'
import ProductCard from '../components/products/ProductCard'
import ProductModelPreview from '../components/products/ProductModelPreview'
import ProductStage from '../components/art/ProductStage'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Button, { ButtonLink } from '../components/common/Button'
import { getProductById } from '../data/products'
import { resetDemoData, selectCartCount, useCart, useFavorites, useProfile, useToasts } from '../store'
import { useAuth } from '../store/auth'
import { getMyOrder, itemCount, listMyOrders, money } from '../lib/orders'
import { useAsync } from '../hooks/useAsync'
import { formatDate, formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'

/* ───────────────────────── shared states ───────────────────────── */

function Loading({ rows = 3 }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      {Array.from(
        {
          length: rows,
        },
        (_, i) => (
          <div key={i} className="skeleton h-24 rounded-3xl" />
        ),
      )}
    </div>
  )
}
function Failed({ message, onRetry }) {
  return (
    <div className="glass flex flex-col items-start gap-3 rounded-3xl p-6 sm:flex-row sm:items-center">
      <TriangleAlert size={22} className="shrink-0 text-amber-300" />
      <p className="flex-1 text-sm text-muted">{message}</p>
      <Button variant="ghost" size="sm" onClick={onRetry}>
        Try again
      </Button>
    </div>
  )
}

/* ───────────────────────── overview ───────────────────────── */

function Overview() {
  const favCount = useFavorites((s) => s.ids.length)
  const cartCount = useCart(selectCartCount)
  const name = useAuth((s) => s.user?.fullName) ?? ''
  const { data, loading, error, reload } = useAsync(() => listMyOrders(20), [])
  const orders = data?.items ?? []
  const latest = orders[0]
  const firstItem = latest?.items[0]
  const firstProduct = firstItem?.productId ? getProductById(firstItem.productId) : undefined
  const spent = orders.reduce((n, o) => n + money(o.total), 0)
  const stats = [
    {
      label: 'Orders',
      value: loading ? '—' : String(data?.pagination.total ?? orders.length),
      icon: Package,
    },
    {
      label: 'Total spent',
      value: loading ? '—' : formatPrice(spent),
      icon: Wallet,
    },
    {
      label: 'Favorites',
      value: String(favCount),
      icon: Heart,
    },
    {
      label: 'In cart',
      value: String(cartCount),
      icon: ShoppingBag,
    },
  ]
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold">Welcome back{name ? `, ${name.split(' ')[0]}` : ''}</h1>
        <p className="mt-1 text-muted">Here’s what’s happening with your exhibition account.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="glass rounded-3xl p-5">
            <Icon size={20} className="text-neon" />
            <p className="mt-3 font-display text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted">{label}</p>
          </div>
        ))}
      </div>

      {error ? (
        <Failed message={error} onRetry={reload} />
      ) : loading ? (
        <Loading rows={2} />
      ) : latest && firstItem ? (
        <>
          <section className="glass glow-border rounded-3xl p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">
                Order Tracking <span className="text-sm font-normal text-muted">· #{latest.orderNumber}</span>
              </h2>
              <Link
                to={`/dashboard/orders/${latest.id}`}
                className="text-sm font-semibold text-electric hover:text-white"
              >
                View details →
              </Link>
            </div>

            <OrderTimeline order={latest} />

            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-card/60 p-3">
              <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl">
                {firstProduct ? <ProductModelPreview product={firstProduct} /> : <ProductStage loading={false} />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">
                  {firstItem.productName}
                  {latest.items.length > 1 ? ` +${latest.items.length - 1} more` : ''}
                </p>
                <p className="text-sm text-muted">{formatPrice(money(latest.total))}</p>
              </div>
              <StatusBadge status={latest.status} />
            </div>
          </section>

          {orders.length > 1 && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold">Recent orders</h2>
              <div className="space-y-3">
                {orders.slice(1, 4).map((o) => (
                  <OrderRow key={o.id} order={o} />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <EmptyState
          icon={<Package size={28} />}
          title="No orders yet"
          text="Place your first order and track it here."
          action={<ButtonLink to="/products">Browse Products</ButtonLink>}
        />
      )}
    </div>
  )
}

/* ───────────────────────── orders ───────────────────────── */

function Orders() {
  const { data, loading, error, reload } = useAsync(() => listMyOrders(50), [])
  const orders = data?.items ?? []
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold">My Orders</h1>
      {error ? (
        <Failed message={error} onRetry={reload} />
      ) : loading ? (
        <Loading />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={<Package size={28} />}
          title="No orders yet"
          text="Orders you place will appear here."
          action={<ButtonLink to="/products">Browse Products</ButtonLink>}
        />
      ) : (
        <div className="space-y-3">
          {orders.map((o) => (
            <OrderRow key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  )
}
function OrderDetail() {
  const { id } = useParams()
  const { data: order, loading, error, reload } = useAsync(() => getMyOrder(id ?? ''), [id])
  if (loading) return <Loading rows={4} />
  if (error) return <Failed message={error} onRetry={reload} />
  if (!order) return <NotFound message="We couldn’t find that order." />
  const address = order.shippingAddress
  return (
    <div className="space-y-6">
      <div>
        <Link to="/dashboard/orders" className="text-sm text-electric hover:text-white">
          ← All orders
        </Link>
        <h1 className="mt-2 font-display text-3xl font-bold">Order #{order.orderNumber}</h1>
        <p className="text-sm text-muted">
          Placed {formatDate(new Date(order.createdAt).getTime())} · {itemCount(order)} item(s)
        </p>
      </div>

      <section className="glass glow-border rounded-3xl p-6">
        <h2 className="mb-6 font-display text-xl font-semibold">Order Tracking</h2>
        <OrderTimeline order={order} />
      </section>

      <section className="glass rounded-3xl p-6">
        <h2 className="mb-4 font-display text-xl font-semibold">Items</h2>
        <ul className="divide-y divide-line">
          {order.items.map((item) => {
            const product = item.productId ? getProductById(item.productId) : undefined
            return (
              <li key={item.id} className="flex items-center gap-4 py-3">
                <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-line">
                  {product ? <ProductModelPreview product={product} /> : <ProductStage loading={false} />}
                </div>
                <div className="min-w-0 flex-1">
                  {product ? (
                    <Link to={`/product/${product.slug}`} className="font-semibold hover:text-neon">
                      {item.productName}
                    </Link>
                  ) : (
                    <span className="font-semibold">{item.productName}</span>
                  )}
                  <p className="text-sm text-muted">
                    {formatPrice(money(item.unitPrice))} × {item.quantity}
                  </p>
                </div>
                <p className="font-bold">{formatPrice(money(item.subtotal))}</p>
              </li>
            )
          })}
        </ul>

        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal</dt>
            <dd>{formatPrice(money(order.subtotal))}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd>{money(order.shippingCost) === 0 ? 'Free' : formatPrice(money(order.shippingCost))}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
            <dt>Total</dt>
            <dd className="text-electric">{formatPrice(money(order.total))}</dd>
          </div>
        </dl>
      </section>

      <section className="glass rounded-3xl p-6 text-sm">
        <h2 className="mb-3 font-display text-xl font-semibold">Shipping to</h2>
        <p className="font-semibold">{address.fullName}</p>
        <p className="text-muted">
          {address.street}
          <br />
          {[address.city, address.state, address.postalCode].filter(Boolean).join(', ')}
          <br />
          {address.country}
        </p>
        <p className="mt-2 text-muted">{address.phone}</p>
        <p className="mt-4 text-xs text-muted">
          Payment: {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Cash on delivery' : 'Card (demo)'} ·{' '}
          {order.paymentStatus.toLowerCase()}
        </p>
      </section>
    </div>
  )
}

/* ───────────────────────── favorites + settings ───────────────────────── */

function Favorites() {
  const ids = useFavorites((s) => s.ids)
  const items = ids.flatMap((id) => {
    const p = getProductById(id)
    return p ? [p] : []
  })
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold">Favorites</h1>
      {items.length === 0 ? (
        <EmptyState
          icon={<Heart size={28} />}
          title="No favorites yet"
          text="Tap the heart on any product to save it here."
          action={<ButtonLink to="/products">Browse Products</ButtonLink>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  )
}
const settingsFields = [
  {
    key: 'fullName',
    label: 'Full name',
    span: true,
  },
  {
    key: 'email',
    label: 'Email',
    type: 'email',
  },
  {
    key: 'phone',
    label: 'Phone',
    type: 'tel',
  },
  {
    key: 'address',
    label: 'Address',
    span: true,
  },
  {
    key: 'city',
    label: 'City',
  },
  {
    key: 'postalCode',
    label: 'Postal code',
  },
  {
    key: 'country',
    label: 'Country',
    span: true,
  },
]
function SettingsPage() {
  const profile = useProfile((s) => s.customer)
  const update = useProfile((s) => s.update)
  const push = useToasts((s) => s.push)
  const [form, setForm] = useState(profile)
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()
  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Settings</h1>
      <form
        className="glass rounded-3xl p-6"
        onSubmit={(e) => {
          e.preventDefault()
          update(form)
          push('Profile saved')
        }}
      >
        <h2 className="mb-1 font-display text-xl font-semibold">Delivery details</h2>
        <p className="mb-5 text-sm text-muted">Saved in this browser and pre-filled at checkout.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {settingsFields.map((f) => (
            <div key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
              <label htmlFor={`set-${f.key}`} className="mb-1.5 block text-sm font-medium">
                {f.label}
              </label>
              <input
                id={`set-${f.key}`}
                type={f.type ?? 'text'}
                value={form[f.key]}
                onChange={(e) =>
                  setForm((s) => ({
                    ...s,
                    [f.key]: e.target.value,
                  }))
                }
                className="w-full rounded-2xl border border-line bg-card/80 px-4 py-3 text-sm focus:border-neon focus:outline-none"
              />
            </div>
          ))}
        </div>
        <div className="mt-6">
          <Button type="submit">Save Changes</Button>
        </div>
      </form>

      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl font-semibold">Local data</h2>
        <p className="mb-4 mt-1 text-sm text-muted">
          Clear the cart, favorites and delivery details stored in this browser. Your orders live on the KAWN server and
          are not affected.
        </p>
        <Button variant="danger" onClick={() => setConfirm(true)}>
          Clear local data
        </Button>
      </section>

      <ConfirmDialog
        open={confirm}
        title="Clear local data?"
        text="This removes your cart, favorites and saved delivery details from this browser. Your account and orders are untouched."
        confirmLabel="Clear"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          resetDemoData()
          setForm({
            fullName: '',
            email: '',
            phone: '',
            address: '',
            city: '',
            country: '',
            postalCode: '',
          })
          setConfirm(false)
          push('Local data cleared', 'info')
          navigate('/dashboard')
        }}
      />
    </div>
  )
}

/* ───────────────────────── shell ───────────────────────── */

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const navigate = useNavigate()
  const push = useToasts((s) => s.push)
  const signOut = useAuth((s) => s.signOut)
  const status = useAuth((s) => s.status)
  const [logout, setLogout] = useState(false)

  // The dashboard is an account page now, not a local demo: there is nothing
  // to show a visitor who is not signed in.
  if (status === 'unknown') {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-32 sm:px-6" role="status" aria-label="Loading">
        <div className="skeleton h-[50vh] rounded-3xl" />
      </div>
    )
  }
  if (status === 'anonymous')
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: '/dashboard',
        }}
      />
    )
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <DashboardSidebar onLogout={() => setLogout(true)} />
        <div className="min-w-0">
          <Routes>
            <Route index element={<Overview />} />
            <Route path="orders" element={<Orders />} />
            <Route path="orders/:id" element={<OrderDetail />} />
            <Route path="favorites" element={<Favorites />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFound message="That dashboard page doesn’t exist." />} />
          </Routes>
        </div>
      </div>

      <ConfirmDialog
        open={logout}
        title="Log out?"
        text="You’ll be signed out of this device. Your orders stay on your account."
        confirmLabel="Log out"
        onCancel={() => setLogout(false)}
        onConfirm={async () => {
          await signOut()
          setLogout(false)
          push('You’ve been logged out', 'info')
          navigate('/')
        }}
      />
    </div>
  )
}
