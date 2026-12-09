import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { departments } from '@/config/departments';
import { routes } from '@/config/routes';

export function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="border-t border-edge bg-base-900">
      <div className="kawn-shell grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="font-display text-xl font-bold tracking-[0.3em] text-ink">
            {t('brand.name')}
          </p>
          <p className="mt-3 max-w-[30ch] text-sm text-ink-muted">{t('brand.tagline')}</p>
        </div>

        <nav aria-label={t('nav.menu')}>
          <h2 className="kawn-label mb-4">{t('nav.home')}</h2>
          <ul className="flex flex-col gap-3">
            {departments.map((d) => (
              <li key={d.id}>
                <Link
                  to={routes.department(d.slug)}
                  className="text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  {t(d.titleKey)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label={t('nav.help')}>
          <h2 className="kawn-label mb-4">{t('nav.help')}</h2>
          <ul className="flex flex-col gap-3">
            {[
              { to: routes.help, label: t('nav.help') },
              { to: routes.compare, label: t('nav.compare') },
              { to: routes.orders, label: t('nav.orders') },
            ].map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  className="text-sm text-ink-muted transition-colors hover:text-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-end">
          <p className="text-sm text-ink-faint">© 2026 {t('brand.name')}</p>
        </div>
      </div>
    </footer>
  );
}
