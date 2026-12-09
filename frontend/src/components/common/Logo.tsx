import { Link } from 'react-router-dom'

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00e5ff" /><stop offset="1" stopColor="#683bff" /></linearGradient>
      </defs>
      <path d="M32 6 54 19v26L32 58 10 45V19z" fill="rgba(22,119,255,.12)" stroke="url(#lg)" strokeWidth="3.5" strokeLinejoin="round" />
      <path d="M24 22v20M24 32l14-10M28 32l12 10" stroke="#fff" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  )
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="KAWN home">
      <LogoMark />
      <span className="font-tech text-lg font-bold tracking-[0.22em] text-white">KAWN</span>
    </Link>
  )
}
