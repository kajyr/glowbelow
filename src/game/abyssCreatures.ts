import type { AbyssSpots } from '../levels/level';
import { TUNING } from './tuning';
import type { Vec2 } from './vec';

export type AbyssCreatureName = 'anglerfish' | 'sea-pig' | 'gulper-eel';

/**
 * One of the abyss' gentle animals: it wanders along its own path and, when
 * a glow reaches it, stops for its little surprise (how that looks is the
 * view's job). None of them is solid, and none minds the squid.
 */
export class AbyssCreature {
  readonly pos: Vec2;
  /** 1 facing right, -1 facing left. */
  facing = 1;
  /** Time into its surprise, or null while it just wanders. */
  reacting: number | null = null;
  private walked = 0;

  constructor(
    readonly name: AbyssCreatureName,
    /** Where it is after wandering for this long. */
    private readonly path: (t: number) => { x: number; y: number; facing: number },
    /** How long its surprise takes. */
    readonly surprise: number,
    /** Size: a glow reaches it at this distance from its position. */
    readonly r: number,
  ) {
    const at = path(0);
    this.pos = { x: at.x, y: at.y };
  }

  /** A glow reached it: true when that starts its surprise (not while one is on). */
  pulse(): boolean {
    if (this.reacting !== null) return false;
    this.reacting = 0;
    return true;
  }

  update(dt: number): void {
    if (this.reacting !== null) {
      this.reacting += dt;
      if (this.reacting >= this.surprise) this.reacting = null;
      return;
    }
    this.walked += dt;
    const at = this.path(this.walked);
    this.pos.x = at.x;
    this.pos.y = at.y;
    this.facing = at.facing;
  }
}

/** Back and forth between two ends at a steady pace, with a short rest at each. */
export function backAndForth(x0: number, x1: number, speed: number, rest: number): (t: number) => { x: number; facing: number } {
  const way = (x1 - x0) / speed;
  return (t) => {
    const k = t % (2 * (way + rest));
    if (k < way) return { x: x0 + k * speed, facing: 1 };
    if (k < way + rest) return { x: x1, facing: 1 };
    if (k < 2 * way + rest) return { x: x1 - (k - way - rest) * speed, facing: -1 };
    return { x: x0, facing: -1 };
  };
}

/** The abyss' three animals in their places; `floor` is the seabed's height. */
export function abyssCreatures(spots: AbyssSpots, floor: (x: number, y: number) => number): AbyssCreature[] {
  const A = TUNING.abyss;
  const { angler, seaPig, eel } = spots;
  const walk = backAndForth(seaPig.x0, seaPig.x1, A.seaPig.speed, 2.5);
  const swim = backAndForth(eel.x0, eel.x1, A.eel.speed, 1.5);
  return [
    new AbyssCreature(
      'anglerfish',
      (t) => ({ x: angler.x + A.angler.drift.x * Math.sin(t * 0.16), y: angler.y + A.angler.drift.y * Math.sin(t * 0.27), facing: Math.cos(t * 0.16) >= 0 ? 1 : -1 }),
      A.angler.surprise,
      0.8,
    ),
    new AbyssCreature('sea-pig', (t) => {
      const w = walk(t);
      return { ...w, y: floor(w.x, spots.area.minY + 1) };
    }, A.seaPig.surprise, 0.9),
    new AbyssCreature('gulper-eel', (t) => ({ ...swim(t), y: eel.y + 0.3 * Math.sin(t * 0.7) }), A.eel.surprise, 1),
  ];
}
