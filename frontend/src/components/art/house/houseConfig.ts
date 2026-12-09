/**
 * Everything placed in the hero house, in one file.
 *
 * This is the only place a model path or a position appears. Swapping a GLB,
 * moving the car, or adding a fifth object is an edit here and nowhere else.
 *
 * Positions are metres in the house's own space: the ground floor sits at
 * y = 0, the roof slab at y ≈ 6.4, and the terrace runs out to z ≈ 8.
 */

export interface HouseModel {
  id: string
  /** Path under /public. */
  src: string
  /**
   * Length of the model's longest axis in metres (or its height when
   * `fitAxis` is 'y'). The loader scales the file to match, so a model
   * authored in any unit lands at the right size.
   */
  fitSize: number
  /**
   * 'longest' suits a car or a panel. 'y' suits anything that stands - the
   * robot's bind-pose box is deeper than it is tall, so fitting its longest
   * axis would size it by a depth nobody can see.
   */
  fitAxis?: 'longest' | 'y'
  position: [number, number, number]
  rotation: [number, number, number]
  /** Tile the model along X - how one solar panel becomes a roof array. */
  repeat?: number
  repeatGap?: number
}

export const houseModels: HouseModel[] = [
  {
    id: 'solar',
    src: '/models/solar.glb',
    fitSize: 2.2,
    position: [0, 6.5, -0.4],
    rotation: [0, 0, 0],
    repeat: 4,
    repeatGap: 2.7,
  },
  {
    /*
     * Parked on the drive, not in the garage.
     *
     * In the bay it was a dark shape behind a header, readable from exactly
     * one camera angle. On the apron it is lit from three sides, it casts a
     * shadow onto the paving, and it stays in frame for the whole orbit - and
     * the garage reads better with its timber door closed anyway.
     *
     * y sits on the apron's top face (-0.2 + 0.14/2), because `position` means
     * bottom centre: see GlbModel.
     */
    id: 'car',
    src: '/models/car.glb',
    fitSize: 4.6,
    position: [-5.3, -0.12, 8.8],
    /*
     * A quarter turn: this model's length runs along its own X, and the drive
     * runs along Z. Without it the car sat broadside across the apron with its
     * nose over the grass - which is also how it had been sitting in the
     * garage, where the header hid it.
     */
    rotation: [0, Math.PI / 2 + 0.06, 0],
  },
  {
    id: 'robot',
    src: '/models/robot.glb',
    fitSize: 1.72,
    fitAxis: 'y',
    position: [-0.6, 0.14, 6.2],
    rotation: [0, 0.35, 0],
  },
]

/**
 * Where the camera sits, and how far it drifts.
 *
 * The hero camera does not follow the scroll bar. It makes one slow pass
 * around the house for as long as the section is on screen, because a hero is
 * looked at rather than driven - the Exhibition page is where you take the
 * controls.
 */
export const heroCamera = {
  position: [17, 9.5, 23] as [number, number, number],
  /** The point the camera orbits around - the middle of the house. */
  target: [0, 3.2, 2] as [number, number, number],
  /**
   * Added to the target to get the point the camera actually looks at.
   *
   * Aiming left of the house pushes the house into the right half of the
   * frame, which is where it belongs: the headline owns the left. Panning
   * like this keeps the orbit centred on the building, so it does not swing
   * in and out of shot as the camera drifts.
   */
  lookOffset: [-7.5, -0.6, 1.5] as [number, number, number],
  fov: 40,
  /** Radians swept across the whole idle cycle. */
  drift: 0.14,
  /** Seconds for one full cycle. */
  period: 44,
}
