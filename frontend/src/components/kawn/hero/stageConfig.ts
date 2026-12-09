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
  fitSize: 4.1,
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
  fitSize: 1.95,
  fitAxis: 'y',
  position: [0, 0, 0],
  rotation: [0, 0, 0],
}

export const stageModels: HouseModel[] = [stageCar, stageRobot]

export const robotWalk = {
  /** Circular orbit radius along the outer edge of the platform. */
  radius: 3.85,
  /** Seconds for one full circular lap around the car. */
  period: 18,
  /** How high the body lifts on each step, in metres. */
  bob: 0.032,
  /** Steps per second, for the bob only. */
  cadence: 1.9,
}
