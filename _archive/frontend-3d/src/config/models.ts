/**
 * Every 3D asset path in KAWN, in one file.
 *
 * This is the swap point. Replacing a placeholder with a real GLB is a change
 * to the `src` on one line here and nothing else - no component imports a model
 * path directly, and the loader resolves `kind: 'primitive'` to built-in
 * geometry so the whole flow works end to end before any asset exists.
 *
 *   kind: 'primitive'  -> drawn from boxes/cylinders by PrimitiveModel
 *   kind: 'glb'        -> loaded with useGLTF from `src`
 *
 * Budget: each GLB should stay under 3 MB, Draco or Meshopt compressed, with
 * KTX2 or WebP textures. `preload: true` is reserved for the first scene the
 * visitor sees; everything else is lazy-loaded per section.
 */

export type ModelKind = 'primitive' | 'glb';

/** The primitive shapes PrimitiveModel knows how to build. */
export type PrimitiveShape =
  | 'house'
  | 'solarPanel'
  | 'vehicle'
  | 'robot'
  | 'speaker'
  | 'lamp'
  | 'thermostat'
  | 'camera'
  | 'ground';

export interface ModelConfig {
  /** Stable key used by components and the scene graph. */
  id: string;
  kind: ModelKind;
  /** Public path to the GLB. Null while the model is still a primitive. */
  src: string | null;
  /** Shape to build when `kind` is 'primitive'. */
  shape: PrimitiveShape;
  /** Uniform scale applied after the model is normalised. */
  scale: number;
  /**
   * Length of the model's longest axis, in metres. GlbModel scales the file to
   * match, so an authored model in any unit lands at the right size in the
   * house and a replacement needs no new numbers. Ignored by primitives.
   */
  fitSize?: number;
  /**
   * Which dimension `fitSize` refers to. 'longest' (the default) suits a car
   * or a panel; 'y' suits anything that stands, where height is the dimension
   * a person judges the object by.
   */
  fitAxis?: 'longest' | 'y';
  /** Render this model more than once, spaced along X by `repeatGap` metres. */
  repeat?: number;
  repeatGap?: number;
  /** Position in the house scene, in metres. */
  position: [number, number, number];
  /** Resting rotation in radians. */
  rotation: [number, number, number];
  /** Load eagerly - only ever true for the first scene. */
  preload: boolean;
  /** Short description used for the accessible label on the canvas. */
  label: string;
}

/**
 * The house and its fixed geometry. These are scenery, not products.
 */
export const sceneModels: Record<string, ModelConfig> = {
  ground: {
    id: 'ground',
    kind: 'primitive',
    src: null,
    shape: 'ground',
    scale: 1,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    preload: true,
    label: 'Ground plane',
  },
  house: {
    id: 'house',
    kind: 'primitive',
    src: null,
    shape: 'house',
    scale: 1,
    position: [0, 0, 0],
    rotation: [0, 0, 0],
    preload: true,
    label: 'The KAWN house',
  },
};

/**
 * One hero object per department, placed in the house.
 * Positions are chosen to sit on the camera path defined in config/journey.ts.
 */
export const departmentModels: Record<string, ModelConfig> = {
  solar: {
    id: 'solar',
    kind: 'glb',
    src: '/models/solar.glb',
    shape: 'solarPanel',
    scale: 1,
    // A single panel, repeated into an array across the roof.
    fitSize: 2.2,
    repeat: 4,
    repeatGap: 2.7,
    // Sits ON the roof slab, which is centred at y 5.75 with a 0.18 thickness
    // and a -0.14 tilt. The first pass put it at 5.3, underneath - invisible.
    position: [0, 6.5, -0.4],
    rotation: [0, 0, 0],
    preload: true,
    label: 'Solar array on the roof',
  },
  ev: {
    id: 'ev',
    kind: 'glb',
    src: '/models/car.glb',
    shape: 'vehicle',
    scale: 1,
    fitSize: 4.6,
    position: [-4.6, 0.04, 1.6],
    rotation: [0, 0.08, 0],
    preload: true,
    label: 'Electric vehicle in the garage',
  },
  robots: {
    id: 'robots',
    kind: 'glb',
    src: '/models/robot.glb',
    shape: 'robot',
    scale: 1,
    fitSize: 1.72,
    fitAxis: 'y',
    // On the terrace, not in the living room. Behind the glazing it was a
    // silhouette: the glass glows warm, which is what makes the house read as
    // lived in, and that same glow hides whatever stands behind it. Every
    // department object now stands in open air - the roof, the open garage
    // bay, or out here.
    position: [-0.6, 0.14, 6.2],
    rotation: [0, 0.35, 0],
    preload: true,
    label: 'Home robot in the living room',
  },
  smart: {
    id: 'smart',
    kind: 'primitive',
    src: null,
    shape: 'speaker',
    scale: 1,
    position: [5.4, 0.14, 5.6],
    rotation: [0, -0.5, 0],
    preload: false,
    label: 'Smart speaker on the shelf',
  },
};

/**
 * Secondary smart-home props. Small, cheap, and part of the smart-home stop.
 */
export const propModels: Record<string, ModelConfig> = {
  lamp: {
    id: 'lamp',
    kind: 'primitive',
    src: null,
    shape: 'lamp',
    scale: 1,
    position: [3.2, 0.14, 6.4],
    rotation: [0, 0, 0],
    preload: false,
    label: 'Smart floor lamp',
  },
  thermostat: {
    id: 'thermostat',
    kind: 'primitive',
    src: null,
    shape: 'thermostat',
    scale: 1,
    position: [6.0, 1.5, 4.66],
    rotation: [0, 0, 0],
    preload: false,
    label: 'Smart thermostat on the wall',
  },
  camera: {
    id: 'camera',
    kind: 'primitive',
    src: null,
    shape: 'camera',
    scale: 1,
    position: [6.6, 5.7, 6.2],
    rotation: [0, -0.7, 0],
    preload: false,
    label: 'Security camera under the eave',
  },
};

export const allModels: Record<string, ModelConfig> = {
  ...sceneModels,
  ...departmentModels,
  ...propModels,
};

/** The GLBs that should be preloaded for the first scene. */
export function preloadList(): string[] {
  return Object.values(allModels)
    .filter((model) => model.preload && model.kind === 'glb' && model.src)
    .map((model) => model.src as string);
}

export function getModel(id: string): ModelConfig | null {
  return allModels[id] ?? null;
}
