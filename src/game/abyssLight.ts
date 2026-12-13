import { TUNING } from './tuning';
import type { Vec2 } from './vec';

export type CircleOwner = 'squid' | 'dumbo' | 'swarm' | 'bigfin';

/** A soft circle of light around the squid or a friend. */
export interface LightCircle extends Vec2 {
  owner: CircleOwner;
  radius: number;
  strength: number;
}

/** Who is with the squid: null for friends not found yet. */
export interface Company {
  squid: Vec2;
  dumbo: Vec2 | null;
  swarm: (Vec2 & { groups: number }) | null;
  /** `glow` goes 0 → 1 as it wakes; its light climbs from its arm tips to its body. */
  bigfin: (Vec2 & { glow: number }) | null;
}

/**
 * The friends' circles of light in the abyss: each lights a limited area
 * around itself and they add up. `abyss` is how deep in the dark the squid is
 * (0 … 1, see `abyssness`): the circles fade with it, so outside the abyss
 * there are none. Only the squid keeps its small everyday light.
 */
export function lightCircles(abyss: number, meter: number, c: Company): LightCircle[] {
  const A = TUNING.abyss;
  const out: LightCircle[] = [
    { owner: 'squid', ...at(c.squid), radius: 2.8 + (A.squidRadius - 2.8) * abyss, strength: 0.2 + 0.4 * meter + (A.squidStrength - 0.2 * meter) * abyss },
  ];
  if (abyss <= 0) return out;
  if (c.dumbo) out.push({ owner: 'dumbo', ...at(c.dumbo), radius: A.dumboRadius, strength: A.strength * abyss });
  if (c.swarm && c.swarm.groups > 0) out.push({ owner: 'swarm', ...at(c.swarm), radius: swarmRadius(c.swarm.groups), strength: A.strength * abyss });
  if (c.bigfin && c.bigfin.glow > 0) {
    const g = c.bigfin.glow;
    out.push({ owner: 'bigfin', x: c.bigfin.x, y: c.bigfin.y - A.bigfin.arms * (1 - g), radius: 2 + (A.bigfin.radius - 2) * g, strength: A.strength * g * abyss });
  }
  return out;
}

/** The swarm's circle grows with every group: smaller than the squid's with one, larger with all five. */
export function swarmRadius(groups: number): number {
  const [one, five] = TUNING.abyss.swarmRadius;
  return one + ((five - one) * (Math.min(5, groups) - 1)) / 4;
}

const at = (p: Vec2): Vec2 => ({ x: p.x, y: p.y });
