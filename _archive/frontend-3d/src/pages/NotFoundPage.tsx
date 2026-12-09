import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { routes } from '@/config/routes';

export function NotFoundPage() {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  return (
    <main id="main" className="kawn-shell flex min-h-[70vh] flex-col justify-center pt-32 pb-24">
      <p className="kawn-label text-brand">404</p>
      <h1 className="mt-5 text-display">{t('common.notFoundTitle')}</h1>
      <p className="mt-6 max-w-prose text-lead text-ink-muted">{t('common.notFoundBody')}</p>
      <code className="mt-6 w-fit rounded border border-edge bg-base-800 px-3 py-1.5 font-display text-sm">
        {pathname}
      </code>
      <div className="mt-10">
        <Button to={routes.home}>{t('common.backHome')}</Button>
      </div>
    </main>
  );
}

export default NotFoundPage;
