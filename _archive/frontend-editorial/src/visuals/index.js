/**
 * Visual registry.
 *
 * Maps the `visual` key in products.js / categories.js to a component. To add a
 * product with new artwork: drop the component in this folder, add one line
 * here, and reference the key from the data file. Nothing else changes.
 *
 * These are drawn placeholders, deliberately. There is no real render or GLB
 * for these products yet, and a fabricated image URL would only break later -
 * so the artwork is vector, ships with the bundle, and stays sharp at any size.
 * Set `image` on a product to a real file and ProductVisual uses that instead.
 */

import { RobotVisual } from './RobotVisual.jsx';
import { RoverVisual } from './RoverVisual.jsx';
import { SolarVisual } from './SolarVisual.jsx';
import { CellVisual } from './CellVisual.jsx';
import { VehicleVisual } from './VehicleVisual.jsx';
import { HubVisual } from './HubVisual.jsx';

export const visuals = {
  robot: RobotVisual,
  rover: RoverVisual,
  solar: SolarVisual,
  cell: CellVisual,
  vehicle: VehicleVisual,
  hub: HubVisual,
};

export function getVisual(key) {
  return visuals[key] ?? null;
}

export {
  RobotVisual,
  RoverVisual,
  SolarVisual,
  CellVisual,
  VehicleVisual,
  HubVisual,
};
