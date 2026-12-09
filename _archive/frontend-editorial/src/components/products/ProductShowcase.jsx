import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Reveal } from '@/components/ui/Reveal.jsx';
import { showcaseProduct } from '@/data/products.js';
import { routes } from '@/data/navigation.js';
import styles from './ProductShowcase.module.css';

/**
 * The full-width showcase for a single product.
 *
 * Which product it shows is decided in data/products.js (`showcaseProduct`), and
 * the floating technical labels come from that product's `showcaseLabels`. The
 * positions below are the layout, the text is not.
 *
 * On narrow screens the floating label field collapses into a two-column list -
 * absolute positioning around a 260px product in a single column cannot work,
 * and shrinking it would just produce unreadable overlapping pills.
 */

const EASE = [0.22, 1, 0.36, 1];

/* Label placement: side decides which way the connector runs. */
const TAG_POSITIONS = [
  { top: '10%', left: '-2%', side: 'left', lineWidth: 44 },
  { top: '30%', right: '-4%', side: 'right', lineWidth: 56 },
  { bottom: '30%', left: '-6%', side: 'left', lineWidth: 62 },
  { bottom: '13%', right: '0%', side: 'right', lineWidth: 40 },
];

const RINGS = [
  { size: 300, delay: 0 },
  { size: 420, delay: 0.12 },
  { size: 540, delay: 0.24 },
];

export function ProductShowcase() {
  const product = showcaseProduct;
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // A gentle counter-drift so the product does not travel at page speed.
  const productY = useTransform(scrollYProgress, [0, 1], [34, -34]);

  if (!product) return null;

  const tags = product.showcaseLabels ?? [];

  return (
    <section
      ref={sectionRef}
      className={`kawn-section ${styles.section}`}
      id="showcase"
      aria-labelledby="showcase-heading"
    >
      <span className={styles.light} aria-hidden="true" />

      <div className={`kawn-shell ${styles.layout}`}>
        {/* ------------------------------------------------------ copy */}
        <div>
          <Reveal direction="none" className={styles.labelRow}>
            <span className={styles.tick} aria-hidden="true" />
            <span className={styles.label}>Future / 04 — Showcase</span>
          </Reveal>

          <Reveal>
            <span className={styles.code}>{product.name}</span>
          </Reveal>

          <h2 id="showcase-heading" className={styles.headline}>
            {(product.headlineLines ?? [product.headline]).map((line, index) => (
              <Reveal as="span" key={line} delay={0.06 + index * 0.08}>
                {line}
              </Reveal>
            ))}
          </h2>

          <Reveal delay={0.16}>
            <p className={styles.copy}>{product.summary}</p>
          </Reveal>

          <Reveal delay={0.22}>
            <ul className={styles.highlights}>
              {product.highlights.slice(0, 3).map((highlight) => (
                <li key={highlight} className={styles.highlight}>
                  <span className={styles.highlightDot} aria-hidden="true" />
                  <span>{highlight}</span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.28} className={styles.actions}>
            <Button variant="primary" to={routes.product(product.id)} withArrow>
              Explore {product.name}
            </Button>
            <Button variant="ghostDark" href="#ecosystem">
              See the ecosystem
            </Button>
          </Reveal>

          {/* Narrow screens: the label field as a list. */}
          <Reveal delay={0.34} className={styles.tagList}>
            {tags.map((tag) => (
              <span key={tag} className={styles.tagListItem}>
                <span className={styles.tagDot} aria-hidden="true" />
                <span className={styles.tagText}>{tag}</span>
              </span>
            ))}
          </Reveal>
        </div>

        {/* ----------------------------------------------------- stage */}
        <div className={styles.stage}>
          {RINGS.map((ring) => (
            <motion.span
              key={ring.size}
              className={styles.ring}
              style={{
                width: ring.size,
                height: ring.size,
                x: '-50%',
                rotateX: 74,
              }}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.86 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: '-15%' }}
              transition={{ duration: 1.1, delay: ring.delay, ease: EASE }}
              aria-hidden="true"
            />
          ))}

          <span className={styles.floor} aria-hidden="true" />

          <motion.div
            className={styles.product}
            style={reduceMotion ? undefined : { y: productY }}
          >
            <ProductVisual item={product} onDark />
          </motion.div>

          {/*
            The floating technical labels.

            One observer on the field, not one per label: the parent goes
            in-view and propagates the variant to every child, which staggers
            them from a single timeline. Four independent `whileInView`
            observers were unreliable here - two of the four could be left
            parked at their initial opacity - and this also drops the observer
            count from four to one.
          */}
          <motion.div
            className={styles.tagField}
            initial={reduceMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-12%' }}
            variants={{
              hidden: {},
              visible: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
            }}
          >
          {tags.map((tag, index) => {
            const placement = TAG_POSITIONS[index];
            if (!placement) return null;

            const { side, lineWidth, ...position } = placement;
            const fromLeft = side === 'left';

            return (
              <motion.span
                key={tag}
                className={styles.tag}
                style={position}
                variants={{
                  hidden: { opacity: 0, x: fromLeft ? -22 : 22 },
                  visible: {
                    opacity: 1,
                    x: 0,
                    transition: { duration: 0.8, ease: EASE },
                  },
                }}
              >
                {fromLeft && (
                  <>
                    <span className={styles.tagBody}>
                      <span className={styles.tagDot} aria-hidden="true" />
                      <span className={styles.tagText}>{tag}</span>
                    </span>
                    <span
                      className={styles.tagLine}
                      style={{ width: lineWidth }}
                      aria-hidden="true"
                    />
                  </>
                )}
                {!fromLeft && (
                  <>
                    <span
                      className={`${styles.tagLine} ${styles.tagLineFlip}`}
                      style={{ width: lineWidth }}
                      aria-hidden="true"
                    />
                    <span className={styles.tagBody}>
                      <span className={styles.tagDot} aria-hidden="true" />
                      <span className={styles.tagText}>{tag}</span>
                    </span>
                  </>
                )}
              </motion.span>
            );
          })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
