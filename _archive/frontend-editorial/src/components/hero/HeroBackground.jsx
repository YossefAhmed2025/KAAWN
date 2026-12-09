import { motion, useReducedMotion, useTransform } from 'framer-motion';
import styles from './HeroBackground.module.css';

/**
 * The hero's environment.
 *
 * Deliberately architectural rather than decorative: a soft overhead wash, four
 * structural verticals and one horizon line. No glow, no particles, no noise
 * texture. The verticals draw themselves in on load, which is the only entrance
 * animation on the page that is not scroll-triggered.
 *
 * The whole layer takes the hero's scroll progress and lifts slightly as the
 * page moves, so the background and the products do not travel at the same
 * rate - that difference is what gives the section depth.
 */

const VERTICALS = [12, 32, 68, 88];
const EASE = [0.22, 1, 0.36, 1];

export function HeroBackground({ scrollProgress }) {
  const reduceMotion = useReducedMotion();

  const y = useTransform(scrollProgress, [0, 1], ['0%', '12%']);
  const opacity = useTransform(scrollProgress, [0, 0.8], [1, 0.25]);

  return (
    <motion.div
      className={styles.layer}
      style={reduceMotion ? undefined : { y, opacity }}
      aria-hidden="true"
    >
      <div className={styles.wash} />

      <div className={styles.grid}>
        {VERTICALS.map((left, index) => (
          <motion.span
            key={left}
            className={styles.vertical}
            style={{ left: `${left}%` }}
            initial={reduceMotion ? false : { scaleY: 0, opacity: 0 }}
            animate={{ scaleY: 1, opacity: 1 }}
            transition={{
              duration: 1.6,
              delay: 0.25 + index * 0.1,
              ease: EASE,
            }}
          />
        ))}
      </div>

      <motion.span
        className={styles.horizon}
        initial={reduceMotion ? false : { scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 1.9, delay: 0.5, ease: EASE }}
      />

      <div className={styles.vignette} />
    </motion.div>
  );
}
