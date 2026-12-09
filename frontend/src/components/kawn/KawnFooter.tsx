import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { footer, navLinks } from './content'
import { delay, useReveal } from './useReveal'

/**
 * The footer.
 *
 * Deep navy, so the page lands rather than fades out. The wordmark is set
 * oversized and clipped by the bottom edge — the exhibition signing off, and
 * the one place on the page where the brand is allowed to be loud.
 */
export default function KawnFooter() {
  const { ref, cls } = useReveal<HTMLElement>({ threshold: 0.05 })

  return (
    <footer
      id="contact"
      ref={ref}
      className={`k-sec-dark relative scroll-mt-24 overflow-hidden pt-20 ${cls}`}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="grid gap-12 pb-16 lg:grid-cols-[minmax(0,1.3fr)_repeat(3,minmax(0,0.9fr))]">
          <div className="k-reveal" style={delay(0)}>
            <p className="k-display text-3xl tracking-[0.22em]">KAWN</p>
            <p className="k-body mt-5 max-w-xs text-sm">{footer.tagline}</p>

            <ul className="mt-8 flex flex-wrap gap-2">
              {footer.social.map((name) => (
                <li key={name}>
                  <a
                    href="#contact"
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-xs text-white/70 transition-colors duration-300 hover:border-white/35 hover:text-white"
                  >
                    {name}
                    <ArrowUpRight size={12} strokeWidth={1.8} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav className="k-reveal" style={delay(1)} aria-label="Homepage">
            <h2 className="k-label mb-5">Navigate</h2>
            <ul className="flex flex-col gap-3">
              {navLinks.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className="text-sm text-white/65 transition-colors duration-300 hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {footer.columns.map((column, i) => (
            <nav key={column.title} className="k-reveal" style={delay(i + 2)} aria-label={column.title}>
              <h2 className="k-label mb-5">{column.title}</h2>
              <ul className="flex flex-col gap-3">
                {column.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      to={link.href}
                      className="text-sm text-white/65 transition-colors duration-300 hover:text-white"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="k-hairline grid gap-6 py-8 sm:grid-cols-2">
          <div className="k-reveal" style={delay(4)}>
            <h2 className="k-label mb-3">{footer.contact.label}</h2>
            <ul className="flex flex-col gap-1.5">
              {footer.contact.lines.map((line) => (
                <li key={line} className="text-sm text-white/70">
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <p className="k-reveal self-end text-sm text-white/45 sm:text-end" style={delay(5)}>
            © {new Date().getFullYear()} KAWN. A digital exhibition.
          </p>
        </div>
      </div>

      {/* The oversized wordmark, clipped by the bottom edge. */}
      <p
        aria-hidden="true"
        className="k-display pointer-events-none select-none text-center leading-[0.74] tracking-[0.04em]"
        style={{
          fontSize: 'clamp(5rem, 23vw, 20rem)',
          color: 'rgba(255,255,255,0.045)',
          marginBottom: '-0.22em',
        }}
      >
        KAWN
      </p>
    </footer>
  )
}
