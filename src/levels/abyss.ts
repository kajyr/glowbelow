import { makeRng } from '../game/rng';
import { TUNING } from '../game/tuning';
import type { Vec2 } from '../game/vec';
import { Fields } from './clearance';
import { boundOf, rectDistance, ROCK_GAP, type Bound, type KeepOut } from './generate';
import { deriveSeed, MAX_ATTEMPTS } from './generateValid';
import { buildLevel, type AbyssSpots, type GardenSpot, type Level } from './level';
import { placedCircles, type Placement } from './pieces';
import { placeRingChain } from './rings';
import { keepOutHits, PLANT_REACH, pocketCells, unreachable } from './rules';
import { placeStarfish } from './starfish';
import { findPath, resample, simplify, TRAIL_SPACING, wave } from './trails';
import { ROCK_PIECES, SEABED_PIECES } from './zoneRecipe';

/**
 * What the abyss always contains. The deepest zone, right under Midnight
 * home: the swimmable part spans x 0…width and y 0…height, and the hole in
 * home's seabed comes down through its ceiling.
 */
export interface AbyssRecipe {
  name: 'abyss';
  width: number;
  height: number;
  /** Rock between its ceiling and home's seabed: how long the hole is. */
  roof: number;
  screen: { w: number; h: number };
  seabedRocks: number;
  floatingRocks: number;
  floatingBands: [number, number][];
  hangingRocks: number;
  decorRocks: number;
  /** Sea pens and glass sponges: on the seabed, and on top of rocks. */
  garden: { seabed: number; rocks: number };
  bambooCorals: number;
}

/** About 4 screens wide and 3 tall. */
export const ABYSS: AbyssRecipe = {
  name: 'abyss',
  width: 64,
  height: 33,
  roof: 8,
  screen: { w: 16, h: 11 },
  seabedRocks: 4,
  floatingRocks: 6,
  floatingBands: [
    [9, 13],
    [19, 25],
  ],
  hangingRocks: 3,
  decorRocks: 16,
  garden: { seabed: 11, rocks: 7 },
  bambooCorals: 9,
};

/** Room the bigfin squid needs around its body: its long arms hang far below it. */
export const BIGFIN_ROOM = { side: 2.4, up: 1.8, down: 7.6 };
/** How far each side the anglerfish drifts, and how long the gulper eel's swim and the sea pig's walk are. */
export const ANGLER_DRIFT = TUNING.abyss.angler.drift;
const EEL_SWIM = 14;
const PIG_WALK = 8;

const q = (v: number): number => Math.round(v * 20) / 20;

export interface AbyssLayout {
  seed: number;
  recipe: AbyssRecipe;
  level: Level;
  spots: AbyssSpots;
  keepOuts: KeepOut[];
}

/**
 * Lays out the abyss in its own coordinates, under a hole from `hole.x0` to
 * `hole.x1`: seabed, rocks kept clear of the water under the hole, the
 * garden, then the creatures' places. Null when a step finds no room.
 */
