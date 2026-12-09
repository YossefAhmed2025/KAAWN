import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { categoryBySlug } from '@/data/categories.js';
import { formatPrice } from '@/data/products.js';
import { routes } from '@/data/navigation.js';
import { revealItem } from '@/components/ui/Reveal.jsx';
import styles from './ProductCard.module.css';

/**
 * A product card.
 *
 * Content comes entirely from a record in data/products.js - no product string
 * appears in this file. The hover choreography is spring-driven and shared by a
 * single parent `whileHover`, exactly as in CategoryCard.
 *
 * The first spec in `specs` is treated as the headline figure and is always
 * visible; the remainder fade in on hover, which keeps the resting card calm
 * and gives the interaction something to actually reveal.
 */

const SPRING = { type: 'spring', stiffness: 220, damping: 26, mass: 0.7 };
const EASE = [0.22, 1, 0.36, 1];

const cardVariants = {
  rest: { y: 0, boxShadow: '0 1px 2px rgba(18,18,20,0.03)' },
  hover: { y: -8, boxShadow: '0 20px 48px rgba(18,18,20,0.11)' },
};

const artVariants = {
  rest: { scale: 1 },
  hover: { scale: 1.075 },
};

const lineVariants = {
  rest: { scaleX: 0 },
  hover: { scaleX: 1 },
};

const specsVariants = {
  rest: { opacity: 0, height: 0, marginTop: 0 },
  hover: { opacity: 1, height: 'auto', marginTop: 16 },
};

const arrowVariants = {
  rest: { x: 0 },
  hover: { x: 6 },
};

/** `{ battery: '48 h' }` -> `[['battery', '48 h'], ...]` */
function toSpecEntries(specs) {
  return specs ? Object.entries(specs) : [];
}

export function ProductCard({ product }) {
  const reduceMotion = useReducedMotion();
  const category = categoryBySlug[product.category];
  const entries = toSpecEntries(product.specs);
  const [leadKey, leadValue] = entries[0] ?? [];
  const restEntries = entries.slice(1);

  return (
    <motion.article
      className={styles.card}
      variants={revealItem}
      whileHover={reduceMotion ? undefined : 'hover'}
      whileFocus={reduceMotion ? undefined : 'hover'}
    >
      <motion.span
        className={styles.topLine}
        variants={reduceMotion ? undefined : lineVariants}
        initial="rest"
        transition={{ duration: 0.45, ease: EASE }}
        aria-hidden="true"
      />

      {/* The card lift lives on its own element so it does not fight the
          reveal variant applied to the article above. */}
      <motion.div
        variants={reduceMotion ? undefined : cardVariants}
        initial="rest"
        transition={SPRING}
        style={{ display: 'flex', flexDirection: 'column', flex: 1, borderRadius: 'inherit' }}
      >
        <div className={styles.art}>
          <span
            className={`${styles.status} ${
              product.status === 'pre-order' ? styles.statusPreorder : ''
            }`}
          >
            {product.status === 'pre-order' ? 'Pre-order' : 'Available'}
          </span>

          <motion.div
            className={styles.artInner}
            variants={reduceMotion ? undefined : artVariants}
            initial="rest"
            transition={SPRING}
          >
            <ProductVisual item={product} />
          </motion.div>
        </div>

        <div className={styles.meta}>
          <span className={styles.category}>{category?.name ?? product.category}</span>
          <h3 className={styles.name}>{product.name}</h3>
          <p className={styles.type}>{product.type}</p>

          {leadKey && (
            <div className={styles.leadSpec}>
              <span className={styles.leadSpecValue}>{leadValue}</span>
              <span className={styles.leadSpecLabel}>{leadKey}</span>
            </div>
          )}

          {restEntries.length > 0 && (
            <motion.div
              className={styles.specs}
              variants={reduceMotion ? undefined : specsVariants}
              initial="rest"
              transition={{ duration: 0.42, ease: EASE }}
            >
              {restEntries.map(([key, value]) => (
                <span key={key} className={styles.spec}>
                  <span className={styles.specKey}>{key}</span>
                  <span className={styles.specValue}>{value}</span>
                </span>
              ))}
            </motion.div>
          )}

          <div className={styles.foot}>
            <span className={styles.price}>
              {formatPrice(product.price, product.currency)}
            </span>
            <span className={styles.explore}>
              Explore
              <motion.span
                variants={reduceMotion ? undefined : arrowVariants}
                initial="rest"
                transition={SPRING}
                aria-hidden="true"
                style={{ display: 'inline-flex' }}
              >
                <ArrowRight size={15} strokeWidth={1.75} />
              </motion.span>
            </span>
          </div>
        </div>
      </motion.div>

      <Link
        to={routes.product(product.id)}
        className={styles.link}
        aria-label={`Explore ${product.name}, ${product.type}`}
      />
    </motion.article>
  );
}
