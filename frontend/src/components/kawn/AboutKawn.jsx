import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Activity, ArrowUpRight, Car, Cpu, HousePlug, Leaf, Sparkles } from 'lucide-react'
import CardSwap, { Card } from '../ui/CardSwap'
import { categories } from '../../data/categories'
import { products } from '../../data/products'
import { about } from './content'
import { delay, useReveal } from './useReveal'

/**
 * About KAWN.
 *
 * Deliberately asymmetric: a column of type against an offset stack of
 * departments. A centred block here would make the page read as a template,
 * and this is the section that has to establish that it is not.
 *
 * The stack used to deal plain picture-and-caption cards. It now deals the
 * card a storefront actually needs - the department, how many pieces are in
 * it, what the cheapest one costs, and somewhere obvious to click - because
 * this is the first point on the page where a visitor can be told that the
 * exhibition is also a shop.
 */

/** One icon per category id, so the header strip is not just a word. */
const ICONS = {
  transport: Car,
  robotics: Cpu,
  health: Activity,
  homes: HousePlug,
  climate: Leaf,
}
const money = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})
export default function AboutKawn() {
  const head = useReveal()
  const art = useReveal({
    threshold: 0.12,
  })
  const navigate = useNavigate()
  const [active, setActive] = useState(0)

  /**
   * What each department costs and holds.
   *
   * Derived rather than written down: a price typed into the card would be a
   * second copy of a number that already lives in `data/products`, and the
   * two would drift apart the first time anything is repriced.
   */
  const stock = useMemo(() => {
    const byCategory = new Map()
    for (const product of products) {
      const row = byCategory.get(product.categoryId)
      if (row) {
        row.count += 1
        row.from = Math.min(row.from, product.price)
      } else {
        byCategory.set(product.categoryId, {
          count: 1,
          from: product.price,
        })
      }
    }
    return byCategory
  }, [])
  const current = categories[active] ?? categories[0]
  const currentStock = stock.get(current.id)
  const open = (index) => {
    const category = categories[index]
    if (category) navigate(`/category/${category.slug}`)
  }
  return (
    /*
     * Tight on purpose.
     *
     * This was a full-height section with a hero-sized headline, a wide gap,
     * and a card stack adrift in a box twice its size. It is an introduction
     * to the five departments, not a second hero: everything here is sized
     * and spaced to be read in one glance and scrolled past.
     */
    <section id="about" className="k-sec-dark relative overflow-hidden scroll-mt-24 py-14 sm:py-20">
      {/*
        The name, set once at the size it deserves and then almost entirely
        turned down.
         It is a watermark, not a headline: wide enough to run off both edges,
        and dark enough that it reads as texture in the background rather
        than as a word competing with the one in front of it. `aria-hidden`
        because a screen reader announcing "KAWN" here would be announcing
        the wallpaper.
       */}
      <span className="k-about-mark" aria-hidden="true">
        KAWN
      </span>

      <div className="relative mx-auto max-w-6xl px-5 sm:px-8">
        <div ref={head.ref} className={head.cls}>
          {/* The eyebrow belongs to the headline, so it sits in the same
              column. Floating above both of them it left a hole in the
              left half of the row that nothing filled. */}
          <div className="grid items-end gap-x-12 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div>
              <p className="k-label k-reveal mb-3">{about.eyebrow}</p>
              <h2 className="k-display text-[clamp(1.75rem,3.2vw,2.6rem)]">
                {about.headline.map((line, i) => (
                  <span className="k-line" key={line}>
                    <span style={delay(i, 140, 80)}>{line}</span>
                  </span>
                ))}
              </h2>
            </div>

            <div>
              <p className="k-body k-reveal text-sm sm:text-[0.95rem]" style={delay(0, 0, 320)}>
                {about.body}
              </p>

              {/* A thin row rather than three big numbers: the figures are
                  supporting evidence here, not the headline. */}
              <div className="mt-5 flex flex-wrap items-baseline gap-x-8 gap-y-3">
                {about.stats.map((stat, i) => (
                  <div key={stat.label} className="k-reveal flex items-baseline gap-2" style={delay(i, 110, 440)}>
                    <span
                      className="k-display text-xl"
                      style={{
                        color: 'var(--k-accent-text)',
                      }}
                    >
                      {stat.value}
                    </span>
                    <span className="k-label">{stat.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── the departments, as a stack you can throw ── */}
        <div
          ref={art.ref}
          className={`mt-9 grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.9fr)] ${art.cls}`}
        >
          <div className="k-reveal k-reveal-left" style={delay(0, 0, 60)}>
            {/*
              The stack scales itself to whatever box it is given, so the only
              thing this needs to set is a height - and the box is now close
              to the stack's own size, which is what stops it looking lost in
              the middle of the column.
             */}
            <div className="h-[clamp(19rem,38vw,30rem)]">
              <CardSwap
                width={560}
                height={362}
                cardDistance={52}
                verticalDistance={60}
                depth={88}
                visibleCards={4}
                delay={3600}
                cardRadius={22}
                hoverSpread={0.14}
                parallax={0.35}
                theme="kawn"
                className="kawn-swap"
                onChange={setActive}
                onCardClick={open}
              >
                {categories.map((category, index) => {
                  const Icon = ICONS[category.id] ?? Sparkles
                  const row = stock.get(category.id)
                  return (
                    <Card key={category.id} className="kawn-card">
                      <img
                        className="kawn-card-img"
                        src={category.image}
                        alt={category.tagline}
                        draggable={false}
                        loading="lazy"
                      />
                      {/* The photographs are busy and the type sits on top of
                          them, so the veil is doing legibility work, not
                          decoration. */}
                      <span className="kawn-card-veil" aria-hidden="true" />

                      <div className="kawn-card-top">
                        <span className="kawn-card-badge">
                          <Icon size={13} strokeWidth={1.9} />
                        </span>
                        <span className="kawn-card-index">
                          {String(index + 1).padStart(2, '0')} / {categories.length}
                        </span>
                      </div>

                      <div className="kawn-card-body">
                        <h3 className="kawn-card-name">{category.name}</h3>
                        <p className="kawn-card-line">{category.tagline}</p>
                        {row && (
                          <p className="kawn-card-meta">
                            <span>{row.count} exhibits</span>
                            <span className="kawn-card-dot" aria-hidden="true" />
                            <span>from {money.format(row.from)}</span>
                          </p>
                        )}
                      </div>

                      <span className="kawn-card-cta" aria-hidden="true">
                        <ArrowUpRight size={15} strokeWidth={2} />
                      </span>
                    </Card>
                  )
                })}
              </CardSwap>
            </div>
          </div>

          {/*
            Reads out whichever card is at the front, and gives it somewhere
            to go.
             It used to be a dark rounded panel, which put a box inside a box
            inside a dark section. Set as plain type against a lime rule it is
            lighter to look at and reads as part of the same composition as
            the stack rather than as a widget parked beside it.
           */}
          <div className="k-reveal k-reveal-right" style={delay(0, 140, 180)}>
            <div className="border-l border-[color:var(--k-accent-text)]/35 pl-6" aria-live="polite">
              <p className="k-label">
                Department {String(active + 1).padStart(2, '0')} / {categories.length}
              </p>
              <h3 className="k-display mt-2 text-xl sm:text-2xl">{current.name}</h3>
              <p className="k-body mt-2 max-w-sm text-sm">{current.description}</p>

              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                <button type="button" onClick={() => open(active)} className="k-btn k-btn-primary k-group">
                  Shop {current.name}
                </button>
                {currentStock && (
                  <span className="k-label">
                    {currentStock.count} exhibits · from {money.format(currentStock.from)}
                  </span>
                )}
              </div>
            </div>

            {/* Two claims, one line each. They used to be short paragraphs,
                which is two paragraphs more than a visitor reads in a section
                they are scrolling past. */}
            <ul className="mt-7 grid gap-x-7 gap-y-2.5 border-t border-white/10 pt-5 sm:grid-cols-2">
              {about.notes.map((note) => (
                <li key={note} className="flex items-center gap-2.5">
                  <span
                    className="kawn-card-dot"
                    style={{
                      color: 'var(--k-accent-text)',
                    }}
                    aria-hidden="true"
                  />
                  <span className="k-body text-[0.8rem]">{note}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
