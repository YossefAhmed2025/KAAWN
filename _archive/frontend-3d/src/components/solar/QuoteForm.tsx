import { useId, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/Button';
import { formatMoney, formatNumber, type SolarResult } from '@/lib/solar';

/**
 * "Request a quote", at the end of the calculator.
 *
 * Validates on the client and assembles the full request - the contact details
 * *and* the sizing the calculator arrived at, because a quote request without
 * the numbers behind it is just a phone number.
 *
 * It does not pretend to send anything. There is no quotes endpoint until
 * phase 4, so on submit it shows exactly what would be sent and says so. A
 * fake success toast would be worse than no form at all: someone would wait
 * for a call that was never going to come.
 */

interface Fields {
  name: string;
  phone: string;
  email: string;
  governorate: string;
  notes: string;
}

const EMPTY: Fields = { name: '', phone: '', email: '', governorate: '', notes: '' };

export function QuoteForm({
  result,
  bill,
  roof,
}: {
  result: SolarResult;
  bill: number;
  roof: number;
}) {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const baseId = useId();

  const [fields, setFields] = useState<Fields>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof Fields, string>>>({});
  const [payload, setPayload] = useState<string | null>(null);

  const set = (key: keyof Fields) => (value: string) =>
    setFields((f) => ({ ...f, [key]: value }));

  function validate(): boolean {
    const next: Partial<Record<keyof Fields, string>> = {};

    if (fields.name.trim().length < 2) next.name = t('solar.quote.errName');
    // Egyptian mobiles are 11 digits; accept spaces and a leading +20.
    const digits = fields.phone.replace(/[\s-]/g, '');
    if (!/^(\+?20)?0?1\d{9}$/.test(digits)) next.phone = t('solar.quote.errPhone');
    if (fields.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(fields.email)) {
      next.email = t('solar.quote.errEmail');
    }
    if (fields.governorate.trim().length < 2) next.governorate = t('solar.quote.errGovernorate');

    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!validate()) return;

    setPayload(
      JSON.stringify(
        {
          contact: {
            name: fields.name.trim(),
            phone: fields.phone.trim(),
            email: fields.email.trim() || null,
            governorate: fields.governorate.trim(),
            notes: fields.notes.trim() || null,
          },
          sizing: {
            monthlyBill: bill,
            roofArea: roof,
            panels: result.panels,
            systemKw: Number(result.systemKw.toFixed(2)),
            installedCost: Math.round(result.installedCost),
            monthlySavings: Math.round(result.monthlySavings),
            paybackYears: Number.isFinite(result.paybackYears)
              ? Number(result.paybackYears.toFixed(1))
              : null,
          },
          locale: lang,
        },
        null,
        2,
      ),
    );
  }

  const field = (
    key: keyof Fields,
    label: string,
    type: 'text' | 'tel' | 'email' = 'text',
    required = true,
  ) => {
    const id = `${baseId}-${key}`;
    const error = errors[key];
    return (
      <div>
        <label htmlFor={id} className="kawn-label">
          {label}
          {!required && <span className="ms-2 normal-case">{t('solar.quote.optional')}</span>}
        </label>
        <input
          id={id}
          type={type}
          value={fields[key]}
          onChange={(e) => set(key)(e.target.value)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          className={[
            'mt-2 w-full rounded-panel border bg-base-900 px-4 py-3 text-ink outline-none transition-colors',
            error ? 'border-red-400' : 'border-edge focus:border-[var(--color-solar)]',
          ].join(' ')}
        />
        {error && (
          <p id={`${id}-error`} className="mt-2 text-sm text-red-400" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <div id="quote" className="scroll-mt-24 rounded-panel border border-edge p-6 sm:p-8">
      <h3 className="text-title">{t('solar.quote.title')}</h3>
      <p className="mt-3 max-w-[54ch] text-sm text-ink-muted">{t('solar.quote.lead')}</p>

      <form className="mt-8 grid gap-6 sm:grid-cols-2" onSubmit={onSubmit} noValidate>
        {field('name', t('solar.quote.name'))}
        {field('phone', t('solar.quote.phone'), 'tel')}
        {field('email', t('solar.quote.email'), 'email', false)}
        {field('governorate', t('solar.quote.governorate'))}

        <div className="sm:col-span-2">
          <label htmlFor={`${baseId}-notes`} className="kawn-label">
            {t('solar.quote.notes')}
            <span className="ms-2 normal-case">{t('solar.quote.optional')}</span>
          </label>
          <textarea
            id={`${baseId}-notes`}
            rows={3}
            value={fields.notes}
            onChange={(e) => set('notes')(e.target.value)}
            className="mt-2 w-full rounded-panel border border-edge bg-base-900 px-4 py-3 text-ink outline-none transition-colors focus:border-[var(--color-solar)]"
          />
        </div>

        <div className="sm:col-span-2">
          {/* The sizing travels with the request, so a salesperson opens it
              knowing what was quoted rather than starting from scratch. */}
          <p className="mb-5 text-sm text-ink-faint">
            {t('solar.quote.attached', {
              panels: formatNumber(result.panels, lang),
              kw: formatNumber(result.systemKw, lang, 2),
              cost: formatMoney(result.installedCost, lang),
            })}
          </p>
          <Button variant="accent" accent="var(--color-solar)" size="lg">
            {t('solar.quote.submit')}
          </Button>
        </div>
      </form>

      {payload && (
        <div className="mt-8 rounded-panel border border-[color-mix(in_oklab,var(--color-solar)_40%,transparent)] bg-base-900 p-6">
          <p className="kawn-label" style={{ color: 'var(--color-solar)' }}>
            {t('solar.quote.readyTitle')}
          </p>
          <p className="mt-3 text-sm text-ink-muted">{t('solar.quote.readyBody')}</p>
          <pre className="mt-4 overflow-x-auto rounded border border-edge bg-base-800 p-4 text-left text-xs text-ink-muted" dir="ltr">
            {payload}
          </pre>
        </div>
      )}
    </div>
  );
}
