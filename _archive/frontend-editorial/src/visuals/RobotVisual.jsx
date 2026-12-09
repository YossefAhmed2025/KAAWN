import { useId } from 'react';
import styles from './visual.module.css';

/**
 * K-01 - AI companion robot, front three-quarter.
 *
 * Gradient ids are namespaced with useId() so several instances on the same
 * page (hero object, product card, showcase) cannot collide.
 */
export function RobotVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const shell = `shell-${uid}`;
  const dark = `dark-${uid}`;
  const shadow = `shadow-${uid}`;

  return (
    <svg
      viewBox="0 0 300 420"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="K-01 companion robot"
    >
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="55%" stopColor="var(--v-shell)" />
          <stop offset="100%" stopColor="var(--v-shell-deep)" />
        </linearGradient>
        <linearGradient id={dark} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--v-glass)" />
          <stop offset="100%" stopColor="var(--v-dark-deep)" />
        </linearGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--v-shadow)" />
          <stop offset="100%" stopColor="var(--v-shadow)" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* contact shadow */}
      <ellipse cx="150" cy="384" rx="92" ry="16" fill={`url(#${shadow})`} />

      {/* ---------------------------------------------------------- base */}
      <path
        d="M112 286h76a22 22 0 0 1 21 15l9 28a14 14 0 0 1-13 18H95a14 14 0 0 1-13-18l9-28a22 22 0 0 1 21-15Z"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <circle cx="113" cy="340" r="11" fill={`url(#${dark})`} />
      <circle cx="187" cy="340" r="11" fill={`url(#${dark})`} />
      <rect x="128" y="332" width="44" height="4" rx="2" fill="var(--v-trim)" opacity="0.7" />

      {/* --------------------------------------------------------- waist */}
      <rect
        x="122"
        y="262"
        width="56"
        height="30"
        rx="10"
        fill="var(--v-shell-deep)"
        stroke="var(--v-line)"
        strokeWidth="1"
      />

      {/* ---------------------------------------------------------- arms */}
      <g stroke="var(--v-line)" strokeWidth="1">
        <rect x="68" y="146" width="26" height="82" rx="13" fill="var(--v-shell-deep)" />
        <rect x="70" y="222" width="22" height="42" rx="11" fill={`url(#${shell})`} />
        <rect x="206" y="146" width="26" height="82" rx="13" fill="var(--v-shell-deep)" />
        <rect x="208" y="222" width="22" height="42" rx="11" fill={`url(#${shell})`} />
      </g>

      {/* --------------------------------------------------------- torso */}
      <path
        d="M104 134a30 30 0 0 1 30-30h32a30 30 0 0 1 30 30v104a28 28 0 0 1-28 28h-36a28 28 0 0 1-28-28Z"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* chest panel */}
      <rect
        x="120"
        y="148"
        width="60"
        height="52"
        rx="12"
        fill="var(--v-shell-light)"
        opacity="0.7"
      />
      <line x1="112" y1="214" x2="188" y2="214" stroke="var(--v-line)" strokeWidth="1" />
      <line x1="112" y1="228" x2="188" y2="228" stroke="var(--v-line)" strokeWidth="1" />
      {/* the single orange accent on the body */}
      <rect x="134" y="166" width="32" height="5" rx="2.5" fill="var(--v-accent)" />
      <rect x="134" y="178" width="18" height="3" rx="1.5" fill="var(--v-trim)" />

      {/* ----------------------------------------------------- shoulders */}
      <circle
        cx="104"
        cy="140"
        r="19"
        fill="var(--v-shell-deep)"
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <circle
        cx="196"
        cy="140"
        r="19"
        fill="var(--v-shell-deep)"
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <circle cx="104" cy="140" r="7" fill="var(--v-trim)" opacity="0.6" />
      <circle cx="196" cy="140" r="7" fill="var(--v-trim)" opacity="0.6" />

      {/* ---------------------------------------------------------- neck */}
      <rect x="138" y="90" width="24" height="18" rx="6" fill="var(--v-trim)" />

      {/* ---------------------------------------------------------- head */}
      <rect
        x="104"
        y="34"
        width="92"
        height="62"
        rx="28"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* visor */}
      <rect x="114" y="50" width="72" height="30" rx="15" fill={`url(#${dark})`} />
      {/* two sensor points inside the visor, one accented */}
      <circle cx="136" cy="65" r="4" fill="var(--v-shell-light)" opacity="0.55" />
      <circle cx="166" cy="65" r="4.5" fill="var(--v-accent)" />
      {/* top antenna strip */}
      <rect x="138" y="28" width="24" height="5" rx="2.5" fill="var(--v-trim)" />
    </svg>
  );
}
