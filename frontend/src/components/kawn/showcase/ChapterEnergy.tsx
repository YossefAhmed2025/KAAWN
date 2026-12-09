import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import ProductArt from '../../art/ProductArt'
import ChapterHead from './ChapterHead'
import { chapters, resolveProducts } from '../content'
import { formatPrice } from '../../../utils/format'
import { delay, useReveal } from '../useReveal'

/**
 * Chapter 03 — Smart Energy.
 *
 * Composition: three tall columns that rise to different heights, lit from
 * below. The staggered baseline is the whole idea — energy products are
 * towers, panels and cells, and setting them on one flat line would waste the
 * only thing they have in common.
 *
 * This is also the lightest chapter on the page by design: it sits between two
 * dark ones, so the rhythm of the scroll has somewhere to breathe.
 */
export default function ChapterEnergy() {
  const chapter = chapters[2]
  const products = resolveProducts(chapter.products)
  const grid = useReveal<HTMLDivElement>({ threshold: 0.1 })
  // Its own observer: this block is a sibling of the grid, not a child, so it
  // never inherited the grid's `is-in` and stayed invisible.
  const cta = useReveal<HTMLDivElement>({ threshold: 0.4 })

  // Each column starts at a different height, and the middle one is tallest.
  const lift = ['lg:mt-20', 'lg:mt-0', 'lg:mt-32']
  const height = ['aspect-[3/4]', 'aspect-[3/4.6]', 'aspect-[3/3.6]']

  return (
    <section id={chapter.id} className="k-sec-green relative scroll-mt-24 py-24 sm:py-32">
      {/* Light rising from the floor of the room. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-2/3"
        style={{
          background:
            'radial-gradient(60% 100% at 50% 100%, rgba(214,248,76,0.14), transparent 70%)',
        }}
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ChapterHead chapter={chapter} align="center" />

        <div ref={grid.ref} className={`mt-16 grid gap-6 lg:grid-cols-3 ${grid.cls}`}>
          {products.map((product, i) => (
            <Link
              key={product.id}
              to={`/exhibition/${product.slug}`}
              className={`k-group k-reveal flex flex-col ${lift[i] ?? ''}`}
              style={delay(i, 150, 60)}
            >
              <div className={`k-media k-tint ${height[i] ?? 'aspect-[3/4]'}`}>
                <ProductArt kind={product.kind} accent={product.accent} title={product.name} />

                {/* A pool of light at the base of each column. */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
                  style={{
                    background:
                      'linear-gradient(to top, rgba(214,248,76,0.18), transparent)',
                  }}
                />
              </div>

              <div className="k-hairline mt-6 flex items-start justify-between gap-4 pt-5">
                <div>
                  <h3 className="k-display text-2xl">{product.name}</h3>
                  <p className="k-body mt-1 text-sm">{product.tagline}</p>
                </div>
                <p className="shrink-0 text-sm" style={{ color: 'var(--k-accent-text)' }}>
                  {formatPrice(product.price)}
                </p>
              </div>

              <span className="mt-4 inline-flex items-center gap-2 text-sm text-white/70 transition-colors duration-300 group-hover:text-white">
                View product
                <ArrowRight size={14} className="k-arrow" strokeWidth={1.8} />
              </span>
            </Link>
          ))}
        </div>

        <div
          ref={cta.ref}
          className={`k-reveal mt-16 flex justify-center ${cta.cls}`}
        >
          <Link to={chapter.cta.href} className="k-btn k-btn-ghost k-btn-lg k-group">
            {chapter.cta.label}
            <ArrowRight size={16} className="k-arrow" strokeWidth={1.8} />
          </Link>
        </div>
      </div>
    </section>
  )
}
