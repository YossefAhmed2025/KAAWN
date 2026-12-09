import { useId } from 'react';
import styles from './visual.module.css';

/** VOLT-C - wall-mounted home energy cell. */
export function CellVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const shell = `shell-${uid}`;
  const dark = `dark-${uid}`;
  const shadow = `shadow-${uid}`;

  // Charge column: 6 segments, the lower 4 energised.
  const segments = Array.from({ length: 6 }, (_, i) => ({
    y: 232 - i * 26,
    on: i < 4,
  }));

  return (
    <svg
      viewBox="0 0 300 380"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="VOLT-C home energy cell"
    >
      <defs>
        <linearGradient id={shell} x1="0" y1="0" x2="1" y2="0.6">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="48%" stopColor="var(--v-shell)" />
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

      {/* cast shadow on the wall, offset to the right */}
      <rect x="96" y="54" width="128" height="268" rx="22" fill={`url(#${shadow})`} opacity="0.8" />
      <ellipse cx="150" cy="336" rx="80" ry="10" fill={`url(#${shadow})`} />

      {/* --------------------------------------------------- enclosure */}
      <rect
        x="84"
        y="44"
        width="132"
        height="268"
        rx="22"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* recessed front face */}
      <rect
        x="98"
        y="58"
        width="104"
        height="240"
        rx="16"
        fill="var(--v-shell-light)"
        opacity="0.55"
      />

      {/* ------------------------------------------------- top vent run */}
      <g fill="var(--v-trim)" opacity="0.6">
        <rect x="114" y="74" width="72" height="3.5" rx="1.75" />
        <rect x="114" y="83" width="72" height="3.5" rx="1.75" />
        <rect x="114" y="92" width="48" height="3.5" rx="1.75" />
      </g>

      {/* ------------------------------------------------ charge column */}
      <rect x="120" y="118" width="26" height="140" rx="13" fill={`url(#${dark})`} />
      {segments.map((segment) => (
        <rect
          key={segment.y}
          x="126"
          y={segment.y}
          width="14"
          height="18"
          rx="7"
          fill={segment.on ? 'var(--v-accent)' : 'var(--v-trim)'}
          opacity={segment.on ? 1 : 0.35}
        />
      ))}

      {/* ---------------------------------------------- readout + label */}
      <rect x="158" y="118" width="40" height="10" rx="5" fill="var(--v-trim)" opacity="0.8" />
      <rect x="158" y="136" width="28" height="7" rx="3.5" fill="var(--v-trim)" opacity="0.5" />
      <rect x="158" y="150" width="34" height="7" rx="3.5" fill="var(--v-trim)" opacity="0.5" />

      {/* stacking connector at the base */}
      <rect x="126" y="276" width="48" height="8" rx="4" fill="var(--v-trim)" opacity="0.7" />

      {/* ----------------------------------------------- wall standoffs */}
      <rect x="92" y="312" width="18" height="14" rx="4" fill="var(--v-trim)" />
      <rect x="190" y="312" width="18" height="14" rx="4" fill="var(--v-trim)" />
    </svg>
  );
}
