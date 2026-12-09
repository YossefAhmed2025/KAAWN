import { useMemo, useState, useId } from 'react';
import { useTranslation } from 'react-i18next';
import { solarConfig } from '@/config/solar';
import { calculateSolar, formatMoney, formatNumber } from '@/lib/solar';
import { Button } from '@/components/ui/Button';
import { QuoteForm } from './QuoteForm';

/**
 * Sizes a solar system from a bill and a roof.
 *
 * Two inputs, because two is what someone will actually fill in. Everything
 * else - sun hours, panel rating, cost per kW, the tariff - comes from
 * config/solar.ts and is stated on screen, so the result is inspectable rather
 * than a number from nowhere.
 *
 * The result updates as you drag. There is no "calculate" button because
 * nothing is being sent anywhere: it is arithmetic, and watching the payback
 * move as you change the bill is the useful part.
 */

function Stat({
  value,
  label,
  accent = false,
}: {
  value: string;
  label: string;
  accent?: boolean;
}) {
  return (
    <div className="border-t border-edge pt-4">
      <p
        className="font-display text-2xl tabular-nums"
        style={accent ? { color: 'var(--color-solar)' } : undefined}
      >
        {value}
      </p>
      <p className="kawn-label mt-1">{label}</p>
    </div>
  );
}

