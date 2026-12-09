import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { departments } from '@/config/departments';
import { routes } from '@/config/routes';
import { Button } from '@/components/ui/Button';
import { useSceneStore } from '@/store/sceneStore';
import { useDeviceCapability } from '@/hooks/useDeviceCapability';

/**
 * The homepage: the 3D tour, with the simple view as a real alternative.
 *
 * The tour is lazy-loaded, so three.js and drei - the largest thing in the
 * project - are a separate chunk that a visitor on the simple view, or one
 * whose device cannot run WebGL, never downloads at all.
 *
 * Which view is shown is decided by three things, in order:
 *   1. the visitor's explicit choice (`simpleView`, persisted)
 *   2. prefers-reduced-motion, or no WebGL at all
 *   3. otherwise, the tour
 *
 * The department grid renders underneath the tour either way, so the content
 * is reachable by scrolling past the house - the tour is an entrance, not a
 * gate.
 */
const Journey = lazy(() =>
  import('@/components/home/Journey').then((m) => ({ default: m.Journey })),
);
const SceneLoader = lazy(() =>
  import('@/components/home/SceneLoader').then((m) => ({ default: m.SceneLoader })),
);

function DepartmentGrid() {
  const { t } = useTranslation();

  return (
    <section id="departments" className="kawn-shell scroll-mt-24 py-24">
      <h2 className="kawn-label mb-10">{t('home.fallbackTitle')}</h2>

      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {departments.map((department) => (
          <li key={department.id}>
            <Link
              to={routes.department(department.slug)}
              className="group relative flex h-full min-h-64 flex-col justify-between overflow-hidden rounded-panel border border-edge bg-base-800 p-7 transition-all duration-500 hover:border-edge-strong"
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-px origin-left scale-x-0 transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right"
                style={{ background: department.accent }}
              />

              <div className="flex items-start justify-between gap-4">
                <span className="font-display text-sm tracking-[0.14em] text-ink-faint">
                  {department.index}
                </span>
                <span
                  aria-hidden="true"
                  className="size-2 rounded-full transition-transform duration-500 group-hover:scale-150"
                  style={{ background: department.accent }}
                />
              </div>

              <div>
                <h3 className="text-title">{t(department.titleKey)}</h3>
                <p className="mt-3 text-sm text-ink-muted">{t(department.taglineKey)}</p>
                <p
                  className="mt-6 text-[0.6875rem] font-semibold uppercase tracking-[0.18em] transition-transform duration-500 group-hover:translate-x-1 rtl:group-hover:-translate-x-1"
                  style={{ color: department.accent }}
                >
                  {t('common.explore')}
                </p>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The static opening used when the tour is not running. */
function SimpleHero() {
  const { t } = useTranslation();
  const setSimpleView = useSceneStore((s) => s.setSimpleView);
  const { fallback } = useDeviceCapability();

  return (
    <section className="relative overflow-hidden pt-36 pb-16">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(60% 50% at 50% 0%, rgba(255,203,113,0.13) 0%, rgba(13,18,21,0) 70%)',
        }}
      />

      <div className="kawn-shell relative">
        <p className="kawn-label">{t('brand.name')} — 01</p>
        <h1 className="mt-6 max-w-[16ch] text-hero font-medium">{t('journey.establish')}</h1>
        <p className="mt-7 max-w-[46ch] text-lead text-ink-muted">
          {fallback ? t('home.fallbackLead') : t('home.simpleLead')}
        </p>

        <div className="mt-10 flex flex-wrap gap-4">
          <Button href="#departments" size="lg">
            {t('common.explore')}
          </Button>
          {/* Offered only when the device could actually run the tour. */}
          {!fallback && (
            <Button variant="ghost" size="lg" onClick={() => setSimpleView(false)}>
              {t('home.view3d')}
            </Button>
          )}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  const simpleView = useSceneStore((s) => s.simpleView);
  const { fallback, lowPower } = useDeviceCapability();

  const showTour = !simpleView && !fallback;

  return (
    <main id="main">
      {showTour ? (
        <Suspense fallback={<div className="h-svh" aria-busy="true" />}>
          <SceneLoader />
          <Journey lowPower={lowPower} />
        </Suspense>
      ) : (
        <SimpleHero />
      )}

      <DepartmentGrid />
    </main>
  );
}