export function generateAbyssLayout(recipe: AbyssRecipe, hole: { x0: number; x1: number }, seed: number, why: { step?: string } = {}): AbyssLayout | null {
  const rng = makeRng(seed);
  const rand = (a: number, b: number) => a + (b - a) * rng();
  const pick = <T>(list: readonly T[]): T => list[Math.floor(rng() * list.length)];
  const W = recipe.width;
  const H = recipe.height;
  const mid = (hole.x0 + hole.x1) / 2;

  // ---- seabed (a little past both ends) and the closed top, either side of the hole
  const seabed: Placement[] = [];
  let prev = '';
  for (let cx = 2; cx < W + 8; cx += 12) {
    let piece = pick(SEABED_PIECES);
    while (piece === prev) piece = pick(SEABED_PIECES);
    prev = piece;
    seabed.push({ piece, x: cx, y: 0, mirror: rng() < 0.5 });
  }

  const start: Vec2 = { x: q(mid), y: H - 3 };
  const keepOuts: KeepOut[] = [{ name: 'under-hole', rect: { minX: hole.x0 - 1.5, maxX: hole.x1 + 1.5, minY: H - 12, maxY: H + recipe.roof } }];

  // ---- the bigfin squid: open water for all its height, a good swim from the hole
  const far = [...Array(60)].map(() => q(rand(6, W - 6))).filter((x) => Math.abs(x - mid) >= 16);
  if (far.length === 0) return (why.step = 'bigfin'), null;
  const bigfin: Vec2 = { x: far[0], y: q(rand(13, 18)) };
  keepOuts.push({
    name: 'bigfin',
    rect: { minX: bigfin.x - BIGFIN_ROOM.side, maxX: bigfin.x + BIGFIN_ROOM.side, minY: bigfin.y - BIGFIN_ROOM.down, maxY: bigfin.y + BIGFIN_ROOM.up },
  });

  // ---- the sea pig's walk: a stretch of seabed with nothing on it
  const pigX = q(rand(5, W - 5 - PIG_WALK));
  const seaPig = { x0: pigX, x1: pigX + PIG_WALK };
  keepOuts.push({ name: 'sea-pig', rect: { minX: seaPig.x0 - 0.6, maxX: seaPig.x1 + 0.6, minY: 0, maxY: 1.4 } });

  // ---- rocks
  const solids: Bound[] = [];
  const fits = (b: Bound): boolean => {
    if (b.x - b.r < ROCK_GAP || b.x + b.r > W - ROCK_GAP) return false;
    for (const k of keepOuts) if (rectDistance(b.x, b.y, k.rect) < b.r + 0.6) return false;
    for (const o of solids) if (Math.hypot(b.x - o.x, b.y - o.y) < b.r + o.r + ROCK_GAP) return false;
    return true;
  };
  const place = (tries: number, make: () => Placement): Placement | null => {
    for (let t = 0; t < tries; t++) {
      const p = make();
      const b = boundOf(placedCircles(p));
      if (fits(b)) {
        solids.push(b);
        return p;
      }
    }
    return null;
  };
  const rocks: Placement[] = [];
  for (let i = 0; i < recipe.seabedRocks; i++) {
    const p = place(80, () => ({ piece: pick(ROCK_PIECES), x: q(rand(4, W - 4)), y: 0.2, scale: q(rand(0.85, 1.4)), mirror: rng() < 0.5 }));
    if (!p) return (why.step = 'seabed-rock'), null;
    rocks.push(p);
  }
  for (let i = 0; i < recipe.floatingRocks; i++) {
    const colW = (W - 8) / recipe.floatingRocks;
    const band = recipe.floatingBands[i % recipe.floatingBands.length];
    const p = place(80, () => ({
      piece: pick(ROCK_PIECES),
      x: q(4 + rand(i - 0.4, i + 1.4) * colW),
      y: q(rand(band[0], band[1])),
      scale: q(rand(0.9, 1.4)),
      rot: q(rand(-0.2, 0.2)),
      mirror: rng() < 0.5,
    }));
    if (!p) return (why.step = 'floating'), null;
    rocks.push(p);
  }
  const standing = rocks.slice();
  for (let i = 0; i < recipe.hangingRocks; i++) {
    const p = place(40, () => ({ piece: pick(ROCK_PIECES), x: q(rand(6, W - 6)), y: H + 0.4, rot: Math.PI, scale: q(rand(0.9, 1.4)), mirror: rng() < 0.5 }));
    if (!p) return (why.step = 'hanging'), null;
    rocks.push(p);
  }

  // ---- the garden: sea pens and glass sponges on rock tops and along the seabed
  const garden: GardenSpot[] = [];
  const kind = () => (garden.length % 2 === 0 ? 'sea-pen' : 'glass-sponge') as GardenSpot['kind'];
  for (const p of standing.slice(0, recipe.garden.rocks)) {
    const top = placedCircles(p).reduce((a, c) => (c.y + c.r > a.y + a.r ? c : a));
    garden.push({ kind: kind(), x: q(top.x), y: q(top.y + top.r - 0.12), scale: q(rand(0.8, 1)) });
  }
  const total = garden.length + recipe.garden.seabed;
  for (let i = 0; garden.length < total; i++) {
    if (i > 400) return (why.step = 'garden'), null;
    // One per stretch of seabed, so there is always one within a screen.
    const n = recipe.garden.seabed;
    const slot = garden.length - (total - n);
    const x = q(2 + ((slot + rand(0.1, 0.9)) / n) * (W - 4));
    if (solids.some((s) => Math.hypot(x - s.x, s.y) < s.r + 0.8)) {
      // A rock fills the whole stretch: anywhere else that is free will do.
      if (i % 40 !== 39) continue;
    }
    if (garden.some((g) => g.y < 1 && Math.abs(g.x - x) < 1.2)) continue;
    garden.push({ kind: kind(), x, y: -0.05, scale: q(rand(0.9, 1.25)) });
  }

  // ---- scenery: bamboo coral, rocks further back, rock columns along both walls
  const decor: Placement[] = [];
  for (let i = 0; i < recipe.bambooCorals; i++) {
    decor.push({ piece: 'bamboo-coral', x: q(((i + rand(0.1, 0.9)) / recipe.bambooCorals) * W), y: 0.1, z: -q(rand(1.6, 4)), scale: q(rand(0.9, 1.7)), mirror: rng() < 0.5, decor: true });
  }
  for (let i = 0; i < recipe.decorRocks; i++) {
    const low = i < recipe.decorRocks * 0.6;
    decor.push({
      piece: pick(ROCK_PIECES),
      x: q(rand(-2, W + 2)),
      y: low ? 0.3 : q(rand(8, H - 6)),
      z: -q(rand(4, 7)),
      scale: q(rand(2, 3.2)),
      rot: low ? 0 : q(rand(-0.3, 0.3)),
      mirror: rng() < 0.5,
      decor: true,
    });
  }
  for (const [wx, s] of [[0, -1], [W, 1]] as const) {
    for (let y = rand(1, 3); y < H + 2; y += rand(3.5, 5)) {
      decor.push({ piece: pick(ROCK_PIECES), x: q(wx + s * rand(0.4, 1.6)), y: q(y), z: -q(rand(1.6, 2.4)), scale: q(rand(2, 3)), rot: q(rand(-0.8, 0.8)), mirror: rng() < 0.5, decor: true });
    }
  }

  // The anglerfish and the gulper eel get their places once the open water is known.
  const spots: AbyssSpots = { garden, bigfin, wait: { x: q(mid), y: H - 7 }, angler: { x: 0, y: 0 }, eel: { x0: 0, x1: 0, y: 0 }, seaPig, area: { minX: 0, maxX: W, minY: 0, maxY: H } };
  const level: Level = {
    name: recipe.name,
    bounds: { minX: 0, maxX: W, minY: -1, maxY: H + recipe.roof - 1 },
    cameraBounds: { minX: 0, maxX: W, minY: -1.2, maxY: H + recipe.roof },
    ceilings: [
      { x0: -10, x1: hole.x0, y: H },
      { x0: hole.x1, x1: W + 10, y: H },
    ],
    shaft: { x0: 0, x1: 0, softFrom: Infinity },
    start,
    pieces: [...seabed, ...rocks, ...decor],
    plants: [],
    trails: [],
    cave: null,
    bubbleVents: [],
    jelly: null,
    abyss: spots,
  };
  return { seed, recipe, level, spots, keepOuts };
}

