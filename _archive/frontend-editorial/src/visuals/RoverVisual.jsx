import { useId } from 'react';
import styles from './visual.module.css';

/** ARC-9 - tracked logistics rover, side three-quarter. */
export function RoverVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const shell = `shell-${uid}`;
  const dark = `dark-${uid}`;
  const shadow = `shadow-${uid}`;

  // Track bogie wheels - generated rather than hand-listed.
  const bogies = [86, 122, 158, 194, 230];

  return (
    <svg
      viewBox="0 0 340 300"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="ARC-9 autonomous logistics rover"
    >
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="60%" stopColor="var(--v-shell)" />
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

      <ellipse cx="170" cy="272" rx="120" ry="14" fill={`url(#${shadow})`} />

      {/* ------------------------------------------------- sensor mast */}
      <rect x="252" y="96" width="7" height="58" rx="3.5" fill="var(--v-trim)" />
      <rect
        x="236"
        y="76"
        width="40"
        height="24"
        rx="11"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <rect x="242" y="84" width="28" height="9" rx="4.5" fill={`url(#${dark})`} />
      <circle cx="256" cy="68" r="4" fill="var(--v-accent)" />

      {/* -------------------------------------------------------- deck */}
      <path
        d="M58 150h224a8 8 0 0 1 8 8v8H50v-8a8 8 0 0 1 8-8Z"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* deck slats */}
      <g stroke="var(--v-line)" strokeWidth="1">
        <line x1="96" y1="150" x2="96" y2="166" />
        <line x1="142" y1="150" x2="142" y2="166" />
        <line x1="188" y1="150" x2="188" y2="166" />
        <line x1="234" y1="150" x2="234" y2="166" />
      </g>

      {/* -------------------------------------------------------- body */}
      <path
        d="M54 166h232a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10H54a10 10 0 0 1-10-10v-30a10 10 0 0 1 10-10Z"
        fill="var(--v-shell-deep)"
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* vent louvres */}
      <g fill="var(--v-trim)" opacity="0.65">
        <rect x="64" y="180" width="38" height="4" rx="2" />
        <rect x="64" y="190" width="38" height="4" rx="2" />
        <rect x="64" y="200" width="24" height="4" rx="2" />
      </g>
      {/* status strip - the one accent */}
      <rect x="248" y="180" width="34" height="6" rx="3" fill="var(--v-accent)" />
      <rect x="248" y="194" width="20" height="4" rx="2" fill="var(--v-trim)" />

      {/* ------------------------------------------------------ tracks */}
      <path
        d="M70 216h200a34 34 0 0 1 0 68H70a34 34 0 0 1 0-68Z"
        fill={`url(#${dark})`}
      />
      <path
        d="M70 224h200a26 26 0 0 1 0 52H70a26 26 0 0 1 0-52Z"
        fill="none"
        stroke="var(--v-trim)"
        strokeWidth="1.5"
        opacity="0.45"
      />
      {bogies.map((cx) => (
        <circle key={cx} cx={cx} cy="250" r="13" fill="var(--v-shell-deep)" opacity="0.85" />
      ))}
      {bogies.map((cx) => (
        <circle key={`hub-${cx}`} cx={cx} cy="250" r="4" fill="var(--v-dark-deep)" />
      ))}
    </svg>
  );
}
