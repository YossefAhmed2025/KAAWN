/**
 * The four KAWN worlds.
 *
 * `slug` is the URL segment and the join key used by products.js, so it must
 * match a product's `category` exactly. `visual` names a component in
 * src/visuals/index.js; set `image` to a file path and it wins over the drawn
 * visual with no component change (see ProductVisual).
 */

export const categories = [
  {
    id: 'robotics',
    slug: 'robotics',
    index: '01',
    name: 'Robotics',
    title: 'ROBOTICS',
    tagline: 'Advanced autonomous machines.',
    description: 'Machines designed to think, move and interact.',
    longDescription:
      'Autonomous systems that read a room, plan a route and act without being told twice. Built to work alongside people rather than behind a fence.',
    visual: 'robot',
    image: null,
    accentLabel: 'AUTONOMY',
    stats: [
      { label: 'Platforms', value: '2' },
      { label: 'Autonomy', value: 'L4' },
    ],
  },
  {
    id: 'clean-energy',
    slug: 'clean-energy',
    index: '02',
    name: 'Clean Energy',
    title: 'CLEAN ENERGY',
    tagline: 'Solar panels and intelligent energy systems.',
    description: 'Energy that generates, stores and thinks for itself.',
    longDescription:
      'Generation, storage and distribution as one coordinated system. Panels that track, cells that buffer, software that decides when to draw and when to hold.',
    visual: 'solar',
    image: null,
    accentLabel: 'GENERATION',
    stats: [
      { label: 'Platforms', value: '2' },
      { label: 'Efficiency', value: '24.1%' },
    ],
  },
  {
    id: 'electric-mobility',
    slug: 'electric-mobility',
    index: '03',
    name: 'Electric Mobility',
    title: 'ELECTRIC MOBILITY',
    tagline: 'Next-generation electric vehicles.',
    description: 'Movement rethought from the battery outward.',
    longDescription:
      'Vehicles designed around the drivetrain instead of inheriting a century of engine-bay compromises. Lower, quieter, and aware of the road ahead.',
    visual: 'vehicle',
    image: null,
    accentLabel: 'RANGE',
    stats: [
      { label: 'Platforms', value: '1' },
      { label: 'Range', value: '720 km' },
    ],
  },
  {
    id: 'smart-living',
    slug: 'smart-living',
    index: '04',
    name: 'Smart Living',
    title: 'SMART LIVING',
    tagline: 'Advanced connected home technology.',
    description: 'Spaces that respond before you ask.',
    longDescription:
      'A home that understands context - who is in, what time it is, what the weather is doing - and adjusts light, climate and power without a single command.',
    visual: 'hub',
    image: null,
    accentLabel: 'AMBIENT',
    stats: [
      { label: 'Platforms', value: '1' },
      { label: 'Latency', value: '<40 ms' },
    ],
  },
];

/** Lookup by slug. Built once at module load, not on every render. */
export const categoryBySlug = Object.freeze(
  Object.fromEntries(categories.map((category) => [category.slug, category])),
);

export function getCategory(slug) {
  return categoryBySlug[slug] ?? null;
}
