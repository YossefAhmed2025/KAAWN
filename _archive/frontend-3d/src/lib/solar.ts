import { solarConfig, type SolarConfig } from '@/config/solar';

/**
 * The solar sizing calculation.
 *
 * Kept out of the component entirely so it can be read, checked and tested as
 * arithmetic rather than as a form. Every intermediate figure is returned, not
 * just the headline, because a customer who is about to spend six figures is
 * entitled to see how the number was reached.
 *
 * The roof is a hard constraint: if it cannot hold the panels the system needs,
 * the result is the system the roof can actually take, and `roofLimited` says
 * so. Quietly recommending a system that does not fit would be worse than
 * useless.
 */

export interface SolarInput {
  /** Monthly electricity bill, in the configured currency. */
  monthlyBill: number;
  /** Total roof area available, in square metres. */
  roofArea: number;
}

export interface SolarResult {
  /** Consumption implied by the bill, kWh per month. */
  monthlyKwh: number;
  /** System the consumption alone would call for, kW. */
  idealSystemKw: number;
  /** System actually recommended once the roof is taken into account, kW. */
  systemKw: number;
  panels: number;
  /** Panels the roof could hold at most. */
  maxPanelsOnRoof: number;
  /** True when the roof, not the bill, decided the system size. */
  roofLimited: boolean;
  areaUsedM2: number;
  /** Generation of the recommended system, kWh per month. */
  generatedKwh: number;
  /** Share of consumption covered, 0 to 1. */
  coverage: number;
  monthlySavings: number;
  annualSavings: number;
  installedCost: number;
  /** Years to recover the cost, allowing for the tariff rising. */
  paybackYears: number;
  /** CO2 avoided, kg per year. */
  co2PerYear: number;
  /** Lifetime saving over 25 years, with the tariff rising each year. */
  lifetimeSavings: number;
}

const LIFETIME_YEARS = 25;

export function calculateSolar(
  input: SolarInput,
  config: SolarConfig = solarConfig,
): SolarResult {
  const monthlyBill = Math.max(0, input.monthlyBill);
  const roofArea = Math.max(0, input.roofArea);

  const monthlyKwh = monthlyBill / config.tariffPerKwh;
  const dailyKwh = monthlyKwh / 30;

  // kW of panel needed to generate that much on an average day.
  const idealSystemKw = dailyKwh / (config.peakSunHours * config.performanceRatio);

  const idealPanels = Math.ceil((idealSystemKw * 1000) / config.panelWatts);
  const maxPanelsOnRoof = Math.floor(
    (roofArea * config.roofUsableFraction) / config.panelAreaM2,
  );

  const panels = Math.max(0, Math.min(idealPanels, maxPanelsOnRoof));
  const roofLimited = maxPanelsOnRoof < idealPanels;

  const systemKw = (panels * config.panelWatts) / 1000;
  const areaUsedM2 = panels * config.panelAreaM2;

  const generatedKwh =
    systemKw * config.peakSunHours * config.performanceRatio * 30;

  // Only generation that displaces consumption is a saving. Anything beyond
  // what the household uses is not counted - assuming it is exported for
  // nothing is the conservative, honest position.
  const usefulKwh = Math.min(generatedKwh, monthlyKwh);
  const coverage = monthlyKwh > 0 ? usefulKwh / monthlyKwh : 0;

  const monthlySavings = usefulKwh * config.tariffPerKwh;
  const annualSavings = monthlySavings * 12;
  const installedCost = systemKw * config.costPerKw;

  // Payback with the tariff rising each year, so the later years pay back
  // faster than the first. Walked year by year rather than solved, because
  // the loop is obvious and a closed form here would not be.
  let remaining = installedCost;
  let years = 0;
  let saved = 0;
  for (let year = 0; year < LIFETIME_YEARS && remaining > 0; year += 1) {
    const yearSaving = annualSavings * Math.pow(1 + config.annualTariffRise, year);
    if (yearSaving <= 0) break;

    if (remaining > yearSaving) {
      remaining -= yearSaving;
      years += 1;
    } else {
      years += remaining / yearSaving;
      remaining = 0;
    }
  }

  for (let year = 0; year < LIFETIME_YEARS; year += 1) {
    saved += annualSavings * Math.pow(1 + config.annualTariffRise, year);
  }

  return {
    monthlyKwh,
    idealSystemKw,
    systemKw,
    panels,
    maxPanelsOnRoof,
    roofLimited,
    areaUsedM2,
    generatedKwh,
    coverage,
    monthlySavings,
    annualSavings,
    installedCost,
    paybackYears: remaining > 0 ? Number.POSITIVE_INFINITY : years,
    co2PerYear: generatedKwh * 12 * config.gridCo2PerKwh,
    lifetimeSavings: saved,
  };
}

/** Formats a money figure for display in either language. */
export function formatMoney(value: number, locale: string, currency = solarConfig.currency) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-EG', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(Math.round(value));
}

export function formatNumber(value: number, locale: string, digits = 0) {
  return new Intl.NumberFormat(locale === 'ar' ? 'ar-EG' : 'en-US', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  }).format(value);
}
