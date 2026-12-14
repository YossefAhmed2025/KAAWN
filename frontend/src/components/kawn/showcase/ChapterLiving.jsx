import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import ProductModelPreview from '../../products/ProductModelPreview'
import { chapters, resolveProducts } from '../content'
import { formatPrice } from '../../../utils/format'
import { delay, useReveal } from '../useReveal'

/**
 * Chapter 04 — Smart Living.
 *
 * Composition: an editorial mosaic. Four exhibits in unequal cells, with the
 * copy occupying one of them rather than sitting above the grid — the text
 * block is part of the mosaic, which is what stops this reading as a product
 * grid with a heading on top.
 *
 * Hover opens a thin spec drawer rather than scaling the card. Scale is what
 * every card on the internet does; a drawer actually tells you something.
 */
export default function ChapterLiving() {
  const chapter = chapters[3]
  const products = resolveProducts(chapter.products)
  const grid = useReveal({
    threshold: 0.08,
  })
  const [open, setOpen] = useState(null)

  // Deliberately unequal cells.
  const span = [
    'sm:col-span-4 lg:col-span-5 lg:row-span-2',
    'sm:col-span-2 lg:col-span-3',
    'sm:col-span-2 lg:col-span-4',
    'sm:col-span-4 lg:col-span-7',
  ]
  const ratio = ['aspect-[4/5]', 'aspect-[4/3]', 'aspect-[4/3]', 'aspect-[16/9]']
  return (
    <section id={chapter.id} className="k-sec-dark relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div
          ref={grid.ref}
          className={`grid auto-rows-min grid-cols-1 gap-5 sm:grid-cols-4 lg:grid-cols-12 ${grid.cls}`}
        >
          {/* The copy, as a cell of the mosaic. */}
          <div
            className="k-reveal flex flex-col justify-center sm:col-span-4 lg:col-span-5 lg:py-8"
            style={delay(0, 0, 40)}
          >
            <div className="mb-6 flex items-center gap-4">
              <span className="k-index text-sm">{chapter.index}</span>
              <span
                className="k-rule w-16 is-in"
                style={{
                  background: 'var(--k-accent)',
                }}
              />
              <span className="k-label">{chapter.eyebrow}</span>
            </div>
            <h2 className="k-display text-[clamp(2rem,4.4vw,3.6rem)]">{chapter.title}</h2>
            <p className="k-body mt-5 max-w-md text-base">{chapter.body}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={chapter.cta.href} className="k-btn k-btn-primary">
                {chapter.cta.label}
              </Link>
              {chapter.secondary && (
                <Link to={chapter.secondary.href} className="k-btn k-btn-ghost">
                  {chapter.secondary.label}
                </Link>
              )}
            </div>
          </div>

          {products.map((product, i) => (
            <Link
              key={product.id}
              to={`/exhibition/${product.slug}`}
              onMouseEnter={() => setOpen(product.id)}
              onMouseLeave={() => setOpen(null)}
              onFocus={() => setOpen(product.id)}
              onBlur={() => setOpen(null)}
              className={`k-group k-reveal relative ${span[i] ?? 'sm:col-span-2 lg:col-span-4'}`}
              style={delay(i, 120, 140)}
            >
              <div className={`k-media k-tint ${ratio[i] ?? 'aspect-[4/3]'}`}>
                <ProductModelPreview product={product} />

                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: 'linear-gradient(to top, rgba(6,15,12,0.86) 0%, transparent 56%)',
                  }}
                />

                <div className="keep-white absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div className="flex items-end justify-between gap-4">
                    <div className="min-w-0">
                      <h3 className="k-display truncate text-xl sm:text-2xl">{product.name}</h3>
                      <p className="k-body truncate text-sm">{product.tagline}</p>
                    </div>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/25 bg-white/10">
                      <ArrowUpRight size={16} className="k-arrow" strokeWidth={1.6} />
                    </span>
                  </div>

                  {/* The drawer. Height, not scale. */}
                  <div
                    className="grid transition-all duration-700"
                    style={{
                      transitionTimingFunction: 'var(--k-ease)',
                      gridTemplateRows: open === product.id ? '1fr' : '0fr',
                      opacity: open === product.id ? 1 : 0,
                    }}
                  >
                    <div className="overflow-hidden">
                      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-4">
                        {product.specs.slice(0, 3).map((spec) => (
                          <div key={spec.label}>
                            <dt className="k-label">{spec.label}</dt>
                            <dd className="mt-0.5 text-sm">{spec.value}</dd>
                          </div>
                        ))}
                        <div className="ms-auto">
                          <dt className="k-label">From</dt>
                          <dd
                            className="mt-0.5 text-sm"
                            style={{
                              color: 'var(--k-accent-text)',
                            }}
                          >
                            {formatPrice(product.price)}
                          </dd>
                        </div>
                      </dl>
                    </div>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
