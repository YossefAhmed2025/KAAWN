/**
 * KAWN seed catalogue.
 *
 * Image URLs point at placehold.co, a real placeholder service, rendered in the
 * KAWN palette. They are obvious stand-ins meant to be swapped for real product
 * photography.
 *
 * `model3DUrl` is deliberately absent on every product: no GLB/GLTF asset has
 * been produced yet, and inventing a URL would mean the 3D viewer silently
 * fails. Attach real URLs through PATCH /api/admin/products/:id (or the admin
 * upload endpoint) once the assets exist.
 */

import type { Model3DFormat, Prisma } from '@prisma/client';

/** One gallery image attached to a seeded product. */
export interface SeedImage {
  imageUrl: string;
  altText: string;
  sortOrder: number;
}

/** A category as authored below, before it is given an id by the database. */
export interface SeedCategory {
  name: string;
  slug: string;
  description: string;
  image: string;
}

/**
 * A product as authored below.
 *
 * `categorySlug` is resolved to a real `categoryId` by the seed script, so it
 * is not a column - it is the link between this file and `categories`.
 */
export interface SeedProduct {
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  price: number;
  /** Omitted on most products: only a discounted item carries one. */
  compareAtPrice?: number | null;
  stock: number;
  /** Omitted unless the product is promoted on the storefront. */
  isFeatured?: boolean;
  specifications: Prisma.JsonObject;
  features: string[];
}

/** A product with the images and 3D fields the seed script writes. */
export interface SeedProductWithImages extends SeedProduct {
  mainImage: string;
  images: SeedImage[];
  model3DUrl: string | null;
  model3DFormat: Model3DFormat | null;
}

/** Builds a KAWN-styled placeholder image URL. */
const img = (label: string, variant = '070b16/38bdf8'): string =>
  `https://placehold.co/900x900/${variant}/png?text=${encodeURIComponent(label).replace(/%20/g, '+')}`;

const gallery = (label: string): SeedImage[] => [
  { imageUrl: img(`${label} - Front`), altText: `${label} front view`, sortOrder: 0 },
  { imageUrl: img(`${label} - Detail`, '0b1222/a78bfa'), altText: `${label} detail view`, sortOrder: 1 },
];

export const categories: SeedCategory[] = [
  {
    name: 'Robotics',
    slug: 'robotics',
    description:
      'Humanoid platforms, industrial manipulators and autonomous service robots built for real deployment.',
    image: img('Robotics', '070b16/38bdf8'),
  },
  {
    name: 'Smart Mobility',
    slug: 'smart-mobility',
    description:
      'Personal and urban transport reimagined: autonomous pods, electric platforms and last-mile machines.',
    image: img('Smart Mobility', '07160f/34d399'),
  },
  {
    name: 'AI & Intelligent Systems',
    slug: 'ai-intelligent-systems',
    description:
      'Edge inference hardware, perception stacks and intelligent agents that run where the data is created.',
    image: img('AI Systems', '0b1222/a78bfa'),
  },
  {
    name: 'Future Home',
    slug: 'future-home',
    description:
      'Ambient computing for living spaces: adaptive surfaces, climate intelligence and invisible interfaces.',
    image: img('Future Home', '160f1f/f472b6'),
  },
  {
    name: 'Healthcare',
    slug: 'healthcare',
    description:
      'Diagnostic wearables, assistive robotics and continuous-monitoring devices for clinical and home care.',
    image: img('Healthcare', '0f1a1f/22d3ee'),
  },
  {
    name: 'Space & Exploration',
    slug: 'space-exploration',
    description:
      'Hardware for orbit and beyond: CubeSat platforms, rovers, habitat systems and deep-space optics.',
    image: img('Space', '0a0a16/818cf8'),
  },
  {
    name: 'Future Devices',
    slug: 'future-devices',
    description:
      'Consumer hardware from just past the horizon: holographic displays, neural inputs and spatial wearables.',
    image: img('Future Devices', '101014/fbbf24'),
  },
  {
    name: 'Energy',
    slug: 'energy',
    description:
      'Generation and storage for a post-carbon grid: solid-state cells, perovskite arrays and smart inverters.',
    image: img('Energy', '1a1405/f59e0b'),
  },
];

/**
 * Products, grouped by category slug.
 * Prices are in a single store currency (EGP in the reference deployment).
 */
