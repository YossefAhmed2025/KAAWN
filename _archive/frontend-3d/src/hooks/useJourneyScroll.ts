import { useEffect, useRef, useState } from 'react';

/**
 * Scroll progress through a tall container, 0 to 1.
 *
 * Returns a ref for the render loop and a stop index for the DOM.
 *
 * The progress itself is a ref, never state: the camera reads it sixty times a
 * second inside useFrame, and routing it through React would re-render the
 * page on every wheel tick. Only the *stop index* is state, because the
 * headline overlay genuinely has to re-render when it changes - and that
 * happens four times in a full scroll, not four hundred.
 */
export function useJourneyScroll(stopCount: number, stopPositions: number[]) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const [stopIndex, setStopIndex] = useState(0);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return undefined;

    let frame = 0;

    const read = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const scrollable = rect.height - window.innerHeight;
      if (scrollable <= 0) {
        progressRef.current = 0;
        return;
      }

      const travelled = Math.min(Math.max(-rect.top, 0), scrollable);
      const progress = travelled / scrollable;
      progressRef.current = progress;

      // Pick the last stop we have reached, with a little lead-in so the
      // headline changes as the camera arrives rather than after it.
      let next = 0;
      for (let i = 0; i < stopCount; i += 1) {
        if (progress >= stopPositions[i] - 0.07) next = i;
      }
      setStopIndex((prev) => (prev === next ? prev : next));
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [stopCount, stopPositions]);

  return { containerRef, progressRef, stopIndex };
}
