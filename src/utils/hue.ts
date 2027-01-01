/**
 * A stable colour hue (0-359) for a destination name, used for gradient
 * backdrops wherever a destination has no photo yet.
 */
export const hue = (name: string) =>
  Array.from(name).reduce((sum, ch) => sum * 31 + ch.charCodeAt(0), 7) % 360;
