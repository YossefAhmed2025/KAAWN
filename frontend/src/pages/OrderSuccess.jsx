import { useParams } from 'react-router-dom'
import { Check } from 'lucide-react'
import { ButtonLink } from '../components/common/Button'
import OrderTimeline from '../components/dashboard/OrderTimeline'
import { getMyOrder, itemCount, money } from '../lib/orders'
import { useAsync } from '../hooks/useAsync'
import { formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import NotFound from './NotFound'
export default function OrderSuccess() {
  const { orderId } = useParams()
  useDocumentTitle('Order confirmed')
  const { data: order, loading, error } = useAsync(() => getMyOrder(orderId ?? ''), [orderId])
  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 pt-32 sm:px-6" role="status" aria-label="Loading your order">
        <div className="skeleton h-72 rounded-[2rem]" />
        <div className="skeleton mt-6 h-40 rounded-3xl" />
      </div>
    )
  }
  if (error || !order) {
    return <NotFound message={error ?? 'We couldn’t find that order.'} />
  }
  return (
    <div className="mx-auto max-w-3xl px-4 pb-8 pt-32 sm:px-6">
      <div className="glass glow-border animate-fade-up rounded-[2rem] p-8 text-center sm:p-12">
        <div className="relative mx-auto grid h-24 w-24 place-items-center rounded-full border-2 border-neon text-neon shadow-[0_0_40px_rgba(0,229,255,.5)]">
          <span
            className="absolute inset-0 animate-[pulse-ring_2.4s_ease-out_infinite] rounded-full border border-neon"
            aria-hidden="true"
          />
          <Check size={46} strokeWidth={2.5} />
        </div>

        <h1 className="mt-6 font-display text-3xl font-bold sm:text-4xl">Order Placed Successfully!</h1>
        <p className="mt-3 text-muted">
          Your order <span className="font-semibold text-white">#{order.orderNumber}</span> has been received.
        </p>
        <p className="mt-1 text-sm text-muted">
          Total {formatPrice(money(order.total))} · {itemCount(order)} item(s) ·{' '}
          {order.paymentMethod === 'CASH_ON_DELIVERY' ? 'Payable on delivery' : 'Payment settled (demo)'}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink to={`/dashboard/orders/${order.id}`} size="lg" variant="outline">
            View Order Details
          </ButtonLink>
          <ButtonLink to="/products" size="lg" variant="ghost">
            Keep Exploring
          </ButtonLink>
        </div>
      </div>

      <div className="glass mt-6 rounded-3xl p-6">
        <h2 className="mb-5 font-display text-lg font-semibold">Order Tracking</h2>
        <OrderTimeline order={order} />
      </div>
    </div>
  )
}
