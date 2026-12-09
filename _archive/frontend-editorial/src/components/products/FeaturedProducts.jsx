import { ProductCard } from './ProductCard.jsx';
import { SectionHeading } from '@/components/ui/SectionHeading.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { Reveal, RevealGroup } from '@/components/ui/Reveal.jsx';
import { featuredProducts, products } from '@/data/products.js';
import styles from './FeaturedProducts.module.css';

/**
 * The featured grid.
 *
 * Reads `featuredProducts` - the selector, not a hand-written list - so
 * flipping `isFeatured` on a record in data/products.js is the only action
 * needed to change what appears here.
 */
export function FeaturedProducts() {
  return (
    <section className={`kawn-section ${styles.section}`} id="products">
      <div className="kawn-shell">
        <SectionHeading
          label="Future / 03"
          title="Featured"
          lead="A glimpse into what comes next. Four platforms, each built to work on its own and better together."
        />

        <RevealGroup className={styles.grid} stagger={0.08}>
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </RevealGroup>

        <Reveal className={styles.foot} direction="none" delay={0.1}>
          <p className={styles.count}>
            <span className={styles.countValue}>{products.length}</span> platforms across
            four worlds.
          </p>
          <Button variant="ghost" href="#showcase" withArrow>
            Meet K-01
          </Button>
        </Reveal>
      </div>
    </section>
  );
}
