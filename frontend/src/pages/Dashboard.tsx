import { useState } from 'react'
import { Link, Route, Routes, useNavigate, useParams } from 'react-router-dom'
import { Heart, Package, ShoppingBag, Wallet } from 'lucide-react'
import DashboardSidebar from '../components/dashboard/DashboardSidebar'
import OrderTimeline from '../components/dashboard/OrderTimeline'
import OrderRow from '../components/dashboard/OrderRow'
import StatusBadge from '../components/dashboard/StatusBadge'
import ProductCard from '../components/products/ProductCard'
import ProductArt from '../components/art/ProductArt'
import EmptyState from '../components/common/EmptyState'
import ConfirmDialog from '../components/common/ConfirmDialog'
import Button, { ButtonLink } from '../components/common/Button'
import { getProductById } from '../data/products'
import { resetDemoData, selectCartCount, useCart, useFavorites, useOrders, useProfile, useToasts } from '../store'
import { formatDate, formatPrice } from '../utils/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import type { Customer } from '../types'
import NotFound from './NotFound'

function Overview() {
  const orders = useOrders((s) => s.orders)
  const favCount = useFavorites((s) => s.ids.length)
  const cartCount = useCart(selectCartCount)
  const name = useProfile((s) => s.customer.fullName)
  const latest = orders[0]
  const spent = orders.reduce((n, o) => n + o.total, 0)

  const stats = [
    { label: 'Orders', value: String(orders.length), icon: Package },
    { label: 'Total spent', value: formatPrice(spent), icon: Wallet },
    { label: 'Favorites', value: String(favCount), icon: Heart },
    { label: 'In cart', value: String(cartCount), icon: ShoppingBag },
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
      {latest ? (
        <>
          <section className="glass glow-border rounded-3xl p-6">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">Order Tracking <span className="text-sm font-normal text-muted">· #{latest.id}</span></h2>
              <Link to={`/dashboard/orders/${latest.id}`} className="text-sm font-semibold text-electric hover:text-white">View details →</Link>
            </div>
            <OrderTimeline order={latest} />
            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-line bg-card/60 p-3">
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl"><ProductArt kind={latest.items[0].kind} accent={latest.items[0].accent} /></div>
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{latest.items[0].name}{latest.items.length > 1 ? ` +${latest.items.length - 1} more` : ''}</p><p className="text-sm text-muted">{formatPrice(latest.total)}</p></div>
              <StatusBadge order={latest} />
            </div>
          </section>
          {orders.length > 1 && (
            <section><h2 className="mb-3 font-display text-xl font-semibold">Recent orders</h2><div className="space-y-3">{orders.slice(1, 4).map((o) => <OrderRow key={o.id} order={o} />)}</div></section>
          )}
        </>
      ) : (
        <EmptyState icon={<Package size={28} />} title="No orders yet" text="Place your first demo order and track it here."
          action={<ButtonLink to="/products">Browse Products</ButtonLink>} />
      )}
    </div>
  )
}

function Orders() {
  const orders = useOrders((s) => s.orders)
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold">My Orders</h1>
      {orders.length === 0
        ? <EmptyState icon={<Package size={28} />} title="No orders yet" text="Orders you place will appear here." action={<ButtonLink to="/products">Browse Products</ButtonLink>} />
        : <div className="space-y-3">{orders.map((o) => <OrderRow key={o.id} order={o} />)}</div>}
    </div>
  )
}

function OrderDetail() {
  const { id } = useParams()
  const order = useOrders((s) => s.orders.find((o) => o.id === id))
  if (!order) return <NotFound message="We couldn’t find that order on this device." />
  const c = order.customer
  return (
    <div className="space-y-6">
      <div>
        <Link to="/dashboard/orders" className="text-sm text-electric hover:text-white">← All orders</Link>
        <h1 className="mt-2 font-display text-3xl font-bold">Order #{order.id}</h1>
        <p className="text-sm text-muted">Placed {formatDate(order.placedAt)}</p>
      </div>
      <section className="glass glow-border rounded-3xl p-6"><h2 className="mb-6 font-display text-xl font-semibold">Order Tracking</h2><OrderTimeline order={order} /></section>
      <section className="glass rounded-3xl p-6">
        <h2 className="mb-4 font-display text-xl font-semibold">Items</h2>
        <ul className="divide-y divide-line">
          {order.items.map((i) => {
            const p = getProductById(i.productId)
            return (
              <li key={i.productId} className="flex items-center gap-4 py-3">
                <div className="h-14 w-20 shrink-0 overflow-hidden rounded-xl border border-line"><ProductArt kind={i.kind} accent={i.accent} /></div>
                <div className="min-w-0 flex-1">{p ? <Link to={`/product/${p.slug}`} className="font-semibold hover:text-neon">{i.name}</Link> : <span className="font-semibold">{i.name}</span>}<p className="text-sm text-muted">{formatPrice(i.price)} × {i.quantity}</p></div>
                <p className="font-bold">{formatPrice(i.price * i.quantity)}</p>
              </li>
            )
          })}
        </ul>
        <dl className="mt-4 space-y-1 border-t border-line pt-4 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{formatPrice(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Shipping</dt><dd>{order.shipping === 0 ? 'Free' : formatPrice(order.shipping)}</dd></div>
          <div className="flex justify-between text-lg font-bold"><dt>Total</dt><dd className="text-electric">{formatPrice(order.total)}</dd></div>
        </dl>
      </section>
      <section className="glass rounded-3xl p-6 text-sm">
        <h2 className="mb-3 font-display text-xl font-semibold">Shipping to</h2>
        <p className="font-semibold">{c.fullName}</p>
        <p className="text-muted">{c.address}<br />{c.city}, {c.postalCode}<br />{c.country}</p>
        <p className="mt-2 text-muted">{c.email} · {c.phone}</p>
      </section>
    </div>
  )
}

