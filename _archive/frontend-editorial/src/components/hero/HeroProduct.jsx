import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useInView, useReducedMotion, useTransform } from 'framer-motion';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { routes } from '@/data/navigation.js';
import styles from './HeroProduct.module.css';

/**
 * three.js + drei is roughly 600 kB. Loading it lazily keeps it out of the
 * main bundle entirely, so a visitor on a tier that shows no 3D object - or
 * one who never reaches a model - never downloads it. The drawn SVG renders
 * immediately and stays underneath until the model reports itself ready.
 */
const ProductModel = lazy(() => import('@/components/three/ProductModel.jsx'));

/**
 * A single floating product in the hero.
 *
 * Reusable by design: adding a fifth object to the hero is one more entry in
 * the HERO_OBJECTS array in Hero.jsx, never a change to this file.
 *
 * Accepts either a product record from data (`product`) or the explicit
 * `image` / `title` / `category` trio:
 *
 *   <HeroProduct product={getProduct('k-01')} depth={0.8} />
 *   <HeroProduct image="/products/robot.png" title="K-01" category="ROBOTICS" depth={0.8} />
 *
 * @param {object} props
 * @param {object}  [props.product]   record from data/products.js
 * @param {string}  [props.image]     direct image path (used if no product)
 * @param {string}  [props.title]     display name (used if no product)
 * @param {string}  [props.category]  small uppercase label (used if no product)
 * @param {object}  props.position    CSS box offsets, e.g. { top: '24%', left: '8%' }
 * @param {number}  [props.size=260]  rendered width in px before breakpoints
 * @param {number}  [props.depth=0.6] parallax weight, 0 = static, 1 = full travel
 * @param {number}  [props.delay=0]   stagger for the entrance and the float cycle
 * @param {object}  props.pointer     { x, y } motion values from usePointerParallax
 * @param {object}  props.scrollProgress  hero scroll MotionValue, 0 -> 1
 * @param {number}  [props.driftX=0]  horizontal departure on scroll, px
 * @param {number}  [props.tilt=0]    resting rotation in degrees
 * @param {boolean} [props.enable3D=true] render the product's GLB when it has one
 * @param {string}  [props.modelSrc]  explicit GLB path, overriding the product's
 */
export function HeroProduct({
  product,
  image,
  title,
  category,
  position = {},
  size = 260,
  depth = 0.6,
  delay = 0,
  pointer,
  scrollProgress,
  driftX = 0,
  tilt = 0,
  interactive = true,
  enable3D = true,
  modelSrc,
}) {
  const reduceMotion = useReducedMotion();
  const navigate = useNavigate();
  const [hovered, setHovered] = useState(false);
  const [modelReady, setModelReady] = useState(false);

  /**
   * A WebGL render loop per object keeps running whether or not anyone can see
   * it. Once the hero has scrolled away the visitor still has 7000px of page
   * to read, so the loops are parked rather than left spinning for nothing.
   */
  const stackRef = useRef(null);
  const inView = useInView(stackRef, { margin: '150px' });
  const handleModelReady = useCallback(() => setModelReady(true), []);

  // Normalise the two supported prop shapes into one item.
  const item = product ?? { name: title, type: category, image, visual: null };

  /**
   * A GLB path turns this object 3D. `enable3D={false}` keeps the SVG - the
   * hero uses that on mobile, where one object is the whole hero and a
   * multi-megabyte download for decoration is a poor trade.
   */
  const model = enable3D ? (modelSrc ?? product?.model3D ?? null) : null;
  const label = product?.name ?? title;
  const sublabel = product?.type ?? category;

  // Pointer parallax. Deeper objects travel further, which is what separates
  // the foreground from the background as the cursor moves.
  const parallaxX = useTransform(pointer.x, [-1, 1], [-34 * depth, 34 * depth]);
  const parallaxY = useTransform(pointer.y, [-1, 1], [-22 * depth, 22 * depth]);

  // Scroll departure: objects fall away and fade as the hero is left behind.
  const driftYValue = useTransform(scrollProgress, [0, 1], [0, 150 * depth]);
  const driftXValue = useTransform(scrollProgress, [0, 1], [0, driftX]);
  const driftOpacity = useTransform(scrollProgress, [0, 0.62], [1, 0]);
  const driftScale = useTransform(scrollProgress, [0, 1], [1, 0.9]);

  const handleOpen = () => {
    if (!interactive || !product) return;
    navigate(routes.product(product.id));
  };

  return (
    <motion.div
      className={styles.anchor}
      style={{
        ...position,
        '--hp-size': `${size}px`,
        ...(reduceMotion ? null : { x: parallaxX, y: parallaxY }),
      }}
      initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 1.1, delay: 0.35 + delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.div
        className={styles.drift}
        style={
          reduceMotion
            ? undefined
            : {
                y: driftYValue,
                x: driftXValue,
                opacity: driftOpacity,
                scale: driftScale,
              }
        }
      >
        <motion.div
          className={styles.float}
          // The idle float. Different durations per object (driven by `delay`)
          // stop the group from pulsing in unison, which would read as a loop.
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -13, 0, 9, 0],
                  rotate: [tilt, tilt - 1.1, tilt, tilt + 0.9, tilt],
                }
          }
          transition={
            reduceMotion
              ? undefined
              : {
                  duration: 13 + delay * 3.5,
                  repeat: Infinity,
                  repeatType: 'loop',
                  ease: 'easeInOut',
                  delay,
                }
          }
          whileHover={reduceMotion ? undefined : { scale: 1.045 }}
          onHoverStart={() => setHovered(true)}
          onHoverEnd={() => setHovered(false)}
          onFocus={() => setHovered(true)}
          onBlur={() => setHovered(false)}
          onClick={handleOpen}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault();
              handleOpen();
            }
          }}
          role={interactive && product ? 'link' : 'presentation'}
          tabIndex={interactive && product ? 0 : -1}
          aria-label={interactive && product ? `${label} — ${sublabel}` : undefined}
        >
          <div className={styles.stack}>
            {/* The SVG is the first paint and the loading state. It fades out
                once the GLB has mounted, so there is never an empty box. */}
            <ProductVisual
              item={item}
              className={`${styles.art} ${modelReady ? styles.artFaded : ''}`}
              priority
            />

            {model && (
              <Suspense fallback={null}>
                <ProductModel
                  src={model}
                  view={product?.model3DView}
                  scrollProgress={scrollProgress}
                  reduceMotion={Boolean(reduceMotion)}
                  active={inView}
                  onReady={handleModelReady}
                  className={styles.canvas}
                />
              </Suspense>
            )}
          </div>

          <AnimatePresence>
            {hovered && label && (
              <motion.span
                className={styles.caption}
                // x carries the centring so Framer composes it with y.
                style={{ x: '-50%' }}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 6 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
              >
                <span className={styles.captionDot} aria-hidden="true" />
                <span className={styles.captionName}>{label}</span>
                {sublabel && <span className={styles.captionCategory}>{sublabel}</span>}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
