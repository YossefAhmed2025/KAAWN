import { Reveal, RevealGroup, revealItem } from '@/components/ui/Reveal.jsx';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/Button.jsx';
import { categories } from '@/data/categories.js';
import styles from './FutureSection.module.css';

/**
 * The closing statement - the "about" section of the homepage.
 *
 * Deliberately the most spacious block on the page: one heading, one paragraph,
 * one action, then the four worlds resolved onto a single line. Nothing moves
 * except the reveal, which is what makes it read as an ending rather than
 * another thing to scroll past.
 */
export function FutureSection() {
  return (
    <section className={styles.section} id="about" aria-labelledby="future-heading">
      <span className={styles.wash} aria-hidden="true" />

      <div className={`kawn-shell ${styles.inner}`}>
        <Reveal direction="none" className={styles.labelRow}>
          <span className={styles.labelLine} aria-hidden="true" />
          <span className="kawn-label">Future / 06 — About KAWN</span>
          <span className={styles.labelLine} aria-hidden="true" />
        </Reveal>

        <h2 id="future-heading" className={styles.headline}>
          {['What comes next', 'is already taking shape.'].map((line, index) => (
            <Reveal as="span" key={line} delay={index * 0.09}>
              {line}
            </Reveal>
          ))}
        </h2>

        <Reveal delay={0.2}>
          <p className={styles.lead}>
            Explore the machines, energy systems and intelligent spaces shaping
            tomorrow — and the single platform that lets them work as one.
          </p>
        </Reveal>

        <Reveal delay={0.28} className={styles.actions}>
          <Button variant="primary" href="#categories" withArrow>
            Explore KAWN
          </Button>
          <Button variant="ghost" href="#products">
            All products
          </Button>
        </Reveal>

        <RevealGroup className={styles.horizon} stagger={0.08}>
          {categories.map((category) => (
            <motion.div key={category.id} className={styles.world} variants={revealItem}>
              <span className={styles.worldIndex}>{category.index}</span>
              <span className={styles.worldName}>{category.name}</span>
              <span className={styles.worldTag}>{category.tagline}</span>
            </motion.div>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
