import { useState } from 'react'
import { Eye, EyeOff, TriangleAlert } from 'lucide-react'
import LogoMark from '../components/LogoMark'
import { ApiError } from '../lib/api'
import { signIn } from '../lib/auth'

/**
 * Staff sign-in.
 *
 * Fulfilment has its own door even though it shares the API's session cookie,
 * because it is reached at its own address and a staff member arriving here
 * should not be bounced to the public storefront to log in.
 *
 * The failure message is deliberately the same for a wrong password and an
 * unknown address - this form passes the API's wording through rather than
 * helpfully telling someone which half they got right.
 */
export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setError('')
    setBusy(true)
    try {
      const user = await signIn(email.trim(), password)
      if (user.role !== 'ADMIN') {
        setError('That account does not have access to Fulfilment.')
        setBusy(false)
      }
      // On success the router swaps this page out; no navigate needed.
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.')
      setBusy(false)
    }
  }
  return (
    <div className="grid min-h-svh lg:grid-cols-[1fr_minmax(0,460px)]">
      {/* Brand half. Hidden on small screens - a column of branding above a
          login form is something to scroll past, not read. */}
      <aside className="hero-art relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12">
        <span className="hero-mark" aria-hidden="true">
          KAWN
        </span>

        <div className="relative flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[color:var(--color-rail)]">
            <LogoMark size={26} />
          </span>
          <span className="display text-lg">KAWN</span>
        </div>

        <div className="relative max-w-md">
          <p className="label">Staff platform</p>
          <h1 className="display mt-3 text-4xl leading-tight">
            Where the orders
            <br />
            come in.
          </h1>
          <p className="mt-4 text-sm text-[color:var(--color-muted)]">
            Accept, pack and dispatch everything placed on the KAWN storefront. Separate from the public site, on its
            own address.
          </p>
        </div>

        <p className="relative text-xs text-[color:var(--color-faint)]">Authorised personnel only.</p>
      </aside>

      {/* Form half. */}
      <main className="flex flex-col justify-center px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <p className="label">KAWN Fulfilment</p>
          <h2 className="display mt-3 text-2xl">Sign in</h2>
          <p className="mt-2 text-sm text-[color:var(--color-muted)]">Use your KAWN staff account.</p>

          <form onSubmit={submit} noValidate className="mt-8 grid gap-5">
            {error && (
              <p
                className="flex items-start gap-3 rounded-2xl border border-red-400/35 bg-red-500/10 p-4 text-sm text-red-200"
                role="alert"
              >
                <TriangleAlert size={17} className="mt-0.5 shrink-0" />
                {error}
              </p>
            )}

            <div>
              <label htmlFor="email" className="label mb-2 block">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="field"
                required
              />
            </div>

            <div>
              <label htmlFor="password" className="label mb-2 block">
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={revealed ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="field pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setRevealed((v) => !v)}
                  aria-label={revealed ? 'Hide password' : 'Show password'}
                  aria-pressed={revealed}
                  className="absolute inset-y-0 right-0 grid w-12 place-items-center text-[color:var(--color-faint)] transition hover:text-[color:var(--color-ink)]"
                >
                  {revealed ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
            </div>

            <button type="submit" className="btn btn-primary mt-1 w-full py-3" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
          </form>
        </div>
      </main>
    </div>
  )
}
