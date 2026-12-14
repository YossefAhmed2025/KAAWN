/*
 * `image` is one photograph per category, served from Unsplash's CDN at the
 * width the cards actually use. Every one of these URLs was requested and
 * returned 200 before it went in here: an id that does not resolve leaves a
 * blank card, which is worse than no card.
 */

export const categories = [
  {
    id: 'transport',
    image:
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?w=900&h=520&q=80&auto=format&fit=crop&crop=focalpoint&fp-x=0.62&fp-y=0.58&fp-z=1.3',
    slug: 'future-transportation',
    name: 'Future Transportation',
    tagline: 'Innovative vehicles for a smarter tomorrow.',
    description: 'Flying cars, maglev pods and hover bikes redefining how we move.',
    kind: 'aircar',
    accent: '#00c8ff',
    featured: true,
  },
  {
    id: 'robotics',
    image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=900&h=520&q=80&auto=format&fit=crop',
    slug: 'robots',
    name: 'Robots',
    tagline: 'Intelligent machines built to collaborate.',
    description: 'Humanoids, precision arms and exosuits that work beside you.',
    kind: 'robot',
    accent: '#4aa0ff',
  },
  {
    id: 'homes',
    image: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=900&h=520&q=80&auto=format&fit=crop',
    slug: 'smart-homes',
    name: 'Smart Homes',
    tagline: 'Living spaces that think, adapt and care.',
    description: 'Self-learning habitats with adaptive glass, energy and climate.',
    kind: 'house',
    accent: '#ffb347',
  },
  {
    id: 'climate',
    image: 'https://images.unsplash.com/photo-1466611653911-95081537e5b7?w=900&h=520&q=80&auto=format&fit=crop',
    slug: 'renewable-energy',
    name: 'Renewable Energy',
    tagline: 'Clean power for a thriving planet.',
    description: 'Next-generation turbines, fusion cells and carbon-negative systems.',
    kind: 'turbine',
    accent: '#3ddc97',
  },
]
export const getCategoryBySlug = (slug) => categories.find((c) => c.slug === slug)
export const getCategoryById = (id) => categories.find((c) => c.id === id)
