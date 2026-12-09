import type { Category } from '../types'

/*
 * `image` is one photograph per category, served from Unsplash's CDN at the
 * width the cards actually use. Every one of these URLs was requested and
 * returned 200 before it went in here: an id that does not resolve leaves a
 * blank card, which is worse than no card.
 */

export const categories: Category[] = [
  { id: 'transport', image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900&h=520&q=80&auto=format&fit=crop&crop=focalpoint&fp-x=0.62&fp-y=0.58&fp-z=1.3', slug: 'future-transportation', name: 'Future Transportation', tagline: 'Innovative vehicles for a smarter tomorrow.', description: 'Flying cars, maglev pods and hover bikes redefining how we move.', kind: 'aircar', accent: '#00c8ff', featured: true },
  { id: 'homes', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80&auto=format&fit=crop', slug: 'smart-homes', name: 'Smart Homes', tagline: 'Living spaces that think, adapt and care.', description: 'Self-learning habitats with adaptive glass, energy and climate.', kind: 'house', accent: '#ffb347' },
  { id: 'climate', image: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=900&q=80&auto=format&fit=crop', slug: 'climate-energy', name: 'Climate & Energy', tagline: 'Clean power for a thriving planet.', description: 'Next-generation turbines, fusion cells and carbon-negative systems.', kind: 'turbine', accent: '#3ddc97' },
  { id: 'augment', image: 'https://images.unsplash.com/photo-1593508512255-86ab42a8e620?w=900&h=520&q=80&auto=format&fit=crop&crop=focalpoint&fp-x=0.42&fp-y=0.4', slug: 'human-augmentation', name: 'Human Augmentation', tagline: 'Extend what it means to be human.', description: 'Neural interfaces, exosuits and enhanced-vision wearables.', kind: 'halo', accent: '#9b7bff' },
  { id: 'robotics', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&q=80&auto=format&fit=crop', slug: 'robotics', name: 'Robotics', tagline: 'Intelligent machines built to collaborate.', description: 'Humanoids and precision arms that work beside you.', kind: 'robot', accent: '#4aa0ff' },
  { id: 'space', image: 'https://images.unsplash.com/photo-1446776811953-b23d57bd21aa?w=900&q=80&auto=format&fit=crop', slug: 'space-exploration', name: 'Space & Exploration', tagline: 'The next frontier is open for business.', description: 'Orbital hardware, landers and habitats for life beyond Earth.', kind: 'satellite', accent: '#7aa7ff' },
  { id: 'health', image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=900&h=520&q=80&auto=format&fit=crop', slug: 'health-technology', name: 'Health Technology', tagline: 'Precision care, delivered at the speed of thought.', description: 'Nano-diagnostics, bio-scanners and personal health monitors.', kind: 'capsule', accent: '#37e6c4' },
]

export const getCategoryBySlug = (slug?: string) => categories.find((c) => c.slug === slug)
export const getCategoryById = (id: string) => categories.find((c) => c.id === id)
