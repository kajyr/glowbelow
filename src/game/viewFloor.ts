import type { Vec2 } from './vec';

/** The squid this high above the hole, or lower, starts to lower the view. */
const FROM = 3;

/**
 * The lowest point the camera may show. In home that is the seabed, as if
 * nothing were below; over the hole it lowers as the squid goes down, until
 * the whole abyss may show.
 */
export function viewFloor(squid: Vec2, hole: { x0: number; x1: number }, home: number, abyss: number): number {
  const down = FROM - squid.y;
  if (down <= 0) return home;
  // Beside the hole the view comes back up over a few units, so drifting past its rim is smooth.
  const beside = Math.max(hole.x0 - squid.x, 0, squid.x - hole.x1);
  const over = squid.y < -1 ? 1 : Math.max(0, 1 - beside / 3);
  return Math.max(abyss, home - 2 * down * over);
}
