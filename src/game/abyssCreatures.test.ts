import { describe, expect, test } from 'vitest';
import { generateWorld } from '../levels/assembleWorld';
import { buildLevel } from '../levels/level';
import { abyssCreatures } from './abyssCreatures';
import { blockOverlap } from './collision';
import { TUNING } from './tuning';

const DT = 1 / 30;

describe('the abyss\' animals', () => {
  test('over five minutes they keep to open water or the seabed, slow and without jumps', () => {
    for (const seed of [1, 2, 3, 4, 5, 6]) {
      const w = generateWorld(seed);
      const built = buildLevel(w.level);
      const spots = w.level.abyss!;
      const all = abyssCreatures(spots, built.floor);
      expect(all.map((c) => c.name)).toEqual(['anglerfish', 'sea-pig', 'gulper-eel']);
      for (let t = 0; t < 300; t += DT) {
        for (const c of all) {
          const was = { ...c.pos };
          c.update(DT);
          expect(Math.hypot(c.pos.x - was.x, c.pos.y - was.y)).toBeLessThan(2 * DT);
          const y = c.name === 'sea-pig' ? c.pos.y + 0.6 : c.pos.y;
          for (const k of built.world.circles) if (Math.hypot(k.x - c.pos.x, k.y - y) < k.r + 0.25) throw new Error(`seed ${seed}: ${c.name} in a rock`);
          if (c.name === 'sea-pig') expect(c.pos.y).toBeCloseTo(built.floor(c.pos.x, -39), 5);
          else {
            expect(c.pos.y).toBeGreaterThan(built.floor(c.pos.x, c.pos.y) + 0.8);
            for (const b of built.world.blocks!) expect(blockOverlap(c.pos.x, c.pos.y, 0.5, b)).toBeNull();
          }
        }
      }
    }
  });

  test('a glow starts its surprise; it stays put, then wanders on', () => {
    const w = generateWorld(7);
    for (const c of abyssCreatures(w.level.abyss!, buildLevel(w.level).floor)) {
      for (let t = 0; t < 3; t += DT) c.update(DT);
      expect(c.pulse()).toBe(true);
      expect(c.pulse()).toBe(false);
      const at = { ...c.pos };
      for (let t = 0; t < c.surprise - 0.2; t += DT) c.update(DT);
      expect(c.pos).toEqual(at);
      for (let t = 0; t < 6; t += DT) c.update(DT);
      expect(c.reacting).toBeNull();
      expect(c.pos).not.toEqual(at);
      expect(c.pulse()).toBe(true);
    }
  });

  test('all much slower than the squid', () => {
    const A = TUNING.abyss;
    for (const s of [A.seaPig.speed, A.eel.speed]) expect(s).toBeLessThan(TUNING.squid.topSpeed / 3);
  });
});
