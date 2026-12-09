import { useId } from 'react'
import type { ModelKind } from '../../types'

export type ArtVariant = 'hero' | 'side' | 'detail' | 'blueprint'

interface Props {
  kind: ModelKind
  accent?: string
  variant?: ArtVariant
  /** scene = richer backdrop used for category cards */
  scene?: boolean
  className?: string
  title?: string
}

/** Stylised procedural SVG illustration of a product silhouette on a glowing exhibition platform. */
export default function ProductArt({ kind, accent = '#aaa0d5', variant = 'hero', scene = false, className = '', title }: Props) {
  const uid = useId().replace(/:/g, '')
  const id = (n: string) => `${n}-${uid}`
  const bodyFill = `url(#${id('body')})`
  const glass = `url(#${id('glass')})`
  const glowFilter = `url(#${id('glow')})`

  const transform =
    variant === 'side' ? 'translate(400 0) scale(-1 1)'
    : variant === 'detail' ? 'translate(-140 -105) scale(1.7)'
    : undefined
  const bpFilter = variant === 'blueprint' ? 'saturate(0) brightness(1.5) contrast(1.1)' : undefined

  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={title ?? `${kind} illustration`} className={`block h-full w-full ${className}`} preserveAspectRatio="xMidYMid slice">
      <defs>
        <radialGradient id={id('bg')} cx="50%" cy="55%" r="75%">
          <stop offset="0" stopColor={accent} stopOpacity={0.34} />
          <stop offset="0.55" stopColor="#252344" stopOpacity={0.92} />
          <stop offset="1" stopColor="#17152f" />
        </radialGradient>
        <linearGradient id={id('body')} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#e9f1ff" />
          <stop offset="0.45" stopColor="#8ea6d6" />
          <stop offset="1" stopColor="#2a3a66" />
        </linearGradient>
        <linearGradient id={id('glass')} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0b1a3d" />
          <stop offset="1" stopColor={accent} stopOpacity={0.75} />
        </linearGradient>
        <linearGradient id={id('metal')} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#c8d6f5" />
          <stop offset="1" stopColor="#4a5f94" />
        </linearGradient>
        <radialGradient id={id('floor')} cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor={accent} stopOpacity={0.55} />
          <stop offset="1" stopColor={accent} stopOpacity={0} />
        </radialGradient>
        <filter id={id('glow')} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <rect width="400" height="300" fill={`url(#${id('bg')})`} />
      <Stars scene={scene} />
      {scene && <Skyline accent={accent} />}

      {/* futuristic HUD reticle & corner brackets */}
      <g stroke={accent} strokeOpacity={0.22} fill="none">
        <circle cx="200" cy="148" r="102" strokeDasharray="6 6" strokeWidth="1" />
        <circle cx="200" cy="148" r="126" strokeOpacity={0.1} strokeWidth="1" />
        <path d="M18 28 V16 H30 M370 16 H382 V28 M18 272 V284 H30 M370 284 H382 V272" strokeOpacity={0.35} strokeWidth="1.2" />
      </g>

      {/* exhibition platform */}
      <ellipse cx="200" cy="248" rx="150" ry="26" fill={`url(#${id('floor')})`} />
      <ellipse cx="200" cy="248" rx="118" ry="17" fill="none" stroke={accent} strokeOpacity={0.7} strokeWidth="1.5" />
      <ellipse cx="200" cy="248" rx="80" ry="11" fill="none" stroke={accent} strokeOpacity={0.45} strokeWidth="1" />

      <g transform={transform} style={{ filter: bpFilter }}>
        <Glyph kind={kind} accent={accent} body={bodyFill} glass={glass} metal={`url(#${id('metal')})`} glow={glowFilter} />
      </g>

      {variant === 'blueprint' && (
        <g stroke={accent} strokeOpacity={0.25} strokeWidth="0.6">
          {Array.from({ length: 11 }, (_, i) => <line key={`v${i}`} x1={i * 40} y1="0" x2={i * 40} y2="300" />)}
          {Array.from({ length: 8 }, (_, i) => <line key={`h${i}`} x1="0" y1={i * 40} x2="400" y2={i * 40} />)}
        </g>
      )}
    </svg>
  )
}

