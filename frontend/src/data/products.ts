import type { Product, Spec } from '../types'

const eco: Spec = { label: 'Emissions', value: 'Zero Emissions', icon: 'eco' }

export const products: Product[] = [
  // ───────── Future Transportation
  {
    id: 'p-skydrive-x1', slug: 'skydrive-x1', name: 'SkyDrive X1', tagline: 'Fly. Anywhere.',
    description: 'The next generation of aerial mobility, combining AI, efficiency and zero emissions. SkyDrive X1 lifts off vertically, transitions to wing-borne cruise and lands itself on any marked pad.',
    categoryId: 'transport', price: 49999, originalPrice: 69999, rating: 4.8, reviews: 2500, popularity: 98, releasedAt: '2026-09-12',
    kind: 'aircar', accent: '#c4b5f5', has3D: true, badge: 'Best Seller',
    specs: [
      { label: 'Max Speed', value: '400 km/h', icon: 'speed' },
      { label: 'Flight Time', value: '2h', icon: 'time' },
      { label: 'Range', value: '1,000 km', icon: 'range' },
      eco,
    ],
    hotspots: [
      { title: 'Adaptive Wings', body: 'Carbon-fibre wings reshape in flight, trimming drag by 18% and folding flat for road-width parking.' },
      { title: 'Zero Emission Engine', body: 'Solid-state battery pack with distributed electric thrusters. Silent below 55 dB at cruising altitude.' },
      { title: 'AI Pilot Assist', body: 'Redundant sensors and an onboard flight AI handle take-off, routing and landing with human override.' },
    ],
  },
  {
    id: 'p-maglev-transit', slug: 'maglev-transit', name: 'MagLev Transit', tagline: 'Ultra-Fast. Zero Emission.',
    description: 'A personal-scale maglev pod for private rail corridors. Frictionless levitation delivers smooth, silent, ultra-fast travel for up to six passengers.',
    categoryId: 'transport', price: 79999, originalPrice: 99999, rating: 4.7, reviews: 1320, popularity: 90, releasedAt: '2026-06-03',
    kind: 'maglev', accent: '#aaa0d5', has3D: true,
    specs: [
      { label: 'Max Speed', value: '620 km/h', icon: 'speed' },
      { label: 'Capacity', value: '6 passengers', icon: 'size' },
      { label: 'Levitation Gap', value: '10 mm', icon: 'range' },
      eco,
    ],
    hotspots: [
      { title: 'Nose Sensor Array', body: 'LiDAR and radar scan the track 3 km ahead and adjust speed automatically.' },
      { title: 'Cabin Glass Band', body: 'Electro-tinting panoramic glass keeps the cabin cool and glare-free at speed.' },
      { title: 'Levitation Rail', body: 'Superconducting magnets hold the pod 10 mm above the guideway with no contact wear.' },
    ],
  },
  {
    id: 'p-hoverbike-pro', slug: 'hoverbike-pro', name: 'HoverBike Pro', tagline: 'Ride the Future.',
    description: 'A single-rider ducted-fan hoverbike with gyro-stabilised handling. Agile enough for city canyons, fast enough for open terrain.',
    categoryId: 'transport', price: 29999, originalPrice: 34999, rating: 4.6, reviews: 980, popularity: 84, releasedAt: '2026-10-05',
    kind: 'hoverbike', accent: '#a07bff', has3D: true,
    specs: [
      { label: 'Max Speed', value: '210 km/h', icon: 'speed' },
      { label: 'Hover Height', value: '0.3 – 3 m', icon: 'range' },
      { label: 'Battery', value: '90 min', icon: 'time' },
      eco,
    ],
    hotspots: [
      { title: 'Ducted Fans', body: 'Twin counter-rotating fans generate lift with a protective shroud for safer proximity riding.' },
      { title: 'Gyro Stabiliser', body: 'A three-axis gyro keeps the bike level and corrects rider input 1,000 times per second.' },
      { title: 'Heads-Up Bars', body: 'Handlebar HUD projects speed, altitude and route cues right in your line of sight.' },
    ],
  },
  // ───────── Smart Homes
  {
    id: 'p-aura-habitat', slug: 'aura-habitat', name: 'Aura Habitat', tagline: 'A home that listens.',
    description: 'A modular two-storey smart home with adaptive glass, a whole-home energy brain and room-by-room climate learning. Delivered flat-packed and assembled in days.',
    categoryId: 'homes', price: 189000, originalPrice: 215000, rating: 4.9, reviews: 410, popularity: 76, releasedAt: '2026-04-18',
    kind: 'house', accent: '#ffb347', has3D: true, badge: 'Editor’s Pick',
    specs: [
      { label: 'Living Area', value: '220 m²', icon: 'size' },
      { label: 'Energy Rating', value: 'Net Positive', icon: 'eco' },
      { label: 'Build Time', value: '9 days', icon: 'time' },
      { label: 'Home AI', value: 'Aura OS 4', icon: 'ai' },
    ],
    hotspots: [
      { title: 'Adaptive Glass', body: 'Electrochromic glazing tints on demand and generates power from sunlight.' },
      { title: 'Roof Solar Skin', body: 'Integrated perovskite tiles feed a home battery that powers the house through the night.' },
      { title: 'Aura OS Core', body: 'A local-first home AI learns your routine without sending data to the cloud.' },
    ],
  },
  {
    id: 'p-lumen-core', slug: 'lumen-core', name: 'Lumen Core Hub', tagline: 'The brain of your home.',
    description: 'A compact smart-home hub that unifies lighting, climate, security and appliances under a single private, on-device assistant.',
    categoryId: 'homes', price: 899, originalPrice: 1099, rating: 4.5, reviews: 5200, popularity: 88, releasedAt: '2026-02-21',
    kind: 'orb', accent: '#ffb347', has3D: false,
    specs: [
      { label: 'Devices', value: '500+ supported', icon: 'power' },
      { label: 'Processing', value: 'On-device AI', icon: 'ai' },
      { label: 'Security', value: 'End-to-end encrypted', icon: 'shield' },
      { label: 'Power', value: '8 W idle', icon: 'eco' },
    ],
  },
  {
    id: 'p-terra-pod', slug: 'terra-pod', name: 'Terra Pod', tagline: 'Off-grid, on-demand.',
    description: 'A self-sufficient micro-dwelling with water recycling and solar storage. Place it anywhere and be home within a day.',
    categoryId: 'homes', price: 64999, rating: 4.4, reviews: 760, popularity: 61, releasedAt: '2026-08-02',
    kind: 'house', accent: '#aaa0d5', has3D: true,
    specs: [
      { label: 'Living Area', value: '38 m²', icon: 'size' },
      { label: 'Off-Grid Autonomy', value: '14 days', icon: 'time' },
      { label: 'Water Recycling', value: '92%', icon: 'eco' },
      { label: 'Setup', value: '1 day', icon: 'power' },
    ],
    hotspots: [
      { title: 'Solar Roof', body: 'A tilted photovoltaic roof tracks the sun for maximum yield.' },
      { title: 'Panorama Window', body: 'Triple-glazed insulated glass opens the pod to its surroundings.' },
      { title: 'Water Core', body: 'Closed-loop filtration recycles 92% of household water.' },
    ],
  },
  // ───────── Climate & Energy
  {
    id: 'p-windspire-v2', slug: 'windspire-v2', name: 'WindSpire V2', tagline: 'Power from every breeze.',
    description: 'A quiet, bird-safe urban wind turbine that starts generating at just 1.5 m/s and pairs with any rooftop or microgrid.',
    categoryId: 'climate', price: 12499, originalPrice: 14999, rating: 4.6, reviews: 640, popularity: 69, releasedAt: '2026-05-14',
    kind: 'turbine', accent: '#aaa0d5', has3D: true,
    specs: [
      { label: 'Output', value: '6 kW peak', icon: 'power' },
      { label: 'Cut-in Speed', value: '1.5 m/s', icon: 'speed' },
      { label: 'Noise', value: '< 35 dB', icon: 'shield' },
      eco,
    ],
    hotspots: [
      { title: 'Silent Blades', body: 'Owl-wing serrated edges cut aerodynamic noise below the level of a quiet library.' },
      { title: 'Smart Nacelle', body: 'Predictive yaw control turns the rotor into the wind before gusts arrive.' },
      { title: 'Rapid-Mount Tower', body: 'Pre-wired tower installs in an afternoon with a two-person crew.' },
    ],
  },
  {
    id: 'p-fusion-cell', slug: 'fusion-cell-mini', name: 'Fusion Cell Mini', tagline: 'Pocket-sized star power.',
    description: 'A compact next-generation energy cell designed for community microgrids, delivering dense, stable baseload power.',
    categoryId: 'climate', price: 249000, rating: 4.9, reviews: 85, popularity: 58, releasedAt: '2026-10-28',
    kind: 'orb', accent: '#00e5ff', has3D: true, badge: 'New',
    specs: [
      { label: 'Output', value: '1.2 MW', icon: 'power' },
      { label: 'Fuel Cycle', value: '5 years', icon: 'time' },
      { label: 'Footprint', value: '2 × 2 m', icon: 'size' },
      eco,
    ],
    hotspots: [
      { title: 'Plasma Core', body: 'Magnetically confined core delivers stable output with passive safety shutdown.' },
      { title: 'Containment Rings', body: 'Superconducting rings maintain confinement with minimal power draw.' },
      { title: 'Grid Interface', body: 'Auto-synchronises with microgrids and balances loads in milliseconds.' },
    ],
  },
  {
    id: 'p-aerogen-tower', slug: 'aerogen-tower', name: 'AeroGen Tower', tagline: 'Harvest the sky.',
    description: 'A vertical-axis wind and solar hybrid tower sized for campuses and business parks.',
    categoryId: 'climate', price: 58999, originalPrice: 64999, rating: 4.3, reviews: 210, popularity: 47, releasedAt: '2026-03-30',
    kind: 'turbine', accent: '#b8a8f0', has3D: false,
    specs: [
      { label: 'Output', value: '28 kW peak', icon: 'power' },
      { label: 'Height', value: '12 m', icon: 'size' },
      { label: 'Design Life', value: '25 years', icon: 'time' },
      eco,
    ],
  },
  // ───────── Robotics
  {
    id: 'p-atlas-mate', slug: 'atlas-mate-h1', name: 'Atlas Mate H1', tagline: 'A helping hand, everywhere.',
    description: 'A general-purpose humanoid assistant built for homes, hospitality and logistics, with natural speech and safe human-aware motion.',
    categoryId: 'robotics', price: 34999, originalPrice: 39999, rating: 4.7, reviews: 1650, popularity: 93, releasedAt: '2026-09-30',
    kind: 'robot', accent: '#d2bfff', has3D: true, badge: 'Trending',
    specs: [
      { label: 'Height', value: '1.7 m', icon: 'size' },
      { label: 'Payload', value: '20 kg', icon: 'power' },
      { label: 'Runtime', value: '10 h', icon: 'time' },
      { label: 'Interaction', value: 'Natural speech', icon: 'ai' },
    ],
    hotspots: [
      { title: 'Vision Visor', body: '360° depth sensing lets Atlas Mate navigate cluttered spaces with ease.' },
      { title: 'Dexterous Hands', body: 'Twenty-two degrees of freedom per hand handle delicate and heavy tasks.' },
      { title: 'Power Core', body: 'Hot-swappable battery keeps the robot working through full shifts.' },
    ],
  },
  {
    id: 'p-armx', slug: 'armx-precision', name: 'ArmX Precision', tagline: 'Micron-level mastery.',
    description: 'A six-axis collaborative robot arm with force-feedback control, built for labs, assembly and creative studios.',
    categoryId: 'robotics', price: 15999, rating: 4.6, reviews: 730, popularity: 74, releasedAt: '2026-05-27',
    kind: 'arm', accent: '#c4b5f5', has3D: true,
    specs: [
      { label: 'Repeatability', value: '± 0.02 mm', icon: 'ai' },
      { label: 'Reach', value: '900 mm', icon: 'range' },
      { label: 'Payload', value: '5 kg', icon: 'power' },
      { label: 'Safety', value: 'Cobot certified', icon: 'shield' },
    ],
    hotspots: [
      { title: 'Six-Axis Joints', body: 'Harmonic drive joints give smooth, backlash-free movement.' },
      { title: 'Force Feedback', body: 'Torque sensors stop the arm instantly on contact for safe collaboration.' },
      { title: 'Tool Flange', body: 'Quick-swap tool changer supports grippers, tools and sensors.' },
    ],
  },
  {
    id: 'p-scout-drone', slug: 'scout-companion', name: 'Scout Companion', tagline: 'Always one step ahead.',
    description: 'A compact autonomous companion robot that follows, carries and keeps watch over what matters.',
    categoryId: 'robotics', price: 2499, originalPrice: 2999, rating: 4.3, reviews: 2300, popularity: 79, releasedAt: '2026-11-02',
    kind: 'robot', accent: '#aaa0d5', has3D: true, badge: 'New',
    specs: [
      { label: 'Follow Mode', value: 'Auto', icon: 'ai' },
      { label: 'Carry Load', value: '12 kg', icon: 'power' },
      { label: 'Battery', value: '14 h', icon: 'time' },
      { label: 'Terrain', value: 'All-terrain', icon: 'range' },
    ],
    hotspots: [
      { title: 'Eye Sensor', body: 'Tracks you through crowds and obstacles using fused depth and vision.' },
      { title: 'Carry Frame', body: 'Magnetic rails fit panniers, tools and survey kit.' },
      { title: 'Drive Base', body: 'Self-balancing wheels climb stairs and curbs smoothly.' },
    ],
  },
  // ───────── Health Technology
  {
    id: 'p-bioscan', slug: 'bioscan-capsule', name: 'BioScan Capsule', tagline: 'Know yourself, deeply.',
    description: 'A swallowable diagnostic capsule that maps your gut health in real time and sends results to your clinician.',
    categoryId: 'health', price: 749, originalPrice: 899, rating: 4.5, reviews: 4100, popularity: 85, releasedAt: '2026-06-24',
    kind: 'capsule', accent: '#b8a8f0', has3D: true,
    specs: [
      { label: 'Sensors', value: '12 biomarkers', icon: 'ai' },
      { label: 'Transit Time', value: '24 h', icon: 'time' },
      { label: 'Results', value: 'Real-time', icon: 'speed' },
      { label: 'Safety', value: 'Medical-grade', icon: 'shield' },
    ],
    hotspots: [
      { title: 'Bio Sensors', body: 'Twelve biomarker sensors analyse pH, temperature and chemistry.' },
      { title: 'Micro Battery', body: 'A biocompatible cell powers the capsule for a full transit cycle.' },
      { title: 'Radio Link', body: 'A body-safe radio streams data to your companion device.' },
    ],
  },
  {
    id: 'p-vitapulse', slug: 'vitapulse-band', name: 'VitaPulse Band', tagline: 'Your health, always on.',
    description: 'A medical-grade wearable that tracks heart rhythm, blood oxygen and glucose trends without needles.',
    categoryId: 'health', price: 399, originalPrice: 449, rating: 4.6, reviews: 8900, popularity: 95, releasedAt: '2026-03-12',
    kind: 'halo', accent: '#d2bfff', has3D: true, badge: 'Best Seller',
    specs: [
      { label: 'Battery', value: '10 days', icon: 'time' },
      { label: 'Sensors', value: 'ECG · SpO₂ · Glucose', icon: 'ai' },
      { label: 'Water Rating', value: '50 m', icon: 'shield' },
      { label: 'Sync', value: 'Real-time', icon: 'speed' },
    ],
    hotspots: [
      { title: 'Bio Sensor Array', body: 'Optical and electrical sensors track vitals continuously.' },
      { title: 'Soft Band', body: 'A medical silicone band stays comfortable around the clock.' },
      { title: 'Smart Display', body: 'A glanceable display surfaces trends and alerts.' },
    ],
  },
  {
    id: 'p-medimist', slug: 'medimist-nano', name: 'MediMist Nano', tagline: 'Healing in a breath.',
    description: 'A handheld nano-mist delivery device that administers prescribed treatments with exact dose control.',
    categoryId: 'health', price: 1599, rating: 4.4, reviews: 1100, popularity: 52, releasedAt: '2026-09-04',
    kind: 'capsule', accent: '#9b8ae6', has3D: false,
    specs: [
      { label: 'Dose Accuracy', value: '± 1%', icon: 'ai' },
      { label: 'Cartridges', value: 'Smart-lock', icon: 'shield' },
      { label: 'Battery', value: '7 days', icon: 'time' },
      { label: 'Connectivity', value: 'Clinician sync', icon: 'speed' },
    ],
  },
]

export const getProductBySlug = (slug?: string) => products.find((p) => p.slug === slug)
export const getProductById = (id: string) => products.find((p) => p.id === id)
export const getProductsByCategory = (categoryId: string) => products.filter((p) => p.categoryId === categoryId)
export const exhibitionProducts = products.filter((p) => p.has3D)