export function SolarCalculator() {
  const { t, i18n } = useTranslation();
  const lang = i18n.resolvedLanguage ?? 'en';
  const billId = useId();
  const roofId = useId();

  const [bill, setBill] = useState(solarConfig.billRange.default);
  const [roof, setRoof] = useState(solarConfig.roofRange.default);

  const result = useMemo(
    () => calculateSolar({ monthlyBill: bill, roofArea: roof }),
    [bill, roof],
  );

  const money = (n: number) => formatMoney(n, lang);
  const num = (n: number, d = 0) => formatNumber(n, lang, d);

  return (
    <section
      id="calculator"
      className="scroll-mt-24 rounded-panel border border-edge bg-base-800 p-6 sm:p-10"
      aria-labelledby="calc-heading"
    >
      <p className="kawn-label" style={{ color: 'var(--color-solar)' }}>
        {t('solar.calc.eyebrow')}
      </p>
      <h2 id="calc-heading" className="mt-4 text-display">
        {t('solar.calc.title')}
      </h2>
      <p className="mt-4 max-w-[52ch] text-lead text-ink-muted">{t('solar.calc.lead')}</p>

      <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* -------------------------------------------------- inputs */}
        <div className="flex flex-col gap-8">
          <div>
            <label htmlFor={billId} className="kawn-label">
              {t('solar.calc.billLabel')}
            </label>
            <p className="mt-2 font-display text-3xl tabular-nums">{money(bill)}</p>
            <input
              id={billId}
              type="range"
              min={solarConfig.billRange.min}
              max={solarConfig.billRange.max}
              step={solarConfig.billRange.step}
              value={bill}
              onChange={(e) => setBill(Number(e.target.value))}
              className="mt-4 w-full accent-[var(--color-solar)]"
              aria-describedby={`${billId}-hint`}
            />
            <p id={`${billId}-hint`} className="mt-2 text-sm text-ink-faint">
              {t('solar.calc.billHint', {
                kwh: num(result.monthlyKwh),
                tariff: num(solarConfig.tariffPerKwh, 2),
              })}
            </p>
          </div>

          <div>
            <label htmlFor={roofId} className="kawn-label">
              {t('solar.calc.roofLabel')}
            </label>
            <p className="mt-2 font-display text-3xl tabular-nums">
              {num(roof)} {t('solar.calc.m2')}
            </p>
            <input
              id={roofId}
              type="range"
              min={solarConfig.roofRange.min}
              max={solarConfig.roofRange.max}
              step={solarConfig.roofRange.step}
              value={roof}
              onChange={(e) => setRoof(Number(e.target.value))}
              className="mt-4 w-full accent-[var(--color-solar)]"
              aria-describedby={`${roofId}-hint`}
            />
            <p id={`${roofId}-hint`} className="mt-2 text-sm text-ink-faint">
              {t('solar.calc.roofHint', {
                usable: num(solarConfig.roofUsableFraction * 100),
                area: num(solarConfig.panelAreaM2, 1),
              })}
            </p>
          </div>

          {/* The assumptions, on screen rather than buried in a file. */}
          <details className="rounded-panel border border-edge p-4">
            <summary className="cursor-pointer text-sm text-ink-muted">
              {t('solar.calc.assumptions')}
            </summary>
            <ul className="mt-4 flex flex-col gap-2 text-sm text-ink-faint">
              <li>{t('solar.calc.assumeSun', { hours: num(solarConfig.peakSunHours, 1) })}</li>
              <li>
                {t('solar.calc.assumeLoss', {
                  percent: num((1 - solarConfig.performanceRatio) * 100),
                })}
              </li>
              <li>{t('solar.calc.assumePanel', { watts: num(solarConfig.panelWatts) })}</li>
              <li>{t('solar.calc.assumeCost', { cost: money(solarConfig.costPerKw) })}</li>
              <li>
                {t('solar.calc.assumeRise', {
                  percent: num(solarConfig.annualTariffRise * 100),
                })}
              </li>
            </ul>
          </details>
        </div>

        {/* ------------------------------------------------- results */}
        <div
          className="kawn-glass rounded-panel p-6 sm:p-8"
          // Results change as the sliders move, so they are announced politely
          // rather than interrupting on every step.
          aria-live="polite"
        >
          {result.panels === 0 ? (
            <p className="text-lead text-ink-muted">{t('solar.calc.tooSmall')}</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                <Stat value={num(result.panels)} label={t('solar.calc.panels')} accent />
                <Stat
                  value={`${num(result.systemKw, 2)} ${t('solar.calc.kw')}`}
                  label={t('solar.calc.systemSize')}
                  accent
                />
                <Stat value={money(result.monthlySavings)} label={t('solar.calc.monthlySaving')} />
                <Stat
                  value={
                    Number.isFinite(result.paybackYears)
                      ? t('solar.calc.years', { years: num(result.paybackYears, 1) })
                      : '—'
                  }
                  label={t('solar.calc.payback')}
                />
                <Stat
                  value={`${num(result.co2PerYear / 1000, 1)} ${t('solar.calc.tonnes')}`}
                  label={t('solar.calc.co2')}
                />
                <Stat value={money(result.installedCost)} label={t('solar.calc.cost')} />
              </div>

              <div className="mt-8 border-t border-edge pt-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-ink-muted">{t('solar.calc.coverage')}</span>
                  <span className="font-display tabular-nums">
                    {num(result.coverage * 100)}%
                  </span>
                </div>
                <div className="mt-3 h-1.5 overflow-hidden rounded-pill bg-base-600">
                  <div
                    className="h-full rounded-pill transition-[width] duration-300"
                    style={{
                      width: `${Math.min(100, result.coverage * 100)}%`,
                      background: 'var(--color-solar)',
                    }}
                  />
                </div>

                {/* The roof, not the bill, decided the answer - say so. */}
                {result.roofLimited && (
                  <p className="mt-4 text-sm text-ink-muted">
                    {t('solar.calc.roofLimited', {
                      max: num(result.maxPanelsOnRoof),
                    })}
                  </p>
                )}

                <p className="mt-4 text-sm text-ink-faint">
                  {t('solar.calc.lifetime', { amount: money(result.lifetimeSavings) })}
                </p>
              </div>
            </>
          )}

          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="accent" accent="var(--color-solar)" href="#quote">
              {t('solar.calc.requestQuote')}
            </Button>
          </div>
        </div>
      </div>

      <p className="mt-8 max-w-[70ch] text-sm text-ink-faint">{t('solar.calc.disclaimer')}</p>

      <div className="mt-10">
        <QuoteForm result={result} bill={bill} roof={roof} />
      </div>
    </section>
  );
}
