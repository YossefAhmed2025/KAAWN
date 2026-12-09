import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant = 'primary' | 'ghost' | 'outline' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const base = 'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-50 select-none whitespace-nowrap'
const variants: Record<ButtonVariant, string> = {
  primary: 'bg-gradient-to-r from-brand to-violet text-white shadow-[0_0_24px_rgba(22,119,255,.45)] hover:shadow-[0_0_34px_rgba(0,200,255,.6)] hover:-translate-y-0.5',
  ghost: 'bg-white/5 text-white hover:bg-white/10',
  outline: 'border border-brand/70 bg-brand/10 text-white hover:border-neon hover:bg-brand/20 hover:shadow-[0_0_22px_rgba(0,200,255,.35)]',
  danger: 'border border-red-400/50 bg-red-500/10 text-red-200 hover:bg-red-500/20',
}
const sizes: Record<ButtonSize, string> = { sm: 'px-4 py-2 text-sm', md: 'px-6 py-3 text-sm', lg: 'px-8 py-4 text-base' }

interface StyleProps { variant?: ButtonVariant; size?: ButtonSize; full?: boolean; className?: string; children: ReactNode }
const cx = ({ variant = 'primary', size = 'md', full, className = '' }: StyleProps) =>
  `${base} ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`

export default function Button({ variant, size, full, className, children, ...rest }: StyleProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cx({ variant, size, full, className, children })} {...rest}>{children}</button>
}

export function ButtonLink({ to, variant, size, full, className, children, ...rest }: StyleProps & { to: string; 'aria-label'?: string; onClick?: () => void }) {
  return <Link to={to} className={cx({ variant, size, full, className, children })} {...rest}>{children}</Link>
}