function Favorites() {
  const ids = useFavorites((s) => s.ids)
  const items = ids.flatMap((id) => { const p = getProductById(id); return p ? [p] : [] })
  return (
    <div>
      <h1 className="mb-6 font-display text-3xl font-bold">Favorites</h1>
      {items.length === 0
        ? <EmptyState icon={<Heart size={28} />} title="No favorites yet" text="Tap the heart on any product to save it here." action={<ButtonLink to="/products">Browse Products</ButtonLink>} />
        : <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>}
    </div>
  )
}

const settingsFields: { key: keyof Customer; label: string; type?: string; span?: boolean }[] = [
  { key: 'fullName', label: 'Full name', span: true }, { key: 'email', label: 'Email', type: 'email' }, { key: 'phone', label: 'Phone', type: 'tel' },
  { key: 'address', label: 'Address', span: true }, { key: 'city', label: 'City' }, { key: 'postalCode', label: 'Postal code' }, { key: 'country', label: 'Country', span: true },
]

function SettingsPage() {
  const profile = useProfile((s) => s.customer)
  const update = useProfile((s) => s.update)
  const push = useToasts((s) => s.push)
  const [form, setForm] = useState<Customer>(profile)
  const [confirm, setConfirm] = useState(false)
  const navigate = useNavigate()

  return (
    <div className="space-y-6">
      <h1 className="font-display text-3xl font-bold">Settings</h1>
      <form className="glass rounded-3xl p-6" onSubmit={(e) => { e.preventDefault(); update(form); push('Profile saved') }}>
        <h2 className="mb-1 font-display text-xl font-semibold">Profile</h2>
        <p className="mb-5 text-sm text-muted">Saved in this browser and pre-filled at checkout.</p>
        <div className="grid gap-4 sm:grid-cols-2">
          {settingsFields.map((f) => (
            <div key={f.key} className={f.span ? 'sm:col-span-2' : ''}>
              <label htmlFor={`set-${f.key}`} className="mb-1.5 block text-sm font-medium">{f.label}</label>
              <input id={`set-${f.key}`} type={f.type ?? 'text'} value={form[f.key]} onChange={(e) => setForm((s) => ({ ...s, [f.key]: e.target.value }))}
                className="w-full rounded-2xl border border-line bg-card/80 px-4 py-3 text-sm focus:border-neon focus:outline-none" />
            </div>
          ))}
        </div>
        <div className="mt-6"><Button type="submit">Save Changes</Button></div>
      </form>
      <section className="glass rounded-3xl p-6">
        <h2 className="font-display text-xl font-semibold">Demo data</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Clear your cart, favorites, orders and profile stored in this browser.</p>
        <Button variant="danger" onClick={() => setConfirm(true)}>Reset demo data</Button>
      </section>
      <ConfirmDialog open={confirm} title="Reset all demo data?" text="This permanently removes your cart, favorites, orders and profile from this browser."
        confirmLabel="Reset" onCancel={() => setConfirm(false)} onConfirm={() => { resetDemoData(); setForm({ fullName: '', email: '', phone: '', address: '', city: '', country: '', postalCode: '' }); setConfirm(false); push('Demo data cleared', 'info'); navigate('/dashboard') }} />
    </div>
  )
}

export default function Dashboard() {
  useDocumentTitle('Dashboard')
  const navigate = useNavigate()
  const push = useToasts((s) => s.push)
  const [logout, setLogout] = useState(false)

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
      <ConfirmDialog open={logout} title="Log out?" text="Logging out ends this demo session and clears the cart, favorites, orders and profile saved in this browser."
        confirmLabel="Log out" onCancel={() => setLogout(false)} onConfirm={() => { resetDemoData(); setLogout(false); push('You’ve been logged out', 'info'); navigate('/') }} />
    </div>
  )
}
