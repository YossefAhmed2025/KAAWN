import { useId, useState, type InputHTMLAttributes, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Eye, EyeOff } from 'lucide-react'
import '../kawn/kawn.css'

/**
 * The frame both auth pages sit in.
 *
 * Two halves. The left is brand - the name at watermark scale, the promise,
 * and the three things the account is actually for - and it is hidden below
 * `lg`, because on a phone a column of marketing above a sign-in form is
 * something to scroll past, not read. The right is the form, and nothing else,
 * on a solid sheet of the brand gold (`.k-auth-gold`, which swaps the palette
 * tokens so the same field and button components read on a light ground).
 *
 * `.kawn-home` is what turns the green/lime palette on: the tokens are scoped
 * to that class rather than global, so the cart, dashboard and product pages
 * keep the blue identity they already had.
 */

export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  eyebrow: string
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="kawn-home k-sec-dark relative min-h-svh">
      <div className="grid min-h-svh lg:grid-cols-[1.05fr_minmax(0,0.95fr)]">
        {/* ── brand half ── */}
        <aside className="k-sec-green relative hidden overflow-hidden lg:flex lg:flex-col lg:justify-between lg:p-12 xl:p-16">
          <span className="k-auth-mark" aria-hidden="true">
            KAWN
          </span>

          <Link to="/" className="relative z-10 k-display w-fit text-2xl tracking-tight">
            KAWN
          </Link>

          <div className="relative z-10 max-w-md">
            <h2 className="k-display text-[clamp(1.9rem,2.6vw,2.7rem)] leading-[1.08]">
              An exhibition
              <br />
              you can take home.
            </h2>
            <p className="k-body mt-5 text-sm">
              Five departments of what comes next. Every piece staged, lit, and turnable in three
              dimensions.
            </p>
          </div>

          <ul className="relative z-10 flex flex-wrap gap-x-7 gap-y-2.5">
            {['Save your exhibits', 'Track every order', 'Checkout in one step'].map((line) => (
              <li key={line} className="flex items-center gap-2.5">
                <span
                  className="h-[3px] w-[3px] rounded-full"
                  style={{ background: 'var(--k-accent-text)' }}
                  aria-hidden="true"
                />
                <span className="k-body text-[0.8rem]">{line}</span>
              </li>
            ))}
          </ul>
        </aside>

        {/* ── form half ── */}
        <main className="k-auth-gold relative flex flex-col justify-center px-5 py-12 sm:px-10 lg:px-14 xl:px-20">
          <div className="mx-auto w-full max-w-sm">
            <Link
              to="/"
              className="k-label mb-10 inline-flex items-center gap-2 transition-colors hover:opacity-70 lg:hidden"
            >
              <ArrowLeft size={14} strokeWidth={1.8} />
              KAWN
            </Link>

            <p className="k-label">{eyebrow}</p>
            <h1 className="k-display mt-3 text-[clamp(1.75rem,3vw,2.3rem)]">{title}</h1>
            <p className="k-body mt-2.5 text-sm">{subtitle}</p>

            <div className="mt-8">{children}</div>

            <div className="k-auth-rule mt-7 border-t border-white/10 pt-5 text-sm">{footer}</div>
          </div>
        </main>
      </div>
    </div>
  )
}

/**
 * One labelled input.
 *
 * The error is wired with `aria-describedby` and `aria-invalid` rather than
 * only coloured, so it reaches a screen reader as well as an eye, and the
 * `id` comes from `useId` so two of these on one page never collide.
 */
export function Field({
  label,
  error,
  hint,
  type = 'text',
  ...props
}: {
  label: string
  error?: string
  hint?: string
} & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId()
  const [revealed, setRevealed] = useState(false)
  const isPassword = type === 'password'
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined

  return (
    <div>
      <label htmlFor={id} className="k-label mb-2 block">
        {label}
      </label>

      <div className="relative">
        <input
          {...props}
          id={id}
          type={isPassword && revealed ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`k-field ${isPassword ? 'pr-12' : ''} ${error ? 'k-field-bad' : ''}`}
        />

        {isPassword && (
          <button
            type="button"
            onClick={() => setRevealed((v) => !v)}
            className="k-auth-reveal absolute inset-y-0 right-0 grid w-12 place-items-center text-white/45 transition-colors hover:text-white"
            /* The control is for the person typing, not for a screen reader
               reading the form in order - it announces its own state. */
            aria-label={revealed ? 'Hide password' : 'Show password'}
            aria-pressed={revealed}
          >
            {revealed ? <EyeOff size={17} strokeWidth={1.7} /> : <Eye size={17} strokeWidth={1.7} />}
          </button>
        )}
      </div>

      {error ? (
        <p id={`${id}-error`} className="k-field-error" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="k-body mt-1.5 text-[0.75rem]">
          {hint}
        </p>
      ) : null}
    </div>
  )
}

/** The whole-form failure: a wrong password, a taken email, a dead server. */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p className="k-form-alert" role="alert">
      {children}
    </p>
  )
}
