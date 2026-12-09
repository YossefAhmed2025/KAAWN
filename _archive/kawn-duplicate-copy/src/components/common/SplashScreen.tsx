import { useEffect, useState } from 'react'

export default function SplashScreen() {
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  )
  const [progress, setProgress] = useState(12)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const t1 = window.setTimeout(() => setProgress(68), 220)
    const t2 = window.setTimeout(() => setProgress(100), 780)
    const t3 = window.setTimeout(() => setLeaving(true), 1350)
    const t4 = window.setTimeout(() => setDone(true), 1850)

    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
      window.clearTimeout(t4)
    }
  }, [])

  if (done) return null

  const dismiss = () => {
    setLeaving(true)
    window.setTimeout(() => setDone(true), 350)
  }

  return (
    <div
      role="dialog"
      aria-label="KAWN loading screen"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-bg px-6 transition-all duration-500 ${
        leaving ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'
      }`}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(640px 420px at 50% 45%, rgba(22, 119, 255, 0.22), transparent 65%), radial-gradient(480px 320px at 55% 55%, rgba(104, 59, 255, 0.16), transparent 70%)',
        }}
      />

      {/* Orbital emblem */}
      <div className="relative mb-8 grid h-36 w-36 place-items-center">
        <span className="absolute inset-0 animate-[spin_10s_linear_infinite] rounded-full border border-electric/35 border-t-neon" />
        <span className="absolute inset-3 animate-[spin_6s_linear_infinite_reverse] rounded-full border border-violet/40 border-b-electric" />
        <span className="absolute inset-6 rounded-full border border-line bg-card/70 shadow-[0_0_40px_rgba(0,200,255,0.25)] backdrop-blur-md" />
        <svg viewBox="0 0 64 64" className="relative h-12 w-12" aria-hidden="true">
          <defs>
            <linearGradient id="splash-logo" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00e5ff" />
              <stop offset="100%" stopColor="#683bff" />
            </linearGradient>
          </defs>
          <polygon points="32,4 58,19 58,45 32,60 6,45 6,19" fill="none" stroke="url(#splash-logo)" strokeWidth="3" />
          <path d="M22 20 V44 M22 32 L40 20 M27 30 L42 44" fill="none" stroke="url(#splash-logo)" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>

      <h1 className="font-tech text-4xl font-bold tracking-[0.28em] text-gradient sm:text-5xl">KAWN</h1>
      <p className="tech-label mt-3 text-center text-xs text-muted sm:text-sm">A Gateway to the Future</p>

      {/* Progress bar */}
      <div className="mt-8 w-full max-w-xs">
        <div className="h-1.5 overflow-hidden rounded-full bg-line">
          <div
            className="h-full rounded-full bg-gradient-to-r from-electric via-brand to-violet transition-all duration-700 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-[11px] font-medium tracking-wider text-muted">
          <span>INITIALIZING EXHIBITION</span>
          <span>{progress}%</span>
        </div>
      </div>

      <button
        type="button"
        onClick={dismiss}
        className="mt-8 rounded-full border border-line px-4 py-1.5 text-xs font-medium text-muted transition hover:border-neon hover:text-white"
      >
        Skip
      </button>
    </div>
  )
}