/** Places in comfortable open water for the anglerfish and the gulper eel; false when there is no room. */
function placeSwimmers(layout: AbyssLayout, f: Fields): boolean {
  const rng = makeRng((layout.seed ^ 0x19c7a5b3) >>> 0);
  const { spots, recipe } = layout;
  const rand = (a: number, b: number) => a + (b - a) * rng();
  const open = (x0: number, x1: number, y0: number, y1: number) => {
    for (let x = x0; x <= x1 + 1e-6; x += 0.5) for (let y = y0; y <= y1 + 1e-6; y += 0.5) if (!f.wideReach[f.idx(f.ix(x), f.iy(y))]) return false;
    return true;
  };
  const apart = (x: number, y: number, p: Vec2, d: number) => Math.hypot(x - p.x, y - p.y) >= d;
  let angler: Vec2 | null = null;
  for (let t = 0; t < 400 && !angler; t++) {
    const x = q(rand(5, recipe.width - 5));
    const y = q(rand(4, recipe.height - 8));
    if (apart(x, y, spots.bigfin, 10) && apart(x, y, spots.wait, 9) && open(x - ANGLER_DRIFT.x, x + ANGLER_DRIFT.x, y - ANGLER_DRIFT.y, y + ANGLER_DRIFT.y)) angler = { x, y };
  }
  if (!angler) return false;
  for (let t = 0; t < 800; t++) {
    const x = q(rand(4, recipe.width - 4 - EEL_SWIM));
    const y = q(rand(4, recipe.height - 5));
    if (Math.abs(y - angler.y) < 3 && x < angler.x + 4 && x + EEL_SWIM > angler.x - 4) continue;
    if (!open(x, x + EEL_SWIM, y - 0.5, y + 0.5)) continue;
    spots.angler = angler;
    spots.eel = { x0: x, x1: x + EEL_SWIM, y };
    return true;
  }
  return false;
}

