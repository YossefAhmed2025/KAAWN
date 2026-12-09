import { ShoppingCart } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import EmptyState from '../components/common/EmptyState'
import { ButtonLink } from '../components/common/Button'
import CartItem from '../components/cart/CartItem'
import OrderSummary from '../components/cart/OrderSummary'
import { resolveCart, useCart } from '../store'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function Cart() {
  useDocumentTitle('Cart')
  const lines = useCart((s) => s.lines)
  const items = resolveCart(lines)

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader eyebrow="Your selection" title="Shopping Cart" subtitle={items.length ? 'Review your items before checkout.' : undefined} />
      {items.length === 0 ? (
        <EmptyState icon={<ShoppingCart size={28} />} title="Your cart is empty" text="Explore the exhibition and add something from the future."
          action={<div className="flex flex-wrap justify-center gap-3"><ButtonLink to="/products">Browse Products</ButtonLink><ButtonLink to="/exhibition" variant="ghost">Enter Exhibition</ButtonLink></div>} />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="space-y-4">{items.map(({ product, quantity }) => <CartItem key={product.id} product={product} quantity={quantity} />)}</ul>
          <OrderSummary lines={items.map(({ product, quantity }) => ({ id: product.id, name: product.name, price: product.price, quantity }))}>
            <ButtonLink to="/checkout" size="lg" full>Proceed to Checkout</ButtonLink>
            <ButtonLink to="/products" variant="ghost" full className="mt-3">Continue Exploring</ButtonLink>
          </OrderSummary>
        </div>
      )}
    </div>
  )
}
