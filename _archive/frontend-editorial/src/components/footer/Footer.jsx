import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { footerColumns, routes } from '@/data/navigation.js';
import { Reveal } from '@/components/ui/Reveal.jsx';
import styles from './Footer.module.css';

/**
 * The footer.
 *
 * Columns come from data/navigation.js; each link renders as a router <Link>
 * when it has a `to` and a plain anchor when it has an `href`, so in-page
 * anchors and real routes can sit side by side in the same data.
 */
export function Footer() {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'auto'
        : 'smooth',
    });
  };

  return (
    <footer className={styles.footer}>
      <div className="kawn-shell">
        <Reveal className={styles.top} direction="none">
          <div>
            <Link to={routes.home} className={styles.brand} aria-label="KAWN home">
              KAWN
              <span className={styles.brandDot} aria-hidden="true" />
            </Link>
            <p className={styles.mission}>
              A product discovery platform for intelligent machines, clean energy,
              electric mobility and connected living.
            </p>
          </div>

          {footerColumns.map((column) => (
            <nav key={column.id} aria-label={column.title}>
              <h2 className={styles.colTitle}>{column.title}</h2>
              <div className={styles.links}>
                {column.links.map((link) =>
                  link.to ? (
                    <Link key={link.label} to={link.to} className={styles.link}>
                      {link.label}
                    </Link>
                  ) : (
                    <a key={link.label} href={link.href} className={styles.link}>
                      {link.label}
                    </a>
                  ),
                )}
              </div>
            </nav>
          ))}
        </Reveal>

        <div className={styles.bottom}>
          <span className={styles.copyright}>© 2026 KAWN</span>
          <button type="button" className={styles.backToTop} onClick={scrollToTop}>
            Back to top
            <ArrowUp size={15} strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
}
