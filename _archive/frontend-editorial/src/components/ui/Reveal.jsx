import { motion, useReducedMotion } from 'framer-motion';

/**
 * The single scroll-reveal primitive.
 *
 * Every section on the page animates in through this component, which is why
 * the whole page feels like one piece of motion rather than a dozen different
 * easings. Change the curve here and the entire site changes with it.
 *
 * - `once: true` means an element animates in and then stops being animated;
 *   nothing re-triggers as you scroll back up, and no element holds a transform
 *   it does not need.
 * - When the visitor prefers reduced motion, children render with no transform
 *   and no transition at all - not a faster animation, none.
 *
 * @param {'up'|'down'|'left'|'right'|'none'} [direction='up']
 */

const OFFSET = {
  up: { y: 28, x: 0 },
  down: { y: -28, x: 0 },
  left: { x: 36, y: 0 },
  right: { x: -36, y: 0 },
  none: { x: 0, y: 0 },
};

export function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.8,
  distance,
  scale,
  className = '',
  as = 'div',
  margin = '-12% 0px -12% 0px',
  ...rest
}) {
  const reduceMotion = useReducedMotion();
  const MotionTag = motion[as] ?? motion.div;

  if (reduceMotion) {
    const Tag = as;
    return (
      <Tag className={className} {...rest}>
        {children}
      </Tag>
    );
  }

  const base = OFFSET[direction] ?? OFFSET.up;
  const offset = distance == null
    ? base
    : {
        x: base.x === 0 ? 0 : Math.sign(base.x) * distance,
        y: base.y === 0 ? 0 : Math.sign(base.y) * distance,
      };

  return (
    <MotionTag
      className={className}
      initial={{ opacity: 0, ...offset, ...(scale ? { scale } : null) }}
      whileInView={{ opacity: 1, x: 0, y: 0, ...(scale ? { scale: 1 } : null) }}
      viewport={{ once: true, margin }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      {...rest}
    >
      {children}
    </MotionTag>
  );
}

/**
 * Staggered children. The parent orchestrates, so a list of cards needs one
 * Reveal wrapper instead of a hand-computed delay on each item.
 */
export function RevealGroup({
  children,
  stagger = 0.09,
  delayChildren = 0.05,
  className = '',
  margin = '-10% 0px -10% 0px',
  ...rest
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger, delayChildren } },
      }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

/** The variant a direct child of RevealGroup should use. */
export const revealItem = {
  hidden: { opacity: 0, y: 26 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] },
  },
};
