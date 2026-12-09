import { lazy, Suspense, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getProduct, getProductsByDepartment, tr } from '@/config/products';
import { departments } from '@/config/departments';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/Button';
import { formatMoney } from '@/lib/solar';
import { useCartStore } from '@/store/cartStore';
import { NotFoundPage } from './NotFoundPage';

/**
 * A product.
 *
 * The price is derived from the base, the chosen variant and the ticked
 * add-ons on every render - never stored - so the figure on the sticky bar and
 * the figure that goes in the cart cannot drift apart. The server recalculates
 * it at checkout regardless; this is for the customer's benefit, not the
 * till's.
 */

const ModelViewer = lazy(() =>
  import('@/components/product/ModelViewer').then((m) => ({ default: m.ModelViewer })),
);

type Tab = 'specs' | 'faq';

export default function ProductPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const product = getProduct(id);

  const addLine = useCartStore((s) => s.addLine);
  const [variantId, setVariantId] = useState<string | null>(null);
  const [addOnIds, setAddOnIds] = useState<string[]>([]);
  const [tab, setTab] = useState<Tab>('specs');
  const [added, setAdded] = useState(false);

  const department = departments.find((d) => d.id === product?.department);

  const variant = useMemo(
    () => product?.variants.find((v) => v.id === variantId) ?? product?.variants[0] ?? null,
    [product, variantId],
  );

  const chosenAddOns = useMemo(
    () => product?.addOns.filter((a) => addOnIds.includes(a.id)) ?? [],
    [product, addOnIds],
  );

  const total = useMemo(() => {
    if (!product) return 0;
    const addOns = chosenAddOns.reduce((sum, a) => sum + a.price, 0);
    return product.price + (variant?.priceDelta ?? 0) + addOns;
  }, [product, variant, chosenAddOns]);

  if (!product || !department) return <NotFoundPage />;

  const accent = department.accent;
  const related = getProductsByDepartment(product.department)
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const money = (n: number) => formatMoney(n, lang, product.currency);

  const toggleAddOn = (addOnId: string) =>
    setAddOnIds((ids) =>
      ids.includes(addOnId) ? ids.filter((x) => x !== addOnId) : [...ids, addOnId],
    );

  const addToCart = () => {
    addLine({
      productId: product.id,
      name: product.name,
      department: product.department,
      unitPrice: product.price + (variant?.priceDelta ?? 0),
      quantity: 1,
      variant: variant?.id ?? null,
      addOns: chosenAddOns.map((a) => ({ id: a.id, name: tr(a.name, lang), price: a.price })),
      depositAmount: product.deposit,
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  };

  return (
    <main id="main" className="pb-32">
      <div className="kawn-shell pt-28">
        {/* breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-ink-faint" aria-label="Breadcrumb">
          <Link to={routes.home} className="transition-colors hover:text-ink">
            {t('nav.home')}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={routes.department(department.slug)}
            className="transition-colors hover:text-ink"
          >
            {t(department.titleKey)}
          </Link>
        </nav>

        <div className="mt-8 grid gap-12 lg:grid-cols-2">
          {/* ------------------------------------------------ viewer */}
          <div>
            {product.model ? (
              <Suspense
                fallback={
                  <div
                    className="aspect-square rounded-panel border border-edge bg-base-800"
                    aria-busy="true"
                  />
                }
              >
                <ModelViewer
                  src={product.model}
                  alt={`${product.name} — ${tr(product.type, lang)}`}
                  hotspots={product.hotspots}
                  accent={accent}
                />
              </Suspense>
            ) : (
              <div className="grid aspect-square place-items-center rounded-panel border border-edge bg-base-800 p-10 text-center">
                <p className="text-sm text-ink-muted">{t('product.noModel')}</p>
              </div>
            )}
          </div>

          {/* -------------------------------------------------- detail */}
          <div>
            <p className="kawn-label" style={{ color: accent }}>
              {t(department.titleKey)}
            </p>
            <h1 className="mt-4 font-display text-display">{product.name}</h1>
            <p className="mt-3 text-lead text-ink-muted">{tr(product.type, lang)}</p>
            <p className="mt-7 max-w-[52ch] text-ink-muted">{tr(product.description, lang)}</p>

            {/* variants */}
            {product.variants.length > 0 && (
              <fieldset className="mt-9">
                <legend className="kawn-label">{t('product.variant')}</legend>
                <div className="mt-4 flex flex-wrap gap-3">
                  {product.variants.map((v) => {
                    const active = (variant?.id ?? null) === v.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setVariantId(v.id)}
                        aria-pressed={active}
                        className={[
                          'flex items-center gap-3 rounded-pill border px-4 py-2.5 text-sm transition-colors',
                          active ? 'text-ink' : 'border-edge text-ink-muted hover:text-ink',
                        ].join(' ')}
                        style={active ? { borderColor: accent } : undefined}
                      >
                        {v.swatch && (
                          <span
                            aria-hidden="true"
                            className="size-3 rounded-full border border-edge"
                            style={{ background: v.swatch }}
                          />
                        )}
                        {tr(v.name, lang)}
                        {v.priceDelta !== 0 && (
                          <span className="tabular-nums text-ink-faint">
                            {v.priceDelta > 0 ? '+' : ''}
                            {money(v.priceDelta)}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* add-ons */}
            {product.addOns.length > 0 && (
              <fieldset className="mt-9">
                <legend className="kawn-label">{t('product.addOns')}</legend>
                <div className="mt-4 flex flex-col gap-3">
                  {product.addOns.map((addOn) => {
                    const checked = addOnIds.includes(addOn.id);
                    return (
                      <label
                        key={addOn.id}
                        className={[
                          'flex cursor-pointer items-start gap-4 rounded-panel border p-4 transition-colors',
                          checked ? '' : 'border-edge hover:border-edge-strong',
                        ].join(' ')}
                        style={checked ? { borderColor: accent } : undefined}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddOn(addOn.id)}
                          className="mt-1 size-4"
                          style={{ accentColor: accent }}
                        />
                        <span className="flex-1">
                          <span className="flex flex-wrap items-baseline justify-between gap-3">
                            <span className="text-sm font-medium text-ink">
                              {tr(addOn.name, lang)}
                            </span>
                            <span className="font-display text-sm tabular-nums">
                              +{money(addOn.price)}
                            </span>
                          </span>
                          <span className="mt-1 block text-sm text-ink-muted">
                            {tr(addOn.description, lang)}
                          </span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            )}

            {/* tabs */}
            <div className="mt-12">
              <div className="flex gap-6 border-b border-edge" role="tablist">
                {(['specs', 'faq'] as Tab[])
                  .filter((key) => (key === 'faq' ? product.faq.length > 0 : true))
                  .map((key) => (
                    <button
                      key={key}
                      role="tab"
                      type="button"
                      aria-selected={tab === key}
                      onClick={() => setTab(key)}
                      className={[
                        '-mb-px border-b-2 pb-3 text-sm transition-colors',
                        tab === key ? 'text-ink' : 'border-transparent text-ink-muted hover:text-ink',
                      ].join(' ')}
                      style={tab === key ? { borderColor: accent } : undefined}
                    >
                      {t(`product.${key}`)}
                    </button>
                  ))}
              </div>

              <div role="tabpanel" className="pt-6">
                {tab === 'specs' &&
                  product.specs.map((group) => (
                    <div key={group.id} className="mb-8">
                      <h3 className="kawn-label mb-4">{tr(group.title, lang)}</h3>
                      <dl className="flex flex-col">
                        {group.rows.map((row) => (
                          <div
                            key={row.label.en}
                            className="flex justify-between gap-6 border-b border-edge py-3 text-sm"
                          >
                            <dt className="text-ink-muted">{tr(row.label, lang)}</dt>
                            <dd className="text-end font-medium text-ink">{tr(row.value, lang)}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  ))}

                {tab === 'faq' && (
                  <div className="flex flex-col gap-4">
                    {product.faq.map((item) => (
                      <details
                        key={item.q.en}
                        className="rounded-panel border border-edge p-5"
                      >
                        <summary className="cursor-pointer text-sm font-medium text-ink">
                          {tr(item.q, lang)}
                        </summary>
                        <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                          {tr(item.a, lang)}
                        </p>
                      </details>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------- related */}
        {related.length > 0 && (
          <section className="mt-24">
            <h2 className="kawn-label mb-6">{t('product.related')}</h2>
            <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((other) => (
                <li key={other.id}>
                  <Link
                    to={routes.product(other.id)}
                    className="flex h-full flex-col justify-between rounded-panel border border-edge bg-base-800 p-6 transition-colors hover:border-edge-strong"
                  >
                    <span className="font-display text-base">{other.name}</span>
                    <span className="mt-2 text-sm text-ink-muted">{tr(other.type, lang)}</span>
                    <span className="mt-5 font-display text-sm tabular-nums">
                      {formatMoney(other.price, lang, other.currency)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* ------------------------------------------- sticky buy bar */}
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-edge bg-base/90 backdrop-blur-xl">
        <div className="kawn-shell flex flex-wrap items-center justify-between gap-4 py-4">
          <div>
            <p className="kawn-label">
              {product.deposit ? t('product.payableNow') : t('product.total')}
            </p>
            <p className="font-display text-xl tabular-nums">
              {money(product.deposit ?? total)}
              {product.deposit && (
                <span className="ms-3 text-sm font-normal text-ink-muted">
                  {t('product.ofTotal', { total: money(total) })}
                </span>
              )}
            </p>
          </div>

          <div className="flex items-center gap-4">
            {added && (
              <span className="text-sm" style={{ color: accent }} role="status">
                {t('product.added')}
              </span>
            )}
            <Button
              variant="accent"
              accent={accent}
              onClick={addToCart}
              size="lg"
            >
              {product.deposit ? t('product.reserve') : t('common.addToCart')}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
