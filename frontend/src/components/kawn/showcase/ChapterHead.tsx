import type { Chapter } from '../content'
import { delay, useReveal } from '../useReveal'

/**
 * The opening of a showcase chapter.
 *
 * The one piece the five sections share, so the index, the rule and the
 * eyebrow land in exactly the same rhythm each time. Everything below it —
 * the composition, the product treatment, the layout — is different in each
 * chapter, which is where the brief's "every section must look different"
 * is actually honoured.
 */
export default function ChapterHead({
  chapter,
  align = 'start',
  className = '',
}: {
  chapter: Chapter
  align?: 'start' | 'center' | 'between'
  className?: string
}) {
  const { ref, cls } = useReveal<HTMLDivElement>()

  const layout =
    align === 'center'
      ? 'mx-auto max-w-3xl text-center items-center'
      : align === 'between'
        ? 'lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-16'
        : 'max-w-3xl'

  return (
    <div ref={ref} className={`${cls} ${layout} ${className}`}>
      <div className={align === 'center' ? 'flex flex-col items-center' : ''}>
        <div
          className={`k-reveal mb-6 flex items-center gap-4 ${align === 'center' ? 'justify-center' : ''}`}
        >
          <span className="k-index text-sm">{chapter.index}</span>
          <span
            className="k-rule w-16"
            style={{ ...delay(0, 0, 120), background: 'var(--k-accent)' }}
          />
          <span className="k-label">{chapter.eyebrow}</span>
        </div>

        <h2 className="k-display text-[clamp(2rem,4.4vw,3.6rem)]">
          <span className="k-line">
            <span style={delay(0, 0, 180)}>{chapter.title}</span>
          </span>
        </h2>
      </div>

      <p
        className={`k-body k-reveal mt-6 text-base sm:text-lg ${align === 'center' ? 'mx-auto max-w-2xl' : 'max-w-xl'}`}
        style={delay(0, 0, 320)}
      >
        {chapter.body}
      </p>
    </div>
  )
}
