import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import ProductArt from '../../art/ProductArt'
import ChapterHead from './ChapterHead'
import { chapters, resolveProducts } from '../content'
import { formatPrice } from '../../../utils/format'
import { useReveal } from '../useReveal'

/**
 * Chapter 02 — Future Mobility.
 *
 * Composition: a wide cinematic band that the visitor steps through one
 * vehicle at a time. Nothing is in a card — the exhibit is full-bleed and the
 * copy sits over it, which is the right treatment for things that are long
 * and low.
 *
 * The band is driven by a deliberate choice, not by scroll: a carousel that
 * moves on its own steals control, and the previous chapter already earned a
 * slow read. Here the visitor drives.
 */
export default function ChapterMobility() {
  const chapter = chapters[1]
  const products = resolveProducts(chapter.products)
  const [active, setActive] = useState(0)
  const stage = useReveal<HTMLDivElement>({ threshold: 0.1 })
  const liveRef = useRef<HTMLParagraphElement>(null)

  const current = products[active]

  // Keyboard: the band is a tab list, so arrows move between exhibits.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === 'ArrowRight') setActive((i) => (i + 1) % products.length)
    if (event.key === 'ArrowLeft') setActive((i) => (i - 1 + products.length) % products.length)
  }

  useEffect(() => {
    if (liveRef.current) liveRef.current.textContent = current?.name ?? ''
  }, [current])

  if (!current) return null

  return (
    <section id={chapter.id} className="k-sec-dark relative scroll-mt-24 py-24 sm:py-32">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <ChapterHead chapter={chapter} />
      </div>

      {/* Full-bleed stage. */}
      <div ref={stage.ref} className={`relative mx-auto mt-6 max-w-7xl px-5 sm:px-8 ${stage.cls}`}>
        <div className="k-reveal k-reveal-scale k-tint relative aspect-[16/10] w-full overflow-hidden rounded-3xl sm:aspect-[21/9]">
          {products.map((product, i) => (
            <div
              key={product.id}
              aria-hidden={i !== active}
              className="absolute inset-0 transition-all duration-[1100ms]"
              style={{
                transitionTimingFunction: 'var(--k-ease)',
                opacity: i === active ? 1 : 0,
                transform: i === active ? 'scale(1)' : 'scale(1.06)',
              }}
            >
              <ProductArt kind={product.kind} accent={product.accent} title={product.name} scene />
            </div>
          ))}

          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(6,15,12,0.92) 0%, rgba(6,15,12,0.38) 46%, transparent 72%)',
            }}
          />

          <div className="absolute inset-y-0 left-0 flex w-full max-w-xl flex-col justify-center px-6 sm:px-14">
            <p className="k-label">{formatPrice(current.price)}</p>
            <h3 className="k-display mt-3 text-[clamp(2rem,4.6vw,3.6rem)]">{current.name}</h3>
            <p className="k-body mt-3 max-w-sm text-sm sm:text-base">{current.tagline}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/exhibition/${current.slug}`} className="k-btn k-btn-primary k-group">
                Explore Product
                <ArrowRight size={16} className="k-arrow" strokeWidth={1.8} />
              </Link>
              <Link to={chapter.cta.href} className="k-btn k-btn-ghost">
                {chapter.cta.label}
              </Link>
            </div>
          </div>

          <p ref={liveRef} className="sr-only" aria-live="polite" />
        </div>

        {/* The selector. Labels, not dots — a dot tells you nothing about
            what you are about to see. */}
        <div
          role="tablist"
          aria-label="Mobility exhibits"
          onKeyDown={onKeyDown}
          className="mt-4 flex flex-wrap gap-3"
        >
          {products.map((product, i) => (
            <button
              key={product.id}
              role="tab"
              type="button"
              aria-selected={i === active}
              tabIndex={i === active ? 0 : -1}
              onClick={() => setActive(i)}
              className="k-panel group/tab relative flex-1 overflow-hidden rounded-2xl px-5 py-4 text-left transition-colors duration-500 hover:bg-white/[0.1]"
              style={{
                borderColor: i === active ? 'rgba(214,248,76,0.55)' : undefined,
              }}
            >
              <span className="k-index text-xs">{String(i + 1).padStart(2, '0')}</span>
              <span className="k-display mt-1 block text-lg">{product.name}</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 h-0.5 origin-left transition-transform duration-700"
                style={{
                  background: 'var(--k-accent)',
                  transform: i === active ? 'scaleX(1)' : 'scaleX(0)',
                  transitionTimingFunction: 'var(--k-ease)',
                }}
              />
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
