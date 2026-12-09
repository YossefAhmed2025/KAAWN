import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Activity,
  ArrowRight,
  Car,
  Compass,
  Cpu,
  HousePlug,
  Leaf,
  Sparkles,
  type LucideIcon,
} from 'lucide-react'
import CardSwap from '../ui/CardSwap'
import type { CardSwapItem } from '../ui/CardSwap'
import ClickSpark from '../reactbits/ClickSpark'
import Magnet from '../reactbits/Magnet'
import StarBorder from '../reactbits/StarBorder'
import { categories } from '../../data/categories'
import { useTheme } from '../../store'
import { about } from './content'
import { delay, useReveal } from './useReveal'

/**
 * About KAWN.
 *
 * Deliberately asymmetric: a wide left column of type against an offset stack
 * of departments on the right. A centred block here would make the page read
 * as a template, and this is the section that has to establish that it is not.
 *
 * The exhibits used to be two drawn SVG illustrations. They are now the real
 * seven categories from `data/categories`, as photographs, in a card stack
 * that deals itself: the section's job is to say what KAWN carries, and seven
 * named departments with pictures say it in a way two abstract drawings never
 * did. Clicking a card opens that category's listing.
 */

/** One icon per category id, so the header strip is not just a word. */
const ICONS: Record<string, LucideIcon> = {
  transport: Car,
  homes: HousePlug,
  climate: Leaf,
  robotics: Cpu,
  health: Activity,
}

export default function AboutKawn() {
  const head = useReveal<HTMLDivElement>()
  const art = useReveal<HTMLDivElement>({ threshold: 0.12 })
  const navigate = useNavigate()
  const [active, setActive] = useState(0)
  const theme = useTheme((s) => s.theme)

  const cards: CardSwapItem[] = useMemo(
    () =>
      categories.map((category) => {
        const Icon = ICONS[category.id] ?? Sparkles
        return {
          title: category.name,
          alt: category.tagline,
          image: category.image,
          icon: <Icon size={14} strokeWidth={1.8} />,
        }
      }),
    [],
  )

  const current = categories[active] ?? categories[0]

  return (
    <section id="about" className="k-sec-dark relative scroll-mt-24 py-28 sm:py-40">
      <div className="pointer-events-none absolute inset-x-0 top-0" aria-hidden="true">
        <div className="kawn-section-divider" />
      </div>
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div ref={head.ref} className={head.cls}>
          <p className="k-label k-reveal mb-8">{about.eyebrow}</p>

          <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <h2 className="k-display text-[clamp(2.4rem,5.4vw,4.75rem)]">
              {about.headline.map((line, i) => (
                <span className="k-line" key={line}>
                  <span style={delay(i, 140, 80)}>{line}</span>
                </span>
              ))}
            </h2>

            <div className="lg:pt-4">
              <p className="k-body k-reveal text-base sm:text-lg" style={delay(0, 0, 320)}>
                {about.body}
              </p>

              <div className="mt-10 grid grid-cols-3 gap-6">
                {about.stats.map((stat, i) => (
                  <div key={stat.label} className="k-reveal" style={delay(i, 110, 440)}>
                    <p className="k-display text-4xl" style={{ color: 'var(--k-accent-text)' }}>
                      {stat.value}
                    </p>
                    <p className="k-label mt-2">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ── the departments, as a stack you can throw ── */}
        <div ref={art.ref} className={`mt-20 grid items-center gap-10 lg:grid-cols-12 ${art.cls}`}>
          <div className="k-reveal k-reveal-left lg:col-span-7" style={delay(0, 0, 60)}>
            {/*
              The stack scales itself to whatever box it is given, so the only
              thing this needs to set is a height. The viewport-relative clamp
              keeps it from eating a short laptop screen whole.
            */}
            <div className="h-[clamp(20rem,38vw,30rem)]">
              <CardSwap
                items={cards}
                width={520}
                height={360}
                cardDistance={54}
                verticalDistance={62}
                depth={86}
                visibleCards={4}
                delay={3600}
                cardRadius={22}
                hoverSpread={0.14}
                parallax={0.35}
                theme={theme === 'light' ? 'light' : 'kawn'}
                className="kawn-swap"
                onChange={setActive}
                onCardClick={(index) => {
                  const category = categories[index]
                  if (category) navigate(`/category/${category.slug}`)
                }}
              />
            </div>

            <div className="mt-10 flex justify-center">
              <ClickSpark sparkColor={theme === 'light' ? '#5e5299' : '#eef0f8'}>
                <Magnet strength={0.22}>
                  <StarBorder
                    as={Link}
                    to="/categories"
                    theme={theme}
                    color={theme === 'light' ? '#5e5299' : '#ffffff'}
                    trailColor={theme === 'light' ? '#9b8ae6' : '#c5c0e6'}
                    backgroundColor={
                      theme === 'light'
                        ? 'linear-gradient(135deg, #6b58b8 0%, #5e5299 55%, #483d82 100%)'
                        : 'linear-gradient(135deg, #ffffff 0%, #e4e7f4 48%, #c5c0e6 100%)'
                    }
                    textColor={theme === 'light' ? '#ffffff' : '#17152f'}
                    borderColor={
                      theme === 'light'
                        ? 'rgba(94, 82, 153, 0.45)'
                        : 'rgba(238, 240, 248, 0.65)'
                    }
                    radius={999}
                    thickness={1.25}
                    duration={4}
                    glow={0.7}
                    sparkle
                    hover="lap"
                    clickPulse
                    className="!px-8 !py-4 text-sm font-semibold sm:text-base"
                  >
                    <Compass size={18} />
                    <span>Explore Now</span>
                    <ArrowRight size={17} />
                  </StarBorder>
                </Magnet>
              </ClickSpark>
            </div>
          </div>

          {/* Pulled down so the two columns never line up — the asymmetry is
              the point, and it also keeps the eye moving diagonally. */}
          <div className="flex flex-col gap-6 lg:col-span-5 lg:pt-16">
            {/*
              Reads out whichever card is at the front. The stack already shows
              the name; what it cannot show is why the department exists, and
              putting that here means the picture never has to carry a caption
              over the top of itself.
            */}
            <div
              className="k-panel k-reveal k-reveal-right rounded-3xl p-7"
              style={delay(0, 140, 180)}
              aria-live="polite"
            >
              <p className="k-label">
                Department {String(active + 1).padStart(2, '0')} / {categories.length}
              </p>
              <h3 className="k-display mt-3 text-2xl">{current.name}</h3>
              <p className="k-body mt-3 text-sm">{current.description}</p>
            </div>

            {about.notes.map((note, i) => (
              <article
                key={note.title}
                className="k-panel k-reveal k-reveal-right rounded-3xl p-7"
                style={delay(i + 1, 140, 180)}
              >
                <h3 className="k-display text-xl">{note.title}</h3>
                <p className="k-body mt-3 text-sm">{note.body}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
