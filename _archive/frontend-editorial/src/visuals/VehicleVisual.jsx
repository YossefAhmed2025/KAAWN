import { useId } from 'react';
import styles from './visual.module.css';

/**
 * EON-X - electric performance vehicle, side profile.
 *
 * The body is one continuous path so the silhouette stays clean at any size;
 * wheel arches are drawn as cut-outs over it rather than as part of the outline.
 */
export function VehicleVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const body = `body-${uid}`;
  const glass = `glass-${uid}`;
  const shadow = `shadow-${uid}`;

  const wheels = [
    { cx: 126, cy: 196 },
    { cx: 354, cy: 196 },
  ];

  return (
    <svg
      viewBox="0 0 480 260"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="EON-X electric performance vehicle"
    >
      <defs>
        <linearGradient id={body} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="46%" stopColor="var(--v-shell)" />
          <stop offset="100%" stopColor="var(--v-shell-deep)" />
        </linearGradient>
        <linearGradient id={glass} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0%" stopColor="var(--v-glass)" />
          <stop offset="100%" stopColor="var(--v-dark-deep)" />
        </linearGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--v-shadow)" />
          <stop offset="100%" stopColor="var(--v-shadow)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="240" cy="236" rx="190" ry="15" fill={`url(#${shadow})`} />

      {/* ------------------------------------------------------- body */}
      <path
        d="M36 186c0-20 10-32 30-37l62-15c22-26 54-40 100-40 48 0 84 15 110 42l66 14c22 5 34 17 36 36l1 11c1 9-5 15-15 15H50c-9 0-14-5-14-14Z"
        fill={`url(#${body})`}
      />
      {/* roofline highlight */}
      <path
        d="M132 134c22-25 52-38 96-38 46 0 80 14 106 41"
        fill="none"
        stroke="var(--v-shell-light)"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.75"
      />
      {/* shoulder crease - the line that gives the body its stance */}
      <path
        d="M52 172c54-9 112-13 190-13 72 0 128 4 182 12"
        fill="none"
        stroke="var(--v-line)"
        strokeWidth="1.5"
      />

      {/* ------------------------------------------------ greenhouse */}
      <path
        d="M146 136c20-22 48-33 86-33 40 0 70 12 92 35Z"
        fill={`url(#${glass})`}
      />
      <path
        d="M146 136c20-22 48-33 86-33 40 0 70 12 92 35"
        fill="none"
        stroke="var(--v-trim)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* B-pillar */}
      <path d="M236 103v33" stroke="var(--v-shell)" strokeWidth="3" opacity="0.5" />

      {/* -------------------------------------------------- door seam */}
      <path
        d="M242 160v38"
        stroke="var(--v-line)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* flush door handle */}
      <rect x="252" y="168" width="26" height="5" rx="2.5" fill="var(--v-trim)" opacity="0.8" />

      {/* -------------------------------------------- front light bar */}
      <path
        d="M38 172h26a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H37Z"
        fill="var(--v-accent)"
      />
      {/* rear light */}
      <rect x="414" y="172" width="24" height="7" rx="3.5" fill="var(--v-accent)" opacity="0.8" />
      {/* charge port */}
      <circle cx="400" cy="160" r="5" fill="var(--v-trim)" />

      {/* ------------------------------------------------- wheel wells */}
      {wheels.map((wheel) => (
        <g key={wheel.cx}>
          <circle cx={wheel.cx} cy={wheel.cy} r="48" fill="var(--v-shell-deep)" />
          <circle cx={wheel.cx} cy={wheel.cy} r="42" fill="var(--v-dark-deep)" />
          <circle
            cx={wheel.cx}
            cy={wheel.cy}
            r="24"
            fill="var(--v-shell)"
            stroke="var(--v-trim)"
            strokeWidth="1"
          />
          <circle cx={wheel.cx} cy={wheel.cy} r="7" fill="var(--v-trim)" />
          {/* five-spoke suggestion */}
          {[0, 72, 144, 216, 288].map((angle) => (
            <rect
              key={angle}
              x={wheel.cx - 2}
              y={wheel.cy - 22}
              width="4"
              height="15"
              rx="2"
              fill="var(--v-trim)"
              opacity="0.55"
              transform={`rotate(${angle} ${wheel.cx} ${wheel.cy})`}
            />
          ))}
        </g>
      ))}
    </svg>
  );
}
