/**
 * The ecosystem diagram.
 *
 * Positions are percentages of the diagram box, so the SVG stays resolution
 * independent and the layout can be retuned here without touching the
 * component. `from`/`to` reference node ids.
 */

export const ecosystemNodes = [
  {
    id: 'robot',
    label: 'ROBOT',
    product: 'K-01',
    detail: 'Reads the space and acts in it.',
    x: 50,
    y: 50,
    core: true,
  },
  {
    id: 'home',
    label: 'SMART HOME',
    product: 'HOME-01',
    detail: 'Holds the automation graph.',
    x: 50,
    y: 12,
  },
  {
    id: 'energy',
    label: 'SOLAR ENERGY',
    product: 'SOL-01',
    detail: 'Generates and routes power.',
    x: 10,
    y: 80,
  },
  {
    id: 'mobility',
    label: 'ELECTRIC MOBILITY',
    product: 'EON-X',
    detail: 'Stores and carries it onward.',
    x: 90,
    y: 80,
  },
];

export const ecosystemLinks = [
  { id: 'robot-home', from: 'robot', to: 'home' },
  { id: 'robot-energy', from: 'robot', to: 'energy' },
  { id: 'robot-mobility', from: 'robot', to: 'mobility' },
  { id: 'home-energy', from: 'home', to: 'energy', soft: true },
  { id: 'energy-mobility', from: 'energy', to: 'mobility', soft: true },
  { id: 'mobility-home', from: 'mobility', to: 'home', soft: true },
];

export const ecosystemFacts = [
  {
    id: 'shared-intent',
    title: 'One intent layer',
    body: 'A single decision graph spans every device, so "I am home" means the same thing to the hub, the array and the car.',
  },
  {
    id: 'local-first',
    title: 'Local first',
    body: 'Decisions resolve on your hardware. The network is an option, never a dependency.',
  },
  {
    id: 'shared-energy',
    title: 'Shared energy',
    body: 'Generation, storage and mobility balance against one another instead of competing for the same supply.',
  },
];
