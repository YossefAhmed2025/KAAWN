/**
 * The exhibition stage gradient, shared by the empty plinth and the live 3D
 * preview so a model fades in onto exactly the ground it was waiting on.
 */
export function stageBackground(accent: string) {
  return `
    radial-gradient(105% 78% at 50% 6%, ${accent}24, transparent 62%),
    radial-gradient(62% 48% at 50% 74%, ${accent}1c, transparent 72%),
    linear-gradient(176deg, #0b2026 0%, #07161b 52%, #040d11 100%)`
}
