import type { ModelKind } from '../../types'

type V3 = [number, number, number]

/** Per-model framing: uniform scale and vertical lift above the exhibition platform. */
export const MODEL_META: Record<ModelKind, { scale: number; lift: number }> = {
  aircar: { scale: 1, lift: -0.55 }, maglev: { scale: 0.9, lift: -0.65 }, hoverbike: { scale: 1.3, lift: -0.4 },
  house: { scale: 0.95, lift: -1.09 }, turbine: { scale: 0.95, lift: -0.19 }, halo: { scale: 1.6, lift: -0.82 },
  exo: { scale: 1, lift: -0.11 }, robot: { scale: 1, lift: -0.11 }, arm: { scale: 1.2, lift: -0.11 },
  satellite: { scale: 1.2, lift: -0.02 }, capsule: { scale: 1.4, lift: 0.32 }, orb: { scale: 1.5, lift: 0.4 },
}

/** Three hotspot anchor positions (model space) per model, matched to product.hotspots order. */
export const ANCHORS: Record<ModelKind, [V3, V3, V3]> = {
  aircar: [[-0.5, 0.1, 1.9], [-2.1, 0, 0], [0.9, 0.62, 0]],
  maglev: [[2.4, 0.1, 0], [-0.3, 0.4, 0.66], [0.8, -0.85, 0.4]],
  hoverbike: [[-1.0, -0.45, 0.6], [0, 0.45, 0], [0.9, 0.75, 0]],
  house: [[0.55, -0.15, 1.25], [-0.5, 1.4, 0.1], [-0.5, 0.8, 1.15]],
  turbine: [[0.5, 2.5, 0.1], [0, 1.85, 0], [0, -0.9, 0.2]],
  halo: [[-0.85, 0.05, 0.8], [0, 1.2, 0], [1.2, -0.05, 0]],
  exo: [[0.38, 0.7, 0], [0.05, -0.72, 0.4], [-0.46, 0.5, 0]],
  robot: [[0.3, 1.5, 0], [0.05, -0.15, 0.7], [0.36, 0.6, 0]],
  arm: [[-0.62, 0.78, 0.3], [0.62, 1.45, 0], [0.7, 1.7, 0]],
  satellite: [[0, 0.1, 2.3], [1.1, -0.2, 0], [0, 1.0, 0]],
  capsule: [[0.4, 0.5, 0.45], [0, -0.5, 0.45], [0, 1.1, 0.2]],
  orb: [[0.5, 0.35, 0.5], [1.2, 0.2, 0], [-0.5, 0.5, 0.5]],
}

export type ViewKey = 'hero' | 'front' | 'side' | 'top'
export const VIEW_PRESETS: Record<ViewKey, { label: string; position: V3 }> = {
  hero: { label: '3/4 View', position: [5.6, 2.4, 6.2] },
  front: { label: 'Front', position: [9.0, 0.6, 0.01] },
  side: { label: 'Side', position: [0.01, 0.6, 9.0] },
  top: { label: 'Top', position: [0.01, 9.0, 0.02] },
}
export const ORBIT_TARGET: V3 = [0, -0.2, 0]
