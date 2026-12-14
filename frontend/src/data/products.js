/*
 * The catalogue.
 *
 * One rule governs this file: **every entry describes the model it actually
 * shows.** It did not used to. "ArmX Precision — a six-axis collaborative
 * robot arm" was wired to a rigged humanoid; "Helios Lander — a reusable
 * precision lander" was a hatchback with a charge flap; "Fusion Cell Mini —
 * magnetically confined plasma core" was a solar panel. Visitors read the
 * copy, then looked at the exhibit, and the two did not agree.
 *
 * So the copy now follows the asset. Where a model could not support the
 * product it was captioned as, the product was rewritten around the model
 * rather than the other way round.
 *
 * `id` is deliberately stable: these ids are the primary keys the API and the
 * orders table use (see backend/prisma/seed-storefront.js), so renaming a
 * product must not orphan an order that was placed for it. Slugs, names and
 * copy are free to change; ids are not.
 *
 * `accent` tints the exhibition stage behind the piece. They sit inside the
 * KAWN palette — warm golds and teals — rather than the arcade cyan/violet
 * they used to, which fought the brand everywhere a product appeared.
 */

const eco = {
  label: 'Emissions',
  value: 'Zero Emissions',
  icon: 'eco',
}

/** Stage tints, all drawn from the KAWN palette. */
const GOLD = '#e0a95e'
const TEAL = '#3f9aa8'
const SAND = '#e8c48d'
const DEEP = '#1d6a74'
export const products = [
  /* ───────────────────────── Future Transportation ─────────────────────────
   * Every model in this category is a road vehicle. The collection used to
   * caption them as a flying car, a maglev pod, a hoverbike and a Mars
   * lander; it now sells them as what they are. */
  {
    id: 'p-skydrive-x1',
    slug: 'vector-gt',
    name: 'Vector GT',
    tagline: 'The grand tourer, re-drawn.',
    description:
      'A low, wide electric grand tourer with a full-width light bar and a cab-forward glasshouse. Vector GT is the concept KAWN uses to show where long-distance electric touring is heading: big range, low drag and a cabin built around the driver rather than the drivetrain.',
    categoryId: 'transport',
    price: 49999,
    originalPrice: 69999,
    rating: 4.8,
    reviews: 2500,
    popularity: 98,
    releasedAt: '2026-09-12',
    kind: 'aircar',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/future-transportation/future_car_26.glb',
    badge: 'Best Seller',
    specs: [
      {
        label: 'Top Speed',
        value: '295 km/h',
        icon: 'speed',
      },
      {
        label: 'Range',
        value: '780 km',
        icon: 'range',
      },
      {
        label: '0–100 km/h',
        value: '3.1 s',
        icon: 'time',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Full-Width Light Bar',
        body: 'A single continuous light blade runs the width of the nose and doubles as the indicator and charge-state display.',
      },
      {
        title: 'Cab-Forward Glasshouse',
        body: 'The screen is pushed forward over the front axle, which buys cabin length without adding to the footprint.',
      },
      {
        title: 'Flush Aero Body',
        body: 'Handles, mirrors and seams sit flush with the panels to hold the drag coefficient down at motorway speed.',
      },
    ],
  },
  {
    id: 'p-maglev-transit',
    slug: 'lumina-executive-ev',
    name: 'Lumina Executive EV',
    tagline: 'The long drive, made quiet.',
    description:
      'A full-size four-door executive saloon built on a skateboard battery platform. Lumina is the comfortable end of the collection: a long wheelbase, a flat floor, and an interior tuned for people who spend hours in the back seat rather than seconds at the lights.',
    categoryId: 'transport',
    price: 79999,
    originalPrice: 99999,
    rating: 4.7,
    reviews: 1320,
    popularity: 90,
    releasedAt: '2026-06-03',
    kind: 'maglev',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/future-transportation/BMW.glb',
    specs: [
      {
        label: 'Range',
        value: '640 km',
        icon: 'range',
      },
      {
        label: 'Seats',
        value: '5 adults',
        icon: 'size',
      },
      {
        label: 'Cabin Noise',
        value: '58 dB at 100 km/h',
        icon: 'shield',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Long Wheelbase',
        body: 'A flat battery floor and a stretched wheelbase give rear passengers full-size legroom without raising the roofline.',
      },
      {
        title: 'Frameless Glazing',
        body: 'Acoustic laminated glass and frameless doors keep wind noise out of the cabin at motorway speed.',
      },
      {
        title: 'Skateboard Platform',
        body: 'Battery, motors and cooling live below the floor, so the whole cabin volume is usable space.',
      },
    ],
  },
  {
    id: 'p-hoverbike-pro',
    slug: 'halcyon-coupe',
    name: 'Halcyon Coupé',
    tagline: 'Two seats, no compromises.',
    description:
      'A compact two-seat sports coupé with a dramatic wedge profile and an aggressively raked screen. Halcyon is the smallest and sharpest car in the collection — short overhangs, wide track, and a cabin that sits almost between the rear wheels.',
    categoryId: 'transport',
    price: 29999,
    originalPrice: 34999,
    rating: 4.6,
    reviews: 980,
    popularity: 84,
    releasedAt: '2026-10-05',
    kind: 'hoverbike',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/future-transportation/futuristic_sci-fi_car.glb',
    specs: [
      {
        label: 'Top Speed',
        value: '260 km/h',
        icon: 'speed',
      },
      {
        label: 'Kerb Weight',
        value: '1,420 kg',
        icon: 'size',
      },
      {
        label: 'Range',
        value: '410 km',
        icon: 'range',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Wedge Profile',
        body: 'A rising beltline and a low nose give the car its stance and keep the centre of pressure behind the driver.',
      },
      {
        title: 'Short Overhangs',
        body: 'Wheels pushed to the corners shorten the body without shortening the wheelbase.',
      },
      {
        title: 'Rear-Set Cabin',
        body: 'The seats sit well back in the chassis, putting the mass between the axles.',
      },
    ],
  },
  {
    id: 'p-helios-lander',
    slug: 'civic-ev-hatch',
    name: 'Civic EV Hatch',
    tagline: 'The everyday electric.',
    description:
      'A compact five-door electric hatchback with a side charge port and a square, practical cabin. This is the sensible one: easy to park, cheap to run, and the model in the collection most likely to be sitting on a real driveway.',
    categoryId: 'transport',
    price: 24999,
    rating: 4.5,
    reviews: 3100,
    popularity: 70,
    releasedAt: '2026-10-16',
    kind: 'capsule',
    accent: TEAL,
    has3D: true,
    glbUrl: '/models/future-transportation/electric-car.glb',
    specs: [
      {
        label: 'Range',
        value: '380 km',
        icon: 'range',
      },
      {
        label: 'Charge 10–80%',
        value: '28 min',
        icon: 'time',
      },
      {
        label: 'Boot Space',
        value: '380 L',
        icon: 'size',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Side Charge Port',
        body: 'A flush flap on the rear quarter covers both AC and DC inlets, so either plug reaches from a standard bay.',
      },
      {
        title: 'Upright Cabin',
        body: 'A tall roofline and a flat floor make the back seat genuinely usable for adults.',
      },
      {
        title: 'Compact Footprint',
        body: 'Under 4.2 m long, which is what makes it a city car rather than a small estate.',
      },
    ],
  },
  {
    id: 'p-lotus-er9',
    slug: 'lotus-er9',
    name: 'Lotus E-R9 Concept',
    tagline: 'An endurance racer for 2030.',
    description:
      "Lotus's electric endurance concept: a delta-winged, fighter-jet-inspired racer with morphing aerodynamic panels and four independent motors. Shown here as a studio exhibit — this is a concept car, not a production vehicle.",
    categoryId: 'transport',
    price: 89999,
    rating: 4.7,
    reviews: 140,
    popularity: 73,
    releasedAt: '2026-12-10',
    kind: 'aircar',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/future-transportation/2021__lotus_e-r9_concept.glb',
    specs: [
      {
        label: 'Layout',
        value: 'Four-motor AWD',
        icon: 'power',
      },
      {
        label: 'Aero',
        value: 'Morphing panels',
        icon: 'ai',
      },
      {
        label: 'Discipline',
        value: 'Endurance racing',
        icon: 'time',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Delta Wing Body',
        body: 'The whole body works as a wing, which is where the endurance-racer proportions come from.',
      },
      {
        title: 'Morphing Aero',
        body: 'Active panels change shape between corners and straights instead of using a fixed wing.',
      },
      {
        title: 'Open Cockpit Canopy',
        body: 'A jet-style canopy sits in the centreline, with the driver well forward of the rear axle.',
      },
    ],
  },
  {
    id: 'p-lamborghini-terzo',
    slug: 'lamborghini-terzo-millennio',
    name: 'Lamborghini Terzo Millennio',
    tagline: 'The third millennium concept.',
    description:
      "Lamborghini's research concept built around supercapacitor energy storage and in-wheel motors, with a self-supporting carbon monocoque. Shown here as a studio exhibit — a design study rather than a car you can order.",
    categoryId: 'transport',
    price: 199999,
    rating: 4.8,
    reviews: 96,
    popularity: 72,
    releasedAt: '2026-12-10',
    kind: 'aircar',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/future-transportation/free__lamborghini_terzo_millennio.glb',
    badge: 'Limited',
    specs: [
      {
        label: 'Storage',
        value: 'Supercapacitor',
        icon: 'power',
      },
      {
        label: 'Drive',
        value: 'In-wheel motors',
        icon: 'ai',
      },
      {
        label: 'Structure',
        value: 'Carbon monocoque',
        icon: 'shield',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Y-Signature Lighting',
        body: "The marque's Y motif runs through the headlights, intakes and tail — the quickest way to read the car's identity.",
      },
      {
        title: 'In-Wheel Motors',
        body: 'Putting a motor in each wheel frees the whole centre of the car for structure and storage.',
      },
      {
        title: 'Carbon Monocoque',
        body: 'The body is the structure, which is how the concept carries no separate chassis.',
      },
    ],
  },
  {
    id: 'p-vanguard-rover',
    slug: 'vanguard-rover',
    name: 'Vanguard Rover',
    tagline: 'Built for ground nobody has mapped.',
    description:
      'A heavy-set six-wheel exploration rover with a boxed chassis, roof-mounted sensor mast and armoured wheel arches. Vanguard is the one vehicle in the collection designed to be driven somewhere there is no road at all.',
    categoryId: 'transport',
    price: 142000,
    rating: 4.6,
    reviews: 61,
    popularity: 56,
    releasedAt: '2026-12-11',
    kind: 'capsule',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/future-transportation/sci-fi-vehicle.glb',
    badge: 'New',
    specs: [
      {
        label: 'Drive',
        value: '6 × 6',
        icon: 'power',
      },
      {
        label: 'Range',
        value: '620 km off-road',
        icon: 'range',
      },
      {
        label: 'Payload',
        value: '900 kg',
        icon: 'size',
      },
      {
        label: 'Ground Clearance',
        value: '410 mm',
        icon: 'shield',
      },
    ],
    hotspots: [
      {
        title: 'Sensor Mast',
        body: 'A roof mast carries the survey and navigation sensors clear of dust thrown up by the wheels.',
      },
      {
        title: 'Boxed Chassis',
        body: 'A deep welded frame takes the twist out of uneven ground instead of passing it into the cabin.',
      },
      {
        title: 'Armoured Arches',
        body: 'Each wheel sits inside its own guard, so a rock strike damages the arch rather than the body.',
      },
    ],
  },
  /* ───────────────────────────── Smart Homes ─────────────────────────────
   * These are household devices, not buildings. The category used to list a
   * two-storey modular house, an off-grid dwelling and an orbital habitat
   * ring, none of which existed as models. */
  {
    id: 'p-aura-habitat',
    slug: 'vida-home-console',
    name: 'V.I.D.A. 1.0 Console',
    tagline: 'The home assistant that stays home.',
    description:
      'A desk-sized home AI console in a faceted aluminium shell. V.I.D.A. runs speech recognition and automation on its own processor, so routines keep working when the internet does not and nothing has to leave the house to be understood.',
    categoryId: 'homes',
    price: 1890,
    originalPrice: 2150,
    rating: 4.9,
    reviews: 410,
    popularity: 76,
    releasedAt: '2026-04-18',
    kind: 'orb',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/smart-homes/v.i.d.a._1.0_-_a.i._smart_device_game_model.glb',
    badge: 'Editor’s Pick',
    specs: [
      {
        label: 'Processing',
        value: 'On-device AI',
        icon: 'ai',
      },
      {
        label: 'Privacy',
        value: 'No cloud upload',
        icon: 'shield',
      },
      {
        label: 'Footprint',
        value: '180 × 180 mm',
        icon: 'size',
      },
      {
        label: 'Power',
        value: '12 W idle',
        icon: 'eco',
      },
    ],
    hotspots: [
      {
        title: 'Faceted Shell',
        body: 'The angled aluminium housing doubles as the heatsink, which is why there is no fan to hear.',
      },
      {
        title: 'Far-Field Microphones',
        body: 'An array around the top edge picks out a voice from across an open-plan room.',
      },
      {
        title: 'Local Processor',
        body: 'Speech and automation run on board. Nothing is sent away to be understood.',
      },
    ],
  },
  {
    id: 'p-lumen-core',
    slug: 'lumen-bedside-hub',
    name: 'Lumen Bedside Hub',
    tagline: 'Clock, alarm, and the rest of the house.',
    description:
      'A clean-faced bedside clock that is also a smart-home hub. It shows the time and the next alarm, and quietly runs the lights, heating and locks for the rooms you have given it.',
    categoryId: 'homes',
    price: 299,
    originalPrice: 349,
    rating: 4.5,
    reviews: 5200,
    popularity: 88,
    releasedAt: '2026-02-21',
    kind: 'orb',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/smart-homes/smart_clock_alarm-_clean_product_model.glb',
    specs: [
      {
        label: 'Display',
        value: 'Dimming LED face',
        icon: 'power',
      },
      {
        label: 'Devices',
        value: '500+ supported',
        icon: 'ai',
      },
      {
        label: 'Security',
        value: 'End-to-end encrypted',
        icon: 'shield',
      },
      {
        label: 'Power',
        value: '4 W idle',
        icon: 'eco',
      },
    ],
    hotspots: [
      {
        title: 'Dimming Face',
        body: 'An ambient light sensor drops the display to a readable glow at night instead of lighting the room.',
      },
      {
        title: 'Hub Radios',
        body: 'Thread, Zigbee and Wi-Fi in one box, so most of the house pairs without a second bridge.',
      },
      {
        title: 'Wake Routines',
        body: 'The alarm can bring up the lights and the heating a few minutes before it sounds.',
      },
    ],
  },
  {
    id: 'p-terra-pod',
    slug: 'voltan-smart-radiator',
    name: 'Voltan Smart Radiator 2000 W',
    tagline: 'Heat the room you are in.',
    description:
      'A wall-mounted 2000 W electric radiator with its own Wi-Fi thermostat. It learns how quickly each room warms up and holds a set temperature per room, per hour, rather than heating the whole house to one number.',
    categoryId: 'homes',
    price: 649,
    rating: 4.4,
    reviews: 760,
    popularity: 61,
    releasedAt: '2026-08-02',
    kind: 'house',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/smart-homes/terma_voltan_smart_wi-fi_radiator_2000_w.glb',
    specs: [
      {
        label: 'Output',
        value: '2,000 W',
        icon: 'power',
      },
      {
        label: 'Control',
        value: 'Per-room schedule',
        icon: 'ai',
      },
      {
        label: 'Mounting',
        value: 'Wall, 4 points',
        icon: 'size',
      },
      {
        label: 'Standby',
        value: '0.5 W',
        icon: 'eco',
      },
    ],
    hotspots: [
      {
        title: 'Wi-Fi Thermostat',
        body: 'The control panel is the thermostat: no separate wall unit and no wiring back to a boiler.',
      },
      {
        title: 'Ribbed Face',
        body: 'The vertical ribs are the heat exchanger, which is what lets it run at a lower surface temperature.',
      },
      {
        title: 'Room Learning',
        body: 'It measures how fast the room actually heats and starts early enough to hit the target on time.',
      },
    ],
  },
  {
    id: 'p-nova-ring',
    slug: 'r3-home-robot',
    name: 'R3 Home Robot',
    tagline: 'A pair of hands around the house.',
    description:
      'A compact wheeled home robot with a sculpted shell and an expressive display face. R3 handles the small, repetitive jobs — fetching, reminding, checking rooms — and docks itself when it is done.',
    categoryId: 'homes',
    price: 4900,
    originalPrice: 5400,
    rating: 4.7,
    reviews: 318,
    popularity: 55,
    releasedAt: '2026-02-09',
    kind: 'robot',
    accent: TEAL,
    has3D: true,
    glbUrl: '/models/smart-homes/r3_-_smart_robot.glb',
    specs: [
      {
        label: 'Runtime',
        value: '9 h',
        icon: 'time',
      },
      {
        label: 'Carry Load',
        value: '6 kg',
        icon: 'power',
      },
      {
        label: 'Navigation',
        value: 'Mapped, self-docking',
        icon: 'ai',
      },
      {
        label: 'Height',
        value: '620 mm',
        icon: 'size',
      },
    ],
    hotspots: [
      {
        title: 'Display Face',
        body: 'A simple animated face is how it shows state — listening, working, or waiting — without a word.',
      },
      {
        title: 'Moulded Shell',
        body: 'A single smooth shell with no finger traps, which is what makes it safe around children and pets.',
      },
      {
        title: 'Self-Docking Base',
        body: 'It returns to its charger on its own and picks the job back up afterwards.',
      },
    ],
  },
  {
    id: 'p-smart-home-camera',
    slug: 'smart-home-camera',
    name: 'Aperture Home Camera',
    tagline: 'A clear view, kept private.',
    description:
      'A small USB-powered indoor camera on a tilting stand. Motion detection runs on the camera itself, so only the clips you ask for ever leave the house.',
    categoryId: 'homes',
    price: 249,
    rating: 4.5,
    reviews: 1420,
    popularity: 65,
    releasedAt: '2026-12-10',
    kind: 'orb',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/smart-homes/camara_-_maria_castaneda_est_usb_im.glb',
    specs: [
      {
        label: 'Sensor',
        value: '2K, f/1.8',
        icon: 'power',
      },
      {
        label: 'Detection',
        value: 'On-device',
        icon: 'ai',
      },
      {
        label: 'Power',
        value: 'USB-C',
        icon: 'eco',
      },
      {
        label: 'Privacy',
        value: 'Physical shutter',
        icon: 'shield',
      },
    ],
    hotspots: [
      {
        title: 'Tilting Stand',
        body: 'The weighted base holds any angle on a shelf without needing to be screwed down.',
      },
      {
        title: 'Physical Shutter',
        body: 'A sliding cover blanks the lens. Off means off, and you can see that it is.',
      },
      {
        title: 'USB-C Power',
        body: 'One cable, any common charger — no proprietary brick to lose.',
      },
    ],
  },
  {
    id: 'p-smart-door-sensor',
    slug: 'smart-door-window-sensor',
    name: 'Smart Door & Window Sensor',
    tagline: 'Know the moment it opens.',
    description:
      'A two-part magnetic contact sensor for doors and windows. It sticks on in a minute without tools, runs about two years on one cell, and tells the rest of the house the instant something opens.',
    categoryId: 'homes',
    price: 49,
    rating: 4.4,
    reviews: 2680,
    popularity: 64,
    releasedAt: '2026-12-10',
    kind: 'orb',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/smart-homes/door_window_sensor_free_pbr_smart_home_device.glb',
    specs: [
      {
        label: 'Battery',
        value: '~2 years',
        icon: 'time',
      },
      {
        label: 'Fitting',
        value: 'Adhesive, no tools',
        icon: 'size',
      },
      {
        label: 'Radio',
        value: 'Zigbee / Thread',
        icon: 'ai',
      },
      {
        label: 'Alert',
        value: 'Instant push',
        icon: 'shield',
      },
    ],
    hotspots: [
      {
        title: 'Two-Part Contact',
        body: 'A magnet on the moving leaf, the sensor on the frame. Break the pair and it reports.',
      },
      {
        title: 'Adhesive Mount',
        body: "Both halves stick on, so it goes on a rented flat's window without a drill.",
      },
      {
        title: 'Coin Cell',
        body: 'One CR2032 lasts around two years, and the hub warns you before it dies.',
      },
    ],
  },
  {
    id: 'p-slim-tracker',
    slug: 'slim-activity-tracker',
    name: 'Slim Activity Tracker',
    tagline: 'Worn all day, charged all week.',
    description:
      'A slim screenless fitness band in a soft silicone strap. It tracks steps, heart rate and sleep, syncs to the home hub when you walk in, and goes a full week between charges.',
    categoryId: 'homes',
    price: 129,
    rating: 4.3,
    reviews: 940,
    popularity: 58,
    releasedAt: '2026-12-11',
    kind: 'orb',
    accent: TEAL,
    has3D: true,
    glbUrl: '/models/smart-homes/slim-activity-tracker.glb',
    badge: 'New',
    specs: [
      {
        label: 'Battery',
        value: '7 days',
        icon: 'time',
      },
      {
        label: 'Tracking',
        value: 'Steps, HR, sleep',
        icon: 'ai',
      },
      {
        label: 'Water Rating',
        value: '5 ATM',
        icon: 'shield',
      },
      {
        label: 'Weight',
        value: '21 g',
        icon: 'size',
      },
    ],
    hotspots: [
      {
        title: 'Silicone Strap',
        body: 'A soft continuous band with no clasp to dig in while you sleep.',
      },
      {
        title: 'Optical Sensor',
        body: 'The underside reads heart rate continuously without adding thickness to the band.',
      },
      {
        title: 'Home Sync',
        body: "It hands the day's data to the home hub on its own as soon as you are back in range.",
      },
    ],
  },
  /* ──────────────────────── Renewable Energy ────────────────────────
   * Two turbines and two solar arrays. "Fusion Cell Mini — magnetically
   * confined plasma core" was, in fact, a single photovoltaic panel. */
  {
    id: 'p-windspire-v2',
    slug: 'windspire-v2',
    name: 'WindSpire V2',
    tagline: 'Three blades, turning.',
    description:
      'A classic three-blade horizontal-axis turbine on a slim tubular tower, modelled with its rotor in motion. WindSpire is the straightforward choice: a well-understood machine, sized for a smallholding or a microgrid rather than a wind farm.',
    categoryId: 'climate',
    price: 12499,
    originalPrice: 14999,
    rating: 4.6,
    reviews: 640,
    popularity: 69,
    releasedAt: '2026-05-14',
    kind: 'turbine',
    accent: TEAL,
    has3D: true,
    glbUrl: '/models/renewable-energy/wind-turbine-animated.glb',
    specs: [
      {
        label: 'Output',
        value: '6 kW peak',
        icon: 'power',
      },
      {
        label: 'Cut-in Speed',
        value: '1.5 m/s',
        icon: 'speed',
      },
      {
        label: 'Rotor',
        value: '3 blades, 5.4 m',
        icon: 'size',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Three-Blade Rotor',
        body: 'Three blades is the balance point between the energy captured and the noise and wear of turning.',
      },
      {
        title: 'Yaw Nacelle',
        body: 'The head turns itself into the wind, so the rotor is always square to the gust.',
      },
      {
        title: 'Tubular Tower',
        body: 'A single tapered tube carries the load and the cabling, and bolts to one concrete pad.',
      },
    ],
  },
  {
    id: 'p-heliospire',
    slug: 'heliospire-hybrid-tower',
    name: 'HelioSpire Hybrid Tower',
    tagline: 'Wind and sun on one mast.',
    description:
      'A vertical-axis wind turbine with a solar array mounted on the same structure. Because the rotor is vertical it takes wind from any direction without turning, which is what makes it workable on a rooftop where the wind swirls.',
    categoryId: 'climate',
    price: 58999,
    originalPrice: 64999,
    rating: 4.5,
    reviews: 132,
    popularity: 51,
    releasedAt: '2026-12-11',
    kind: 'turbine',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/renewable-energy/vertical-turbine-solar-array.glb',
    badge: 'New',
    specs: [
      {
        label: 'Output',
        value: '28 kW peak combined',
        icon: 'power',
      },
      {
        label: 'Wind',
        value: 'Omnidirectional',
        icon: 'range',
      },
      {
        label: 'Height',
        value: '12 m',
        icon: 'size',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Vertical Rotor',
        body: 'A vertical axis takes wind from any bearing, so there is no yaw gear and nothing to turn.',
      },
      {
        title: 'Solar Array',
        body: 'Panels on the same mast cover the calm, bright days the rotor cannot.',
      },
      {
        title: 'Shared Mast',
        body: 'One foundation, one cable run and one inverter for both sources.',
      },
    ],
  },
  {
    id: 'p-fusion-cell',
    slug: 'solarcell-one',
    name: 'SolarCell One',
    tagline: 'One panel, properly made.',
    description:
      'A single framed monocrystalline photovoltaic panel — the unit everything else in a solar install is counted in. Shown on its own so you can see the cell layout, the busbars and the frame before you order forty of them.',
    categoryId: 'climate',
    price: 349,
    rating: 4.7,
    reviews: 1880,
    popularity: 58,
    releasedAt: '2026-10-28',
    kind: 'turbine',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/renewable-energy/solar_panel.glb',
    specs: [
      {
        label: 'Output',
        value: '450 W',
        icon: 'power',
      },
      {
        label: 'Efficiency',
        value: '21.4%',
        icon: 'ai',
      },
      {
        label: 'Warranty',
        value: '25 years',
        icon: 'time',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Monocrystalline Cells',
        body: 'Single-crystal cells are what buy the efficiency over a cheaper polycrystalline panel.',
      },
      {
        title: 'Busbars',
        body: 'The fine silver lines carry current off the cells with as little shading as possible.',
      },
      {
        title: 'Anodised Frame',
        body: 'The frame takes the clamp load and the wind load, and keeps water off the laminate edge.',
      },
    ],
  },
  {
    id: 'p-aerogen-tower',
    slug: 'solarfield-array',
    name: 'SolarField Array',
    tagline: 'A row at a time.',
    description:
      'A ground-mounted multi-panel solar array on a fixed tilt frame — the building block of a field install. Sized and angled for campuses, car parks and business parks that have the ground but not the roof.',
    categoryId: 'climate',
    price: 8999,
    originalPrice: 10499,
    rating: 4.4,
    reviews: 410,
    popularity: 47,
    releasedAt: '2026-03-30',
    kind: 'turbine',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/renewable-energy/solar_panels.glb',
    specs: [
      {
        label: 'Output',
        value: '9 kW per row',
        icon: 'power',
      },
      {
        label: 'Tilt',
        value: 'Fixed, 30°',
        icon: 'size',
      },
      {
        label: 'Design Life',
        value: '25 years',
        icon: 'time',
      },
      eco,
    ],
    hotspots: [
      {
        title: 'Fixed Tilt Frame',
        body: 'A fixed 30° frame costs a fraction of a tracker and has nothing in it that can seize.',
      },
      {
        title: 'Panel Row',
        body: 'Panels are clamped in a continuous row so one frame carries many, which is what brings the per-watt cost down.',
      },
      {
        title: 'Ground Mount',
        body: 'Driven piles instead of a concrete raft, so the ground underneath stays permeable.',
      },
    ],
  },
  /* ───────────────────────────── Robotics ─────────────────────────────
   * Every model here is a humanoid or a companion robot. There was never an
   * exoskeleton or a six-axis arm among them. */
  {
    id: 'p-exo-titan',
    slug: 'titan-h2',
    name: 'Titan H2 Humanoid',
    tagline: 'Heavy work, human shape.',
    description:
      'A full-size industrial humanoid with exposed actuators and a reinforced torso frame. Titan is the heavy end of the range: built to lift, carry and hold position on a work site rather than to make conversation.',
    categoryId: 'robotics',
    price: 18999,
    originalPrice: 21999,
    rating: 4.7,
    reviews: 520,
    popularity: 71,
    releasedAt: '2026-01-25',
    kind: 'robot',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/robots/humanoid_robot_figure.glb',
    specs: [
      {
        label: 'Height',
        value: '1.85 m',
        icon: 'size',
      },
      {
        label: 'Lift',
        value: '80 kg',
        icon: 'power',
      },
      {
        label: 'Runtime',
        value: '8 h',
        icon: 'time',
      },
      {
        label: 'Rating',
        value: 'IP54 workshop',
        icon: 'shield',
      },
    ],
    hotspots: [
      {
        title: 'Exposed Actuators',
        body: 'Each joint motor is accessible from outside, so a failed actuator is a swap rather than a strip-down.',
      },
      {
        title: 'Reinforced Torso',
        body: 'The load path runs through a welded frame in the chest, not through the outer panels.',
      },
      {
        title: 'Weighted Feet',
        body: 'Broad, heavy feet keep it standing while it lifts, which is most of what stability means here.',
      },
    ],
  },
  {
    id: 'p-atlas-mate',
    slug: 'atlas-mate-h1',
    name: 'Atlas Mate H1',
    tagline: 'A helping hand, everywhere.',
    description:
      'A realistically proportioned general-purpose humanoid for homes, hospitality and logistics, with natural speech and human-aware motion. Atlas Mate is the one in the range designed to work in the same room as people, at the same pace.',
    categoryId: 'robotics',
    price: 34999,
    originalPrice: 39999,
    rating: 4.7,
    reviews: 1650,
    popularity: 93,
    releasedAt: '2026-09-30',
    kind: 'robot',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/robots/humanoid_robot_ai_realistic.glb',
    badge: 'Trending',
    specs: [
      {
        label: 'Height',
        value: '1.7 m',
        icon: 'size',
      },
      {
        label: 'Payload',
        value: '20 kg',
        icon: 'power',
      },
      {
        label: 'Runtime',
        value: '10 h',
        icon: 'time',
      },
      {
        label: 'Interaction',
        value: 'Natural speech',
        icon: 'ai',
      },
    ],
    hotspots: [
      {
        title: 'Sensor Head',
        body: "Depth and vision in the head give it a person's eye line, which is what makes its movement readable to people.",
      },
      {
        title: 'Dexterous Hands',
        body: 'Twenty-two degrees of freedom per hand handle both delicate and heavy work.',
      },
      {
        title: 'Hot-Swap Core',
        body: 'The battery changes out without powering the robot down, so it works full shifts.',
      },
    ],
  },
  {
    id: 'p-armx',
    slug: 'teal-v2-humanoid',
    name: 'Teal V2 Service Robot',
    tagline: 'Front of house, all day.',
    description:
      'A slim service humanoid in a teal composite shell with a screen face and fully rigged limbs. Teal V2 is built for places where a robot is seen as much as used — reception desks, showrooms and visitor floors.',
    categoryId: 'robotics',
    price: 15999,
    rating: 4.6,
    reviews: 730,
    popularity: 74,
    releasedAt: '2026-05-27',
    kind: 'robot',
    accent: TEAL,
    has3D: true,
    glbUrl: '/models/robots/teal_v.2.glb',
    specs: [
      {
        label: 'Height',
        value: '1.45 m',
        icon: 'size',
      },
      {
        label: 'Runtime',
        value: '12 h',
        icon: 'time',
      },
      {
        label: 'Face',
        value: 'Expressive display',
        icon: 'ai',
      },
      {
        label: 'Safety',
        value: 'Collaborative rated',
        icon: 'shield',
      },
    ],
    hotspots: [
      {
        title: 'Screen Face',
        body: 'The display face carries expression and text, so it can answer a question without speaking over a busy room.',
      },
      {
        title: 'Composite Shell',
        body: 'Smooth moulded panels with no pinch points, which is the requirement for working among the public.',
      },
      {
        title: 'Rigged Limbs',
        body: 'Fully articulated arms give it gesture — pointing a visitor the right way rather than reciting directions.',
      },
    ],
  },
  {
    id: 'p-scout-drone',
    slug: 'scout-companion',
    name: 'Scout Companion',
    tagline: 'Always one step ahead.',
    description:
      'A small, friendly companion robot with animated idle behaviour and an all-terrain drive base. Scout follows, carries and keeps watch, and is the most approachable machine in the collection.',
    categoryId: 'robotics',
    price: 2499,
    originalPrice: 2999,
    rating: 4.3,
    reviews: 2300,
    popularity: 79,
    releasedAt: '2026-11-02',
    kind: 'robot',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/robots/friendly_sci-fi_robot_with_animations.glb',
    specs: [
      {
        label: 'Follow Mode',
        value: 'Auto',
        icon: 'ai',
      },
      {
        label: 'Carry Load',
        value: '12 kg',
        icon: 'power',
      },
      {
        label: 'Battery',
        value: '14 h',
        icon: 'time',
      },
      {
        label: 'Terrain',
        value: 'All-terrain',
        icon: 'range',
      },
    ],
    hotspots: [
      {
        title: 'Eye Sensor',
        body: 'Fused depth and vision track you through crowds and around obstacles.',
      },
      {
        title: 'Carry Frame',
        body: 'Magnetic rails take panniers, tools and survey kit without fasteners.',
      },
      {
        title: 'Drive Base',
        body: 'Self-balancing wheels handle stairs and kerbs without tipping the load.',
      },
    ],
  },
  {
    id: 'p-retro-robot',
    slug: 'retro-steampunk-robot',
    name: 'Aurum Steampunk Automaton',
    tagline: 'Brass, bronze, and gears you can see.',
    description:
      'A display automaton in gold and bronze, built in the steampunk idiom: riveted plating, visible gearing and a hand-finished patina. It is an exhibition piece first — made to be looked at closely rather than put to work.',
    categoryId: 'robotics',
    price: 12999,
    rating: 4.5,
    reviews: 215,
    popularity: 70,
    releasedAt: '2026-12-10',
    kind: 'robot',
    accent: GOLD,
    has3D: true,
    glbUrl: '/models/robots/retro_gold_and_bronze_humanoid_steampunk_robot.glb',
    specs: [
      {
        label: 'Finish',
        value: 'Gold & bronze',
        icon: 'size',
      },
      {
        label: 'Detailing',
        value: 'Hand-patinated',
        icon: 'ai',
      },
      {
        label: 'Build',
        value: 'Riveted plate',
        icon: 'shield',
      },
      {
        label: 'Use',
        value: 'Display piece',
        icon: 'time',
      },
    ],
    hotspots: [
      {
        title: 'Riveted Plating',
        body: 'Every panel is separately formed and riveted, which is where the surface texture comes from.',
      },
      {
        title: 'Exposed Gearing',
        body: 'The drive train is left visible at the joints — the whole point of the style.',
      },
      {
        title: 'Patinated Finish',
        body: 'The bronze is aged by hand, so no two pieces come out the same colour.',
      },
    ],
  },
  {
    id: 'p-scifi-humanoid',
    slug: 'sci-fi-humanoid-robot',
    name: 'Vanta Sci-Fi Humanoid',
    tagline: 'The full-detail showpiece.',
    description:
      'A high-polygon sci-fi humanoid with layered armour panels and detailed surface texturing — the most finely modelled exhibit in the collection, and the one worth opening full-screen.',
    categoryId: 'robotics',
    price: 14999,
    rating: 4.6,
    reviews: 188,
    popularity: 69,
    releasedAt: '2026-12-10',
    kind: 'robot',
    accent: DEEP,
    has3D: true,
    glbUrl: '/models/robots/sci-fi_humanoid_robot.glb',
    specs: [
      {
        label: 'Height',
        value: '1.9 m',
        icon: 'size',
      },
      {
        label: 'Detail',
        value: 'High-poly, PBR',
        icon: 'ai',
      },
      {
        label: 'Armour',
        value: 'Layered panels',
        icon: 'shield',
      },
      {
        label: 'Use',
        value: 'Display piece',
        icon: 'time',
      },
    ],
    hotspots: [
      {
        title: 'Layered Armour',
        body: 'Plates overlap at the joints so the figure can move without opening a gap.',
      },
      {
        title: 'Surface Detail',
        body: 'Panel lines, fasteners and wear are modelled rather than painted on.',
      },
      {
        title: 'PBR Materials',
        body: 'Physically based metal and paint respond properly as you rotate it under the studio lights.',
      },
    ],
  },
  {
    id: 'p-one-eyed-robot',
    slug: 'one-eyed-sci-fi-robot',
    name: 'Cyclo Companion',
    tagline: 'One eye, plenty of character.',
    description:
      'A small stylised one-eyed robot with a rounded body and an oversized single optic. Cyclo is the desk-sized member of the range: simple, charming and deliberately cartoon in its proportions.',
    categoryId: 'robotics',
    price: 3999,
    rating: 4.4,
    reviews: 1120,
    popularity: 67,
    releasedAt: '2026-12-10',
    kind: 'robot',
    accent: SAND,
    has3D: true,
    glbUrl: '/models/robots/stylized_one-eyed_robot__sci-fi_robort.glb',
    specs: [
      {
        label: 'Height',
        value: '340 mm',
        icon: 'size',
      },
      {
        label: 'Optic',
        value: 'Single wide lens',
        icon: 'ai',
      },
      {
        label: 'Battery',
        value: '6 h',
        icon: 'time',
      },
      {
        label: 'Style',
        value: 'Stylised, low-poly',
        icon: 'power',
      },
    ],
    hotspots: [
      {
        title: 'Single Optic',
        body: 'One oversized lens does all the seeing, and carries all of the expression.',
      },
      {
        title: 'Rounded Body',
        body: 'No hard corners anywhere on it — a deliberate choice for something that lives on a desk.',
      },
      {
        title: 'Stylised Build',
        body: 'Exaggerated proportions, kept simple on purpose rather than for want of detail.',
      },
    ],
  },
]
export const getProductBySlug = (slug) => products.find((p) => p.slug === slug)
export const getProductById = (id) => products.find((p) => p.id === id)
export const getProductsByCategory = (categoryId) => products.filter((p) => p.categoryId === categoryId)
export const exhibitionProducts = products.filter((p) => p.has3D)
