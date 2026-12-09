import { Reveal } from '@/components/ui/Reveal.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { categories } from '@/data/categories.js';
import { products } from '@/data/products.js';
import styles from './CTASection.module.css';

/**
 * The final action band - the "enter the future" beat that closes the story.
 *
 * Kept short on purpose. FutureSection above it makes the argument; this one
 * only has to offer the door. The figures are derived from the data files, so
 * they cannot drift out of date when a product is added.
 */

const STATS = [
  { id: 'worlds', value: String(categories.length), label: 'Connected worlds' },
  { id: 'platforms', value: String(products.length), label: 'Product platforms' },
  { id: 'local', value: '100%', label: 'On-device decisions' },
];

export function CTASection() {
  return (
    <section className={styles.section} aria-label="Enter the future">
      <span className={styles.light} aria-hidden="true" />

      <div className="kawn-shell">
        <div className={styles.inner}>
          <div>
            <Reveal>
              <p className={styles.wordmark}>
                <span>Kawn</span>
                <span className={styles.dot} aria-hidden="true">
                  .
                </span>
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <p className={styles.copy}>
                Enter the future. Start with the world that interests you most.
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.18} direction="none" className={styles.actions}>
            <Button variant="primary" href="#categories" withArrow>
              Enter the future
            </Button>
            <Button variant="textDark" href="#products" withArrow>
              Browse products
            </Button>
          </Reveal>
        </div>

        <Reveal delay={0.24} direction="none" className={styles.meta}>
          {STATS.map((stat) => (
            <div key={stat.id} className={styles.stat}>
              <span className={styles.statValue}>{stat.value}</span>
              <span className={styles.statLabel}>{stat.label}</span>
            </div>
          ))}
        </Reveal>
      </div>
    </section>
  );
}
