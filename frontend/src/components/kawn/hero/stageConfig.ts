import type { HouseModel } from '../../art/house/houseConfig'

/**
 * What stands on the hero stage.
 *
 * The hero used to be a whole house with a garden around it. It is now the two
 * objects the page is actually selling - the car and the robot - on nothing at
 * all, lit like exhibits. Everything that was scenery is gone.
 *
 * The shape is the same `HouseModel` the loader already understands, so
 * `fitSize` is still the model's real length in metres and `position` is still
 * where its *bottom centre* stands. See GlbModel.
 */

/** The car. Its length runs along its own X, so no turn is needed here. */
export const stageCar: HouseModel = {
  id: 'car',
  src: '/models/car.glb',
  fitSize: 4.6,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
}

/**
 * The robot, which does not stay put: `position` is only where its walk is
 * centred. HeroStage drives it along X beside the car.
 */
export const stageRobot: HouseModel = {
  id: 'robot',
  src: '/models/robot.glb',
  /*
   * Taller than life next to the car on purpose.
   *
   * At a true 1.72 m it was a speck beside a 4.6 m vehicle and nobody could
   * see what it was. This is the hero, not a scale drawing.
   */
  fitSize: 2.1,
  fitAxis: 'y',
  /*
   * z clears the car.
   *
   * Measured from the GLB, the car is 4.60 x 1.24 x 2.27 m at its fitSize, so
   * its front face is 1.14 m off the centre line. The robot used to walk at
   * z = 2.5, which put it close enough to read as passing through the
   * bodywork from the hero's camera angle whenever it reached either end.
   */
  /*
   * Biased left of the car's centre as well as in front of it: at x = 0 the
   * walk ran the robot right across the car's rear pod, and once the camera
   * had swung round the two lined up and read as one object.
   */
  position: [-0.7, 0, 2.7],
  rotation: [0, 0, 0],
}

export const stageModels: HouseModel[] = [stageCar, stageRobot]

/**
 * The walk.
 *
 * Position is a sine rather than a triangle wave, which costs nothing and
 * means the robot eases to a stop before each turn instead of reversing at
 * full speed. `span` is half the width of the beat it paces out, so the walk
 * stays inside the car's length and the two always read as one group.
 */
export const robotWalk = {
  /*
   * Metres either side of the robot's configured position.
   *
   * Kept well inside the car's 4.6 m length. At a wider span the robot walked
   * out past the car at both ends, and once the camera had come round it was
   * clipped by the edge of the frame instead of being beside anything.
   */
  span: 1.8,
  /** Seconds for one full out-and-back. */
  period: 15,
  /** How high the body lifts on each step, in metres. */
  bob: 0.035,
  /** Steps per second, for the bob only - the clip has its own timing. */
  cadence: 1.9,
}
