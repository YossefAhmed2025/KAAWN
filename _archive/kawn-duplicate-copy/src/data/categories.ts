import type { Category } from '../types'

export const categories: Category[] = [
  { id: 'transport', slug: 'future-transportation', name: 'Future Transportation', tagline: 'Innovative vehicles for a smarter tomorrow.', description: 'Flying cars, maglev pods and hover bikes redefining how we move.', kind: 'aircar', accent: '#00c8ff', featured: true },
  { id: 'homes', slug: 'smart-homes', name: 'Smart Homes', tagline: 'Living spaces that think, adapt and care.', description: 'Self-learning habitats with adaptive glass, energy and climate.', kind: 'house', accent: '#ffb347' },
  { id: 'climate', slug: 'climate-energy', name: 'Climate & Energy', tagline: 'Clean power for a thriving planet.', description: 'Next-generation turbines, fusion cells and carbon-negative systems.', kind: 'turbine', accent: '#3ddc97' },
  { id: 'augment', slug: 'human-augmentation', name: 'Human Augmentation', tagline: 'Extend what it means to be human.', description: 'Neural interfaces, exosuits and enhanced-vision wearables.', kind: 'halo', accent: '#9b7bff' },
  { id: 'robotics', slug: 'robotics', name: 'Robotics', tagline: 'Intelligent machines built to collaborate.', description: 'Humanoids and precision arms that work beside you.', kind: 'robot', accent: '#4aa0ff' },
  { id: 'space', slug: 'space-exploration', name: 'Space & Exploration', tagline: 'The next frontier is open for business.', description: 'Orbital hardware, landers and habitats for life beyond Earth.', kind: 'satellite', accent: '#7aa7ff' },
  { id: 'health', slug: 'health-technology', name: 'Health Technology', tagline: 'Precision care, delivered at the speed of thought.', description: 'Nano-diagnostics, bio-scanners and personal health monitors.', kind: 'capsule', accent: '#37e6c4' },
]

export const getCategoryBySlug = (slug?: string) => categories.find((c) => c.slug === slug)
export const getCategoryById = (id: string) => categories.find((c) => c.id === id)
