import { useTranslation } from 'react-i18next';
import { LANGUAGES, type LanguageCode } from '@/i18n';

/**
 * Flips between English and Arabic.
 *
 * The button shows the language you would switch *to*, which is the convention
 * people expect, and i18next's languageChanged handler updates <html lang>
 * and <html dir> - so direction, font and all logical CSS follow from one call.
 */
export function LanguageToggle() {
  const { i18n, t } = useTranslation();
  const current = (i18n.resolvedLanguage ?? 'en') as LanguageCode;
  const next: LanguageCode = current === 'ar' ? 'en' : 'ar';

  return (
    <button
      type="button"
      onClick={() => void i18n.changeLanguage(next)}
      aria-label={t('a11y.toggleLanguage')}
      className="inline-flex h-10 items-center rounded-pill px-4 text-[0.6875rem] font-semibold tracking-[0.12em] text-ink-muted transition-colors hover:bg-white/5 hover:text-ink"
    >
      {LANGUAGES[next].label}
    </button>
  );
}
