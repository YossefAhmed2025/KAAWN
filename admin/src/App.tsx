import { useEffect } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import Overview from './pages/Overview'
import Orders from './pages/Orders'
import OrderDetail from './pages/OrderDetail'
import Shipping from './pages/Shipping'
import Login from './pages/Login'
import { Empty } from './components/pieces'
import { hydrate, signOut } from './lib/auth'
import { useAuth } from './hooks/useAuth'

/**
 * Access.
 *
 * Three states, and all three have to be distinct. 'unknown' means /auth/me
 * has not answered yet: showing the login page here would throw out a staff
 * member on every refresh. 'anonymous' is the login page. Signed in without
 * the ADMIN role is its own screen, because silently redirecting someone who
 * genuinely has an account looks like a bug to them.
 *
 * None of this is security. Every endpoint behind it is independently gated by
 * `requireAdmin` on the server, which is the check that actually holds.
 */
function Gate({ children }: { children: React.ReactNode }) {
  const { status, user } = useAuth()

  if (status === 'unknown') {
    return (
      <div className="grid min-h-svh place-items-center p-6" role="status" aria-label="Loading">
        <div className="skeleton h-40 w-full max-w-md" />
      </div>
    )
  }

  if (status === 'anonymous') return <Login />

  if (user?.role !== 'ADMIN') {
    return (
      <div className="grid min-h-svh place-items-center p-6">
        <div className="w-full max-w-md">
          <Empty
            icon={<ShieldAlert size={26} />}
            title="No access to Fulfilment"
            text="You are signed in, but this account is not a KAWN staff account. Ask an administrator to change your role."
            action={
              <button type="button" className="btn btn-ghost" onClick={() => signOut()}>
                Sign in as someone else
              </button>
            }
          />
        </div>
      </div>
    )
  }

  return <>{children}</>
}

export default function App() {
  useEffect(() => { void hydrate() }, [])

  return (
    <BrowserRouter>
      <Gate>
        <Routes>
          <Route path="/" element={<Overview />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />
          <Route path="/shipping" element={<Shipping />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Gate>
    </BrowserRouter>
  )
}
