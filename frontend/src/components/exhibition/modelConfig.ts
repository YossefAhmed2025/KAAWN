type V3 = [number, number, number]

export type ViewKey = 'hero' | 'front' | 'side' | 'top'

/**
 * Camera *directions* only — never distances.
 *
 * Every exhibit is normalised to a unit bounding sphere before it is shown
 * (see `stageKit`), so the distance that frames it is solved from the canvas
 * aspect and the lens at runtime. Baking fixed positions in here is what used
 * to leave a wide model cropped and a small one lost in the middle of the
 * frame, because the numbers were tuned against one particular GLB.
 */
export const VIEW_DIRECTIONS: Record<ViewKey, V3> = {
  hero: [5.6, 2.4, 6.2],
  front: [9.0, 0.6, 0.01],
  side: [0.01, 0.6, 9.0],
  top: [0.01, 9.0, 0.02],
}

/** Labels for the view switcher. */
export const VIEW_PRESETS: Record<ViewKey, { label: string }> = {
  hero: { label: '3/4 View' },
  front: { label: 'Front' },
  side: { label: 'Side' },
  top: { label: 'Top' },
}

/**
 * How much room is left around the exhibit, as a multiple of its radius.
 * A little over 1 so nothing touches the frame edge.
 */
export const VIEWER_FIT = 1.08
