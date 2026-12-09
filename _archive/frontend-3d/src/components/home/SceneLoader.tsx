import { useProgress } from '@react-three/drei';
import { useTranslation } from 'react-i18next';

/**
 * Model loading progress.
 *
 * drei's useProgress reports on three.js's loading manager, so this tracks the
 * real asset queue rather than a timer. With placeholder primitives there is
 * almost nothing to load and it disappears immediately - which is correct, and
 * will start earning its place the moment real GLBs land in config/models.ts.
 */
export function SceneLoader() {
  const { active, progress } = useProgress();
  const { t } = useTranslation();

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-90 flex flex-col items-center justify-center bg-base"
      role="status"
      aria-live="polite"
    >
      <p className="kawn-label">{t('journey.loading')}</p>
      <div className="mt-6 h-px w-56 overflow-hidden bg-edge">
        <div
          className="h-full bg-brand transition-[width] duration-300"
          style={{ width: `${Math.round(progress)}%` }}
        />
      </div>
      <p className="mt-4 font-display text-sm tabular-nums text-ink-muted">
        {t('journey.loadingPercent', { percent: Math.round(progress) })}
      </p>
    </div>
  );
}
