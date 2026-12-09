import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';

/**
 * The only button in KAWN.
 *
 * Picks its own element from the props it is given, so callers never have to:
 *   `to`   -> router <Link>
 *   `href` -> <a>
 *   else   -> <button>
 *
 * `accent` tints the primary variant with a department colour, which is how a
 * department page gets amber or violet buttons without a variant per
 * department.
 */

type Variant = 'primary' | 'accent' | 'ghost' | 'quiet';
type Size = 'md' | 'sm' | 'lg';

interface BaseProps {
  children: ReactNode;
  variant?: Variant;
  size?: Size;
  to?: string;
  href?: string;
  /** CSS colour for the `accent` variant. Defaults to the brand colour. */
  accent?: string;
  full?: boolean;
  className?: string;
}

type ButtonProps = BaseProps &
  Omit<ComponentPropsWithoutRef<'button'>, keyof BaseProps | 'type'>;

const SIZES: Record<Size, string> = {
  sm: 'px-4 py-2 text-[0.625rem]',
  md: 'px-6 py-3 text-[0.6875rem]',
  lg: 'px-8 py-4 text-xs',
};

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-strong',
  // Colour comes from the inline `accent`, so one variant covers four departments.
  accent: 'text-base-900 hover:brightness-110',
  ghost: 'border border-edge-strong text-ink hover:border-ink-muted',
  quiet: 'text-ink-muted hover:text-ink',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  accent,
  full = false,
  className = '',
  ...rest
}: ButtonProps) {
  const classes = [
    'inline-flex items-center justify-center gap-3 rounded-pill font-semibold uppercase tracking-[0.18em]',
    'transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-px',
    SIZES[size],
    VARIANTS[variant],
    full ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const style = variant === 'accent' ? { backgroundColor: accent ?? 'var(--accent)' } : undefined;

  if (to) {
    return (
      <Link to={to} className={classes} style={style}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} style={style}>
        {children}
      </a>
    );
  }

  return (
    <button type="button" className={classes} style={style} {...rest}>
      {children}
    </button>
  );
}
