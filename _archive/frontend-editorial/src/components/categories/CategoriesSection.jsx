import { CategoryCard } from './CategoryCard.jsx';
import { SectionHeading } from '@/components/ui/SectionHeading.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Reveal, RevealGroup } from '@/components/ui/Reveal.jsx';
import { categories } from '@/data/categories.js';
import styles from './CategoriesSection.module.css';

/**
 * The four worlds.
 *
 * Renders whatever is in data/categories.js - the grid is defined in CSS by
 * column count, so adding a fifth category reflows rather than breaking.
 */
export function CategoriesSection() {
  return (
    <section className={`kawn-section ${styles.section}`} id="categories">
      <span className={styles.seam} aria-hidden="true" />

      <div className="kawn-shell">
        <SectionHeading
          label="Future / 02"
          title={['Explore', 'the future.']}
          lead="Four worlds, built on one idea: that the machines around us should understand the place they are in."
          id="categories-heading"
        />

        <RevealGroup className={styles.grid} stagger={0.1}>
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </RevealGroup>

        <Reveal className={styles.foot} direction="none" delay={0.1}>
          <p className={styles.footNote}>
            Every KAWN product shares one intent layer, so a decision made in one
            world is understood by the other three.
          </p>
          <Button variant="text" href="#ecosystem" withArrow>
            See how they connect
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
