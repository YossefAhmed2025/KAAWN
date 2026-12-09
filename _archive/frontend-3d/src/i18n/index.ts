import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import en from './en.json';
import ar from './ar.json';

/**
 * i18n and direction.
 *
 * Direction is a property of the language, so it is derived here rather than
 * stored anywhere: adding a third language means one entry in LANGUAGES, and
 * the document direction, font family and every logical CSS property follow
 * on their own.
 *
 * The layout uses logical properties throughout (`ps-*`, `me-*`, `start-*`),
 * so RTL is a `dir` attribute rather than a mirrored stylesheet.
 */

export const LANGUAGES = {
  en: { label: 'English', dir: 'ltr' as const },
  ar: { label: 'العربية', dir: 'rtl' as const },
};

export type LanguageCode = keyof typeof LANGUAGES;

export function isLanguage(value: string): value is LanguageCode {
  return value in LANGUAGES;
}

export function directionFor(code: string): 'ltr' | 'rtl' {
  return isLanguage(code) ? LANGUAGES[code].dir : 'ltr';
}

/** Mirrors the active language onto <html>, which drives CSS and screen readers. */
export function applyDocumentLanguage(code: string): void {
  const normalised = isLanguage(code) ? code : 'en';
  const root = document.documentElement;
  root.lang = normalised;
  root.dir = directionFor(normalised);
}

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      ar: { translation: ar },
    },
    fallbackLng: 'en',
    supportedLngs: Object.keys(LANGUAGES),
    // Treat `ar-EG` and friends as `ar`.
    load: 'languageOnly',
    interpolation: { escapeValue: false },
    detection: {
      order: ['localStorage', 'navigator', 'htmlTag'],
      caches: ['localStorage'],
      lookupLocalStorage: 'kawn-lang',
    },
  });

i18n.on('languageChanged', applyDocumentLanguage);
applyDocumentLanguage(i18n.resolvedLanguage ?? 'en');

export default i18n;
