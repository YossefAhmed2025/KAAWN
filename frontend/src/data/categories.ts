import type { Category } from '../types'

export const categories: Category[] = [
  { id: 'transport', image: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900&h=520&q=80&auto=format&fit=crop&crop=focalpoint&fp-x=0.62&fp-y=0.58&fp-z=1.3', slug: 'future-transportation', name: 'Future Transportation', tagline: 'Innovative vehicles for a smarter tomorrow.', description: 'Flying cars, maglev pods and hover bikes redefining how we move.', kind: 'aircar', accent: '#c4b5f5', featured: true },
  { id: 'homes', image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&q=80&auto=format&fit=crop', slug: 'smart-homes', name: 'Smart Homes', tagline: 'Living spaces that think, adapt and care.', description: 'Self-learning habitats with adaptive glass, energy and climate.', kind: 'house', accent: '#d2bfff' },
  { id: 'climate', image: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=900&q=80&auto=format&fit=crop', slug: 'climate-energy', name: 'Climate & Energy', tagline: 'Clean power for a thriving planet.', description: 'Next-generation turbines, fusion cells and carbon-negative systems.', kind: 'turbine', accent: '#aaa0d5' },
  { id: 'robotics', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&q=80&auto=format&fit=crop', slug: 'robotics', name: 'Robotics', tagline: 'Intelligent machines built to collaborate.', description: 'Humanoids and precision arms that work beside you.', kind: 'robot', accent: '#9b8ae6' },
  { id: 'health', image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=900&h=520&q=80&auto=format&fit=crop', slug: 'health-technology', name: 'Health Technology', tagline: 'Precision care, delivered at the speed of thought.', description: 'Nano-diagnostics, bio-scanners and personal health monitors.', kind: 'capsule', accent: '#b8a8f0' },
]

export const getCategoryBySlug = (slug?: string) => categories.find((c) => c.slug === slug)
export const getCategoryById = (id: string) => categories.find((c) => c.id === id)
