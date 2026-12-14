import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthShell, Field, FormAlert } from '../components/auth/AuthShell'
import { useAuth, isApiError } from '../store/auth'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

/**
 * Sign in.
 *
 * The form is deliberately dumb about *why* a sign-in failed: the API answers
 * a wrong password and an email that was never registered with the same
 * message, and this page passes that through unchanged rather than helpfully
 * telling an attacker which half they got right.
 */
export default function Login() {
  useDocumentTitle('Sign in')
  const navigate = useNavigate()
  const location = useLocation()
  const signIn = useAuth((s) => s.signIn)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fields, setFields] = useState({})
  const [alert, setAlert] = useState('')
  const [busy, setBusy] = useState(false)

  /** Where the visitor was headed before they were asked to sign in. */
  const next = location.state?.from ?? '/'
  const submit = async (event) => {
    event.preventDefault()
    if (busy) return
    setAlert('')
    setFields({})
    setBusy(true)
    try {
      await signIn({
        email,
        password,
      })
      navigate(next, {
        replace: true,
      })
    } catch (error) {
      if (isApiError(error)) {
        setFields(error.fields)
        // Field-level messages are already shown under their inputs; a banner
        // repeating them would say the same thing twice.
        if (!Object.keys(error.fields).length) setAlert(error.message)
      } else {
        setAlert('Something went wrong. Please try again.')
      }
      setBusy(false)
    }
  }
  return (
    <AuthShell
      eyebrow="Welcome back"
      title="Sign in to KAWN"
      subtitle="Your saved exhibits, orders and cart are waiting."
      footer={
        <p className="k-body">
          New here?{' '}
          <Link
            to="/signup"
            className="k-link"
            state={{
              from: next,
            }}
          >
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={submit} noValidate className="grid gap-5">
        {alert && <FormAlert>{alert}</FormAlert>}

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
          label="Password"
          type="password"
          name="password"
          autoComplete="current-password"
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fields.password}
          required
        />

        <button
          type="submit"
          disabled={busy}
          className="k-btn k-btn-primary k-btn-lg k-group mt-1 w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
