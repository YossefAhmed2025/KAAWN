/**
 * What stands on the hero stage.
 *
 * The hero used to be a whole house with a garden around it. It is now the two
 * objects the page is actually selling - the car and the robot - presented on
 * a lit podium. Everything that was scenery is gone, and so is the house code
 * these types used to be borrowed from.
 */

/** One GLB on the stage, in the shape the loader reads. See GlbModel. */

/** The car. Its length runs along its own X, so no turn is needed here. */
export const stageCar = {
  id: 'car',
  src: '/models/car.glb',
  fitSize: 4.6,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
}

/**
 * The robot.
 *
 * `position` is unused: HeroStage places the walk relative to the camera, so
 * that where it stands is decided per frame rather than here. See ROBOT_ORBIT.
 */
export const stageRobot = {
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
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  /* Its one clip animates the `Root` bone's translation. See GlbModel. */
  lockRootMotion: true,
}
export const stageModels = [stageCar, stageRobot]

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
   * Metres either side of the anchor, along the podium's edge.
   *
   * ROBOT_ORBIT.radius + this must stay inside the podium, or the robot walks
   * off the stand at the ends of its beat.
   */
  span: 0.8,
  /** Seconds for one full out-and-back. */
  period: 15,
  /** How high the body lifts on each step, in metres. */
  bob: 0.035,
  /** Steps per second, for the bob only - the clip has its own timing. */
  cadence: 1.9,
}
