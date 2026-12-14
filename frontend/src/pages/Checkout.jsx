import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Info, Lock, TriangleAlert } from 'lucide-react'
import PageHeader from '../components/common/PageHeader'
import Button from '../components/common/Button'
import OrderSummary from '../components/cart/OrderSummary'
import { resolveCart, useCart, useProfile, useToasts } from '../store'
import { useAuth } from '../store/auth'
import { ApiError } from '../lib/api'
import { createOrder, shippingFor, syncCart } from '../lib/orders'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/**
 * Checkout.
 *
 * This is the point where the browser stops being the shop. The cart is pushed
 * to the server, the server rebuilds the order from its own product rows, and
 * the record that comes back is the order - prices, totals and stock all
 * decided server-side. Nothing monetary is sent from here, by design: the API
 * will not accept a price from a client and this form must not imply it can.
 *
 * Because orders belong to an account, this page requires one. A visitor with
 * a full cart is sent to sign in and returned here afterwards, with the cart
 * untouched.
 */

const fields = [
  {
    key: 'fullName',
    label: 'Recipient name',
    autoComplete: 'name',
    span: true,
  },
  {
    key: 'phone',
    label: 'Phone',
    type: 'tel',
    autoComplete: 'tel',
  },
  {
    key: 'country',
    label: 'Country',
    autoComplete: 'country-name',
  },
  {
    key: 'street',
    label: 'Street address',
    autoComplete: 'street-address',
    span: true,
  },
  {
    key: 'city',
    label: 'City',
    autoComplete: 'address-level2',
  },
  {
    key: 'state',
    label: 'State / region',
    autoComplete: 'address-level1',
    optional: true,
  },
  {
    key: 'postalCode',
    label: 'Postal code',
    autoComplete: 'postal-code',
    optional: true,
  },
]

