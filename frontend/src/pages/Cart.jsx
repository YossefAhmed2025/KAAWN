import { LogIn, ShoppingCart } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import EmptyState from '../components/common/EmptyState'
import { ButtonLink } from '../components/common/Button'
import CartItem from '../components/cart/CartItem'
import OrderSummary from '../components/cart/OrderSummary'
import { resolveCart, useCart } from '../store'
import { useAuth } from '../store/auth'
import { shippingFor } from '../lib/orders'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
export default function Cart() {
  useDocumentTitle('Cart')
  const lines = useCart((s) => s.lines)
  const items = resolveCart(lines)

  /*
   * Orders belong to an account: the API rejects an anonymous one, and
   * /checkout bounces a signed-out visitor to the login page. Saying so here
   * is kinder than letting someone fill in a delivery address and only then
   * discover they have to sign in. `status` is 'unknown' until /auth/me
   * answers, and we assume the optimistic case for that moment rather than
   * flashing a sign-in prompt at someone who is already signed in.
   */
  const authStatus = useAuth((s) => s.status)
  const needsSignIn = authStatus === 'anonymous'
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader
        eyebrow="Your selection"
        title="Shopping Cart"
        subtitle={items.length ? 'Review your items before checkout.' : undefined}
      />
      {items.length === 0 ? (
        <EmptyState
          icon={<ShoppingCart size={28} />}
          title="Your cart is empty"
          text="Explore the exhibition and add something from the future."
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink to="/products">Browse Products</ButtonLink>
              <ButtonLink to="/exhibition" variant="ghost">
                Enter Exhibition
              </ButtonLink>
            </div>
          }
        />
      ) : (
        <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
          <ul className="space-y-4">
            {items.map(({ product, quantity }) => (
              <CartItem key={product.id} product={product} quantity={quantity} />
            ))}
          </ul>
          <OrderSummary
            lines={items.map(({ product, quantity }) => ({
              id: product.id,
              name: product.name,
              price: product.price,
              quantity,
            }))}
            shipping={shippingFor(items.reduce((n, l) => n + l.product.price * l.quantity, 0))}
          >
            {needsSignIn ? (
              <>
                <ButtonLink
                  to="/login"
                  state={{
                    from: '/checkout',
                  }}
                  size="lg"
                  full
                >
                  <LogIn size={17} />
                  Sign in to Checkout
                </ButtonLink>
                <p className="mt-3 text-center text-xs text-muted">
                  Orders are tied to your KAWN account so you can track them. Your cart is kept.
                </p>
              </>
            ) : (
              <ButtonLink to="/checkout" size="lg" full>
                Proceed to Checkout
              </ButtonLink>
            )}
            <ButtonLink to="/products" variant="ghost" full className="mt-3">
              Continue Exploring
            </ButtonLink>
          </OrderSummary>
        </div>
      )}
    </div>
  )
}
