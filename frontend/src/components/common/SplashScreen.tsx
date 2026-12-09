import { useEffect, useState } from 'react'
import { LogoMark } from './Logo'
import { useTheme } from '../../store'

export default function SplashScreen() {
  const theme = useTheme((s) => s.theme)
  const isLight = theme === 'light'
  const [leaving, setLeaving] = useState(false)
  const [done, setDone] = useState(
    () => typeof window !== 'undefined' && Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches),
  )
  const [progress, setProgress] = useState(14)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return

    const t1 = window.setTimeout(() => setProgress(70), 200)
    const t2 = window.setTimeout(() => setProgress(100), 740)
    const t3 = window.setTimeout(() => setLeaving(true), 1250)
    const t4 = window.setTimeout(() => setDone(true), 1700)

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
    window.setTimeout(() => setDone(true), 320)
  }

  return (
    <div
      role="dialog"
      aria-label="KAWN loading screen"
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 transition-all duration-500 ${
        isLight ? 'bg-[#DBDBDB]' : 'bg-[#17152F]'
      } ${leaving ? 'pointer-events-none scale-105 opacity-0' : 'opacity-100'}`}
    >
      {/* Ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: isLight
            ? 'radial-gradient(640px 420px at 50% 45%, rgba(155, 138, 230, 0.22), transparent 65%), radial-gradient(480px 320px at 55% 55%, rgba(212, 216, 232, 0.4), transparent 70%)'
            : 'radial-gradient(640px 420px at 50% 45%, rgba(212, 216, 232, 0.2), transparent 65%), radial-gradient(480px 320px at 55% 55%, rgba(155, 138, 230, 0.18), transparent 70%)',
        }}
      />

      {/* Orbital emblem */}
      <div className="relative mb-8 grid h-36 w-36 place-items-center">
        <span
          className={`absolute inset-0 animate-[spin_10s_linear_infinite] rounded-full border ${
            isLight
              ? 'border-[#5E5299]/25 border-t-[#5E5299]'
              : 'border-[#D4D8E8]/30 border-t-[#EEF0F8]'
          }`}
        />
        <span
          className={`absolute inset-3 animate-[spin_6s_linear_infinite_reverse] rounded-full border ${
            isLight
              ? 'border-[#9B8AE6]/35 border-b-[#5E5299]'
              : 'border-[#9B8AE6]/40 border-b-[#EEF0F8]'
          }`}
        />
        <span
          className={`absolute inset-6 rounded-full border backdrop-blur-md ${
            isLight
              ? 'border-[#5E5299]/20 bg-white/85 shadow-[0_0_40px_rgba(94,82,153,0.16)]'
              : 'border-[#D4D8E8]/20 bg-[#242144]/80 shadow-[0_0_44px_rgba(212,216,232,0.25)]'
          }`}
        />
        <LogoMark size={48} className="relative" />
      </div>

      <p className={`font-tech text-sm tracking-[0.34em] ${isLight ? 'text-[#17152F]' : 'text-[#F8F9FC]'}`}>
        K A W N
      </p>
      <p className={`mt-2 text-xs tracking-[0.2em] uppercase ${isLight ? 'text-[#555174]' : 'text-[#B8B5D1]'}`}>
        Digital Exhibition
      </p>

      <div className={`mt-7 h-1 w-52 overflow-hidden rounded-full ${isLight ? 'bg-[#DFDCEF]' : 'bg-[#242144]'}`}>
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            isLight
              ? 'bg-gradient-to-r from-[#483D82] via-[#6B58B8] to-[#9B8AE6]'
              : 'bg-gradient-to-r from-[#9B8AE6] via-[#E4E7F4] to-[#FFFFFF]'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      <button
        type="button"
        onClick={dismiss}
        className={`mt-6 text-xs transition ${
          isLight ? 'text-[#555174] hover:text-[#17152F]' : 'text-[#B8B5D1] hover:text-[#F8F9FC]'
        }`}
      >
        Skip intro
      </button>
    </div>
  )
}
