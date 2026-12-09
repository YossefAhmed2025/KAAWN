/**
 * Everything the solar calculator uses to do its arithmetic.
 *
 * All of it is here, in one object, because these are commercial and
 * meteorological figures that change - the tariff goes up, panels get
 * cheaper, a different governorate gets different sun. Nobody should have to
 * read the calculator to change a price.
 *
 * The defaults below are plausible figures for residential Egypt and are
 * **not** a quotation. Check them against current ministry tariffs and your
 * own supply costs before putting numbers in front of a customer.
 */

export interface SolarConfig {
  currency: string;
  /** Average retail electricity price, EGP per kWh. */
  tariffPerKwh: number;
  /** Expected annual tariff rise, as a fraction. Used for the payback curve. */
  annualTariffRise: number;
  /** Usable daily sunlight, in hours. Egypt runs 5.0-6.0 across the country. */
  peakSunHours: number;
  /**
   * System losses rolled into one factor: inverter efficiency, heat, dust,
   * wiring, and the days it is simply overcast.
   */
  performanceRatio: number;
  /** Rated output of a single panel, in watts. */
  panelWatts: number;
  /** Footprint of one panel including its mounting gap, in square metres. */
  panelAreaM2: number;
  /** Fraction of a roof that can actually carry panels - not all of it can. */
  roofUsableFraction: number;
  /** Installed cost per kW, EGP, including inverter, mounting and labour. */
  costPerKw: number;
  /** Grid emissions, kg CO2 per kWh. */
  gridCo2PerKwh: number;
  /** Clamp for the bill input, EGP per month. */
  billRange: { min: number; max: number; step: number; default: number };
  /** Clamp for the roof input, square metres. */
  roofRange: { min: number; max: number; step: number; default: number };
}

export const solarConfig: SolarConfig = {
  currency: 'EGP',
  tariffPerKwh: 1.95,
  annualTariffRise: 0.12,
  peakSunHours: 5.5,
  performanceRatio: 0.78,
  panelWatts: 580,
  panelAreaM2: 2.6,
  roofUsableFraction: 0.7,
  costPerKw: 28000,
  gridCo2PerKwh: 0.45,
  billRange: { min: 200, max: 20000, step: 100, default: 2500 },
  roofRange: { min: 10, max: 400, step: 5, default: 60 },
};