export const products: SeedProduct[] = [
  // ---------------------------------------------------------------- Robotics
  {
    categorySlug: 'robotics',
    name: 'ATLAS-7 Humanoid Assistant',
    slug: 'atlas-7-humanoid-assistant',
    shortDescription: 'A 1.7 m bipedal assistant with whole-body control and natural-language tasking.',
    description:
      'ATLAS-7 is a general-purpose humanoid built for unstructured human spaces. Twenty-eight harmonic-drive actuators and a 1 kHz whole-body controller let it walk, climb stairs, carry asymmetric loads and recover from shoves without a tether. Its perception stack fuses stereo depth, LiDAR and tactile skin into a single scene graph, so tasks are issued in plain language rather than waypoints. The torso opens for field service, and every joint reports torque and thermal telemetry over the open KAWN robotics bus.',
    price: 1850000,
    compareAtPrice: 2100000,
    stock: 4,
    isFeatured: true,
    specifications: {
      Height: '1.72 m',
      Mass: '74 kg',
      'Degrees of freedom': 28,
      'Payload capacity': '22 kg',
      'Runtime per charge': '5.5 hours',
      'Top walking speed': '2.1 m/s',
      Battery: '2.4 kWh swappable LFP',
      Compute: 'On-board 275 TOPS edge module',
      'Ingress rating': 'IP54',
      Connectivity: 'Wi-Fi 6E, 5G, Ethernet',
    },
    features: [
      'Whole-body controller running at 1 kHz for dynamic balance',
      'Natural-language task planning with on-device speech recognition',
      'Full-body tactile skin for safe contact with people',
      'Hot-swappable battery packs for continuous shift operation',
      'Open robotics bus with documented telemetry and control APIs',
      'Field-serviceable torso and tool-less limb replacement',
    ],
  },
  {
    categorySlug: 'robotics',
    name: 'KAWN ARM-X6 Collaborative Manipulator',
    slug: 'kawn-arm-x6-collaborative-manipulator',
    shortDescription: 'Six-axis cobot with 0.02 mm repeatability and force-limited safe contact.',
    description:
      'ARM-X6 is a collaborative six-axis manipulator for benches shared with people. Series-elastic actuators and dual-channel torque sensing cut motion the instant contact force exceeds its configured limit, so it runs without a cage. Teaching is done by hand-guiding the tool through a path, and the controller exposes the same trajectory over its REST and ROS 2 interfaces. A standard tool flange, pass-through pneumatics and 24 V I/O make end-effector swaps a minute-long job.',
    price: 420000,
    stock: 18,
    isFeatured: true,
    specifications: {
      Axes: 6,
      Reach: '1,300 mm',
      'Payload capacity': '12 kg',
      Repeatability: '±0.02 mm',
      'Maximum tool speed': '3.2 m/s',
      'Safety rating': 'ISO/TS 15066 force-limited',
      Mounting: 'Floor, wall or ceiling',
      Interfaces: 'ROS 2, REST, Modbus TCP',
      'Power draw': '600 W typical',
      Mass: '31 kg',
    },
    features: [
      'Hand-guided teaching with no code required for basic paths',
      'Dual-channel torque sensing on every joint',
      'Cage-free operation under ISO/TS 15066 force limits',
      'ROS 2 and REST control from the same trajectory model',
      'Tool-less end-effector changeover with pass-through pneumatics',
    ],
  },
  {
    categorySlug: 'robotics',
    name: 'SENTRY-Q Autonomous Inspection Quadruped',
    slug: 'sentry-q-autonomous-inspection-quadruped',
    shortDescription: 'All-terrain quadruped that patrols plants and logs thermal and gas anomalies.',
    description:
      'SENTRY-Q walks inspection routes that wheels cannot reach: stairs, gratings, gravel and cable trays. It maps a site once, then repeats the route autonomously, parking itself on an induction dock between patrols. The sensor mast carries a radiometric thermal camera, a four-gas head and a 30x optical zoom, and anomalies are pushed to the KAWN dashboard with position, timestamp and a clip. It keeps walking in rain, and gets up on its own after a fall.',
    price: 960000,
    compareAtPrice: 1050000,
    stock: 7,
    specifications: {
      Legs: 4,
      Mass: '38 kg',
      'Payload capacity': '14 kg',
      'Top speed': '3.5 m/s',
      'Runtime per charge': '3 hours',
      'Stair capability': 'Up to 42° incline',
      'Ingress rating': 'IP66',
      'Operating temperature': '-20 °C to 55 °C',
      Sensors: 'Radiometric thermal, 4-gas, 30x optical zoom, LiDAR',
      Docking: 'Autonomous induction dock',
    },
    features: [
      'Teach-once, repeat-forever autonomous patrol routes',
      'Radiometric thermal and four-gas anomaly detection',
      'Self-righting after falls with no operator intervention',
      'IP66 sealing for outdoor and washdown environments',
      'Autonomous induction docking and recharge between patrols',
    ],
  },

  // ---------------------------------------------------------- Smart Mobility
  {
    categorySlug: 'smart-mobility',
    name: 'VECTOR One Autonomous Urban Pod',
    slug: 'vector-one-autonomous-urban-pod',
    shortDescription: 'Two-seat driverless pod for campuses and private roads, rated SAE Level 4.',
    description:
      'VECTOR One is a purpose-built driverless pod with no steering wheel and no driver seat. Both passengers face each other across a flat floor that a wheelchair can roll straight onto. Four solid-state LiDAR units, eleven cameras and redundant radar feed a dual-compute stack with independent braking paths, certified for SAE Level 4 operation inside a geofenced route. It calls itself to a stop, opens, boards and departs without an operator, and reports its whole fleet state over the KAWN mobility API.',
    price: 2750000,
    stock: 3,
    isFeatured: true,
    specifications: {
      Seats: 2,
      'Autonomy level': 'SAE Level 4 (geofenced)',
      'Top speed': '40 km/h',
      Range: '210 km',
      Battery: '38 kWh LFP',
      Charging: '22 kW AC, 0-80% in 1.6 h',
      Sensors: '4x solid-state LiDAR, 11 cameras, 6 radar',
      Accessibility: 'Step-free floor, wheelchair ramp',
      'Kerb weight': '1,150 kg',
      'Ingress rating': 'IP67 drivetrain',
    },
    features: [
      'Fully driverless operation within a geofenced route',
      'Redundant compute and braking paths for fail-operational safety',
      'Step-free, wheelchair-accessible cabin with a deployable ramp',
      'Fleet orchestration and telemetry over the KAWN mobility API',
      'Solid-state LiDAR with no moving parts to service',
    ],
  },
  {
    categorySlug: 'smart-mobility',
    name: 'GLIDE S2 Adaptive Commuter Board',
    slug: 'glide-s2-adaptive-commuter-board',
    shortDescription: 'Self-balancing personal transporter with terrain-adaptive suspension.',
    description:
      'GLIDE S2 is a single-rider board that reads the road and adjusts to it. Independent magnetorheological dampers firm up on smooth asphalt and soften over cobbles within milliseconds, while the balance controller holds attitude through potholes that would throw a rigid deck. Regenerative braking recovers energy on descents, and the deck folds to a 68 cm carry length for the train leg of a commute. A companion app sets speed envelopes, rider profiles and a lock.',
    price: 34500,
    compareAtPrice: 39900,
    stock: 64,
    isFeatured: true,
    specifications: {
      'Top speed': '32 km/h',
      Range: '48 km',
      Battery: '720 Wh removable',
      'Charge time': '3.5 hours',
      'Max rider weight': '120 kg',
      Mass: '16.4 kg',
      Suspension: 'Dual magnetorheological dampers',
      'Folded length': '68 cm',
      Brakes: 'Regenerative plus mechanical disc',
      'Ingress rating': 'IPX5',
    },
    features: [
      'Terrain-adaptive magnetorheological suspension',
      'Self-balancing controller with pothole recovery',
      'Removable 720 Wh battery for charging indoors',
      'Folds to 68 cm for multi-modal commuting',
      'App-configurable speed envelopes and rider profiles',
    ],
  },
  {
    categorySlug: 'smart-mobility',
    name: 'PORTER-D Last-Mile Delivery Drone',
    slug: 'porter-d-last-mile-delivery-drone',
    shortDescription: 'VTOL cargo drone carrying 5 kg over 40 km with precision winch delivery.',
    description:
      'PORTER-D is a tilt-rotor VTOL that takes off vertically from a parking space, transitions to efficient forward flight, and lowers its payload on a 20 m winch without landing. Eight independent rotors mean it finishes a route after losing one. Parachute recovery, ADS-B In and a geofenced flight controller keep it inside regulatory envelopes, and every flight writes an immutable log for airspace audit.',
    price: 285000,
    stock: 11,
    specifications: {
      Configuration: 'Tilt-rotor VTOL, 8 rotors',
      'Payload capacity': '5 kg',
      Range: '40 km round trip',
      'Cruise speed': '92 km/h',
      'Service ceiling': '3,000 m',
      Winch: '20 m precision cable',
      'Wind tolerance': 'Up to 12 m/s',
      Safety: 'Parachute recovery, ADS-B In',
      Battery: '2x 450 Wh hot-swappable',
      'Ingress rating': 'IP54',
    },
    features: [
      'Vertical take-off with efficient fixed-wing cruise',
      'Precision winch delivery without landing',
      'Flies through the loss of a single rotor',
      'Parachute recovery and ADS-B In traffic awareness',
      'Immutable per-flight logging for airspace audit',
    ],
  },

  // ------------------------------------------- AI & Intelligent Systems
  {
    categorySlug: 'ai-intelligent-systems',
    name: 'CORTEX Edge Inference Module',
    slug: 'cortex-edge-inference-module',
    shortDescription: '275 TOPS of fanless edge inference in a 90 mm module.',
    description:
      'CORTEX puts datacentre-class inference where the sensors are. A 275 TOPS NPU shares 32 GB of unified LPDDR5X with twelve CPU cores, so a vision model and its post-processing run without copying tensors across a bus. The whole module is passively cooled through its magnesium chassis and draws 45 W under sustained load, which means no fan to clog in an industrial cabinet. It boots a signed image from eMMC and ships with PyTorch, ONNX Runtime and TensorRT already tuned.',
    price: 58900,
    stock: 95,
    isFeatured: true,
    specifications: {
      'AI performance': '275 TOPS (INT8)',
      Memory: '32 GB unified LPDDR5X',
      'CPU cores': 12,
      Storage: '256 GB eMMC, M.2 NVMe slot',
      'Power draw': '45 W sustained',
      Cooling: 'Fanless magnesium chassis',
      Dimensions: '90 x 90 x 26 mm',
      Interfaces: '2x 2.5 GbE, 4x USB-C, PCIe 4.0 x4, 8-lane MIPI CSI',
      'Operating temperature': '-25 °C to 70 °C',
      Frameworks: 'PyTorch, ONNX Runtime, TensorRT',
    },
    features: [
      'Fanless sustained inference with no thermal throttling',
      'Unified memory shared between CPU and NPU - no tensor copies',
      'Eight MIPI CSI lanes for multi-camera perception',
      'Secure boot from a signed image',
      'Ships with PyTorch, ONNX Runtime and TensorRT pre-tuned',
    ],
  },
  {
    categorySlug: 'ai-intelligent-systems',
    name: 'ORACLE Vision Perception Kit',
    slug: 'oracle-vision-perception-kit',
    shortDescription: 'Calibrated multi-camera rig with a trained detection and tracking stack.',
    description:
      'ORACLE is the boring half of a perception project, done for you. Six global-shutter cameras arrive factory-calibrated to a shared coordinate frame with intrinsics and extrinsics on disk, synchronised to better than 50 microseconds by hardware trigger. The bundled stack handles detection, multi-object tracking and re-identification across all six views, and exports to ONNX for retraining on your own footage. Mount it, power it, and read tracked objects in world coordinates on day one.',
    price: 112000,
    compareAtPrice: 129000,
    stock: 32,
    specifications: {
      Cameras: '6x global shutter, 5 MP each',
      Synchronisation: 'Hardware trigger, <50 µs skew',
      Calibration: 'Factory intrinsics and extrinsics included',
      'Frame rate': '60 fps per camera',
      Output: 'Tracked objects in world coordinates',
      'Included models': 'Detection, multi-object tracking, re-identification',
      Export: 'ONNX for retraining',
      Interface: '10 GbE, PTP time sync',
      'Power draw': '38 W',
      Mounting: '80/20 rail compatible',
    },
    features: [
      'Factory-calibrated six-camera rig with shipped calibration files',
      'Sub-50 µs hardware frame synchronisation',
      'Detection, tracking and re-identification across all views',
      'World-coordinate object output, not per-camera pixels',
      'ONNX export for retraining on your own data',
    ],
  },
  {
    categorySlug: 'ai-intelligent-systems',
    name: 'SIGNAL Predictive Maintenance Node',
    slug: 'signal-predictive-maintenance-node',
    shortDescription: 'Vibration and acoustic node that learns a machine normal and flags drift.',
    description:
      'SIGNAL bolts onto a motor, pump or gearbox and listens. A triaxial MEMS accelerometer and a MEMS microphone feed an on-device model that spends its first two weeks learning what healthy sounds like, then reports deviation as a single health index with the offending frequency band attached. Inference happens on the node, so it needs only a few kilobytes per day of uplink and runs five years on its own cell. No gateway, no cloud dependency, no PLC integration.',
    price: 14900,
    stock: 240,
    specifications: {
      Sensors: 'Triaxial MEMS accelerometer, MEMS microphone, RTD',
      'Sampling rate': '26 kHz',
      'Battery life': '5 years',
      Connectivity: 'LoRaWAN, NB-IoT, BLE',
      'Uplink volume': 'Under 5 kB/day',
      'Learning period': '14 days of baseline',
      Output: 'Health index plus flagged frequency bands',
      Mounting: 'M8 stud or industrial adhesive',
      'Ingress rating': 'IP67',
      'Operating temperature': '-30 °C to 85 °C',
    },
    features: [
      'On-device anomaly detection - no cloud round trip',
      'Self-baselining over a 14-day learning period',
      'Reports the offending frequency band, not just an alarm',
      'Five-year battery life on under 5 kB of uplink per day',
      'Installs without PLC or gateway integration',
    ],
  },

  // -------------------------------------------------------------- Future Home
  {
    categorySlug: 'future-home',
    name: 'LUMEN Adaptive Ceiling System',
    slug: 'lumen-adaptive-ceiling-system',
    shortDescription: 'Circadian ceiling light that tracks daylight and occupancy, room by room.',
    description:
      'LUMEN replaces a ceiling fixture with a tunable panel that follows the sun. A spectral sensor reads the daylight actually entering the room and blends the panel to match it, shifting from 6500 K at midday to 1800 K after dusk. Millimetre-wave presence sensing dims empty rooms without the dead-zone problem of PIR, and it works entirely on the local network over Matter - no account, no internet dependency, no telemetry leaving the house.',
    price: 18500,
    compareAtPrice: 21900,
    stock: 120,
    isFeatured: true,
    specifications: {
      'Luminous flux': '4,200 lm',
      'Colour temperature': '1800 K - 6500 K tunable',
      CRI: '97',
      Sensing: 'Spectral daylight sensor, 60 GHz mmWave presence',
      Protocol: 'Matter over Thread, local control',
      'Power draw': '38 W maximum',
      Dimming: '0.1% - 100% flicker-free',
      Dimensions: '600 x 600 x 28 mm',
      Lifetime: '50,000 hours',
      Installation: 'Standard ceiling box or suspended grid',
    },
    features: [
      'Circadian spectrum matched to real measured daylight',
      'Millimetre-wave presence sensing with no PIR dead zones',
      'Flicker-free dimming down to 0.1%',
      'Fully local Matter control - works with no internet',
      'CRI 97 colour rendering for living and work spaces',
    ],
  },
  {
    categorySlug: 'future-home',
    name: 'AURA Indoor Climate Intelligence Hub',
    slug: 'aura-indoor-climate-intelligence-hub',
    shortDescription: 'Nine-sensor air quality hub that drives ventilation before air goes stale.',
    description:
      'AURA measures what is actually in the air: particulates down to 1 micron, carbon dioxide by true NDIR rather than estimate, volatile organics, formaldehyde, radon, temperature, humidity, pressure and noise. It learns how quickly each room recovers when ventilation runs, then starts the fans ahead of the problem instead of reacting to it. Readings stay on the device with a rolling two-year history, and it drives HVAC directly over Matter or dry-contact relay.',
    price: 12900,
    stock: 180,
    specifications: {
      'Measured parameters': 'PM1/2.5/10, CO2 (NDIR), TVOC, formaldehyde, radon, temp, RH, pressure, noise',
      'CO2 method': 'True NDIR, ±30 ppm',
      'PM sensitivity': 'Down to 1 µm',
      'Local history': '2 years rolling, stored on device',
      Control: 'Matter, dry-contact relay, 0-10 V HVAC',
      Display: '3.9 inch e-paper',
      Connectivity: 'Wi-Fi 6, Thread, Ethernet',
      Power: 'USB-C PD or PoE',
      Dimensions: '128 x 128 x 34 mm',
      Calibration: 'Factory calibrated, field recalibration supported',
    },
    features: [
      'True NDIR CO2 measurement rather than a VOC-based estimate',
      'Predictive ventilation based on learned room recovery rates',
      'Two years of history stored locally, no account required',
      'Drives HVAC over Matter, 0-10 V or dry contact',
      'Radon and formaldehyde monitoring alongside particulates',
    ],
  },
  {
    categorySlug: 'future-home',
    name: 'MIRA Interactive Smart Surface',
    slug: 'mira-interactive-smart-surface',
    shortDescription: 'A mirror that becomes a 32-inch touch display when someone stands in front of it.',
    description:
      'MIRA is a real mirror until it is needed. A 32-inch panel behind one-way glass wakes on approach to show calendar, transit, weather and camera feeds, then disappears back into reflection when the room empties. Gesture control works with wet hands, which is the point in a bathroom or kitchen. It runs on the local network, the microphone has a hardware disconnect switch rather than a software mute, and no camera is fitted at all.',
    price: 42000,
    stock: 45,
    specifications: {
      'Display size': '32 inch',
      Resolution: '2560 x 1440',
      Brightness: '450 nits behind one-way glass',
      Interaction: '10-point capacitive touch, mid-air gesture',
      Sensing: 'mmWave approach detection',
      Microphone: 'Hardware disconnect switch',
      Camera: 'None fitted',
      Connectivity: 'Wi-Fi 6E, Ethernet, Matter',
      'Ingress rating': 'IP44 front face',
      Mounting: 'Flush wall or recessed',
    },
    features: [
      'Indistinguishable from a mirror when idle',
      'Gesture control that works with wet hands',
      'Hardware microphone disconnect, no camera fitted',
      'Local-network operation with Matter integration',
      'IP44 front face rated for bathrooms and kitchens',
    ],
  },

  // --------------------------------------------------------------- Healthcare
  {
    categorySlug: 'healthcare',
    name: 'VITAL-S Continuous Monitoring Patch',
    slug: 'vital-s-continuous-monitoring-patch',
    shortDescription: 'Clinical-grade 14-day patch logging single-lead ECG, respiration and temperature.',
    description:
      'VITAL-S is a 9-gram adhesive patch that records continuously for fourteen days without a charge. It captures single-lead ECG at 512 Hz, respiration by bio-impedance, skin temperature, posture and activity, storing everything on-device so a gap in Bluetooth coverage never loses data. Arrhythmia detection runs on the patch and flags events with the surrounding waveform attached. It is showerproof, discreet under clothing, and exports to standard EDF and FHIR.',
    price: 8900,
    stock: 310,
    isFeatured: true,
    specifications: {
      'Wear duration': '14 days continuous',
      ECG: 'Single lead, 512 Hz',
      Respiration: 'Bio-impedance derived',
      'Other signals': 'Skin temperature, posture, activity',
      Storage: 'Full 14 days on-device',
      Mass: '9 g',
      'Water resistance': 'Showerproof, IP67',
      'On-device analysis': 'Arrhythmia detection with waveform capture',
      Export: 'EDF, FHIR, CSV',
      Connectivity: 'Bluetooth LE',
    },
    features: [
      'Fourteen days of continuous recording on a single charge',
      'All data stored on-device, so a Bluetooth gap loses nothing',
      'On-patch arrhythmia detection with surrounding waveform',
      'Exports to EDF and FHIR for clinical systems',
      'Nine grams and showerproof - worn under normal clothing',
    ],
  },
  {
    categorySlug: 'healthcare',
    name: 'STRIDE Robotic Gait Rehabilitation Exoskeleton',
    slug: 'stride-robotic-gait-rehabilitation-exoskeleton',
    shortDescription: 'Lower-limb exoskeleton that assists only what the patient cannot do alone.',
    description:
      'STRIDE is built around assist-as-needed control: it measures the torque a patient generates at each hip and knee, then supplies only the remainder. As strength returns the machine quietly does less, which is what drives recovery rather than passive repetition. Sessions export joint angles, symmetry and power contribution per limb so a therapist can see progress numerically. It adjusts to a new patient in under two minutes without tools and holds balance through unexpected loading.',
    price: 1450000,
    compareAtPrice: 1680000,
    stock: 5,
    specifications: {
      'Assisted joints': 'Bilateral hip and knee',
      'Peak torque': '68 Nm per joint',
      'Control mode': 'Assist-as-needed with per-limb torque sensing',
      'Patient height range': '1.50 m - 1.95 m',
      'Patient weight limit': '110 kg',
      'Session runtime': '4 hours',
      'Adjustment time': 'Under 2 minutes, tool-less',
      'Data export': 'Joint angles, symmetry index, power contribution',
      Mass: '19 kg (body-borne portion)',
      Certification: 'Designed to IEC 60601-1',
    },
    features: [
      'Assist-as-needed control that reduces help as strength returns',
      'Per-limb torque sensing and symmetry reporting',
      'Tool-less patient changeover in under two minutes',
      'Balance recovery under unexpected loading',
      'Session data export for objective therapy tracking',
    ],
  },
  {
    categorySlug: 'healthcare',
    name: 'PULSE Handheld Diagnostic Ultrasound',
    slug: 'pulse-handheld-diagnostic-ultrasound',
    shortDescription: 'Single-probe whole-body ultrasound with on-device guidance, no cart required.',
    description:
      'PULSE replaces a trolley with a probe. One silicon transducer covers linear, curved and phased imaging from 1 to 12 MHz, so cardiac, abdominal and vascular studies happen without changing hardware. On-device guidance scores image quality in real time and tells a non-specialist how to move the probe, which is what makes point-of-care scanning viable outside radiology. Images stay encrypted on the device until pushed to PACS over DICOM, and it scans for three hours between charges.',
    price: 168000,
    stock: 26,
    specifications: {
      Transducer: 'Single silicon array, 1-12 MHz',
      Modes: 'Linear, curved, phased',
      Applications: 'Cardiac, abdominal, vascular, obstetric, lung',
      Guidance: 'Real-time image quality scoring',
      Display: 'Any iOS, Android or Windows device',
      'Battery life': '3 hours continuous scanning',
      Storage: 'Encrypted on-device until DICOM push',
      Connectivity: 'USB-C, Wi-Fi 6',
      Mass: '310 g',
      Disinfection: 'Immersible probe head',
    },
    features: [
      'One probe covers cardiac, abdominal and vascular imaging',
      'Real-time scan guidance for non-specialist operators',
      'Encrypted on-device storage with DICOM push to PACS',
      'Runs on existing iOS, Android or Windows devices',
      'Immersible probe head for clinical disinfection',
    ],
  },

  // -------------------------------------------------- Space & Exploration
  {
    categorySlug: 'space-exploration',
    name: 'ORBIT-3U CubeSat Development Platform',
    slug: 'orbit-3u-cubesat-development-platform',
    shortDescription: 'Flight-ready 3U CubeSat bus with power, comms and ADCS integrated.',
    description:
      'ORBIT-3U is a 3U CubeSat bus with the hard parts already solved. Deployable solar panels, a 40 Wh battery, three-axis attitude determination and control, S-band downlink and a radiation-tolerant flight computer arrive integrated and vibration-tested, leaving a full 1.2U and 2.4 kg for the payload that actually matters. The flight software exposes a documented payload API, and a matching hardware-in-the-loop simulator lets a mission be rehearsed end to end before launch.',
    price: 1120000,
    stock: 6,
    specifications: {
      'Form factor': '3U CubeSat (100 x 100 x 340 mm)',
      'Payload volume': '1.2U',
      'Payload mass': 'Up to 2.4 kg',
      'Power generation': '28 W deployed average',
      'Energy storage': '40 Wh',
      ADCS: 'Three-axis, 0.05° pointing knowledge',
      Downlink: 'S-band, 2 Mbps',
      'Flight computer': 'Radiation-tolerant, triple-redundant watchdog',
      Qualification: 'Vibration and thermal-vacuum tested',
      'Design life': '5 years in LEO',
    },
    features: [
      'Integrated and vibration-tested bus, not a parts kit',
      'Full 1.2U and 2.4 kg left free for the payload',
      'Three-axis ADCS with 0.05° pointing knowledge',
      'Documented payload API in the flight software',
      'Matching hardware-in-the-loop simulator for mission rehearsal',
    ],
  },
  {
    categorySlug: 'space-exploration',
    name: 'TERRA-R Planetary Analogue Rover',
    slug: 'terra-r-planetary-analogue-rover',
    shortDescription: 'Rocker-bogie research rover for analogue field campaigns and autonomy testing.',
    description:
      'TERRA-R is a research rover for the field campaigns that precede a mission. Its rocker-bogie chassis keeps all six wheels loaded over obstacles a wheel-diameter tall, and the drivetrain is sealed against the fine dust that destroys analogue hardware. Navigation runs the same visual-odometry and terrain-classification stack used in flight autonomy work, with a documented interface for swapping in your own planner. A 14 kg instrument deck with power and data taps carries the science.',
    price: 780000,
    compareAtPrice: 860000,
    stock: 8,
    specifications: {
      Chassis: 'Six-wheel rocker-bogie',
      'Obstacle clearance': 'One wheel diameter (280 mm)',
      'Payload capacity': '14 kg instrument deck',
      'Top speed': '0.4 m/s',
      Range: '12 km per charge',
      Battery: '1.8 kWh',
      Autonomy: 'Visual odometry, terrain classification, waypoint planning',
      'Dust sealing': 'IP6X drivetrain',
      'Operating temperature': '-40 °C to 60 °C',
      Interfaces: 'ROS 2, documented planner swap-in',
    },
    features: [
      'Rocker-bogie suspension keeping all six wheels loaded',
      'IP6X dust-sealed drivetrain for analogue terrain',
      'Flight-heritage visual odometry and terrain classification',
      'Documented interface for substituting your own planner',
      '14 kg instrument deck with power and data taps',
    ],
  },
  {
    categorySlug: 'space-exploration',
    name: 'HORIZON Deep-Sky Astrophotography Array',
    slug: 'horizon-deep-sky-astrophotography-array',
    shortDescription: 'Self-aligning quad-telescope array that images four fields at once.',
    description:
      'HORIZON points itself. Plate-solving against an on-board catalogue puts the target in frame on the first attempt with no star alignment ritual, and closed-loop autoguiding holds sub-arcsecond tracking for hours. Four 140 mm apochromatic tubes on one mount can stack the same field four times faster or capture four fields in parallel. Integrated dew heaters, a motorised focuser per tube and automated flat and dark calibration mean a full imaging night runs unattended.',
    price: 395000,
    stock: 14,
    specifications: {
      Telescopes: '4x 140 mm apochromatic refractor',
      'Focal length': '980 mm each',
      Mount: 'Direct-drive equatorial, 45 kg capacity',
      Alignment: 'Automatic plate-solving, no star alignment',
      'Tracking accuracy': 'Sub-arcsecond with closed-loop autoguiding',
      Focusers: 'Motorised, one per tube',
      Calibration: 'Automated flats and darks',
      'Dew control': 'Integrated heaters on all tubes',
      Control: 'ASCOM, INDI, local web interface',
      Power: '12 V DC, 90 W typical',
    },
    features: [
      'Self-aligning via on-board plate solving',
      'Sub-arcsecond closed-loop autoguiding',
      'Four tubes for 4x stacking or four parallel fields',
      'Unattended all-night sessions with automated calibration',
      'Open control through ASCOM and INDI',
    ],
  },

  // ----------------------------------------------------------- Future Devices
  {
    categorySlug: 'future-devices',
    name: 'PRISM Volumetric Holographic Display',
    slug: 'prism-volumetric-holographic-display',
    shortDescription: 'Glasses-free volumetric display with real depth across a 110-degree cone.',
    description:
      'PRISM shows an image that genuinely occupies space. A light-field panel reconstructs 64 distinct views, so two people at different angles see correct parallax and occlusion without glasses or head tracking, and the eye focuses at the object distance rather than at a screen - which is why it does not cause the fatigue that stereoscopic displays do. A real-time renderer accepts standard glTF and USDZ scenes, making it a natural end point for KAWN product models.',
    price: 275000,
    compareAtPrice: 319000,
    stock: 12,
    isFeatured: true,
    specifications: {
      'Volume size': '340 x 340 x 260 mm',
      'Distinct views': 64,
      'Viewing cone': '110°',
      'Resolution per view': '1920 x 1080',
      'Refresh rate': '120 Hz',
      'Depth cues': 'True parallax, occlusion, accommodation',
      'Scene formats': 'glTF 2.0, USDZ, OBJ',
      Interfaces: 'DisplayPort 2.1, USB-C, Ethernet',
      'Power draw': '180 W',
      'Head tracking': 'Not required',
    },
    features: [
      'Glasses-free volumetric imagery with true accommodation',
      'Correct parallax for several viewers at once',
      'No head tracking required',
      'Accepts standard glTF 2.0 and USDZ scenes directly',
      'Does not induce the fatigue typical of stereoscopic 3D',
    ],
  },
  {
    categorySlug: 'future-devices',
    name: 'NEURA Non-Invasive Neural Input Band',
    slug: 'neura-non-invasive-neural-input-band',
    shortDescription: 'Forearm EMG band that reads finger intent without cameras or gloves.',
    description:
      'NEURA reads the electrical signal travelling to your hand, not a picture of it. Sixteen dry surface-EMG channels around the forearm decode individual finger intent in under 20 milliseconds, so input works with hands in pockets, under gloves, in darkness or out of any camera line of sight. Calibration takes ninety seconds per user and the decoder adapts over a session. Signals are processed on-band and never leave it - no raw neural data is transmitted anywhere.',
    price: 46500,
    stock: 58,
    specifications: {
      Channels: '16 dry surface EMG',
      Latency: 'Under 20 ms intent to event',
      'Decoded gestures': 'Individual finger, pinch, rotation, force',
      Calibration: '90 seconds per user, session-adaptive',
      'Battery life': '18 hours continuous',
      Processing: 'On-band, no raw signal transmitted',
      Connectivity: 'Bluetooth LE HID, USB-C',
      Compatibility: 'Windows, macOS, Linux, Android, visionOS',
      Mass: '58 g',
      'Water resistance': 'IPX6',
    },
    features: [
      'Works with hands hidden, gloved or in darkness',
      'Individual finger intent decoded in under 20 ms',
      'All processing on-band - no raw neural data leaves the device',
      'Standard BLE HID, so it works without a driver',
      'Ninety-second calibration with session-adaptive decoding',
    ],
  },
  {
    categorySlug: 'future-devices',
    name: 'ECHO Spatial Audio Earpiece',
    slug: 'echo-spatial-audio-earpiece',
    shortDescription: 'Open-ear earpiece with per-source noise control and head-locked spatial audio.',
    description:
      'ECHO leaves your ear canal open but still controls what reaches it. Beamforming across six microphones suppresses a specific source - a fan, a neighbouring conversation - while keeping the rest of the room audible, which is what makes it usable in an office rather than an isolation chamber. Head-locked spatial rendering anchors audio to places in the room, so navigation and alerts come from a direction. Bone conduction keeps calls intelligible in wind.',
    price: 11900,
    compareAtPrice: 13900,
    stock: 210,
    specifications: {
      Design: 'Open-ear, canal unobstructed',
      Microphones: '6 with beamforming',
      'Noise control': 'Per-source selective suppression',
      'Spatial audio': 'Head-locked with on-board IMU',
      'Call pickup': 'Bone conduction plus air mic',
      'Battery life': '9 hours, 31 with case',
      Codecs: 'LC3, aptX Lossless, AAC, SBC',
      Connectivity: 'Bluetooth 5.4, dual-device',
      'Water resistance': 'IP57',
      Mass: '7.2 g per side',
    },
    features: [
      'Suppress one specific sound source, not everything',
      'Open-ear design that stays safe for street and office use',
      'Head-locked spatial audio anchored to the room',
      'Bone-conduction call pickup that survives wind',
      'Nine hours per charge, thirty-one with the case',
    ],
  },

  // ------------------------------------------------------------------- Energy
  {
    categorySlug: 'energy',
    name: 'NEXUS Solid-State Home Battery',
    slug: 'nexus-solid-state-home-battery',
    shortDescription: '20 kWh solid-state storage with no thermal runaway path and a 20-year warranty.',
    description:
      'NEXUS stores 20 kWh in solid-state cells with no flammable liquid electrolyte, which removes the thermal runaway failure mode that governs where a conventional home battery may be installed. It holds 90% of capacity after 10,000 cycles - roughly twenty-seven years of daily use - and runs silently without a fan. The integrated inverter does blackout transfer in 12 milliseconds, fast enough that lights and computers never notice, and modules stack to 120 kWh.',
    price: 285000,
    compareAtPrice: 325000,
    stock: 34,
    isFeatured: true,
    specifications: {
      'Usable capacity': '20 kWh',
      'Cell chemistry': 'Solid-state, no liquid electrolyte',
      'Cycle life': '10,000 cycles to 90% capacity',
      'Round-trip efficiency': '96%',
      'Continuous output': '10 kW',
      'Peak output': '20 kW for 10 seconds',
      'Blackout transfer': '12 ms',
      Expandable: 'Stackable to 120 kWh',
      'Operating temperature': '-20 °C to 55 °C',
      Warranty: '20 years',
      Cooling: 'Passive, fanless',
    },
    features: [
      'Solid-state cells with no thermal runaway path',
      '90% capacity retained after 10,000 cycles',
      '12 ms blackout transfer - no visible interruption',
      'Silent, fanless passive cooling',
      'Stackable to 120 kWh with one inverter',
      '20-year warranty',
    ],
  },
  {
    categorySlug: 'energy',
    name: 'SOLARIS Perovskite Tandem Roof Array',
    slug: 'solaris-perovskite-tandem-roof-array',
    shortDescription: 'Perovskite-silicon tandem panels at 31.4% efficiency with per-panel optimisation.',
    description:
      'SOLARIS stacks a perovskite layer on silicon so each absorbs a different part of the spectrum, reaching 31.4% module efficiency - roughly half again what a good conventional panel delivers from the same roof area. Each panel carries its own optimiser, so one shaded panel costs you that panel rather than the string. A glass-glass laminate with an edge seal addresses the moisture ingress that limited early perovskite lifetimes, backed by a 25-year output warranty.',
    price: 32500,
    stock: 420,
    specifications: {
      Technology: 'Perovskite-silicon tandem',
      'Module efficiency': '31.4%',
      'Rated power': '620 W per panel',
      'Temperature coefficient': '-0.26%/°C',
      Optimisation: 'Per-panel MPPT optimiser',
      Encapsulation: 'Glass-glass with edge seal',
      'Output warranty': '25 years to 88%',
      Dimensions: '1,860 x 1,134 x 30 mm',
      Mass: '24 kg',
      'Wind/snow load': '2,400 Pa / 5,400 Pa',
    },
    features: [
      '31.4% module efficiency from tandem absorption',
      'Per-panel optimisation so shade costs one panel, not a string',
      'Glass-glass laminate addressing perovskite moisture ingress',
      'Low -0.26%/°C temperature coefficient for hot climates',
      '25-year output warranty to 88% of rated power',
    ],
  },
  {
    categorySlug: 'energy',
    name: 'FLUX Bidirectional Smart Inverter',
    slug: 'flux-bidirectional-smart-inverter',
    shortDescription: '15 kW hybrid inverter with vehicle-to-home and grid-forming islanding.',
    description:
      'FLUX is the single box between your panels, battery, car and grid. It is bidirectional on every port, so a parked EV can run the house through an outage, and grid-forming rather than grid-following, meaning it builds its own stable waveform and keeps a site live indefinitely while the grid is down. Tariff-aware scheduling shifts charging into cheap windows on its own. Monitoring runs on the local network with a documented REST and Modbus interface and no mandatory cloud account.',
    price: 68900,
    stock: 76,
    specifications: {
      'Rated power': '15 kW continuous',
      Topology: 'Bidirectional hybrid, grid-forming',
      'Peak efficiency': '98.4%',
      MPPT: '3 independent trackers',
      'Vehicle-to-home': 'Supported, ISO 15118',
      Islanding: 'Indefinite grid-forming operation',
      'Battery support': 'Solid-state, LFP, NMC',
      Scheduling: 'Tariff-aware local optimiser',
      Interfaces: 'REST, Modbus TCP, SunSpec, Matter',
      'Ingress rating': 'IP66',
      Cooling: 'Fanless convection',
    },
    features: [
      'Bidirectional on all ports including vehicle-to-home',
      'Grid-forming islanding that holds a site up indefinitely',
      'Tariff-aware charge scheduling computed locally',
      '98.4% peak efficiency with fanless convection cooling',
      'Documented REST and Modbus interfaces, no cloud account required',
    ],
  },
];

/** Attaches the generated image URLs to every product. */
export const productsWithImages: SeedProductWithImages[] = products.map((product) => ({
  ...product,
  mainImage: img(product.name.split(' ').slice(0, 2).join(' ')),
  images: gallery(product.name.split(' ').slice(0, 2).join(' ')),
  // No real GLB/GLTF asset exists yet - left null on purpose.
  model3DUrl: null,
  model3DFormat: null,
}));
