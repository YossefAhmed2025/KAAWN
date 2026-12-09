import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import styles from './Button.module.css';

/**
 * The only button in the app.
 *
 * It picks its own element so callers never have to think about it:
 *   `to`   -> router <Link>  (internal navigation)
 *   `href` -> <a>            (in-page anchors, external links)
 *   else   -> <button>
 *
 * Variants: primary | ghost | ghostDark | text | textDark
 * Sizes:    md | sm
 */
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  withArrow = false,
  fullWidth = false,
  className = '',
  ...rest
}) {
  const isText = variant === 'text' || variant === 'textDark';

  const classes = [
    styles.base,
    styles[variant],
    !isText && styles[size],
    fullWidth && styles.full,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span>{children}</span>
      {withArrow && (
        <ArrowRight
          className={styles.icon}
          size={isText ? 15 : 16}
          strokeWidth={1.75}
          aria-hidden="true"
        />
      )}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...rest}>
        {content}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} className={classes} {...rest}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" className={classes} {...rest}>
      {content}
    </button>
  );
}
