import { useEffect, useRef, useState } from 'react'

/**
 * Scroll-triggered reveal.
 *
 * IntersectionObserver rather than a scroll handler: the browser does the work
 * and nothing in React recomputes on every wheel tick. Each element reveals
 * once and is then unobserved, so a long page does not accumulate live
 * observers as you read it.
 *
 * Put `k-reveal` on the element itself, or on a parent, and the CSS cascades
 * to its descendants.
 */

/* ───────────────────── the fast-scroll safety net ───────────────────── */

/**
 * IntersectionObserver reports *changes* in intersection. Flick the page down
 * hard enough and an element goes from below the fold to above it without its
 * ratio ever leaving zero - so no callback fires, and with a reveal-once rule
 * it stays invisible for good. On a long page that showed up as a handful of
 * blocks missing, intermittently, depending on scroll speed.
 *
 * This is the backstop: one shared, rAF-throttled listener that sweeps
 * anything still waiting and reveals whatever has reached the viewport.
 * One listener for the whole page, not one per element, and it unregisters
 * each element as it fires.
 */
const waiting = new Map<Element, () => void>()
let sweepFrame = 0
let listening = false

function sweep() {
  sweepFrame = 0
  if (waiting.size === 0) return

  const fold = window.innerHeight
  for (const [element, reveal] of waiting) {
    if (element.getBoundingClientRect().top < fold) {
      waiting.delete(element)
      reveal()
    }
  }

  if (waiting.size === 0) stopListening()
}

function onScroll() {
  if (!sweepFrame) sweepFrame = requestAnimationFrame(sweep)
}

function startListening() {
  if (listening) return
  listening = true
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
}

function stopListening() {
  if (!listening) return
  listening = false
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (sweepFrame) cancelAnimationFrame(sweepFrame)
  sweepFrame = 0
}

/* ──────────────────────────── the hook ──────────────────────────── */

export function useReveal<T extends HTMLElement = HTMLDivElement>(options?: {
  /** Fraction of the element that must be visible. */
  threshold?: number
  /** Shrinks the viewport so things reveal a little before the edge. */
  rootMargin?: string
}) {
  const ref = useRef<T>(null)
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const element = ref.current
    if (!element) return

    // Anyone who has asked for less motion gets the end state immediately.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true)
      return
    }

    let done = false
    const reveal = () => {
      if (done) return
      done = true
      setShown(true)
      observer.disconnect()
      waiting.delete(element)
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) reveal()
      },
      {
        threshold: options?.threshold ?? 0.15,
        rootMargin: options?.rootMargin ?? '0px 0px -12% 0px',
      },
    )

    observer.observe(element)

    waiting.set(element, reveal)
    startListening()

    return () => {
      observer.disconnect()
      waiting.delete(element)
      if (waiting.size === 0) stopListening()
    }
  }, [options?.threshold, options?.rootMargin])

  return { ref, shown, cls: shown ? 'is-in' : '' }
}

/** Staggers a list: `delay(i)` → the inline style for the i-th item. */
export function delay(index: number, step = 90, base = 0) {
  return { '--k-delay': `${base + index * step}ms` } as React.CSSProperties
}
