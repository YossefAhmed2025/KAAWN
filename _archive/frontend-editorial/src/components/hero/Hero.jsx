import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { HeroBackground } from './HeroBackground.jsx';
import { HeroProduct } from './HeroProduct.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { getProduct } from '@/data/products.js';
import { usePointerParallax } from '@/hooks/usePointerParallax.js';
import { useCoarsePointer, useLayoutTier } from '@/hooks/useMediaQuery.js';
import styles from './Hero.module.css';

/**
 * The hero.
 *
 * Three independent systems, kept separate on purpose:
 *
 *  1. Pointer parallax - one listener, two motion values, zero React renders
 *     (see usePointerParallax). Each object reads those values at its own depth.
 *  2. Scroll departure - one `useScroll` progress value for the section, handed
 *     to the background, the centre column and every product. As the hero
 *     leaves, the type lifts and the objects fall away and fade, so the next
 *     section is revealed rather than butted against this one.
 *  3. The idle float - owned entirely by HeroProduct.
 *
 * Objects are declared as data below and placed inside a left or right rail
 * (see the grid comment in Hero.module.css). Adding a fifth object is one more
 * entry in HERO_OBJECTS; the JSX never changes.
 *
 * `rail` picks the side. Left-rail objects are anchored by `right` and
 * right-rail objects by `left`, both measured from the rail's inner edge, so
 * anything too wide for its rail bleeds off the outside of the screen rather
 * than across the headline.
 */

const HERO_OBJECTS = [
  {
    id: 'k-01',
    rail: 'left',
    position: { top: '6%', right: '4%' },
    size: 290,
    depth: 1,
    delay: 0,
    driftX: -90,
    tilt: -2,
    // Shown from this tier up. 'tablet' = always, 'desktop' = 1024px and wider.
    from: 'tablet',
  },
  {
    id: 'eon-x',
    rail: 'right',
    position: { top: '12%', left: '2%' },
    size: 400,
    depth: 0.68,
    delay: 0.45,
    driftX: 115,
    tilt: 1.5,
    from: 'tablet',
  },
  {
    id: 'sol-01',
    rail: 'left',
    position: { bottom: '4%', right: '16%' },
    size: 300,
    depth: 0.46,
    delay: 1.05,
    driftX: -55,
    tilt: 2,
    from: 'desktop',
  },
  {
    id: 'home-01',
    rail: 'right',
    position: { bottom: '8%', left: '14%' },
    size: 205,
    depth: 0.88,
    delay: 0.75,
    driftX: 70,
    tilt: -1.5,
    from: 'desktop',
  },
];

const TIER_RANK = { mobile: 0, tablet: 1, desktop: 2 };

export function Hero() {
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();
  const tier = useLayoutTier();
  const coarsePointer = useCoarsePointer();

  // Parallax is pointless without a pointer, and unwanted if motion is reduced.
  const pointer = usePointerParallax({
    enabled: !coarsePointer && !reduceMotion && tier !== 'mobile',
  });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    // From the hero filling the viewport to its bottom edge reaching the top.
    offset: ['start start', 'end start'],
  });

  const titleY = useTransform(scrollYProgress, [0, 1], [0, -130]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const isMobile = tier === 'mobile';

  // Desktop gets all four; tablet gets the two marked `from: 'tablet'`.
  const visibleObjects = isMobile
    ? []
    : HERO_OBJECTS.filter((object) => TIER_RANK[tier] >= TIER_RANK[object.from]);

  const renderRail = (side) => (
    // Not aria-hidden: the objects are real, labelled links to the product
    // pages, and hiding a focusable element from assistive tech is a defect.
    <div className={styles.rail}>
      {visibleObjects
        .filter((object) => object.rail === side)
        .map((object) => (
          <HeroProduct
            key={object.id}
            product={getProduct(object.id)}
            position={object.position}
            size={object.size}
            depth={object.depth}
            delay={object.delay}
            driftX={object.driftX}
            tilt={object.tilt}
            pointer={pointer}
            scrollProgress={scrollYProgress}
          />
        ))}
    </div>
  );

  return (
    <section ref={sectionRef} className={styles.hero} id="hero" aria-label="KAWN">
      <HeroBackground scrollProgress={scrollYProgress} />

      <div className={`kawn-shell ${styles.stage}`}>
        {!isMobile && renderRail('left')}

        <motion.div
          className={styles.center}
          style={reduceMotion ? undefined : { y: titleY, opacity: titleOpacity }}
        >
          <motion.span
            className={styles.wordmark}
            initial={reduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            KAWN
          </motion.span>

          <motion.span
            className={styles.labelRow}
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.9, delay: 0.12 }}
          >
            <span className={styles.labelLine} aria-hidden="true" />
            <span className="kawn-label">Future / 01</span>
            <span className={styles.labelLine} aria-hidden="true" />
          </motion.span>

          <h1 className={styles.headline}>
            {['The future', 'is already here.'].map((line, index) => (
              <motion.span
                key={line}
                initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 1,
                  delay: 0.18 + index * 0.1,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                {line}
              </motion.span>
            ))}
          </h1>

          <motion.p
            className={styles.lead}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.42, ease: [0.22, 1, 0.36, 1] }}
          >
            Discover intelligent machines, clean energy and the next generation of
            connected living.
          </motion.p>

          <motion.div
            className={styles.actions}
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.54, ease: [0.22, 1, 0.36, 1] }}
          >
            <Button variant="primary" href="#categories" withArrow>
              Explore the future
            </Button>
            <Button variant="ghost" href="#products">
              View products
            </Button>
          </motion.div>

          {/* Mobile: one product, in the flow, under the copy. */}
          {isMobile && (
            <div className={styles.mobileProductSlot}>
              <HeroProduct
                product={getProduct(HERO_OBJECTS[0].id)}
                position={{ position: 'relative', inset: 'auto' }}
                size={250}
                depth={0}
                pointer={pointer}
                scrollProgress={scrollYProgress}
                interactive={false}
                // Mobile keeps the drawn artwork: one object is the whole hero
                // here, and a multi-megabyte GLB plus the three.js chunk is a
                // poor trade for decoration on a phone connection.
                enable3D={false}
              />
            </div>
          )}
        </motion.div>

        {!isMobile && renderRail('right')}
      </div>

      <div className={styles.cue} aria-hidden="true">
        <span className={styles.cueLabel}>Scroll</span>
        <span className={styles.cueTrack}>
          <motion.span
            className={styles.cueBead}
            animate={reduceMotion ? undefined : { y: [-18, 46] }}
            transition={
              reduceMotion
                ? undefined
                : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        </span>
      </div>
    </section>
  );
}