/** Mirrors the API's shippingAddress rules so the obvious mistakes never leave the page. */
function validate(form) {
  const e = {}
  if (form.fullName.trim().length < 2) e.fullName = 'Please enter the recipient’s name.'
  if (form.phone.replace(/\D/g, '').length < 6) e.phone = 'Enter a valid phone number.'
  else if (!/^\+?[0-9\s()-]+$/.test(form.phone.trim())) e.phone = 'Phone number contains invalid characters.'
  if (form.street.trim().length < 4) e.street = 'Please enter the street address.'
  if (form.city.trim().length < 2) e.city = 'City is required.'
  if (form.country.trim().length < 2) e.country = 'Country is required.'
  return e
}
export default function Checkout() {
  useDocumentTitle('Checkout')
  const navigate = useNavigate()
  const lines = useCart((s) => s.lines)
  const clearCart = useCart((s) => s.clear)
  const profile = useProfile((s) => s.customer)
  const saveProfile = useProfile((s) => s.update)
  const push = useToasts((s) => s.push)
  const user = useAuth((s) => s.user)
  const authStatus = useAuth((s) => s.status)
  const [form, setForm] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    street: profile.address || '',
    city: profile.city || '',
    state: '',
    postalCode: profile.postalCode || '',
    country: profile.country || '',
  })
  const [errors, setErrors] = useState({})
  const [payment, setPayment] = useState('CASH_ON_DELIVERY')
  const [alert, setAlert] = useState('')
  const [busy, setBusy] = useState(false)
  const [placed, setPlaced] = useState(false)
  const items = resolveCart(lines)

  // Wait for /auth/me before deciding anything: redirecting on 'unknown' would
  // bounce a signed-in customer to the login page on every hard refresh.
  if (authStatus === 'unknown') {
    return (
      <div className="mx-auto max-w-7xl px-4 pt-32 sm:px-6" role="status" aria-label="Loading">
        <div className="skeleton h-[50vh] rounded-3xl" />
      </div>
    )
  }
  if (authStatus === 'anonymous') {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: '/checkout',
        }}
      />
    )
  }
  if (items.length === 0 && !placed) return <Navigate to="/cart" replace />
  const onSubmit = async (event) => {
    event.preventDefault()
    if (busy) return
    setAlert('')
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) {
      const first = fields.find((f) => found[f.key])
      document.getElementById(`field-${first?.key}`)?.focus()
      return
    }
    setBusy(true)
    const shippingAddress = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      country: form.country.trim(),
      city: form.city.trim(),
      state: form.state.trim() || null,
      street: form.street.trim(),
      buildingNumber: null,
      postalCode: form.postalCode.trim() || null,
    }
    try {
      await syncCart(lines)
      const order = await createOrder({
        shippingAddress,
        paymentMethod: payment,
      })

      // Only now is the local cart safe to drop: the order exists server-side.
      setPlaced(true)
      saveProfile({
        fullName: form.fullName,
        phone: form.phone,
        address: form.street,
        city: form.city,
        postalCode: form.postalCode,
        country: form.country,
        email: user?.email ?? '',
      })
      clearCart()
      push('Order placed — thank you!')
      navigate(`/order-success/${order.id}`, {
        replace: true,
      })
    } catch (error) {
      setBusy(false)
      if (error instanceof ApiError) {
        // Validation errors come back keyed by path, e.g. "shippingAddress.city".
        const mapped = {}
        for (const [path, message] of Object.entries(error.fields)) {
          const key = path.split('.').pop()
          if (key && key in form) mapped[key] = message
        }
        setErrors(mapped)
        setAlert(Object.keys(mapped).length ? '' : error.message)
      } else {
        setAlert('Something went wrong placing your order. Please try again.')
      }
    }
  }
  const input = (bad) =>
    `w-full rounded-2xl border bg-card/80 px-4 py-3 text-sm text-ink placeholder:text-muted/60 focus:outline-none ${bad ? 'border-red-400/70' : 'border-line focus:border-neon'}`
  return (
    <div className="mx-auto max-w-7xl px-4 pb-8 pt-28 sm:px-6">
      <PageHeader eyebrow="Almost there" title="Checkout" subtitle="Tell us where to send your order." />

      <form onSubmit={onSubmit} noValidate className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <section className="glass rounded-3xl p-6">
          <h2 className="mb-1 font-display text-xl font-semibold">Shipping details</h2>
          <p className="mb-5 text-sm text-muted">
            Ordering as <span className="font-semibold text-white">{user?.email}</span>
          </p>

          {alert && (
            <p
              className="mb-5 flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200"
              role="alert"
            >
              <TriangleAlert size={18} className="mt-0.5 shrink-0" />
              {alert}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((f) => (
              <div key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
                <label htmlFor={`field-${f.key}`} className="mb-1.5 block text-sm font-medium">
                  {f.label}
                  {f.optional && <span className="ml-1.5 text-xs font-normal text-muted">optional</span>}
                </label>
                <input
                  id={`field-${f.key}`}
                  type={f.type ?? 'text'}
                  autoComplete={f.autoComplete}
                  value={form[f.key]}
                  onChange={(e) =>
                    setForm((s) => ({
                      ...s,
                      [f.key]: e.target.value,
                    }))
                  }
                  aria-invalid={!!errors[f.key]}
                  aria-describedby={errors[f.key] ? `err-${f.key}` : undefined}
                  className={input(!!errors[f.key])}
                />
                {errors[f.key] && (
                  <p id={`err-${f.key}`} className="mt-1 text-xs text-red-300">
                    {errors[f.key]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <fieldset className="mt-6">
            <legend className="mb-2 text-sm font-medium">Payment</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                {
                  value: 'CASH_ON_DELIVERY',
                  label: 'Cash on delivery',
                  hint: 'Pay the courier when it arrives.',
                },
                {
                  value: 'MOCK_PAYMENT',
                  label: 'Card (demo)',
                  hint: 'Settles instantly. No card is taken.',
                },
              ].map((option) => (
                <label
                  key={option.value}
                  className={`flex cursor-pointer gap-3 rounded-2xl border p-4 text-sm transition ${payment === option.value ? 'border-neon bg-brand/20' : 'border-line bg-card/60 hover:border-white/25'}`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={option.value}
                    checked={payment === option.value}
                    onChange={() => setPayment(option.value)}
                    className="mt-0.5 accent-[color:var(--color-neon,#00e5ff)]"
                  />
                  <span>
                    <span className="block font-semibold">{option.label}</span>
                    <span className="block text-xs text-muted">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-brand/10 p-4 text-sm text-muted">
            <Info size={18} className="mt-0.5 shrink-0 text-electric" />
            <p>
              <span className="font-semibold text-white">Demo checkout.</span> No card details are requested and nothing
              is charged. The order itself is real: it is stored on the KAWN server and appears in the admin dashboard.
            </p>
          </div>
        </section>

        <OrderSummary
          lines={items.map(({ product, quantity }) => ({
            id: product.id,
            name: product.name,
            price: product.price,
            quantity,
          }))}
          shipping={shippingFor(items.reduce((n, l) => n + l.product.price * l.quantity, 0))}
        >
          <Button type="submit" size="lg" full disabled={busy}>
            {busy ? (
              'Placing order…'
            ) : (
              <>
                <Lock size={16} /> Place Order
              </>
            )}
          </Button>
        </OrderSummary>
      </form>
    </div>
  )
}
