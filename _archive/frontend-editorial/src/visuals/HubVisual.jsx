import { useId } from 'react';
import styles from './visual.module.css';

/**
 * HOME-01 - AI smart home hub.
 *
 * A soft cylinder: top ellipse, body, rounded base. The grille is a generated
 * dot field clipped to the body so it follows the silhouette.
 */
export function HubVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const shell = `shell-${uid}`;
  const top = `top-${uid}`;
  const shadow = `shadow-${uid}`;
  const clip = `clip-${uid}`;

  // Grille dot field. Rows are inset progressively to hint at the curvature.
  const rows = Array.from({ length: 9 }, (_, r) => r);
  const columns = Array.from({ length: 11 }, (_, c) => c);

  return (
    <svg
      viewBox="0 0 300 340"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="HOME-01 smart home hub"
    >
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="var(--v-shell-deep)" />
          <stop offset="26%" stopColor="var(--v-shell-light)" />
          <stop offset="62%" stopColor="var(--v-shell)" />
          <stop offset="100%" stopColor="var(--v-shell-deep)" />
        </linearGradient>
        <linearGradient id={top} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="100%" stopColor="var(--v-shell)" />
        </linearGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--v-shadow)" />
          <stop offset="100%" stopColor="var(--v-shadow)" stopOpacity="0" />
        </radialGradient>
        <clipPath id={clip}>
          <path d="M80 104h140v134a26 26 0 0 1-26 26h-88a26 26 0 0 1-26-26Z" />
        </clipPath>
      </defs>

      <ellipse cx="150" cy="288" rx="92" ry="14" fill={`url(#${shadow})`} />

      {/* ------------------------------------------------------- body */}
      <path
        d="M80 104h140v134a26 26 0 0 1-26 26h-88a26 26 0 0 1-26-26Z"
        fill={`url(#${shell})`}
      />

      {/* --------------------------------------------- grille dot field */}
      <g clipPath={`url(#${clip})`} fill="var(--v-trim)" opacity="0.42">
        {rows.map((r) =>
          columns.map((c) => (
            <circle
              key={`${r}-${c}`}
              cx={92 + c * 11.6}
              cy={132 + r * 12.4}
              r={1.9}
            />
          )),
        )}
      </g>

      {/* body edge, drawn after the grille so it stays crisp */}
      <path
        d="M80 104h140v134a26 26 0 0 1-26 26h-88a26 26 0 0 1-26-26Z"
        fill="none"
        stroke="var(--v-line)"
        strokeWidth="1"
      />

      {/* ----------------------------------------------- top + light ring */}
      <ellipse
        cx="150"
        cy="104"
        rx="70"
        ry="20"
        fill={`url(#${top})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <ellipse cx="150" cy="103" rx="52" ry="14" fill="var(--v-shell-deep)" opacity="0.5" />
      {/* the status ring - the single accent */}
      <path
        d="M106 100a44 20 0 0 0 88 0"
        fill="none"
        stroke="var(--v-accent)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="150" cy="102" rx="30" ry="8" fill="var(--v-glass)" opacity="0.85" />

      {/* ------------------------------------------------------- base */}
      <path
        d="M96 262h108a6 6 0 0 1 6 6v4a8 8 0 0 1-8 8H98a8 8 0 0 1-8-8v-4a6 6 0 0 1 6-6Z"
        fill="var(--v-shell-deep)"
        stroke="var(--v-line)"
        strokeWidth="1"
      />
    </svg>
  );
}
