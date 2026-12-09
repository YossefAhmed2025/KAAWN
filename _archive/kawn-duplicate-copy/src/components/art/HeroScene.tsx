import { useMemo } from 'react'
import { useTheme } from '../../store'

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function Flyer({ x, y, s = 1, flip = false }: { x: number; y: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-34 4 C-30-6-6-12 14-12 C30-12 40-4 44 2 C38 8 20 10-4 10 C-20 10-32 8-34 4Z" fill="#cfdcff" />
      <path d="M-4-10 C4-22 22-22 30-10Z" fill="#14306e" />
      <path d="M-30 6 H40" stroke="#00e5ff" strokeWidth="2" />
      <ellipse cx="-24" cy="14" rx="9" ry="2.5" fill="#00e5ff" opacity="0.9" />
      <ellipse cx="22" cy="14" rx="9" ry="2.5" fill="#00e5ff" opacity="0.9" />
    </g>
  )
}

/** Procedural futuristic city hero artwork: planet, skyline, glowing atrium and flying vehicles. */
export default function HeroScene({ className = '' }: { className?: string }) {
  const light = useTheme((s) => s.theme) === 'light'
  const towers = useMemo(() => {
    const r = rng(2050)
    const out: { x: number; w: number; h: number; wins: { x: number; y: number; on: boolean }[] }[] = []
    let x = 330
    while (x < 900) {
      const w = 16 + r() * 28
      const h = 70 + r() * 240 * (1 - Math.abs(x - 600) / 700)
      const wins: { x: number; y: number; on: boolean }[] = []
      for (let yy = 8; yy < h - 6; yy += 10) wins.push({ x: 4 + r() * (w - 12), y: yy, on: r() > 0.35 })
      out.push({ x, w, h, wins })
      x += w + 3 + r() * 6
    }
    return out
  }, [])

  return (
    <svg viewBox="0 0 900 560" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" className={`block h-full w-full ${className}`}>
      <defs>
        <linearGradient id="hs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light ? '#e4eeff' : '#030817'} />
          <stop offset="0.55" stopColor={light ? '#cfe1ff' : '#0a1e55'} />
          <stop offset="1" stopColor={light ? '#9bc0ff' : '#1b4aa8'} />
        </linearGradient>
        <radialGradient id="hs-planet" cx="35%" cy="30%" r="80%">
          <stop offset="0" stopColor={light ? '#ffffff' : '#8fb8ff'} />
          <stop offset="0.45" stopColor={light ? '#7fb2ff' : '#3a63d0'} />
          <stop offset="1" stopColor={light ? '#3c73dc' : '#0b1a55'} />
        </radialGradient>
        <radialGradient id="hs-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0.7" stopColor="#4aa0ff" stopOpacity={light ? '0.3' : '0.5'} /><stop offset="1" stopColor="#4aa0ff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hs-water" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light ? '#7fb0ff' : '#1a4ab0'} stopOpacity="0.8" /><stop offset="1" stopColor={light ? '#eef4ff' : '#030817'} />
        </linearGradient>
        <linearGradient id="hs-tower" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={light ? '#5a88d8' : '#173a86'} /><stop offset="1" stopColor={light ? '#2f59a8' : '#0a1b46'} />
        </linearGradient>
        <filter id="hs-blur"><feGaussianBlur stdDeviation="6" /></filter>
      </defs>

      <rect width="900" height="560" fill="url(#hs-sky)" />
      {!light && Array.from({ length: 60 }, (_, i) => {
        const r = rng(i + 7)
        return <circle key={i} cx={r() * 900} cy={r() * 300} r={0.5 + r() * 1.2} fill="#fff" opacity={0.25 + r() * 0.6} />
      })}

      {/* planet */}
      <circle cx="640" cy="170" r="190" fill="url(#hs-halo)" />
      <circle cx="640" cy="170" r="150" fill="url(#hs-planet)" />
      <path d="M520 120 C580 150 700 110 780 150 M500 190 C600 220 700 170 790 210" stroke="#bcd4ff" strokeOpacity="0.2" strokeWidth="8" fill="none" />

      {/* skyline */}
      <g transform="translate(0 440)">
        {towers.map((t, i) => (
          <g key={i} transform={`translate(${t.x} ${-t.h})`}>
            <rect width={t.w} height={t.h} fill="url(#hs-tower)" stroke="#4aa0ff" strokeOpacity="0.4" />
            {t.wins.map((w, j) => <rect key={j} x={w.x} y={w.y} width="3" height="2" fill={w.on ? '#7fe7ff' : '#1b3a7a'} opacity={w.on ? 0.9 : 0.5} />)}
            {i % 4 === 0 && <line x1={t.w / 2} y1="0" x2={t.w / 2} y2="-26" stroke="#00e5ff" strokeWidth="1.5" />}
          </g>
        ))}
      </g>

      {/* glowing atrium + bridge */}
      <g transform="translate(120 0)">
        <path d="M80 440 C80 380 190 350 300 352 C420 354 520 380 560 440Z" fill="#0f2a66" stroke="#00c8ff" strokeOpacity="0.8" strokeWidth="2" />
        <path d="M110 440 C112 396 200 372 300 374 C400 376 480 398 520 440Z" fill="#7fe7ff" opacity="0.18" />
        {Array.from({ length: 14 }, (_, i) => <line key={i} x1={110 + i * 30} y1={440} x2={140 + i * 25} y2={376 + Math.abs(7 - i) * 3} stroke="#00e5ff" strokeOpacity="0.5" />)}
        <rect x="0" y="440" width="700" height="10" fill="#0a1d4d" stroke="#00c8ff" strokeOpacity="0.6" />
        {Array.from({ length: 12 }, (_, i) => <rect key={i} x={20 + i * 56} y="450" width="6" height="30" fill="#0a1d4d" />)}
      </g>

      {/* water */}
      <rect y="480" width="900" height="80" fill="url(#hs-water)" />
      <g opacity="0.55" filter="url(#hs-blur)">
        <rect x="330" y="486" width="560" height="14" fill="#00c8ff" opacity="0.3" />
        <rect x="420" y="504" width="360" height="10" fill="#4aa0ff" opacity="0.3" />
      </g>

      {/* flying vehicles */}
      <Flyer x={560} y={250} s={1.4} />
      <Flyer x={290} y={150} s={0.8} flip />
      <Flyer x={780} y={330} s={0.7} />
    </svg>
  )
}
