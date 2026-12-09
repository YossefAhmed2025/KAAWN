import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getDepartment } from '@/config/departments';
import { getProductsByDepartment, tr, type Product } from '@/config/products';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/Button';
import { formatMoney } from '@/lib/solar';
import { NotFoundPage } from './NotFoundPage';

/**
 * A department: hero, filters, product grid - and, for solar, the calculator.
 *
 * One component serves all four. Which department it is comes from the route,
 * the accent comes from config, and the products come from the catalogue, so
 * the other three departments need no code of their own as their catalogues
 * fill out.
 */

const SolarCalculator = lazy(() =>
  import('@/components/solar/SolarCalculator').then((m) => ({ default: m.SolarCalculator })),
);

type SortKey = 'featured' | 'priceAsc' | 'priceDesc';

function ProductCard({ product, accent }: { product: Product; accent: string }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';

  return (
    <li>
      <Link
        to={routes.product(product.id)}
        className="group relative flex h-full flex-col justify-between overflow-hidden rounded-panel border border-edge bg-base-800 p-7 transition-all duration-500 hover:border-edge-strong"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right"
          style={{ background: accent }}
        />

        <div className="flex items-start justify-between gap-4">
          <span className="font-display text-lg tracking-[0.08em]">{product.name}</span>
          <span
            className={[
              'rounded-pill border px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.14em]',
              product.inStock ? 'border-edge text-ink-muted' : 'border-edge text-ink-faint',
            ].join(' ')}
          >
            {product.inStock ? t('common.inStock') : t('common.preOrder')}
          </span>
        </div>

        <p className="mt-2 text-sm text-ink-muted">{tr(product.type, lang)}</p>

        <ul className="mt-6 flex flex-col gap-2">
          {product.highlights.slice(0, 3).map((h) => (
            <li key={h.en} className="flex items-start gap-3 text-sm text-ink-muted">
              <span
                aria-hidden="true"
                className="mt-2 size-1 shrink-0 rounded-full"
                style={{ background: accent }}
              />
              {tr(h, lang)}
            </li>
          ))}
        </ul>

        <div className="mt-7 flex items-end justify-between gap-4 border-t border-edge pt-5">
          <span>
            <span className="kawn-label block">{t('common.from')}</span>
            <span className="font-display text-lg tabular-nums">
              {formatMoney(product.price, lang, product.currency)}
            </span>
          </span>
          <span
            className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
            style={{ color: accent }}
          >
            {t('common.explore')}
          </span>
        </div>
      </Link>
    </li>
  );
}

export default function DepartmentPage() {
  const { slug } = useParams();
  const { t } = useTranslation();
  const department = getDepartment(slug);

  const [sort, setSort] = useState<SortKey>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const all = useMemo(
    () => (department ? getProductsByDepartment(department.id) : []),
    [department],
  );

  const shown = useMemo(() => {
    const list = inStockOnly ? all.filter((p) => p.inStock) : [...all];
    if (sort === 'priceAsc') list.sort((a, b) => a.price - b.price);
    if (sort === 'priceDesc') list.sort((a, b) => b.price - a.price);
    return list;
  }, [all, sort, inStockOnly]);

  if (!department) return <NotFoundPage />;

  const accent = department.accent;

  return (
    <main id="main">
      {/* ------------------------------------------------------- hero */}
      <section className="relative overflow-hidden pt-32 pb-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(55% 45% at 50% 0%, rgb(${department.accentRgb} / 0.14) 0%, rgba(13,18,21,0) 70%)`,
          }}
        />
        <div className="kawn-shell relative">
          <p className="kawn-label" style={{ color: accent }}>
            {department.index} — {t(department.titleKey)}
          </p>
          <h1 className="mt-6 max-w-[16ch] text-hero font-medium">
            {t(department.headlineKey)}
          </h1>
          <p className="mt-6 max-w-[46ch] text-lead text-ink-muted">
            {t(department.taglineKey)}
          </p>

          {department.id === 'solar' && (
            <div className="mt-9">
              <Button variant="accent" accent={accent} href="#calculator" size="lg">
                {t('solar.calc.cta')}
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* --------------------------------------------- filters + grid */}
      <section className="kawn-shell pb-20">
        <div className="flex flex-wrap items-center justify-between gap-5 border-y border-edge py-4">
          <p className="text-sm text-ink-muted">
            {t('department.count', { count: shown.length })}
          </p>

          <div className="flex flex-wrap items-center gap-5">
            <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-muted">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="size-4 accent-[var(--accent)]"
                style={{ accentColor: accent }}
              />
              {t('department.inStockOnly')}
            </label>

            <label className="flex items-center gap-3 text-sm text-ink-muted">
              <span className="kawn-label">{t('department.sort')}</span>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
                className="rounded-panel border border-edge bg-base-800 px-3 py-2 text-sm text-ink outline-none"
              >
                <option value="featured">{t('department.sortFeatured')}</option>
                <option value="priceAsc">{t('department.sortPriceAsc')}</option>
                <option value="priceDesc">{t('department.sortPriceDesc')}</option>
              </select>
            </label>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="py-20 text-center text-lead text-ink-muted">
            {t('department.empty')}
          </p>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((product) => (
              <ProductCard key={product.id} product={product} accent={accent} />
            ))}
          </ul>
        )}
      </section>

      {/* ------------------------------------- solar: the calculator */}
      {department.id === 'solar' && (
        <section className="kawn-shell pb-24">
          <Suspense
            fallback={<div className="h-96 rounded-panel border border-edge" aria-busy="true" />}
          >
            <SolarCalculator />
          </Suspense>
        </section>
      )}
    </main>
  );
}
