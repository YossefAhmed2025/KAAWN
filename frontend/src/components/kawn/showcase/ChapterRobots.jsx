import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import ProductModelPreview from '../../products/ProductModelPreview'
import ChapterHead from './ChapterHead'
import { chapters, resolveProducts } from '../content'
import { formatPrice } from '../../../utils/format'
import { delay, useReveal } from '../useReveal'

/**
 * Chapter 01 — Intelligent Robots.
 *
 * Composition: one hero exhibit held full-bleed on the left, with the
 * supporting pieces stacked as a thin ledger on the right. The hero is big
 * enough to be the only thing on screen at the top of the section, which is
 * the point — this is the chapter that has to establish that the showcases are
 * rooms, not rows.
 */
export default function ChapterRobots() {
  const chapter = chapters[0]
  const [lead, ...rest] = resolveProducts(chapter.products)
  const body = useReveal({
    threshold: 0.08,
  })
  if (!lead) return null
  return (
    <section id={chapter.id} className="k-sec-green relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ChapterHead chapter={chapter} align="between" />

        <div ref={body.ref} className={`mt-16 grid gap-8 lg:grid-cols-12 ${body.cls}`}>
          {/* The featured exhibit. */}
          <Link
            to={`/exhibition/${lead.slug}`}
            className="k-group k-reveal k-reveal-scale lg:col-span-7"
            style={delay(0, 0, 40)}
          >
            <div className="k-media k-tint k-tint-soft aspect-[4/3] sm:aspect-[7/5]">
              <ProductModelPreview product={lead} scene fit={1.18} lift={0.2} />
              {/* The caption sits on the plinth, so the scrim only has to
                  darken the bottom third - any higher and it starts eating the
                  exhibit's legs. */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background: 'linear-gradient(to top, rgba(4,12,15,0.92) 0%, rgba(4,12,15,0.62) 22%, transparent 48%)',
                }}
              />

              <div className="keep-white absolute inset-x-0 bottom-0 p-7 sm:p-9">
                <p className="k-label">Featured exhibit</p>
                <h3 className="k-display mt-2 text-3xl sm:text-4xl">{lead.name}</h3>
                <p className="k-body mt-2 max-w-md text-sm">
                  {/* First sentence only. Trim any trailing stop before adding
                      one, or descriptions that already end in a period come
                      out with two. */}
                  {`${lead.description.split('. ')[0].replace(/\.$/, '')}.`}
                </p>

                <span className="mt-6 inline-flex items-center gap-3 text-sm font-semibold">
                  Explore Product
                  <ArrowRight size={16} className="k-arrow" strokeWidth={1.8} />
                </span>
              </div>
            </div>
          </Link>

          {/* The ledger. */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {rest.map((product, i) => (
              <Link
                key={product.id}
                to={`/exhibition/${product.slug}`}
                className="k-panel k-group k-reveal k-reveal-right flex items-center gap-5 rounded-3xl p-5 transition-colors duration-500 hover:bg-white/[0.09]"
                style={delay(i, 130, 160)}
              >
                <div className="k-media k-tint k-tint-soft aspect-square w-32 shrink-0 rounded-2xl sm:w-36">
                  <ProductModelPreview product={product} fit={1.12} />
                </div>

                <div className="min-w-0 flex-1">
                  <h4 className="k-display truncate text-xl">{product.name}</h4>
                  <p className="k-body mt-1 truncate text-sm">{product.tagline}</p>
                  <p
                    className="mt-3 text-sm"
                    style={{
                      color: 'var(--k-accent-text)',
                    }}
                  >
                    {formatPrice(product.price)}
                  </p>
                </div>

                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-white/20">
                  <ArrowUpRight size={16} className="k-arrow" strokeWidth={1.6} />
                </span>
              </Link>
            ))}

            <div className="k-reveal k-reveal-right mt-2 flex flex-wrap gap-3" style={delay(rest.length, 130, 160)}>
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
        </div>
      </div>
    </section>
  )
}
