import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { departments } from '@/config/departments';
import { routes } from '@/config/routes';
import { useCartStore, selectItemCount } from '@/store/cartStore';
import { LanguageToggle } from './LanguageToggle';

/**
 * The site header.
 *
 * Transparent over the 3D scene and solid once the page has scrolled, so the
 * opening shot is uninterrupted. Everything is positioned with logical
 * properties, so RTL needs no separate styles.
 */
export function Header() {
  const { t } = useTranslation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const itemCount = useCartStore(selectItemCount);

  useEffect(() => {
    const read = () => setScrolled(window.scrollY > 24);
    read();
    window.addEventListener('scroll', read, { passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    [
      'relative py-2 text-sm transition-colors duration-200',
      isActive ? 'text-ink' : 'text-ink-muted hover:text-ink',
    ].join(' ');

  return (
    <header
      className={[
        'fixed inset-x-0 top-0 z-100 border-b transition-all duration-500',
        scrolled
          ? 'border-edge bg-base/85 backdrop-blur-xl'
          : 'border-transparent bg-transparent',
      ].join(' ')}
    >
      <div className="kawn-shell flex h-16 items-center justify-between gap-6">
        <Link
          to={routes.home}
          className="font-display text-lg font-bold tracking-[0.3em] text-ink"
        >
          {t('brand.name')}
          <span className="ms-2 inline-block size-[5px] rounded-full bg-brand align-middle" />
        </Link>

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {departments.map((department) => (
            <NavLink
              key={department.id}
              to={routes.department(department.slug)}
              className={linkClass}
            >
              {t(department.titleKey)}
            </NavLink>
          ))}
          <NavLink to={routes.help} className={linkClass}>
            {t('nav.help')}
          </NavLink>
          <NavLink to={routes.compare} className={linkClass}>
            {t('nav.compare')}
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <LanguageToggle />

          <Link
            to={routes.cart}
            className="relative inline-flex h-10 items-center gap-2 rounded-pill px-4 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-white/5"
          >
            {t('nav.cart')}
            {itemCount > 0 && (
              <span className="rounded-pill bg-brand px-2 py-0.5 text-[0.625rem] leading-none text-white">
                {itemCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? t('a11y.closeMenu') : t('a11y.openMenu')}
            className="inline-flex h-10 items-center rounded-pill px-4 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-white/5 lg:hidden"
          >
            {menuOpen ? t('nav.close') : t('nav.menu')}
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav
          className="border-t border-edge bg-base-900/95 px-6 py-4 backdrop-blur-xl lg:hidden"
          aria-label="Mobile"
        >
          <ul className="flex flex-col">
            {[
              ...departments.map((d) => ({ to: routes.department(d.slug), label: t(d.titleKey) })),
              { to: routes.help, label: t('nav.help') },
              { to: routes.compare, label: t('nav.compare') },
              { to: routes.orders, label: t('nav.orders') },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setMenuOpen(false)}
                  className="block border-b border-edge py-4 font-display text-xl text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  );
}
