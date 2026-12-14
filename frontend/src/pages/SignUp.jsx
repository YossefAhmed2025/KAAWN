import { useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Check, X } from 'lucide-react'
import { AuthShell, Field, FormAlert } from '../components/auth/AuthShell'
import { useAuth, isApiError } from '../store/auth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/**
 * Create an account.
 *
 * The password rules are shown as they are met rather than only enforced on
 * submit. They are a copy of the server's rules, which is a duplication worth
 * paying for: the alternative is a visitor typing a password, pressing the
 * button, and being told by a round trip that it needed a capital letter.
 * The server still rejects anything that slips past this - these checks are a
 * courtesy, never the gate.
 */
const RULES = [
  {
    label: 'At least 8 characters',
    test: (v) => v.length >= 8,
  },
  {
    label: 'A lowercase letter',
    test: (v) => /[a-z]/.test(v),
  },
  {
    label: 'An uppercase letter',
    test: (v) => /[A-Z]/.test(v),
  },
  {
    label: 'A number',
    test: (v) => /[0-9]/.test(v),
  },
]
export default function SignUp() {
  useDocumentTitle('Create an account')
  const navigate = useNavigate()
  const location = useLocation()
  const signUp = useAuth((s) => s.signUp)
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [fields, setFields] = useState({})
  const [alert, setAlert] = useState('')
  const [busy, setBusy] = useState(false)
  const next = location.state?.from ?? '/'
  const checks = useMemo(
    () =>
      RULES.map((rule) => ({
        ...rule,
        ok: rule.test(password),
      })),
    [password],
  )
  const ready = checks.every((c) => c.ok)
  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setAlert('')
    setFields({})
    setBusy(true)
    try {
      await signUp({
        fullName,
        email,
        password,
        phone,
      })
      navigate(next, {
        replace: true,
      })
    } catch (error) {
      if (isApiError(error)) {
        setFields(error.fields)
        if (!Object.keys(error.fields).length) setAlert(error.message)
      } else {
        setAlert('Something went wrong. Please try again.')
      }
      setBusy(false)
    }
  }
  return (
    <AuthShell
      eyebrow="Join KAWN"
      title="Create your account"
      subtitle="One account for the exhibition, your cart and every order."
      footer={
        <p className="k-body">
          Already have an account?{' '}
          <Link
            to="/login"
            className="k-link"
            state={{
              from: next,
            }}
          >
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {alert && <FormAlert>{alert}</FormAlert>}

        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          placeholder="Nour Hassan"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          error={fields.fullName}
          required
        />

        <Field
          label="Email"
          type="email"
          name="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fields.email}
          required
        />

        <Field
          label="Phone"
          type="tel"
          name="phone"
          autoComplete="tel"
          placeholder="+20 100 000 0000"
          hint="Optional — only used for delivery updates."
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          error={fields.phone}
        />

        <div>
          <Field
            label="Password"
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            error={fields.password}
            required
          />

          {/* Only once there is something to check: an untouched form should
              not open with a list of four things already wrong. */}
          {password.length > 0 && (
            <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
              {checks.map((check) => (
                <li
                  key={check.label}
                  className="flex items-center gap-2 text-[0.75rem]"
                  style={{
                    color: check.ok ? 'var(--k-accent-text)' : 'var(--k-muted-ink, rgba(255,255,255,0.45))',
                  }}
                >
                  {check.ok ? <Check size={13} strokeWidth={2.4} /> : <X size={13} strokeWidth={2.2} />}
                  {check.label}
                </li>
              ))}
            </ul>
          )}
        </div>

        <button
          type="submit"
          disabled={busy || !ready}
          className="k-btn k-btn-primary k-btn-lg k-group mt-1 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  )
}
