import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './Button';
import { routes } from '@/config/routes';

/**
 * The standard frame for a page whose content arrives in a later phase.
 *
 * Deliberately honest: it names the phase rather than pretending to be a
 * finished page. Every one of these is replaced by real content as its phase
 * lands - this is scaffolding for the delivery order in the brief, not a
 * permanent placeholder.
 */
export function PhaseShell({
  title,
  phase,
  children,
  accent,
}: {
  title: string;
  phase: number;
  children?: ReactNode;
  accent?: string;
}) {
  const { t } = useTranslation();

  return (
    <main id="main" className="kawn-shell min-h-[70vh] pt-32 pb-24">
      <p className="kawn-label" style={accent ? { color: accent } : undefined}>
        {t('common.comingInPhase', { phase })}
      </p>
      <h1 className="mt-5 text-display">{title}</h1>
      {children && <div className="mt-8 max-w-prose text-lead text-ink-muted">{children}</div>}
      <div className="mt-10">
        <Button to={routes.home} variant="ghost">
          {t('common.backHome')}
        </Button>
      </div>
    </main>
  );
}
