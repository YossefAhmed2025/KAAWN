import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import ProductArt from '../../art/ProductArt'
import { chapters, resolveProducts } from '../content'
import { formatPrice } from '../../../utils/format'
import { delay, useReveal } from '../useReveal'

/**
 * Chapter 05 — Featured Innovations.
 *
 * Composition: the closing room. Three exhibits overlapped on a single
 * horizon line, scaled by importance rather than laid out in a row, with the
 * final call to action directly beneath them.
 *
 * It is the only chapter where the exhibits touch. That reads as a group
 * portrait and signals the end of the sequence — which is exactly what a last
 * section should do.
 */
export default function ChapterFeatured() {
  const chapter = chapters[4]
  const products = resolveProducts(chapter.products)
  const head = useReveal<HTMLDivElement>()
  const stage = useReveal<HTMLDivElement>({ threshold: 0.1 })
  // Sibling of the stage, so it needs its own observer - see chapter 03.
  const close = useReveal<HTMLDivElement>({ threshold: 0.3 })

  // Overlapped, with the middle piece forward and largest.
  const placement = [
    { width: 'w-[34%]', y: 'translate-y-8', z: 'z-10', art: 'aspect-[3/4]' },
    { width: 'w-[44%]', y: '-translate-y-2', z: 'z-20', art: 'aspect-[4/5]' },
    { width: 'w-[34%]', y: 'translate-y-10', z: 'z-10', art: 'aspect-[3/4]' },
  ]

  return (
    <section id={chapter.id} className="k-sec-green relative scroll-mt-24 overflow-hidden pt-24 sm:pt-32">
      {/* The room darkens toward the footer, so the page closes rather than
          simply stopping. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-3/4"
        style={{ background: 'linear-gradient(to bottom, transparent, rgba(6,15,12,0.92))' }}
      />

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div ref={head.ref} className={`text-center ${head.cls}`}>
          <div className="k-reveal mb-6 flex items-center justify-center gap-4">
            <span className="k-index text-sm">{chapter.index}</span>
            <span className="k-rule w-16" style={{ ...delay(0, 0, 120), background: 'var(--k-accent)' }} />
            <span className="k-label">{chapter.eyebrow}</span>
          </div>

          <h2 className="k-display mx-auto max-w-3xl text-[clamp(2.1rem,4.8vw,4rem)]">
            <span className="k-line">
              <span style={delay(0, 0, 180)}>{chapter.title}</span>
            </span>
          </h2>

          <p className="k-body k-reveal mx-auto mt-6 max-w-xl" style={delay(0, 0, 320)}>
            {chapter.body}
          </p>
        </div>

        {/* The group portrait. */}
        <div
          ref={stage.ref}
          className={`mt-16 flex items-end justify-center gap-[2%] sm:gap-[3%] ${stage.cls}`}
        >
          {products.map((product, i) => {
            const place = placement[i] ?? placement[0]
            return (
              <Link
                key={product.id}
                to={`/exhibition/${product.slug}`}
                className={`k-group k-reveal relative ${place.width} ${place.y} ${place.z}`}
                style={delay(i === 1 ? 0 : i + 1, 140, 60)}
              >
                <div className={`k-media k-tint ${place.art}`}>
                  <ProductArt kind={product.kind} accent={product.accent} title={product.name} />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background: 'linear-gradient(to top, rgba(6,15,12,0.88) 0%, transparent 58%)',
                    }}
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                    <h3 className="k-display truncate text-base sm:text-2xl">{product.name}</h3>
                    <p className="mt-1 text-xs sm:text-sm" style={{ color: 'var(--k-accent-text)' }}>
                      {formatPrice(product.price)}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>

        {/* The closing call. */}
        <div ref={close.ref} className={`k-reveal mt-20 pb-24 text-center ${close.cls}`}>
          <p className="k-display text-[clamp(1.6rem,3vw,2.6rem)]">
            Twenty-four exhibits. One exhibition.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to={chapter.cta.href} className="k-btn k-btn-primary k-btn-lg k-group">
              {chapter.cta.label}
              <ArrowRight size={16} className="k-arrow" strokeWidth={1.8} />
            </Link>
            {chapter.secondary && (
              <Link to={chapter.secondary.href} className="k-btn k-btn-ghost k-btn-lg">
                {chapter.secondary.label}
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
