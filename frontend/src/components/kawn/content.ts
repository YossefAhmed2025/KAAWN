import { getProductBySlug } from '../../data/products'
import type { Product } from '../../types'

/**
 * Everything the homepage says, in one file.
 *
 * Copy, section order and which products each chapter shows all live here, so
 * the components stay layout-only. Swapping a product is a slug change on one
 * line; real photography replaces the drawn artwork by giving a product an
 * `image`, which ProductArt already honours.
 */

export const navLinks = [
  { id: 'home', label: 'Home', href: '#top' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'explore', label: 'Explore', href: '#chapter-01' },
  { id: 'collections', label: 'Collections', href: '#chapter-04' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const

export const hero = {
  eyebrow: 'KAWN · Digital Exhibition',
  headline: ['The future', 'is now.'],
  body: 'Discover a new dimension of innovation. Explore extraordinary products, intelligent machines, and technologies shaping tomorrow.',
  primary: { label: 'Explore the Future', href: '#chapter-01' },
  secondary: { label: 'Discover KAWN', href: '#about' },
  scrollHint: 'Scroll to enter',
}

export const about = {
  eyebrow: 'About KAWN',
  headline: ['Beyond what exists.', 'Into what comes next.'],
  body: 'KAWN is a futuristic digital exhibition where innovation meets imagination. We bring together extraordinary products, intelligent robots, and groundbreaking ideas in one immersive experience, allowing you to explore, interact with, and discover the future.',
  stats: [
    { value: '7', label: 'Collections' },
    { value: '24', label: 'Exhibits' },
    { value: '3D', label: 'Every piece' },
  ],
  notes: [
    {
      title: 'An exhibition, not a catalogue',
      body: 'Every piece is staged, lit and explained before it is ever priced.',
    },
    {
      title: 'Inspect before you decide',
      body: 'Turn any exhibit in three dimensions and read what each part does.',
    },
  ],
}

export interface Chapter {
  id: string
  index: string
  eyebrow: string
  title: string
  body: string
  /** Slugs from data/products.ts, in display order. */
  products: string[]
  cta: { label: string; href: string }
  secondary?: { label: string; href: string }
}

/**
 * The five showcase chapters.
 *
 * Each has its own component and its own composition — the brief is explicit
 * that they must not be the same grid five times. The shared shape here is
 * only the content; the layouts have nothing in common.
 */
export const chapters: Chapter[] = [
  {
    id: 'chapter-01',
    index: '01',
    eyebrow: 'Intelligent Robots',
    title: 'Machines that read the room.',
    body: 'Autonomous systems built to work beside people rather than behind a fence. They map a space, decide what matters in it, and act — without waiting on a server a continent away.',
    products: ['atlas-mate-h1', 'armx-precision', 'scout-companion'],
    cta: { label: 'Explore Robotics', href: '/category/robotics' },
    secondary: { label: 'View Collection', href: '/categories' },
  },
  {
    id: 'chapter-02',
    index: '02',
    eyebrow: 'Future Mobility',
    title: 'Movement, rebuilt from the battery outward.',
    body: 'Vehicles designed around their drivetrain instead of inheriting a century of engine-bay compromises. Lower, quieter, and aware of the road ahead.',
    products: ['skydrive-x1', 'maglev-transit', 'hoverbike-pro'],
    cta: { label: 'Explore Mobility', href: '/category/future-transportation' },
  },
  {
    id: 'chapter-03',
    index: '03',
    eyebrow: 'Smart Energy',
    title: 'Generation that pays attention.',
    body: 'Panels that follow the light, cells that hold the afternoon for the evening, and software that decides where every watt is worth most.',
    products: ['aerogen-tower', 'fusion-cell-mini', 'windspire-v2'],
    cta: { label: 'Explore Energy', href: '/category/climate-energy' },
  },
  {
    id: 'chapter-04',
    index: '04',
    eyebrow: 'Smart Living',
    title: 'Rooms that respond before you ask.',
    body: 'A home that understands context — who is in, what the hour is, what the weather is doing — and adjusts light, climate and power without a single command.',
    products: ['aura-habitat', 'lumen-core', 'terra-pod', 'vision-lens-pro'],
    cta: { label: 'Explore Smart Living', href: '/category/smart-homes' },
    secondary: { label: 'View Collection', href: '/categories' },
  },
  {
    id: 'chapter-05',
    index: '05',
    eyebrow: 'Featured Innovations',
    title: 'The pieces that define the exhibition.',
    body: 'A closing room for the work that sits furthest ahead — the exhibits visitors come back for.',
    products: ['neurolink-halo', 'exo-titan', 'nova-habitat-ring'],
    cta: { label: 'Enter the Exhibition', href: '/exhibition' },
    secondary: { label: 'Browse Everything', href: '/products' },
  },
]

export const footer = {
  tagline: 'A futuristic digital exhibition. Explore extraordinary products, intelligent machines and the ideas shaping tomorrow.',
  columns: [
    {
      title: 'Explore',
      links: [
        { label: 'Robotics', href: '/category/robotics' },
        { label: 'Future Transportation', href: '/category/future-transportation' },
        { label: 'Climate & Energy', href: '/category/climate-energy' },
        { label: 'Smart Homes', href: '/category/smart-homes' },
      ],
    },
    {
      title: 'Visit',
      links: [
        { label: 'The Exhibition', href: '/exhibition' },
        { label: 'All Products', href: '/products' },
        { label: 'Collections', href: '/categories' },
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
export function resolveProducts(slugs: string[]): Product[] {
  return slugs.flatMap((slug) => {
    const product = getProductBySlug(slug)
    return product ? [product] : []
  })
}
