import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button.jsx';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { getProduct } from '@/data/products.js';
import { getCategory } from '@/data/categories.js';
import { routes } from '@/data/navigation.js';
import styles from './NotFound.module.css';

/**
 * The catch-all route.
 *
 * The homepage links to the real future paths - /product/:id, /category/:slug,
 * /cart - because those links should not need rewriting when the pages land.
 * Until then they arrive here, and this page does the one useful thing it can:
 * it resolves the id against the data files and confirms exactly what the
 * visitor asked for, rather than claiming the thing does not exist.
 *
 * When the detail pages are built, add their routes in App.jsx and this page
 * goes back to being an ordinary 404.
 */
export default function NotFound() {
  const { pathname } = useLocation();
  const segments = pathname.split('/').filter(Boolean);

  const product = segments[0] === 'product' ? getProduct(segments[1]) : null;
  const category = segments[0] === 'category' ? getCategory(segments[1]) : null;
  const subject = product ?? category;

  const titleLines = subject
    ? ['This page', 'is next.']
    : ['Nothing', 'here yet.'];

  const copy = subject
    ? `${subject.name} exists in the catalogue — its detail page is the next thing being built. The route is already wired, so the link you followed will keep working when the page lands.`
    : 'That route is reserved for a part of KAWN that has not been built yet. The homepage is the whole of it today.';

  return (
    <main className={styles.page} id="main">
      <div className={`kawn-shell ${styles.layout}`}>
        <div>
          <span className={styles.code}>
            {subject ? 'Route reserved' : 'Error 404'}
          </span>

          <h1 className={styles.title}>
            {titleLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
          </h1>

          <p className={styles.copy}>{copy}</p>
          <code className={styles.path}>{pathname}</code>

          <div className={styles.actions}>
            <Button variant="primary" to={routes.home} withArrow>
              Back to KAWN
            </Button>
            {product && (
              <Button variant="ghost" to={routes.category(product.category)}>
                {getCategory(product.category)?.name ?? 'Category'}
              </Button>
            )}
          </div>
        </div>

        {subject && (
          <aside className={styles.panel}>
            <span className={styles.panelLabel}>
              {product ? 'Product' : 'Category'} — from the catalogue
            </span>

            <div className={styles.panelArt}>
              <ProductVisual item={subject} priority />
            </div>

            <p className={styles.panelName}>{subject.name}</p>
            <p className={styles.panelType}>
              {product ? product.type : category.tagline}
            </p>

            {product && (
              <div className={styles.panelSpecs}>
                {Object.entries(product.specs).map(([key, value]) => (
                  <span key={key} className={styles.panelSpec}>
                    <span className={styles.panelSpecKey}>{key}</span>
                    <span className={styles.panelSpecValue}>{value}</span>
                  </span>
                ))}
              </div>
            )}

            {category && (
              <div className={styles.panelSpecs}>
                {category.stats.map((stat) => (
                  <span key={stat.label} className={styles.panelSpec}>
                    <span className={styles.panelSpecKey}>{stat.label}</span>
                    <span className={styles.panelSpecValue}>{stat.value}</span>
                  </span>
                ))}
              </div>
            )}
          </aside>
        )}
      </div>
    </main>
  );
}
