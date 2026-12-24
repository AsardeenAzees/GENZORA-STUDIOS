/** One print width is the world unit. A curved rail recedes on both sides of the focal plane. */
export function focalPosition(distance: number) {
  const depth = Math.abs(distance);
  const side = Math.sign(distance);
  const arc = Math.min(depth, 2.5);
  return {
    x: 100 * distance * (1.19 - 0.045 * arc),
    y: 3 * arc * arc,
    z: -0.46 * depth,
    angle: side * arc * 17,
    twist: side * arc * 3,
  };
}
