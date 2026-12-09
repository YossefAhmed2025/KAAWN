import { useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { HouseScene } from '@/components/three/HouseScene';
import type { CameraRigHandle } from '@/components/three/CameraRig';
import { Button } from '@/components/ui/Button';
import { cameraStops, JOURNEY_PAGES } from '@/config/journey';
import { departments, type Department } from '@/config/departments';
import { routes } from '@/config/routes';
import { useJourneyScroll } from '@/hooks/useJourneyScroll';
import { useSceneStore } from '@/store/sceneStore';

/**
 * The scrolling tour of the KAWN house.
 *
 * Structure: a tall container holds the scroll distance, a sticky viewport
 * inside it pins the canvas, and the headline overlay sits above that. The
 * camera reads scroll progress from a ref inside the render loop, so a full
 * scroll of the tour causes four React renders - one per stop - rather than
 * one per frame.
 */
export function Journey({ lowPower = false }: { lowPower?: boolean }) {
  const { t } = useTranslation();
  const rigRef = useRef<CameraRigHandle>(null);
  const skipIntro = useSceneStore((s) => s.skipIntro);
  const setSimpleView = useSceneStore((s) => s.setSimpleView);

  const stopPositions = useMemo(() => cameraStops.map((stop) => stop.at), []);
  const { containerRef, progressRef, stopIndex } = useJourneyScroll(
    cameraStops.length,
    stopPositions,
  );

  const stop = cameraStops[stopIndex] ?? cameraStops[0];
  const department = stop.department
    ? departments.find((d) => d.id === stop.department)
    : null;

  const focusDepartment = (target: Department) => rigRef.current?.flyTo(target);

  /** Jumps past the tour to the department list below it. */
  const handleSkip = () => {
    skipIntro();
    const end = containerRef.current;
    if (!end) return;
    window.scrollTo({
      top: end.offsetTop + end.offsetHeight - window.innerHeight,
      behavior: 'smooth',
    });
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ height: `${JOURNEY_PAGES * 100}svh` }}
    >
      <div className="sticky top-0 h-svh w-full overflow-hidden">
        {/* ------------------------------------------------- the house */}
        <div className="absolute inset-0" aria-hidden="true">
          <HouseScene
            progressRef={progressRef}
            rigRef={rigRef}
            lowPower={lowPower}
            onFocusDepartment={focusDepartment}
          />
        </div>

        {/* Keeps the headline legible over whatever the camera is looking at. */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(13,18,21,0.94) 0%, rgba(13,18,21,0.38) 34%, rgba(13,18,21,0) 62%)',
          }}
        />

        {/* ----------------------------------------------- the overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-14">
          <div className="kawn-shell">
            <p
              className="kawn-label mb-4"
              style={department ? { color: department.accent } : undefined}
            >
              {department ? `${department.index} — ${t(department.titleKey)}` : t('brand.name')}
            </p>

            {/*
              Keyed on the stop so React remounts it and the entry animation
              replays each time the camera arrives somewhere new.
            */}
            <h1
              key={stop.id}
              className="max-w-[18ch] text-display animate-[kawn-rise_0.8s_cubic-bezier(0.22,1,0.36,1)_both]"
            >
              {t(stop.headlineKey)}
            </h1>

            <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-4">
              {department ? (
                <Button
                  variant="accent"
                  accent={department.accent}
                  to={routes.department(department.slug)}
                >
                  {t('journey.enterDepartment', { name: t(department.titleKey) })}
                </Button>
              ) : (
                <span className="kawn-label">{t('journey.scrollHint')}</span>
              )}

              <Button variant="quiet" size="sm" onClick={handleSkip}>
                {t('journey.skipIntro')}
              </Button>
              <Button variant="quiet" size="sm" onClick={() => setSimpleView(true)}>
                {t('home.viewSimple')}
              </Button>
            </div>
          </div>
        </div>

        {/* ------------------------------------------------- progress */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 flex gap-1 px-6 pb-4"
          aria-hidden="true"
        >
          {cameraStops.map((s, index) => (
            <span
              key={s.id}
              className="h-px flex-1 transition-colors duration-500"
              style={{
                background:
                  index <= stopIndex
                    ? (department?.accent ?? 'var(--color-brand)')
                    : 'var(--color-edge)',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