/** Every rule an abyss layout must follow; empty when it is fine to play. */
export function checkAbyssRules(layout: AbyssLayout, f: Fields): string[] {
  const { level, spots, recipe } = layout;
  const bad: string[] = [];
  if (!f.wideReach[f.idx(f.ix(level.start.x), f.iy(level.start.y))]) bad.push('start-blocked');
  if (unreachable(f, [{ x: level.start.x, y: recipe.height + recipe.roof - 3 }], 0.8).length > 0) bad.push('hole-unreachable');
  if (unreachable(f, spots.garden.map((g) => ({ x: g.x, y: g.y + 0.8 })), PLANT_REACH).length > 0) bad.push('garden-unreachable');
  if (unreachable(f, [spots.bigfin], 1).length > 0) bad.push('bigfin-unreachable');
  for (const name of keepOutHits(level.pieces.flatMap(placedCircles), layout.keepOuts)) bad.push(`keep-out-${name}`);
  if (pocketCells(f) > 0) bad.push('pockets');
  return bad;
}

export interface GeneratedAbyss {
  layout: AbyssLayout;
  fields: Fields;
  seed: number;
  attempts: number;
  rejected: { seed: number; why: string[] }[];
}

/**
 * An abyss that follows every rule, with a sparkle trail from the hole to
 * the bigfin squid, a chain of bubble rings and five starfish. Bad seeds are
 * replaced like the other zones'.
 */
export function generateValidAbyss(recipe: AbyssRecipe, hole: { x0: number; x1: number }, seed: number, maxAttempts = MAX_ATTEMPTS): GeneratedAbyss {
  const rejected: GeneratedAbyss['rejected'] = [];
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const s = deriveSeed(seed, attempt);
    const why: { step?: string } = {};
    const layout = generateAbyssLayout(recipe, hole, s, why);
    if (!layout) {
      rejected.push({ seed: s, why: [`no-room-${why.step}`] });
      continue;
    }
    const lv = layout.level;
    const { spots } = layout;
    const fields = new Fields(buildLevel(lv).world, lv.start);
    const swimmers = placeSwimmers(layout, fields);
    // From inside the hole, so its first stars can be seen from home.
    const path = findPath(fields, { x: lv.start.x, y: recipe.height + recipe.roof - 3 }, spots.bigfin);
    if (path && path.length > 1) lv.trails = [wave(fields, resample(simplify(fields, path), TRAIL_SPACING))];
    const chain = placeRingChain(fields, s, {
      count: 5,
      spacing: 3.2,
      angles: [0, Math.PI, 0.3, -0.3, Math.PI + 0.3, Math.PI - 0.3],
      avoid: [lv.start, spots.bigfin, spots.angler],
      avoidRadius: 5,
      within: { minX: 5, maxX: recipe.width - 5, minY: 5, maxY: recipe.height - 4 },
    });
    lv.rings = chain ? [chain] : [];
    const stars = placeStarfish(fields, s, 'abyss', {
      count: 5,
      avoid: [lv.start, ...(chain?.rings ?? [])],
      avoidRadius: 3,
      notOn: spots.garden,
      notOnRadius: 1.4,
      apart: 9,
      awayFromBounds: 1.5,
    });
    lv.starfish = stars ?? [];
    const bad = checkAbyssRules(layout, fields);
    if (!swimmers) bad.push('no-room-swimmers');
    if (lv.trails.length === 0) bad.push('no-trail');
    if (!chain) bad.push('no-ring-chain');
    if (!stars) bad.push('no-room-starfish');
    if (bad.length === 0) return { layout, fields, seed: s, attempts: attempt + 1, rejected };
    rejected.push({ seed: s, why: bad });
  }
  throw new Error(`no valid abyss layout for seed ${seed} in ${maxAttempts} attempts: ${JSON.stringify(rejected.slice(0, 6).map((r) => r.why))}`);
}
