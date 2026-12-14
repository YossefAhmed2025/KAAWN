import { Link } from 'react-router-dom'
import Logo from '../common/Logo'
import { categories } from '../../data/categories'
const YEAR = new Date().getFullYear()
export default function Footer() {
  return (
    <footer className="relative mt-24 border-t border-line bg-bg2/60">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="mt-4 max-w-sm text-sm text-muted">
            KAWN is a digital exhibition of tomorrow’s innovations — a gateway to the future. All products shown are
            demo exhibits.
          </p>
        </div>
        <div>
          <h3 className="tech-label mb-4 text-xs text-neon">Explore</h3>
          <ul className="space-y-2 text-sm text-muted">
            <li>
              <Link className="hover:text-white" to="/categories">
                Categories
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/products">
                All Products
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/exhibition">
                3D Exhibition
              </Link>
            </li>
            <li>
              <Link className="hover:text-white" to="/dashboard">
                Dashboard
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="tech-label mb-4 text-xs text-neon">Collections</h3>
          <ul className="space-y-2 text-sm text-muted">
            {categories.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link className="hover:text-white" to={`/category/${c.slug}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-5 text-center text-xs text-muted">
        © {YEAR} KAWN · Demo experience — no real payments are processed.
      </div>
    </footer>
  )
}
