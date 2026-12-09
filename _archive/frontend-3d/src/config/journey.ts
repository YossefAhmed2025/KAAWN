/**
 * The camera path through the KAWN house.
 *
 * Scroll progress 0 -> 1 maps onto these stops in order. Each stop is a camera
 * position, a point to look at, and the department it belongs to; the scene
 * interpolates between them, so retuning the tour means editing numbers here
 * and nothing else.
 *
 * `at` is the normalised scroll position of the stop, so stops can be spaced
 * unevenly - the opening wide shot holds longer than the others.
 */

import type { DepartmentId } from './departments';

export interface CameraStop {
  id: string;
  /** Normalised scroll position, 0 to 1. */
  at: number;
  /** Camera position in metres. */
  position: [number, number, number];
  /** Point the camera looks at. */
  target: [number, number, number];
  /** Department this stop introduces, or null for the establishing shot. */
  department: DepartmentId | null;
  /** i18n key for the headline shown at this stop. */
  headlineKey: string;
}

export const cameraStops: CameraStop[] = [
  {
    id: 'establish',
    at: 0,
    position: [16, 8.5, 20],
    target: [0, 3.2, 2],
    department: null,
    headlineKey: 'journey.establish',
  },
  {
    id: 'solar',
    at: 0.26,
    position: [8.5, 14.5, 15],
    target: [0, 6.5, -0.4],
    department: 'solar',
    headlineKey: 'departments.solar.headline',
  },
  {
    id: 'ev',
    at: 0.48,
    position: [-13.5, 3.4, 15],
    target: [-4.6, 1.1, 1.8],
    department: 'ev',
    headlineKey: 'departments.ev.headline',
  },
  {
    id: 'robots',
    at: 0.7,
    position: [2.6, 2.1, 11.6],
    target: [-0.6, 1.0, 6.2],
    department: 'robots',
    headlineKey: 'departments.robots.headline',
  },
  {
    id: 'smart',
    at: 0.9,
    position: [11.0, 2.3, 12.0],
    target: [4.6, 0.9, 6.0],
    department: 'smart',
    headlineKey: 'departments.smart.headline',
  },
];

/** Scroll length of the home journey, as a multiple of viewport height. */
export const JOURNEY_PAGES = 6;

/** The stop whose `at` is nearest to (but not past) the given progress. */
export function activeStop(progress: number): CameraStop {
  let current = cameraStops[0];
  for (const stop of cameraStops) {
    if (progress >= stop.at - 0.08) current = stop;
  }
  return current;
}
