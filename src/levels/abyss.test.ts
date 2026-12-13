import { describe, expect, test } from 'vitest';
import { ABYSS, ANGLER_DRIFT, BIGFIN_ROOM, checkAbyssRules, generateValidAbyss } from './abyss';
import { placedCircles } from './pieces';

const holes = [{ x0: 2.4, x1: 9.6 }, { x0: 28.4, x1: 35.6 }, { x0: 54.4, x1: 61.6 }, { x0: 10, x1: 15.2 }];

describe('abyss generation', () => {
  test('every one of 400 seeds gives a valid abyss, most on the first try', () => {
    let first = 0;
    const why: Record<string, number> = {};
    for (let i = 0; i < 400; i++) {
      const g = generateValidAbyss(ABYSS, holes[i % holes.length], Math.imul(i + 1, 2654435761) >>> 0);
      if (g.attempts === 1) first++;
      for (const r of g.rejected) for (const w of r.why) why[w] = (why[w] ?? 0) + 1;
      expect(checkAbyssRules(g.layout, g.fields)).toEqual([]);
      const { level, spots } = g.layout;
      expect(spots.garden.length).toBe(ABYSS.garden.seabed + ABYSS.garden.rocks);
      expect(level.starfish!.length).toBe(5);
      expect(level.rings!.length).toBe(1);
      expect(level.trails.length).toBe(1);
      const rocks = level.pieces.flatMap(placedCircles);
      const clear = (x: number, y: number, r: number) => rocks.every((c) => Math.hypot(c.x - x, c.y - y) > c.r + r);
      // The creatures keep to open water, the bigfin squid with all of its arms.
      for (let y = spots.bigfin.y - BIGFIN_ROOM.down + 1.5; y <= spots.bigfin.y + BIGFIN_ROOM.up - 1.5; y += 0.3) expect(clear(spots.bigfin.x, y, 1.5)).toBe(true);
      for (let x = spots.eel.x0; x <= spots.eel.x1; x += 0.5) expect(clear(x, spots.eel.y, 0.6)).toBe(true);
      for (const s of [-1, 1]) expect(clear(spots.angler.x + s * ANGLER_DRIFT.x, spots.angler.y, 0.6)).toBe(true);
      for (let x = spots.seaPig.x0; x <= spots.seaPig.x1; x += 0.5) expect(clear(x, 0.5, 0.3)).toBe(true);
      // Something to light within about a screen of anywhere along the seabed.
      for (let x = 0; x <= ABYSS.width; x += 1) expect(Math.min(...spots.garden.map((p) => Math.abs(p.x - x)))).toBeLessThan(16);
    }
    console.log(`abyss first try ${first} / 400; rejections ${JSON.stringify(why)}`);
    expect(first).toBeGreaterThan(280);
  }, 120_000);
});
