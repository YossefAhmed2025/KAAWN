import { motion, useReducedMotion } from 'framer-motion';
import { SectionHeading } from '@/components/ui/SectionHeading.jsx';
import { Reveal } from '@/components/ui/Reveal.jsx';
import {
  ecosystemFacts,
  ecosystemLinks,
  ecosystemNodes,
} from '@/data/ecosystem.js';
import styles from './EcosystemSection.module.css';

/**
 * The ecosystem diagram.
 *
 * Nodes and links come from data/ecosystem.js as percentage coordinates, so the
 * diagram is retuned by editing numbers in that file rather than this one.
 *
 * Implementation notes
 * --------------------
 * The wires are one SVG with `viewBox="0 0 100 100"` and
 * `preserveAspectRatio="none"`, which lets the percentage coordinates from the
 * data be used directly. That non-uniform scale would normally stretch the
 * stroke weight, so every line carries `vectorEffect="non-scaling-stroke"` and
 * stays a true hairline at any size.
 *
 * Each wire draws itself in with `pathLength`, and a second copy of the same
 * line carries a short dash that travels along it - that is the signal moving
 * between products, done with two animated attributes rather than a particle
 * system.
 */

const EASE = [0.22, 1, 0.36, 1];

const nodeById = Object.fromEntries(ecosystemNodes.map((node) => [node.id, node]));

export function EcosystemSection() {
  const reduceMotion = useReducedMotion();

  return (
    <section className={`kawn-section ${styles.section}`} id="ecosystem">
      <div className="kawn-shell">
        <SectionHeading
          label="Future / 05"
          title={['One connected', 'future.']}
          lead="KAWN is not a catalogue of separate devices. Generation, storage, movement and intelligence resolve against the same decision graph."
        />

        <div className={styles.layout}>
          <div>
            <Reveal>
              <div className={styles.facts}>
                {ecosystemFacts.map((fact) => (
                  <div key={fact.id} className={styles.fact}>
                    <h3 className={styles.factTitle}>{fact.title}</h3>
                    <p className={styles.factBody}>{fact.body}</p>
                  </div>
                ))}
              </div>
            </Reveal>
          </div>

          <Reveal direction="none" delay={0.1} className={styles.diagram}>
            {/* Everything positioned by percentage lives inside .field, which
                insets on narrow screens - see the note in the stylesheet. */}
            <div className={styles.field}>
            <svg
              className={styles.wires}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              {ecosystemLinks.map((link, index) => {
                const from = nodeById[link.from];
                const to = nodeById[link.to];
                if (!from || !to) return null;

                const d = `M${from.x} ${from.y} L${to.x} ${to.y}`;

                return (
                  <g key={link.id}>
                    <motion.path
                      d={d}
                      fill="none"
                      stroke={link.soft ? 'rgba(26,26,29,0.09)' : 'rgba(26,26,29,0.2)'}
                      strokeWidth={1}
                      strokeDasharray={link.soft ? '3 4' : undefined}
                      vectorEffect="non-scaling-stroke"
                      initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                      whileInView={{ pathLength: 1, opacity: 1 }}
                      viewport={{ once: true, margin: '-15%' }}
                      transition={{
                        duration: 1.3,
                        delay: 0.2 + index * 0.1,
                        ease: EASE,
                      }}
                    />

                    {/* The travelling signal - primary wires only. */}
                    {!link.soft && !reduceMotion && (
                      <motion.path
                        d={d}
                        fill="none"
                        stroke="var(--c-accent)"
                        strokeWidth={1.5}
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                        // pathLength=1 normalises the dash units to the line's
                        // own length, so one value works for every wire.
                        pathLength={1}
                        strokeDasharray="0.1 0.9"
                        opacity={0.85}
                        initial={{ strokeDashoffset: 1 }}
                        whileInView={{ strokeDashoffset: 0 }}
                        viewport={{ margin: '-10%' }}
                        transition={{
                          duration: 3.4,
                          delay: 1.1 + index * 0.55,
                          repeat: Infinity,
                          repeatDelay: 1.6,
                          ease: 'linear',
                        }}
                      />
                    )}
                  </g>
                );
              })}
            </svg>

            {ecosystemNodes.map((node, index) => (
              <motion.div
                key={node.id}
                className={styles.node}
                // x/y carry the -50% centring so Framer composes them with the
                // animated scale instead of overwriting them.
                style={{ left: `${node.x}%`, top: `${node.y}%`, x: '-50%', y: '-50%' }}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-15%' }}
                transition={{ duration: 0.7, delay: 0.35 + index * 0.1, ease: EASE }}
              >
                <span className={styles.plate} aria-hidden="true" />

                <span
                  className={`${styles.marker} ${node.core ? styles.markerCore : ''}`}
                >
                  {node.core && !reduceMotion && (
                    <motion.span
                      className={styles.pulse}
                      animate={{ scale: [1, 2.1], opacity: [0.65, 0] }}
                      transition={{
                        duration: 2.8,
                        repeat: Infinity,
                        ease: 'easeOut',
                      }}
                    />
                  )}
                </span>

                <span
                  className={`${styles.nodeLabel} ${
                    node.core ? styles.nodeCoreLabel : ''
                  }`}
                >
                  {node.label}
                </span>
                <span className={styles.nodeProduct}>{node.product}</span>
                <span className={styles.nodeDetail}>{node.detail}</span>
              </motion.div>
            ))}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
