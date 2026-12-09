import { useState, type FormEvent } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Info } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import Button from '../components/common/Button'
import OrderSummary from '../components/cart/OrderSummary'
import { resolveCart, useCart, useOrders, useProfile, useToasts } from '../store'
import { buildOrder } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { Customer } from '../types'

type Errors = Partial<Record<keyof Customer, string>>

const fields: { key: keyof Customer; label: string; type?: string; autoComplete: string; span?: boolean }[] = [
  { key: 'fullName', label: 'Full name', autoComplete: 'name', span: true },
  { key: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { key: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel' },
  { key: 'address', label: 'Shipping address', autoComplete: 'street-address', span: true },
  { key: 'city', label: 'City', autoComplete: 'address-level2' },
  { key: 'postalCode', label: 'Postal code', autoComplete: 'postal-code' },
  { key: 'country', label: 'Country', autoComplete: 'country-name', span: true },
]

function validate(c: Customer): Errors {
  const e: Errors = {}
  if (c.fullName.trim().length < 2) e.fullName = 'Please enter your full name.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) e.email = 'Enter a valid email address.'
  if (c.phone.replace(/\D/g, '').length < 6) e.phone = 'Enter a valid phone number.'
  if (c.address.trim().length < 5) e.address = 'Please enter your shipping address.'
  if (!c.city.trim()) e.city = 'City is required.'
  if (!c.postalCode.trim()) e.postalCode = 'Postal code is required.'
  if (!c.country.trim()) e.country = 'Country is required.'
  return e
}

export default function Checkout() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const lines = useCart((s) => s.lines)
  const clearCart = useCart((s) => s.clear)
  const placeOrder = useOrders((s) => s.place)
  const profile = useProfile((s) => s.customer)
  const saveProfile = useProfile((s) => s.update)
  const push = useToasts((s) => s.push)

  const [form, setForm] = useState<Customer>(profile)
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState(false)

  const items = resolveCart(lines)
  if (items.length === 0 && !placed) return <Navigate to="/cart" replace />

  const onSubmit = (e: FormEvent) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      const first = fields.find((f) => found[f.key])
      document.getElementById(`field-${first?.key}`)?.focus()
      return
    }
    setBusy(true)
    const order = buildOrder(form, items)
    setPlaced(true)
    placeOrder(order)
    saveProfile(form)
    clearCart()
    push('Order placed — thank you!')
    navigate(`/order-success/${order.id}`, { replace: true })
  }

  const input = (bad: boolean) => `w-full rounded-2xl border bg-card/80 px-4 py-3 text-sm text-white placeholder:text-muted/60 focus:outline-none ${bad ? 'border-red-400/70' : 'border-line focus:border-neon'}`

  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader eyebrow="Almost there" title="Checkout" subtitle="Tell us where to send your order." />
      <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="glass rounded-3xl p-6">
          <h2 className="mb-5 font-display text-xl font-semibold">Customer & Shipping</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
                <label htmlFor={`field-${f.key}`} className="mb-1.5 block text-sm font-medium">{f.label}</label>
                <input id={`field-${f.key}`} type={f.type ?? 'text'} autoComplete={f.autoComplete} value={form[f.key]}
                  onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                  aria-invalid={!!errors[f.key]} aria-describedby={errors[f.key] ? `err-${f.key}` : undefined} className={input(!!errors[f.key])} />
                {errors[f.key] && <p id={`err-${f.key}`} className="mt-1 text-xs text-red-300">{errors[f.key]}</p>}
              </div>
            ))}
          </div>
          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-brand/10 p-4 text-sm text-muted">
            <Info size={18} className="mt-0.5 shrink-0 text-electric" />
            <p><span className="font-semibold text-white">Demo checkout.</span> No payment details are requested and nothing is charged. Your order is saved only in this browser.</p>
          </div>
        </section>
        <OrderSummary lines={items.map(({ product, quantity }) => ({ id: product.id, name: product.name, price: product.price, quantity }))}>
          <Button type="submit" size="lg" full disabled={busy}>{busy ? 'Placing order…' : 'Place Order'}</Button>
        </OrderSummary>
      </form>
    </div>
  )
}
