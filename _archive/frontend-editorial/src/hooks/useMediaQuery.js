import { useEffect, useState } from 'react';

/**
 * Subscribes to a media query.
 *
 * Used for layout decisions that CSS cannot make on its own - specifically how
 * many floating hero objects to mount. Mobile does not get four objects scaled
 * down; it gets one, mounted from a shorter list, so the DOM and the animation
 * work shrink with the screen rather than just the pixels.
 *
 * Initialised with a function so the first paint already has the right answer
 * and we avoid a desktop-then-mobile flash.
 */
export function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;

    const list = window.matchMedia(query);
    const onChange = (event) => setMatches(event.matches);

    setMatches(list.matches);
    list.addEventListener('change', onChange);
    return () => list.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/* Breakpoints, named once. These mirror the values used in the CSS modules. */
export const BREAKPOINTS = {
  mobile: '(max-width: 639px)',
  tablet: '(min-width: 640px) and (max-width: 1023px)',
  desktop: '(min-width: 1024px)',
  coarsePointer: '(hover: none) and (pointer: coarse)',
};

/**
 * Resolves the active layout tier in one value: 'mobile' | 'tablet' | 'desktop'.
 */
export function useLayoutTier() {
  const isMobile = useMediaQuery(BREAKPOINTS.mobile);
  const isTablet = useMediaQuery(BREAKPOINTS.tablet);

  if (isMobile) return 'mobile';
  if (isTablet) return 'tablet';
  return 'desktop';
}

/** True on touch screens, where pointer parallax has nothing to track. */
export function useCoarsePointer() {
  return useMediaQuery(BREAKPOINTS.coarsePointer);
}
