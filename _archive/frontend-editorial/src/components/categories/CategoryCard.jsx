import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { routes } from '@/data/navigation.js';
import { countProductsByCategory } from '@/data/products.js';
import { revealItem } from '@/components/ui/Reveal.jsx';
import styles from './CategoryCard.module.css';

/**
 * One of the four worlds.
 *
 * The hover state is orchestrated by a single `whileHover` on the card, with
 * the children responding through named variants. That is why the artwork lift,
 * the arrow travel, the rule sweep and the accent bar all share one timing
 * curve instead of drifting apart - and it means a child can be added to the
 * hover choreography without wiring up another event handler.
 */

const EASE = [0.22, 1, 0.36, 1];

const artVariants = {
  rest: { y: 0, scale: 1 },
  hover: { y: -10, scale: 1.045 },
};

const accentVariants = {
  rest: { scaleY: 0, opacity: 0 },
  hover: { scaleY: 1, opacity: 1 },
};

const arrowVariants = {
  rest: { x: 0 },
  hover: { x: 6 },
};

const bodyVariants = {
  rest: { x: 0 },
  hover: { x: 4 },
};

const ruleVariants = {
  rest: { scaleX: 1, backgroundColor: 'rgb(225, 223, 218)' },
  hover: { scaleX: 1, backgroundColor: 'rgb(237, 90, 31)' },
};

export function CategoryCard({ category }) {
  const reduceMotion = useReducedMotion();
  const productCount = countProductsByCategory(category.slug);

  return (
    <motion.article
      variants={revealItem}
      // `initial`/`whileHover` here drive the child variants above. The reveal
      // variant is the one the parent RevealGroup controls, so the two systems
      // do not collide: reveal uses hidden/visible, hover uses rest/hover.
      className={styles.card}
      whileHover={reduceMotion ? undefined : 'hover'}
      whileFocus={reduceMotion ? undefined : 'hover'}
      whileTap={reduceMotion ? undefined : 'hover'}
      transition={{ duration: 0.55, ease: EASE }}
    >
      <motion.span
        className={styles.accent}
        variants={reduceMotion ? undefined : accentVariants}
        initial="rest"
        transition={{ duration: 0.5, ease: EASE }}
        aria-hidden="true"
      />

      <div className={styles.top}>
        <span className={styles.index}>{category.index}</span>
        <span className={styles.badge}>
          {productCount} {productCount === 1 ? 'platform' : 'platforms'}
        </span>
      </div>

      <div className={styles.art}>
        <span className={styles.pedestal} aria-hidden="true" />
        <motion.div
          className={styles.artInner}
          variants={reduceMotion ? undefined : artVariants}
          initial="rest"
          transition={{ duration: 0.65, ease: EASE }}
        >
          <ProductVisual item={category} alt={`${category.name} category`} />
        </motion.div>
      </div>

      <motion.div
        className={styles.body}
        variants={reduceMotion ? undefined : bodyVariants}
        initial="rest"
        transition={{ duration: 0.55, ease: EASE }}
      >
        <h3 className={styles.title}>{category.title}</h3>
        <p className={styles.copy}>{category.description}</p>

        <span className={styles.foot}>
          <span>Explore</span>
          <motion.span
            className={styles.footRule}
            variants={reduceMotion ? undefined : ruleVariants}
            initial="rest"
            transition={{ duration: 0.5, ease: EASE }}
            aria-hidden="true"
          />
          <motion.span
            variants={reduceMotion ? undefined : arrowVariants}
            initial="rest"
            transition={{ duration: 0.5, ease: EASE }}
            aria-hidden="true"
          >
            <ArrowRight size={16} strokeWidth={1.75} />
          </motion.span>
        </span>
      </motion.div>

      {/* One link covering the card: the whole surface is the target, and
          screen readers get a single, properly labelled link rather than four. */}
      <Link
        to={routes.category(category.slug)}
        aria-label={`Explore ${category.name}`}
        style={{ position: 'absolute', inset: 0, zIndex: 3 }}
      />
    </motion.article>
  );
}
