import { Link } from 'react-router-dom'
import Logo from '../common/Logo'
import { categories } from '../../data/categories'

const YEAR = new Date().getFullYear()

export default function Footer() {
  return (
    <footer id="contact" className="relative bg-bg2/40 backdrop-blur-md">
      <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
        <div className="kawn-section-divider" />
      </div>
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            KAWN is a futuristic digital exhibition of tomorrow’s innovations — intelligent machines,
            autonomous mobility, and clean energy systems.
          </p>
          <div className="mt-5 space-y-1 text-xs text-muted">
            <p>hello@kawn.exhibition · +20 000 000 0000</p>
            <p>Cairo · Open daily, 10:00 — 22:00</p>
          </div>
        </div>
        <div>
          <h3 className="tech-label mb-4 text-xs text-neon">Explore</h3>
          <ul className="space-y-2.5 text-sm text-muted">
            <li><Link className="transition hover:text-white" to="/products">Explore Exhibits</Link></li>
            <li><Link className="transition hover:text-white" to="/categories">Collections</Link></li>
            <li><Link className="transition hover:text-white" to="/exhibition">3D Exhibition</Link></li>
            <li><Link className="transition hover:text-white" to="/dashboard">Dashboard</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="tech-label mb-4 text-xs text-neon">Collections</h3>
          <ul className="space-y-2.5 text-sm text-muted">
            {categories.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link className="transition hover:text-white" to={`/category/${c.slug}`}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {YEAR} KAWN · Digital Exhibition — demo experience, no real payments processed.
      </div>
    </footer>
  )
}
