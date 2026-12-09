/**
 * The four KAWN departments.
 *
 * `accent` is the department's colour token - the CSS variable and the Tailwind
 * utility share the name, so `--accent-solar` and `text-solar` are the same
 * value declared once in styles/global.css.
 *
 * Copy lives in the i18n catalogues, not here: `titleKey` and `taglineKey`
 * point into them. This file holds only what is structural.
 */

export type DepartmentId = 'solar' | 'ev' | 'robots' | 'smart';

export interface Department {
  id: DepartmentId;
  slug: string;
  /** Matches a category slug in the KAWN backend. */
  backendCategory: string;
  index: string;
  /**
   * The accent. All four are the brand amber: the palette has room for one
   * accent, so departments are told apart by their index and their content.
   * Give each its own colour here to restore per-department accents - nothing
   * else needs changing, because every component reads this field.
   */
  accent: string;
  /** Same colour as space-separated RGB, for `rgb(... / alpha)` gradients. */
  accentRgb: string;
  titleKey: string;
  taglineKey: string;
  headlineKey: string;
  /** Key into config/models.ts for this department's hero object. */
  modelId: string;
}

export const departments: Department[] = [
  {
    id: 'solar',
    slug: 'solar',
    backendCategory: 'clean-energy',
    index: '01',
    accent: 'var(--color-brand)',
    accentRgb: '255 203 113',
    titleKey: 'departments.solar.title',
    taglineKey: 'departments.solar.tagline',
    headlineKey: 'departments.solar.headline',
    modelId: 'solar',
  },
  {
    id: 'ev',
    slug: 'ev',
    backendCategory: 'electric-mobility',
    index: '02',
    accent: 'var(--color-brand)',
    accentRgb: '255 203 113',
    titleKey: 'departments.ev.title',
    taglineKey: 'departments.ev.tagline',
    headlineKey: 'departments.ev.headline',
    modelId: 'ev',
  },
  {
    id: 'robots',
    slug: 'robots',
    backendCategory: 'robotics',
    index: '03',
    accent: 'var(--color-brand)',
    accentRgb: '255 203 113',
    titleKey: 'departments.robots.title',
    taglineKey: 'departments.robots.tagline',
    headlineKey: 'departments.robots.headline',
    modelId: 'robots',
  },
  {
    id: 'smart',
    slug: 'smart',
    backendCategory: 'smart-living',
    index: '04',
    accent: 'var(--color-brand)',
    accentRgb: '255 203 113',
    titleKey: 'departments.smart.title',
    taglineKey: 'departments.smart.tagline',
    headlineKey: 'departments.smart.headline',
    modelId: 'smart',
  },
];

export const departmentBySlug: Readonly<Record<string, Department>> = Object.freeze(
  Object.fromEntries(departments.map((d) => [d.slug, d])),
);

export function getDepartment(slug: string | undefined): Department | null {
  if (!slug) return null;
  return departmentBySlug[slug] ?? null;
}
