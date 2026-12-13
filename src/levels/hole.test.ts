import { describe, expect, test } from 'vitest';
import { buildLevel } from './level';
import { generateValidZone } from './generateValid';
import { FROM_START, HOLE_SIZES, openHole, placeHole } from './hole';
import { placedCircles } from './pieces';
import { starfishIds } from './ids';
import { MIDNIGHT_HOME } from './zoneRecipe';

const seedOf = (i: number) => Math.imul(i, 2654435761) >>> 0;

describe('the hole down to the abyss', () => {
  test('fits into every home, clear of rocks, cave, arch and start, over 4,000 seeds', () => {
    const narrowest = HOLE_SIZES[HOLE_SIZES.length - 1];
    for (let i = 1; i <= 4000; i++) {
      const seed = seedOf(i);
      const home = generateValidZone(MIDNIGHT_HOME, seed).layout.level;
      const hole = placeHole(home, seed);
      const width = hole.x1 - hole.x0;
      const mid = (hole.x0 + hole.x1) / 2;
      const ok =
        width >= narrowest.width - 0.11 &&
        Math.abs(mid - home.start.x) >= FROM_START - 0.1 &&
        home.pieces.flatMap(placedCircles).every((c) => c.y - c.r >= 3.5 || Math.abs(c.x - mid) - c.r - width / 2 >= narrowest.room - 0.1);
      if (!ok) throw new Error(`seed ${seed}: hole ${JSON.stringify(hole)}`);
    }
  }, 120_000);

  test('nothing of the cave or the arch hangs over its edge', () => {
    for (let i = 1; i <= 300; i++) {
      const home = generateValidZone(MIDNIGHT_HOME, seedOf(i)).layout.level;
      const hole = placeHole(home, seedOf(i));
      // Their drawn half width on the narrow side, at least; the wide side is checked by eye.
      for (const p of home.pieces.filter((q) => q.piece === 'cave' || q.piece === 'arch')) expect(Math.abs(p.x - (hole.x0 + hole.x1) / 2)).toBeGreaterThan(3.4 * (p.scale ?? 1) + (hole.x1 - hole.x0) / 2);
    }
  }, 60_000);

  test('home stays the same but for what stood in it, which moves to its rim', () => {
    let moved = 0;
    for (let i = 1; i <= 200; i++) {
      const home = generateValidZone(MIDNIGHT_HOME, seedOf(i)).layout.level;
      const hole = placeHole(home, seedOf(i));
      const open = openHole(home, hole);
      expect(open.pieces).toBe(home.pieces);
      expect(open.cave).toBe(home.cave);
      expect(open.plants.length).toBe(home.plants.length);
      expect(starfishIds(open.starfish!)).toEqual(starfishIds(home.starfish!));
      open.plants.forEach((p, k) => {
        if (p === home.plants[k]) return;
        moved++;
        expect(Math.min(Math.abs(p.x - hole.x0), Math.abs(p.x - hole.x1))).toBeLessThan(3);
      });
      for (const p of buildLevel(open).plants) if (p.y < 1) expect(p.x <= hole.x0 || p.x >= hole.x1).toBe(true);
    }
    expect(moved).toBeGreaterThan(50);
  }, 60_000);
});
