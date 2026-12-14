import { Vector3, type PerspectiveCamera } from 'three'

/**
 * Describes an exhibit after it has been normalised to a unit bounding
 * sphere centred on the origin.
 */
export interface ExhibitBounds {
  /**
   * The lowest point of the piece in normalised space. A contact shadow
   * belongs here, not at a fixed -1: a wide model's bounding sphere is set by
   * its span, so it stops well short of the sphere's bottom.
   */
  floor: number
  /** Half-extents of the normalised bounding box, for placing annotations. */
  half: [number, number, number]
}

/**
 * The distance at which a unit sphere exactly fills the frame.
 *
 * Solved against whichever field-of-view angle is tighter, so a narrow
 * portrait panel crops no more than a wide one does. `fit` is how much room
 * is left around the piece as a multiple of its radius: 1 touches the edge.
 */
export function fitDistance(cam: PerspectiveCamera, aspect: number, fit: number) {
  const vFov = (cam.fov * Math.PI) / 180
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect)
  return fit / Math.sin(Math.max(Math.min(vFov, hFov), 0.2) / 2)
}

const CORNER_SIGNS: ReadonlyArray<readonly [number, number, number]> = [
  [-1, -1, -1], [-1, -1, 1], [-1, 1, -1], [-1, 1, 1],
  [1, -1, -1], [1, -1, 1], [1, 1, -1], [1, 1, 1],
]

// Scratch vectors - this runs in a layout effect, not a render loop, but
// there is one of these per tile and allocating eight corners each pass is
// needless garbage.
const corner = new Vector3()
const eye = new Vector3()
const right = new Vector3()
const up = new Vector3()

/**
 * Frames an exhibit by what the camera actually sees of it.
 *
 * The bounding *sphere* fit this replaces asked the wrong question. A sphere
 * is set by the longest diagonal, so a model only fills the frame when it is
 * roughly cubic. Measured against the real catalogue, a humanoid spanned 80%
 * of a square tile's height but only 36-51% of its width, and a car 65% by
 * 62% - every piece a different apparent size, each stranded in its own
 * margin of empty stage. That is the "models sit badly in their tile" of it.
 *
 * So: project the eight corners of the piece's own bounding box into clip
 * space, then pull the camera back until that projection fills the frame and
 * slide the aim point until it is centred in it. Centring on the projection
 * rather than on the 3D box also removes the perspective bias that left tall
 * models riding high - the near top of a figure covers more screen than its
 * far base, so its box centre is not its visual centre.
 *
 * Iterated because distance and projected size are mutually dependent; three
 * passes settle to well under a pixel.
 */
export function frameExhibit({
  cam,
  aspect,
  margin,
  direction,
  bounds,
  lift = 0,
}: {
  cam: PerspectiveCamera
  aspect: number
  /** Breathing room as a multiple of the fitted size. 1 touches the edge. */
  margin: number
  /** Where the camera sits relative to what it is looking at. */
  direction: readonly [number, number, number]
  /** Null until the piece has been measured; falls back to the sphere fit. */
  bounds: ExhibitBounds | null
  /** Rides the piece up in frame, for tiles whose lower third carries text. */
  lift?: number
}) {
  cam.aspect = aspect

  eye.set(direction[0], direction[1], direction[2]).normalize()
  const target = new Vector3(0, 0, 0)

  if (!bounds) {
    // Nothing measured yet: frame the unit sphere the exhibit normalises to.
    const distance = fitDistance(cam, aspect, margin)
    target.set(0, -lift, 0)
    cam.position.copy(target).addScaledVector(eye, distance)
    cam.near = Math.max(distance - 2.5, 0.05)
    cam.far = distance + 6
    cam.lookAt(target)
    cam.updateProjectionMatrix()
    return target
  }

  const [hx, hy, hz] = bounds.half
  const radius = Math.hypot(hx, hy, hz) || 1
  let distance = fitDistance(cam, aspect, margin)

  for (let pass = 0; pass < 3; pass++) {
    cam.position.copy(target).addScaledVector(eye, distance)
    cam.near = Math.max(distance - radius * 2, 0.01)
    cam.far = distance + radius * 4
    cam.lookAt(target)
    cam.updateMatrixWorld(true)
    // project() reads matrixWorldInverse, which only the renderer refreshes.
    cam.matrixWorldInverse.copy(cam.matrixWorld).invert()
    cam.updateProjectionMatrix()

    let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity
    for (const [sx, sy, sz] of CORNER_SIGNS) {
      corner.set(sx * hx, sy * hy, sz * hz).project(cam)
      if (corner.x < minX) minX = corner.x
      if (corner.x > maxX) maxX = corner.x
      if (corner.y < minY) minY = corner.y
      if (corner.y > maxY) maxY = corner.y
    }
    if (!Number.isFinite(minX) || !Number.isFinite(minY)) break

    // Re-aim so the projection is centred, in the camera's own screen plane.
    right.setFromMatrixColumn(cam.matrixWorld, 0)
    up.setFromMatrixColumn(cam.matrixWorld, 1)
    const halfH = distance * Math.tan((cam.fov * Math.PI) / 360)
    const halfW = halfH * aspect
    target
      .addScaledVector(right, ((minX + maxX) / 2) * halfW)
      .addScaledVector(up, ((minY + maxY) / 2) * halfH)

    // ...and pull back until it fills the frame. NDC spans -1..1, so a
    // half-extent of 1 touches the edge.
    const extent = Math.max((maxX - minX) / 2, (maxY - minY) / 2)
    if (extent > 1e-4) distance *= extent * margin
  }

  if (lift) {
    up.setFromMatrixColumn(cam.matrixWorld, 1)
    target.addScaledVector(up, -lift)
  }

  cam.position.copy(target).addScaledVector(eye, distance)
  cam.near = Math.max(distance - radius * 2, 0.01)
  cam.far = distance + radius * 4
  cam.lookAt(target)
  cam.updateProjectionMatrix()

  // The aim point is rarely the origin once the projection has been centred,
  // so orbit controls have to be told about it or the piece swings off frame
  // as soon as the visitor drags.
  return target
}
