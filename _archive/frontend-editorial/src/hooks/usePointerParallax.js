import { useEffect, useRef } from 'react';
import { useMotionValue, useSpring } from 'framer-motion';

/**
 * Tracks the pointer as two spring-smoothed motion values in the range -1..1,
 * where 0,0 is the centre of the viewport.
 *
 * Why motion values and not state: a `setState` per pointermove would re-render
 * the hero and every product inside it dozens of times a second. Motion values
 * live outside React's render cycle - the subscribed `motion` elements write
 * straight to their own transforms, so moving the mouse across the hero causes
 * exactly zero React renders.
 *
 * Events are additionally coalesced to one read per animation frame, so a
 * high-polling-rate mouse cannot outpace the compositor.
 *
 * @param {object}  [options]
 * @param {boolean} [options.enabled=true] Pass false on touch devices or when
 *   the user prefers reduced motion; the values then stay parked at 0.
 * @returns {{ x: import('framer-motion').MotionValue<number>,
 *             y: import('framer-motion').MotionValue<number> }}
 */
export function usePointerParallax({ enabled = true } = {}) {
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);

  // Soft, heavy spring: the objects should drift after the cursor, not snap to
  // it. Low stiffness plus high damping is what keeps it feeling cinematic.
  const springConfig = { stiffness: 42, damping: 22, mass: 0.9 };
  const x = useSpring(rawX, springConfig);
  const y = useSpring(rawY, springConfig);

  const frame = useRef(0);
  const latest = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) {
      rawX.set(0);
      rawY.set(0);
      return undefined;
    }

    const flush = () => {
      frame.current = 0;
      rawX.set(latest.current.x);
      rawY.set(latest.current.y);
    };

    const handleMove = (event) => {
      const { innerWidth, innerHeight } = window;
      if (!innerWidth || !innerHeight) return;

      // Read the coordinates synchronously - the event is pooled in some
      // browsers and must not be touched inside the rAF callback.
      latest.current = {
        x: (event.clientX / innerWidth - 0.5) * 2,
        y: (event.clientY / innerHeight - 0.5) * 2,
      };

      if (!frame.current) frame.current = requestAnimationFrame(flush);
    };

    const handleLeave = () => {
      latest.current = { x: 0, y: 0 };
      if (!frame.current) frame.current = requestAnimationFrame(flush);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    document.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('pointermove', handleMove);
      document.removeEventListener('pointerleave', handleLeave);
      if (frame.current) cancelAnimationFrame(frame.current);
      frame.current = 0;
    };
  }, [enabled, rawX, rawY]);

  return { x, y };
}
