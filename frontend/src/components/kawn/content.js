import { getProductBySlug } from '../../data/products'
/**
 * Everything the homepage says, in one file.
 *
 * Copy, section order and which products each chapter shows all live here, so
 * the components stay layout-only. Swapping a product is a slug change on one
 * line; real photography replaces the drawn artwork by giving a product an
 * `image`, which ProductArt already honours.
 */

export const navLinks = [
  {
    id: 'home',
    label: 'Home',
    href: '#top',
  },
  {
    id: 'about',
    label: 'About',
    href: '#about',
  },
  {
    id: 'explore',
    label: 'Explore',
    href: '#chapter-01',
  },
  {
    id: 'collections',
    label: 'Collections',
    href: '#chapter-04',
  },
  {
    id: 'contact',
    label: 'Contact',
    href: '#contact',
  },
]
export const hero = {
  eyebrow: 'KAWN · Digital Exhibition',
  headline: ['The future', 'is now.'],
  body: 'Discover a new dimension of innovation. Explore extraordinary products, intelligent machines, and technologies shaping tomorrow.',
  primary: {
    label: 'Explore the Future',
    href: '#chapter-01',
  },
  secondary: {
    label: 'Discover KAWN',
    href: '#about',
  },
  scrollHint: 'Scroll to enter',
}
export const about = {
  eyebrow: 'About KAWN',
  headline: ['Beyond what exists.', 'Into what comes next.'],
  body: 'Five departments of what comes next. Every piece staged, lit, and turnable in three dimensions.',
  stats: [
    {
      value: '5',
      label: 'Departments',
    },
    {
      value: '21',
      label: 'Exhibits',
    },
    {
      value: '3D',
      label: 'Every piece',
    },
  ],
  /* Claims, not paragraphs. The section is meant to be read in a glance, so
     each of these has to survive on its own line. */
  notes: ['An exhibition, not a catalogue', 'Inspect before you decide'],
}
/**
 * The five showcase chapters.
 *
 * Each has its own component and its own composition — the brief is explicit
 * that they must not be the same grid five times. The shared shape here is
 * only the content; the layouts have nothing in common.
 */
export const chapters = [
  {
    id: 'chapter-01',
    index: '01',
    eyebrow: 'Intelligent Robots',
    title: 'Machines that read the room.',
    body: 'Autonomous systems built to work beside people rather than behind a fence. They map a space, decide what matters in it, and act — without waiting on a server a continent away.',
    products: ['atlas-mate-h1', 'teal-v2-humanoid', 'scout-companion'],
    cta: {
      label: 'Explore Robots',
      href: '/category/robots',
    },
    secondary: {
      label: 'View Collection',
      href: '/categories',
    },
  },
  {
    id: 'chapter-02',
    index: '02',
    eyebrow: 'Future Mobility',
    title: 'Movement, rebuilt from the battery outward.',
    body: 'Vehicles designed around their drivetrain instead of inheriting a century of engine-bay compromises. Lower, quieter, and aware of the road ahead.',
    products: ['vector-gt', 'lumina-executive-ev', 'halcyon-coupe'],
    cta: {
      label: 'Explore Mobility',
      href: '/category/future-transportation',
    },
  },
  {
    id: 'chapter-03',
    index: '03',
    eyebrow: 'Smart Energy',
    title: 'Generation that pays attention.',
    body: 'Panels that follow the light, cells that hold the afternoon for the evening, and software that decides where every watt is worth most.',
    products: ['heliospire-hybrid-tower', 'solarfield-array', 'windspire-v2'],
    cta: {
      label: 'Explore Energy',
      href: '/category/renewable-energy',
    },
  },
  {
    id: 'chapter-04',
    index: '04',
    eyebrow: 'Smart Living',
    title: 'Rooms that respond before you ask.',
    body: 'A home that understands context — who is in, what the hour is, what the weather is doing — and adjusts light, climate and power without a single command.',
    products: ['vida-home-console', 'lumen-bedside-hub', 'voltan-smart-radiator', 'r3-home-robot'],
    cta: {
      label: 'Explore Smart Living',
      href: '/category/smart-homes',
    },
    secondary: {
      label: 'View Collection',
      href: '/categories',
    },
  },
]
export const footer = {
  tagline:
    'A futuristic digital exhibition. Explore extraordinary products, intelligent machines and the ideas shaping tomorrow.',
  columns: [
    {
      title: 'Explore',
      links: [
        {
          label: 'Robots',
          href: '/category/robots',
        },
        {
          label: 'Future Transportation',
          href: '/category/future-transportation',
        },
        {
          label: 'Renewable Energy',
          href: '/category/renewable-energy',
        },
        {
          label: 'Smart Homes',
          href: '/category/smart-homes',
        },
        {
          label: 'Medical Devices',
          href: '/category/medical-devices',
        },
      ],
    },
    {
      title: 'Visit',
      links: [
        {
          label: 'The Exhibition',
          href: '/exhibition',
        },
        {
          label: 'All Products',
          href: '/products',
        },
        {
          label: 'Collections',
          href: '/categories',
        },
      ],
    },
  ],
  social: ['Instagram', 'X', 'LinkedIn', 'YouTube'],
  contact: {
    label: 'Contact',
    lines: ['hello@kawn.exhibition', '+20 000 000 0000', 'Cairo · Open daily, 10:00 — 22:00'],
  },
}

/** Resolves slugs to products, quietly dropping any that no longer exist. */
export function resolveProducts(slugs) {
  return slugs.flatMap((slug) => {
    const product = getProductBySlug(slug)
    return product ? [product] : []
  })
}
