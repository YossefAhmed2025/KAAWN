import { useEffect, useState } from 'react';

/**
 * Reports whether the page has scrolled past a threshold.
 *
 * This is deliberately a boolean rather than a scroll offset: the navbar only
 * needs to know "am I over the hero or not", and a boolean changes at most
 * twice per scroll gesture instead of on every frame. Scroll position itself is
 * read with Framer Motion's useScroll where a continuous value is needed.
 */
export function useScrolledPast(threshold = 40) {
  const [passed, setPassed] = useState(false);

  useEffect(() => {
    const read = () => setPassed(window.scrollY > threshold);

    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, [threshold]);

  return passed;
}

/**
 * Locks body scroll while a flag is true - used by the mobile menu.
 * Restores whatever the previous overflow value was rather than assuming it
 * was the default.
 */
export function useScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined;

    const { body } = document;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;

    // Compensate for the vanishing scrollbar so the layout does not jump.
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [locked]);
}