function Stars({ scene }: { scene: boolean }) {
  const pts = [[30, 30], [92, 62], [150, 24], [248, 40], [320, 22], [368, 74], [60, 120], [350, 140], [20, 190], [384, 210]]
  return (
    <g fill="#fff" opacity={scene ? 0.5 : 0.7}>
      {pts.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 1.4 : 0.9} opacity={0.4 + (i % 4) * 0.15} />)}
    </g>
  )
}

function Skyline({ accent }: { accent: string }) {
  const bars = [[10, 150, 26], [40, 120, 20], [64, 160, 30], [320, 130, 24], [348, 100, 22], [374, 150, 26], [290, 170, 24]]
  return (
    <g opacity="0.55">
      {bars.map(([x, y, w], i) => (
        <g key={i}>
          <rect x={x} y={y} width={w} height={248 - y} fill="#0c1d44" stroke={accent} strokeOpacity="0.35" />
          {[0, 1, 2, 3].map((r) => <rect key={r} x={x + 4} y={y + 8 + r * 16} width={w - 8} height="3" fill={accent} opacity="0.5" />)}
        </g>
      ))}
    </g>
  )
}

interface GlyphProps { kind: ModelKind; accent: string; body: string; glass: string; metal: string; glow: string }

function Glyph({ kind, accent, body, glass, metal, glow }: GlyphProps) {
  switch (kind) {
    case 'aircar':
      return (
        <g>
          <ellipse cx="205" cy="212" rx="120" ry="10" fill={accent} opacity="0.3" />
          <path d="M150 168 L96 214 L226 176Z" fill={metal} opacity="0.9" />
          <path d="M56 176 C66 146 118 130 170 126 L250 122 C302 122 338 144 348 170 C338 184 302 188 250 188 L112 188 C80 188 58 184 56 176Z" fill={body} />
          <path d="M148 128 C176 98 232 94 266 124Z" fill={glass} />
          <path d="M76 170 H332" stroke={accent} strokeWidth="2.5" filter={glow} />
          <ellipse cx="118" cy="194" rx="28" ry="7" fill={accent} filter={glow} />
          <ellipse cx="290" cy="194" rx="28" ry="7" fill={accent} filter={glow} />
          <path d="M330 168 L346 170" stroke="#fff" strokeWidth="3" strokeLinecap="round" />
        </g>
      )
    case 'maglev':
      return (
        <g>
          <rect x="30" y="206" width="340" height="8" rx="4" fill="#1a2c5a" />
          <rect x="30" y="206" width="340" height="2.5" fill={accent} filter={glow} />
          <path d="M44 186 C44 140 90 118 160 116 L280 116 C336 118 372 150 372 186 L372 196 L44 196Z" fill={body} />
          <path d="M70 156 H300 C326 156 346 164 356 176 H70Z" fill={glass} />
          {[96, 140, 184, 228, 272].map((x) => <rect key={x} x={x} y="160" width="30" height="12" rx="3" fill={accent} opacity="0.55" />)}
          <path d="M46 190 H370" stroke={accent} strokeWidth="2" filter={glow} />
        </g>
      )
    case 'hoverbike':
      return (
        <g>
          <ellipse cx="120" cy="206" rx="46" ry="9" fill={accent} filter={glow} opacity="0.85" />
          <ellipse cx="290" cy="206" rx="46" ry="9" fill={accent} filter={glow} opacity="0.85" />
          <path d="M90 188 L150 134 L250 128 L330 176 L300 194 L120 196Z" fill={body} />
          <path d="M160 134 C180 108 222 106 246 128Z" fill={glass} />
          <path d="M250 128 L290 96 L306 100 L276 134Z" fill={metal} />
          <rect x="280" y="90" width="34" height="8" rx="4" fill={metal} />
          <path d="M104 188 L322 178" stroke={accent} strokeWidth="2.5" filter={glow} />
          <circle cx="120" cy="196" r="20" fill="#0b1a3d" stroke={accent} strokeWidth="2" />
          <circle cx="290" cy="196" r="20" fill="#0b1a3d" stroke={accent} strokeWidth="2" />
        </g>
      )
    case 'house':
      return (
        <g>
          <rect x="74" y="168" width="250" height="68" rx="3" fill={body} />
          <rect x="118" y="106" width="170" height="64" rx="3" fill={metal} />
          <rect x="108" y="98" width="190" height="10" rx="2" fill="#1a2c5a" />
          <rect x="66" y="160" width="266" height="10" rx="2" fill="#1a2c5a" />
          <rect x="128" y="118" width="70" height="42" fill={glass} />
          <rect x="210" y="118" width="68" height="42" fill={accent} opacity="0.55" filter={glow} />
          <rect x="88" y="182" width="120" height="44" fill={accent} opacity="0.5" filter={glow} />
          <rect x="226" y="182" width="84" height="44" fill={glass} />
          <path d="M120 98 L170 80 L270 80 L298 98Z" fill="#12306a" />
          <circle cx="52" cy="206" r="18" fill="#12512f" opacity="0.8" />
          <circle cx="352" cy="212" r="14" fill="#12512f" opacity="0.8" />
        </g>
      )
    case 'turbine':
      return (
        <g>
          <path d="M194 232 L200 96 L206 232Z" fill={metal} />
          <circle cx="200" cy="96" r="9" fill={body} />
          <g stroke={body} strokeWidth="9" strokeLinecap="round" filter={glow}>
            <line x1="200" y1="96" x2="200" y2="20" />
            <line x1="200" y1="96" x2="266" y2="134" />
            <line x1="200" y1="96" x2="134" y2="134" />
          </g>
          <g stroke={accent} strokeWidth="2" opacity="0.9">
            <line x1="200" y1="96" x2="200" y2="22" />
            <line x1="200" y1="96" x2="264" y2="133" />
            <line x1="200" y1="96" x2="136" y2="133" />
          </g>
          <path d="M290 232 L294 160 L298 232Z" fill={metal} opacity="0.7" />
          <g stroke={body} strokeWidth="5" strokeLinecap="round" opacity="0.8">
            <line x1="294" y1="160" x2="294" y2="118" /><line x1="294" y1="160" x2="330" y2="180" /><line x1="294" y1="160" x2="258" y2="180" />
          </g>
        </g>
      )
    case 'halo':
      return (
        <g>
          <ellipse cx="200" cy="150" rx="116" ry="58" fill="none" stroke={body} strokeWidth="14" />
          <ellipse cx="200" cy="150" rx="116" ry="58" fill="none" stroke={accent} strokeWidth="2" filter={glow} />
          <path d="M120 150 C130 200 270 200 280 150 C270 176 130 176 120 150Z" fill={glass} stroke={accent} strokeWidth="1.5" />
          {[[104, 140], [150, 98], [250, 98], [296, 140], [200, 92]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="6" fill={accent} filter={glow} />
          ))}
        </g>
      )
    case 'exo':
      return (
        <g>
          <circle cx="200" cy="66" r="22" fill={body} />
          <rect x="158" y="92" width="84" height="84" rx="22" fill={body} />
          <circle cx="200" cy="130" r="14" fill={accent} filter={glow} />
          <circle cx="146" cy="104" r="16" fill={metal} /><circle cx="254" cy="104" r="16" fill={metal} />
          <rect x="128" y="112" width="18" height="70" rx="9" fill={body} /><rect x="254" y="112" width="18" height="70" rx="9" fill={body} />
          <rect x="164" y="178" width="30" height="62" rx="12" fill={body} /><rect x="206" y="178" width="30" height="62" rx="12" fill={body} />
          {[[137, 186], [263, 186], [179, 214], [221, 214]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill={accent} filter={glow} />)}
        </g>
      )
    case 'robot':
      return (
        <g>
          <rect x="164" y="48" width="72" height="58" rx="24" fill={body} />
          <rect x="174" y="62" width="52" height="24" rx="12" fill={glass} />
          <circle cx="188" cy="74" r="4" fill={accent} filter={glow} /><circle cx="212" cy="74" r="4" fill={accent} filter={glow} />
          <rect x="150" y="112" width="100" height="78" rx="26" fill={body} />
          <circle cx="200" cy="150" r="12" fill={accent} filter={glow} />
          <rect x="108" y="116" width="32" height="80" rx="16" fill={metal} /><rect x="260" y="116" width="32" height="80" rx="16" fill={metal} />
          <rect x="164" y="194" width="28" height="48" rx="12" fill={body} /><rect x="208" y="194" width="28" height="48" rx="12" fill={body} />
        </g>
      )
    case 'arm':
      return (
        <g>
          <rect x="130" y="222" width="140" height="20" rx="8" fill={metal} />
          <rect x="176" y="168" width="48" height="60" rx="10" fill={body} />
          <circle cx="200" cy="168" r="20" fill={accent} filter={glow} />
          <path d="M190 164 L130 96 L152 80 L214 150Z" fill={body} />
          <circle cx="142" cy="88" r="16" fill={metal} stroke={accent} strokeWidth="2" />
          <path d="M142 80 L196 52 L206 70 L156 100Z" fill={body} />
          <circle cx="202" cy="60" r="12" fill={accent} filter={glow} />
          <path d="M210 56 L260 54 M260 54 L274 44 M260 54 L274 64" stroke={metal} strokeWidth="6" strokeLinecap="round" fill="none" />
        </g>
      )
    case 'satellite':
      return (
        <g>
          <rect x="172" y="108" width="56" height="72" rx="8" fill={body} />
          <rect x="182" y="120" width="36" height="24" fill={glass} />
          <rect x="24" y="118" width="130" height="52" fill="#0d2a66" stroke={accent} strokeWidth="1.5" />
          <rect x="246" y="118" width="130" height="52" fill="#0d2a66" stroke={accent} strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((i) => (<g key={i}><line x1={50 + i * 26} y1="118" x2={50 + i * 26} y2="170" stroke={accent} strokeOpacity="0.55" /><line x1={272 + i * 26} y1="118" x2={272 + i * 26} y2="170" stroke={accent} strokeOpacity="0.55" /></g>))}
          <line x1="154" y1="144" x2="172" y2="144" stroke={metal} strokeWidth="5" /><line x1="228" y1="144" x2="246" y2="144" stroke={metal} strokeWidth="5" />
          <path d="M176 108 L200 76 L224 108Z" fill={metal} />
          <circle cx="200" cy="72" r="6" fill={accent} filter={glow} />
          <circle cx="200" cy="190" r="6" fill={accent} filter={glow} />
        </g>
      )
    case 'capsule':
      return (
        <g transform="rotate(-24 200 150)">
          <rect x="140" y="92" width="120" height="116" rx="58" fill="#0b1a3d" stroke={body} strokeWidth="4" />
          <rect x="150" y="136" width="100" height="62" rx="31" fill={accent} opacity="0.75" filter={glow} />
          <path d="M162 120 C190 100 214 140 238 112" stroke="#fff" strokeOpacity="0.8" strokeWidth="2.5" fill="none" />
          <path d="M162 148 C190 128 214 168 238 140" stroke="#fff" strokeOpacity="0.5" strokeWidth="2.5" fill="none" />
          <rect x="172" y="82" width="56" height="16" rx="8" fill={metal} />
        </g>
      )
    case 'orb':
    default:
      return (
        <g>
          <circle cx="200" cy="146" r="56" fill={glass} stroke={body} strokeWidth="3" />
          <circle cx="200" cy="146" r="22" fill={accent} filter={glow} />
          <ellipse cx="200" cy="146" rx="104" ry="26" fill="none" stroke={accent} strokeWidth="3" filter={glow} transform="rotate(-18 200 146)" />
          <ellipse cx="200" cy="146" rx="86" ry="20" fill="none" stroke={body} strokeWidth="3" transform="rotate(24 200 146)" />
        </g>
      )
  }
}
