import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, Search, X } from 'lucide-react';
import { navLinks, routes } from '@/data/navigation.js';
import { products } from '@/data/products.js';
import { categoryBySlug } from '@/data/categories.js';
import { ProductVisual } from '@/components/ui/ProductVisual.jsx';
import { Button } from '@/components/ui/Button.jsx';
import { useScrolledPast, useScrollLock } from '@/hooks/useScrollState.js';
import styles from './Navbar.module.css';

const EASE = [0.22, 1, 0.36, 1];

/* Literal colours, because Framer Motion interpolates numbers and colour
   strings - it cannot tween between two `var(--token)` references. The values
   match --c-paper and --c-line in variables.css. */
const BG_TRANSPARENT = 'rgba(250, 249, 247, 0)';
const BG_SOLID = 'rgba(250, 249, 247, 0.88)';
const BORDER_HIDDEN = 'rgba(225, 223, 218, 0)';
const BORDER_SHOWN = 'rgba(225, 223, 218, 1)';

/** Matches a query against the product fields a visitor would actually type. */
function searchProducts(query) {
  const term = query.trim().toLowerCase();
  if (!term) return [];

  return products
    .filter((product) => {
      const category = categoryBySlug[product.category];
      return [product.name, product.type, product.headline, category?.name]
        .filter(Boolean)
        .some((field) => field.toLowerCase().includes(term));
    })
    .slice(0, 6);
}

export function Navbar() {
  const scrolled = useScrolledPast(40);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useScrollLock(menuOpen);

  const results = useMemo(() => searchProducts(query), [query]);

  const closeAll = useCallback(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setQuery('');
  }, []);

  // Escape closes whichever overlay is open.
  useEffect(() => {
    if (!menuOpen && !searchOpen) return undefined;

    const onKeyDown = (event) => {
      if (event.key === 'Escape') closeAll();
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen, searchOpen, closeAll]);

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  const goToProduct = (id) => {
    closeAll();
    navigate(routes.product(id));
  };

  return (
    <>
      <motion.header
        className={`${styles.nav} ${scrolled ? styles.compact : ''}`}
        // initial={false} stops the bar animating its own background in on
        // first paint - it should simply be transparent over the hero.
        initial={false}
        animate={{
          backgroundColor: scrolled ? BG_SOLID : BG_TRANSPARENT,
          borderBottomColor: scrolled ? BORDER_SHOWN : BORDER_HIDDEN,
          backdropFilter: scrolled ? 'blur(16px)' : 'blur(0px)',
        }}
        transition={{ duration: 0.45, ease: EASE }}
      >
        <div className={`kawn-shell ${styles.inner}`}>
          <Link to={routes.home} className={styles.brand} aria-label="KAWN home">
            KAWN
            <span className={styles.brandDot} aria-hidden="true" />
          </Link>

          <nav className={styles.links} aria-label="Primary">
            {navLinks.map((item) =>
              item.to ? (
                <Link key={item.id} to={item.to} className={styles.link}>
                  {item.label}
                </Link>
              ) : (
                <a key={item.id} href={item.href} className={styles.link}>
                  {item.label}
                </a>
              ),
            )}
          </nav>

          <div className={styles.actions}>
            <button
              type="button"
              className={styles.iconButton}
              onClick={openSearch}
              aria-label="Search products"
            >
              <Search size={17} strokeWidth={1.6} aria-hidden="true" />
              <span className={styles.iconLabel}>Search</span>
            </button>

            <button
              type="button"
              className={`${styles.iconButton} ${styles.menuButton}`}
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={18} strokeWidth={1.6} aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.header>

      {/* ------------------------------------------------------- search */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            className={styles.searchBar}
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.4, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Product search"
          >
            <div className="kawn-shell">
              <div className={styles.searchInner}>
                <Search size={20} strokeWidth={1.6} aria-hidden="true" />
                <input
                  className={styles.searchInput}
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search KAWN products"
                  aria-label="Search KAWN products"
                  // Autofocus is correct here: the field exists only because
                  // the visitor just asked for it.
                  // eslint-disable-next-line jsx-a11y/no-autofocus
                  autoFocus
                />
                <span className={styles.searchHint}>Esc to close</span>
                <button
                  type="button"
                  className={styles.sheetClose}
                  style={{ position: 'static' }}
                  onClick={closeAll}
                  aria-label="Close search"
                >
                  <X size={20} strokeWidth={1.6} aria-hidden="true" />
                </button>
              </div>

              {query.trim() && (
                <div className={styles.results}>
                  {results.length === 0 ? (
                    <p className={styles.empty}>
                      Nothing matches “{query.trim()}”. Try “robot”, “solar” or “electric”.
                    </p>
                  ) : (
                    results.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        className={styles.resultRow}
                        onClick={() => goToProduct(product.id)}
                      >
                        <span className={styles.resultThumb}>
                          <ProductVisual item={product} />
                        </span>
                        <span>
                          <span className={styles.resultName}>{product.name}</span>
                          <span className={styles.resultType}> — {product.type}</span>
                        </span>
                        <span className={styles.resultMeta}>
                          {categoryBySlug[product.category]?.name}
                        </span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* -------------------------------------------------- mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            className={styles.sheet}
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.34, ease: EASE }}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <button
              type="button"
              className={styles.sheetClose}
              onClick={closeAll}
              aria-label="Close menu"
            >
              <X size={22} strokeWidth={1.6} aria-hidden="true" />
            </button>

            <nav className={styles.sheetLinks} aria-label="Mobile">
              {navLinks.map((item, index) => (
                <a
                  key={item.id}
                  href={item.href ?? item.to}
                  className={styles.sheetLink}
                  onClick={closeAll}
                >
                  {item.label}
                  <span className={styles.sheetIndex}>
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </a>
              ))}
            </nav>

            <div className={styles.sheetFoot}>
              <Button variant="primary" href="#categories" withArrow onClick={closeAll}>
                Explore the future
              </Button>
              <span className={styles.sheetMeta}>© 2026 KAWN</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
