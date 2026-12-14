export type ModelKind =
  | 'aircar' | 'maglev' | 'hoverbike' | 'house' | 'turbine' | 'halo'
  | 'exo' | 'robot' | 'arm' | 'satellite' | 'capsule' | 'orb'

export type SpecIcon = 'speed' | 'time' | 'range' | 'eco' | 'power' | 'ai' | 'size' | 'shield'

export interface Category {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  kind: ModelKind
  accent: string
  /** Photograph for the category, used wherever a card shows one. */
  image?: string
  /** grid span helper for the varied-size category layout */
  featured?: boolean
}

export interface Spec { label: string; value: string; icon: SpecIcon }
export interface Hotspot { title: string; body: string }

export interface Product {
  id: string
  slug: string
  name: string
  tagline: string
  description: string
  categoryId: string
  price: number
  originalPrice?: number
  rating: number
  reviews: number
  popularity: number
  releasedAt: string
  kind: ModelKind
  accent: string
  has3D: boolean
  /** Optional GLB/GLTF path (e.g. /models/skydrive.glb). Falls back to the procedural model. */
  glbUrl?: string
  /** Optional Sketchfab embed URL (e.g. https://sketchfab.com/models/<uid>/embed). */
  sketchfabUrl?: string
  specs: Spec[]
  hotspots?: Hotspot[]
  badge?: string
}

export interface CartLine { productId: string; quantity: number }

/* OrderStatus now mirrors the API's enum; see `lib/orders.ts`. */

export interface Customer {
  fullName: string
  email: string
  phone: string
  address: string
  city: string
  country: string
  postalCode: string
}

/*
 * `Order` is deliberately not declared here. Orders are API records, and their
 * type is generated from what the server actually returns, in `lib/orders.ts`.
 * A second, hand-written Order shape in this file is how a UI ends up reading
 * `order.total` as a number when the API sends a decimal string.
 */
