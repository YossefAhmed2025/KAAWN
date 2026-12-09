import { Box, Compass, Gem, ShieldCheck } from 'lucide-react'

const features = [
  { icon: ShieldCheck, title: 'Secure Experience', text: 'Private by design — your cart and orders stay on your device.' },
  { icon: Box, title: 'Interactive 3D', text: 'Rotate, zoom and inspect real-time 3D exhibits.' },
  { icon: Gem, title: 'Premium Innovations', text: 'Curated inventions from the frontier of technology.' },
  { icon: Compass, title: 'Discover the Future', text: 'Seven collections charting where the world is heading.' },
]

export default function Features() {
  return (
    <section className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6" aria-label="Platform advantages">
      <div className="glass glow-border grid gap-px overflow-hidden rounded-3xl sm:grid-cols-2 lg:grid-cols-4">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="group flex items-start gap-4 p-6 transition hover:bg-brand/10">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-line bg-brand/10 text-neon transition group-hover:shadow-[0_0_20px_rgba(0,229,255,.4)]"><Icon size={22} /></span>
            <div><h3 className="font-display font-semibold">{title}</h3><p className="mt-1 text-sm text-muted">{text}</p></div>
          </div>
        ))}
      </div>
    </section>
  )
}
