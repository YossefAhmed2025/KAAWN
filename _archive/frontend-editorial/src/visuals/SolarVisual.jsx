import { useId } from 'react';
import styles from './visual.module.css';

/**
 * SOL-01 - dual-axis tracking solar array.
 *
 * The panel is drawn as a skewed quad to read as a tilted plane, with the cell
 * grid built by interpolating between the quad's edges so the lines converge
 * correctly instead of staying parallel.
 */
export function SolarVisual({ onDark = false, className = '' }) {
  const uid = useId().replace(/:/g, '');
  const panel = `panel-${uid}`;
  const shell = `shell-${uid}`;
  const shadow = `shadow-${uid}`;

  // Panel corners: top-left, top-right, bottom-right, bottom-left.
  const tl = [96, 44];
  const tr = [300, 76];
  const br = [268, 176];
  const bl = [40, 138];

  const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  // 5 interior verticals, 3 interior horizontals.
  const verticals = Array.from({ length: 5 }, (_, i) => {
    const t = (i + 1) / 6;
    return [lerp(tl, tr, t), lerp(bl, br, t)];
  });
  const horizontals = Array.from({ length: 3 }, (_, i) => {
    const t = (i + 1) / 4;
    return [lerp(tl, bl, t), lerp(tr, br, t)];
  });

  return (
    <svg
      viewBox="0 0 340 300"
      className={`${styles.visual} ${onDark ? styles.onDark : ''} ${className}`}
      role="img"
      aria-label="SOL-01 tracking solar energy system"
    >
      <defs>
        <linearGradient id={panel} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="var(--v-glass)" />
          <stop offset="50%" stopColor="var(--v-dark)" />
          <stop offset="100%" stopColor="var(--v-dark-deep)" />
        </linearGradient>
        <linearGradient id={shell} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--v-shell-light)" />
          <stop offset="100%" stopColor="var(--v-shell-deep)" />
        </linearGradient>
        <radialGradient id={shadow} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--v-shadow)" />
          <stop offset="100%" stopColor="var(--v-shadow)" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="166" cy="276" rx="104" ry="13" fill={`url(#${shadow})`} />

      {/*
        No sun arc here. An orange arc floating off the top corner of the panel
        reads as a stray mark rather than a sun - it detaches from the product
        silhouette at card size. The accent lives on the controller LED below,
        attached to the hardware, like every other visual in this set.
      */}

      {/* ------------------------------------------------------- mast */}
      <rect x="150" y="150" width="12" height="84" rx="6" fill="var(--v-trim)" />
      <path
        d="M126 232h60a10 10 0 0 1 10 10v6a6 6 0 0 1-6 6h-68a6 6 0 0 1-6-6v-6a10 10 0 0 1 10-10Z"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      {/* tilt actuator */}
      <circle
        cx="156"
        cy="152"
        r="13"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <circle cx="156" cy="152" r="4.5" fill="var(--v-trim)" />
      <path d="M156 152l-28-18" stroke="var(--v-trim)" strokeWidth="5" strokeLinecap="round" />

      {/* ------------------------------------------------------ panel */}
      <path
        d={`M${tl[0]} ${tl[1]}L${tr[0]} ${tr[1]}L${br[0]} ${br[1]}L${bl[0]} ${bl[1]}Z`}
        fill={`url(#${panel})`}
      />
      {/* cell grid */}
      <g stroke="var(--v-shell)" strokeWidth="0.9" opacity="0.28">
        {verticals.map(([a, b], i) => (
          <line key={`v${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}
        {horizontals.map(([a, b], i) => (
          <line key={`h${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />
        ))}
      </g>
      {/* frame */}
      <path
        d={`M${tl[0]} ${tl[1]}L${tr[0]} ${tr[1]}L${br[0]} ${br[1]}L${bl[0]} ${bl[1]}Z`}
        fill="none"
        stroke="var(--v-trim)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {/* specular sweep across the glass */}
      <path
        d={`M${lerp(tl, tr, 0.1)[0]} ${lerp(tl, tr, 0.1)[1]}L${lerp(tl, tr, 0.34)[0]} ${
          lerp(tl, tr, 0.34)[1]
        }L${lerp(bl, br, 0.2)[0]} ${lerp(bl, br, 0.2)[1]}L${lerp(bl, br, 0)[0]} ${
          lerp(bl, br, 0)[1]
        }Z`}
        fill="var(--v-shell-light)"
        opacity="0.09"
      />

      {/* ------------------------------------------- inverter / control */}
      <rect
        x="214"
        y="196"
        width="58"
        height="46"
        rx="8"
        fill={`url(#${shell})`}
        stroke="var(--v-line)"
        strokeWidth="1"
      />
      <rect x="224" y="208" width="30" height="4" rx="2" fill="var(--v-trim)" />
      <rect x="224" y="218" width="20" height="4" rx="2" fill="var(--v-trim)" />
      <circle cx="262" cy="232" r="4" fill="var(--v-accent)" />
      {/* cable run to the mast */}
      <path
        d="M214 228c-14 0-22-4-34-4"
        fill="none"
        stroke="var(--v-trim)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
