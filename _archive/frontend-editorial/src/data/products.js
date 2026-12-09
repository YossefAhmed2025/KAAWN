/**
 * The KAWN product catalogue.
 *
 * This is the single source of truth for product content. No component
 * contains a product name, price or spec - they all read from here, so adding
 * a product is a data edit and nothing else.
 *
 * Shape notes
 * -----------
 * id        URL-safe identifier, used by /product/:id
 * category  must match a `slug` in categories.js
 * visual    key into src/visuals/index.js - the drawn product illustration
 * image     path to a real render (e.g. '/products/k01.png'). When set it is
 *           used INSTEAD of `visual`, so replacing the drawings with
 *           photography later is a data-only change.
 * model3D   path to a GLB. When present the hero renders it in a WebGL
 *           canvas instead of the drawn SVG, which stays underneath as the
 *           loading state. Null means the SVG is the final artwork.
 * model3DView  framing for that model: yaw/pitch/roll in radians, zoom as a
 *           fraction of the frame, offsetY to sit it on the eye line, spin as
 *           the radians it turns across the hero's scroll.
 * specs     short key/value pairs shown on the card and detail page
 */

export const products = [
  {
    id: 'k-01',
    name: 'K-01',
    type: 'AI Companion Robot',
    category: 'robotics',
    status: 'available',
    isFeatured: true,
    headline: 'Intelligence in motion.',
    // Explicit line breaks for the showcase heading. Editorial type needs its
    // breaks chosen, not left to whatever the container width produces.
    headlineLines: ['Intelligence', 'in motion.'],
    summary: 'Autonomous intelligence designed for the next generation of living.',
    description:
      'K-01 reads a room the way a person does. Depth and thermal sensing build a live model of the space, an on-device reasoning core decides what matters, and a whisper-quiet drive system moves it there. No cloud round trip, no waiting.',
    visual: 'robot',
    image: null,
    model3D: '/models/robot.glb',
    model3DView: { yaw: -1.2, pitch: 0, zoom: 1.95, offsetY: 0, spin: 0.9 },
    price: 18500,
    currency: 'USD',
    specs: {
      intelligence: 'AI Core',
      vision: '360°',
      battery: '48 h',
      autonomy: 'Level 4',
    },
    highlights: [
      'On-device reasoning core - no cloud dependency',
      'Twelve-sensor fusion with 360° depth coverage',
      'Silent harmonic drive, 42 dB at one metre',
      'Hot-swappable 48-hour power pack',
    ],
    showcaseLabels: ['AI CORE', '360° VISION', 'AUTONOMOUS SYSTEM', '48H BATTERY'],
  },
  {
    id: 'arc-9',
    name: 'ARC-9',
    type: 'Autonomous Logistics Rover',
    category: 'robotics',
    status: 'available',
    isFeatured: false,
    headline: 'Moves the heavy things.',
    summary: 'A tracked platform that carries 180 kg across terrain it has never seen.',
    description:
      'ARC-9 maps as it moves. Articulated tracks handle gravel, kerbs and 30° inclines without a change of mode, and the flatbed deck accepts standard pallets so it slots into infrastructure that already exists.',
    visual: 'rover',
    image: null,
    model3D: null,
    price: 26400,
    currency: 'USD',
    specs: {
      payload: '180 kg',
      traverse: '30° incline',
      battery: '14 h',
      mapping: 'Live SLAM',
    },
    highlights: [
      'Articulated track system, no mode switching',
      'Live SLAM mapping of unknown ground',
      'Standard pallet-compatible deck',
      'IP66 sealed drivetrain',
    ],
  },
  {
    id: 'sol-01',
    name: 'SOL-01',
    type: 'Smart Solar Energy System',
    category: 'clean-energy',
    status: 'available',
    isFeatured: true,
    headline: 'Energy that pays attention.',
    summary: 'A tracking array that follows the light and decides where the power goes.',
    description:
      'Dual-axis tracking adds a fifth of a day of useful generation over a fixed panel. The controller watches tariffs, weather and household draw, then routes every watt to the place it is worth most - the house, the cell or the grid.',
    visual: 'solar',
    image: null,
    model3D: '/models/solar.glb',
    model3DView: { yaw: -0.5, pitch: 0.2, zoom: 0.86, offsetY: 0, spin: 0.7 },
    price: 9800,
    currency: 'USD',
    specs: {
      output: '6.4 kW',
      efficiency: '24.1%',
      tracking: 'Dual-axis',
      warranty: '25 years',
    },
    highlights: [
      'Dual-axis tracking, +19% daily yield',
      'Tariff and weather aware power routing',
      'Per-panel monitoring down to the cell string',
      '25-year output guarantee',
    ],
  },
  {
    id: 'volt-c',
    name: 'VOLT-C',
    type: 'Home Energy Cell',
    category: 'clean-energy',
    status: 'available',
    isFeatured: false,
    headline: 'The quiet part of the grid.',
    summary: 'Wall-mounted storage that keeps the house running through the gap.',
    description:
      'Twenty-four kilowatt hours of LFP chemistry in a sealed panel 14 cm deep. It charges when power is cheap or free, discharges when it is not, and switches to island mode in eight milliseconds when the grid drops.',
    visual: 'cell',
    image: null,
    model3D: null,
    price: 11200,
    currency: 'USD',
    specs: {
      capacity: '24 kWh',
      chemistry: 'LFP',
      cutover: '8 ms',
      depth: '140 mm',
    },
    highlights: [
      'Eight-millisecond island-mode cutover',
      'LFP chemistry - no cobalt, no thermal runaway',
      'Stackable to 96 kWh',
      'Silent, fanless thermal design',
    ],
  },
  {
    id: 'eon-x',
    name: 'EON-X',
    type: 'Electric Performance Vehicle',
    category: 'electric-mobility',
    status: 'pre-order',
    isFeatured: true,
    headline: 'Built around the battery.',
    summary: 'A structural pack, a low centre of mass, and 720 km between stops.',
    description:
      'The pack is the floor. That single decision drops the centre of mass below the wheel hubs, removes the transmission tunnel, and leaves an interior volume that a combustion platform of the same footprint cannot reach.',
    visual: 'vehicle',
    image: null,
    model3D: '/models/car.glb',
    model3DView: { yaw: -0.65, pitch: 0.14, zoom: 0.74, offsetY: 0, spin: 0.8 },
    price: 92000,
    currency: 'USD',
    specs: {
      range: '720 km',
      charge: '10-80% / 18 min',
      drive: 'Dual motor',
      acceleration: '3.1 s',
    },
    highlights: [
      'Structural battery floor, 118 kWh usable',
      '350 kW peak charge acceptance',
      'Rear-biased dual motor torque vectoring',
      'Drag coefficient 0.197',
    ],
  },
  {
    id: 'home-01',
    name: 'HOME-01',
    type: 'AI Smart Home Hub',
    category: 'smart-living',
    status: 'available',
    isFeatured: true,
    headline: 'The house, thinking.',
    summary: 'One hub that runs light, climate and power locally.',
    description:
      'HOME-01 holds the whole automation graph on device. Presence, daylight, tariff and climate resolve into decisions in under forty milliseconds, and the house keeps working exactly the same when the internet does not.',
    visual: 'hub',
    image: null,
    model3D: null,
    price: 1450,
    currency: 'USD',
    specs: {
      latency: '<40 ms',
      protocols: '11',
      processing: 'On-device',
      devices: '300+',
    },
    highlights: [
      'Fully local automation - works offline',
      'Eleven radio protocols in one enclosure',
      'Presence sensing without cameras',
      'Three-year security update commitment',
    ],
  },
];

/* ------------------------------------------------------------- selectors */

export const productById = Object.freeze(
  Object.fromEntries(products.map((product) => [product.id, product])),
);

export function getProduct(id) {
  return productById[id] ?? null;
}

export const featuredProducts = products.filter((product) => product.isFeatured);

export function getProductsByCategory(slug) {
  return products.filter((product) => product.category === slug);
}

export function countProductsByCategory(slug) {
  return getProductsByCategory(slug).length;
}

/**
 * The single product given the full-width showcase treatment.
 * Changing which product gets it is a one-line edit here.
 */
export const showcaseProduct = getProduct('k-01');

/** Formats a price for display. Kept next to the data it formats. */
export function formatPrice(value, currency = 'USD') {
  if (value == null) return 'On request';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}
