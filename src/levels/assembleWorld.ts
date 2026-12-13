import type { Block } from '../game/collision';
import type { RideStop } from '../game/giantSquid';
import { makeRng } from '../game/rng';
import type { Vec2 } from '../game/vec';
import { Fields } from './clearance';
import { generateValidZone, type GeneratedZone } from './generateValid';
import { buildLevel, type Level } from './level';
import type { Placement } from './pieces';
import { findPath, resample, simplify } from './trails';
import { generateValidTwilight, TWILIGHT, type GeneratedTwilight } from './twilight';
import { generateValidWhaleFall, WHALE_FALL, whaleFallSpots, type GeneratedWhaleFall } from './whaleFall';
import { ABYSS, generateValidAbyss, type GeneratedAbyss } from './abyss';
import { openHole, placeHole, type Hole } from './hole';
import { generateValidReef, SUNLIT_REEF, type GeneratedReef } from './sunlitReef';
import { translateLevel, type WorldMap } from './world';
import { MIDNIGHT_HOME, ROCK_PIECES } from './zoneRecipe';

export interface GameWorld {
  seed: number;
  home: GeneratedZone;
  twilight: GeneratedTwilight;
  /** Where Twilight's own origin sits in the world. */
  twilightOffset: Vec2;
  whaleFall: GeneratedWhaleFall;
  /** Where Whale fall's own origin sits in the world. */
  whaleFallOffset: Vec2;
  reef: GeneratedReef;
  /** Where the Sunlit reef's own origin sits in the world. */
  reefOffset: Vec2;
  abyss: GeneratedAbyss;
  /** Where the abyss' own origin sits in the world. */
  abyssOffset: Vec2;
  /** The hole in home's seabed, down to the abyss. */
  hole: Hole;
  /** Where a continued game starts in each zone. */
  entries: Record<string, Vec2>;
  /** The Sunlit reef's landing spot, at the top of the world: where the giant squid's arm sets the squid down. */
  landing: Vec2;
  /** The top of Twilight's passage up into the reef (its width, at the reef's seabed): where the reef's light comes down. */
  reefPassage: { x0: number; x1: number; y: number };
  map: WorldMap;
  /** Everything in world coordinates, as one level for the game's systems. */
  level: Level;
}

/** Twilight's own seed, derived from the world seed so the zones vary independently. */
export const twilightSeed = (seed: number): number => (seed ^ 0x51a7e3d9) >>> 0;
/** Whale fall's own seed, likewise. */
export const whaleFallSeed = (seed: number): number => (seed ^ 0x2c9b6f15) >>> 0;
/** The Sunlit reef's own seed, likewise. */
export const reefSeed = (seed: number): number => (seed ^ 0x6d3f0a27) >>> 0;

/** The abyss' own seed, likewise. */
export const abyssSeed = (seed: number): number => (seed ^ 0x1e83b94d) >>> 0;

/** How far past the ends of the world the camera may look, so the rock walls there show. */
export const WALL_VIEW = 2.5;

/**
 * A column of rocks standing along home's right edge, the far end of the
 * world, so it is clear the water ends there (Whale fall builds its own at
 * the other end). Decoration only: the edge itself is the world's bounds,
 * with solid rock beyond. Its own random stream, so home's layout is unchanged.
 */
export function endWall(seed: number, x: number, bottom: number, top: number): Placement[] {
  const rng = makeRng((seed ^ 0x7e11a5d3) >>> 0);
  const rand = (a: number, b: number) => a + (b - a) * rng();
  const q = (v: number) => Math.round(v * 20) / 20;
  const out: Placement[] = [];
  for (let y = bottom + rand(0, 2); y < top + 3; y += rand(3.5, 5)) {
    out.push({
      piece: ROCK_PIECES[Math.floor(rng() * ROCK_PIECES.length)],
      x: q(x + rand(0.3, 1.4)),
      y: q(y),
      z: -q(rand(1.6, 2.4)),
      scale: q(rand(2, 3)),
      rot: q(rand(-0.8, 0.8)),
      mirror: rng() < 0.5,
      decor: true,
    });
  }
  return out;
}

/**
 * The hole's rim: half-sunk rocks on either side, behind the plants there,
 * and rocks down the walls of the way below, some in front of the play plane
 * where the squid cannot go. Decoration, with its own random stream.
 */
export function holeRim(seed: number, hole: Hole): Placement[] {
  const rng = makeRng((seed ^ 0x2d90c6f1) >>> 0);
  const rand = (a: number, b: number) => a + (b - a) * rng();
  const q = (v: number) => Math.round(v * 20) / 20;
  return [-1, 1].flatMap((s) =>
    [[-0.4, -2.1, 0.9], [-0.4, -3.4, 0.6], [-3.4, -1.4, 1.5], [-6.4, -2.2, 1.4], [-3.4, 2.2, 2.6], [-3.1, 2.2, 5.6], [-3.5, 2.2, 9]].map(([y, z, off]) => ({
      piece: ROCK_PIECES[Math.floor(rng() * ROCK_PIECES.length)],
      x: q((s < 0 ? hole.x0 : hole.x1) + s * (off + rand(-0.2, 0.2))),
      y,
      z: q(z + rand(-0.3, 0.3)),
      scale: q(y < -1 ? rand(1, 1.3) : rand(0.75, 1.05)),
      rot: q(rand(-0.2, 0.2)),
      mirror: rng() < 0.5,
      decor: true,
    })),
  );
}

/** The rock under home's seabed starts this far below it. */
const SEABED_ROCK = -0.6;

/**
 * Generates the world for a seed: Midnight home at the origin, Twilight
 * directly above it, centred on home's shaft, which becomes the open passage
 * between them, Whale fall to the left of home at its seabed level, behind a
 * rock wall with a wide passage at the bottom, and the Sunlit reef on top of
 * Twilight, centred on Twilight's top passage: the hole in the reef's
 * seabed, open both ways like home's shaft into Twilight. The
 * abyss lies under home, below a hole cut in home's seabed afterwards (so
 * home itself never changes for a seed). The
 * rock around narrow Twilight, between home's ceiling and Twilight's floor,
 * above Whale fall, beside and under the reef is solid blocks, so the squid
 * never sees empty water.
 */
export function generateWorld(seed: number): GameWorld {
  const home = generateValidZone(MIDNIGHT_HOME, seed);
  const twilight = generateValidTwilight(TWILIGHT, twilightSeed(seed));
  const hole = placeHole(home.layout.level, seed);
  const h = openHole(home.layout.level, hole);
  const shaftMid = (h.shaft.x0 + h.shaft.x1) / 2;
  const offset = { x: shaftMid - TWILIGHT.width / 2, y: MIDNIGHT_HOME.topY };
  const t = translateLevel(twilight.layout.level, offset);
  const tx0 = offset.x;
  const tx1 = offset.x + TWILIGHT.width;
  const top = offset.y + TWILIGHT.height;
  const ceilY = MIDNIGHT_HOME.ceilingY;
  const pad = 10;

  const whaleFall = generateValidWhaleFall(WHALE_FALL, whaleFallSeed(seed));
  const wfOffset = { x: h.bounds.minX - WHALE_FALL.width - WHALE_FALL.wall, y: 0 };
  const wf = translateLevel(whaleFall.layout.level, wfOffset);
  const wallX0 = h.bounds.minX - WHALE_FALL.wall;

  // The reef: its hole (its own x = width / 2) over Twilight's top passage, its seabed at Twilight's top.
  const reef = generateValidReef(SUNLIT_REEF, reefSeed(seed));
  const passMid = (t.shaft.x0 + t.shaft.x1) / 2;
  const reefOffset = { x: passMid - SUNLIT_REEF.width / 2, y: top };
  const r = translateLevel(reef.layout.level, reefOffset);
  const rx0 = reefOffset.x;
  const rx1 = reefOffset.x + SUNLIT_REEF.width;
  const reefTop = top + SUNLIT_REEF.height;
  // The abyss: centred under the hole, but always under home (the moods of the zones beside it go by x).
  const holeMid = (hole.x0 + hole.x1) / 2;
  const abyssOffset = { x: Math.min(h.bounds.maxX - ABYSS.width - 4, Math.max(h.bounds.minX + 4, holeMid - ABYSS.width / 2)), y: -ABYSS.roof - ABYSS.height };
  const abyss = generateValidAbyss(ABYSS, { x0: hole.x0 - abyssOffset.x, x1: hole.x1 - abyssOffset.x }, abyssSeed(seed));
  const a = translateLevel(abyss.layout.level, abyssOffset);
  const ax0 = abyssOffset.x;
  const ax1 = abyssOffset.x + ABYSS.width;
  const abyssTop = -ABYSS.roof;
  const leftX = Math.min(wfOffset.x, rx0) - pad;
  const rightX = Math.max(h.bounds.maxX, rx1) + pad;

  const blocks: Block[] = [
    // Beside Twilight, above home's ceiling, up to the reef's seabed.
    { minX: leftX, maxX: tx0, minY: ceilY, maxY: top },
    { minX: tx1, maxX: rightX, minY: ceilY, maxY: top },
    // Between home's ceiling and Twilight's floor, either side of the shaft.
    { minX: tx0, maxX: h.shaft.x0, minY: ceilY, maxY: offset.y },
    { minX: h.shaft.x1, maxX: tx1, minY: ceilY, maxY: offset.y },
    // Twilight's closed top, either side of the passage up into the reef: the reef's seabed.
    ...t.ceilings.map((c): Block => ({ minX: Math.max(c.x0, tx0), maxX: Math.min(c.x1, tx1), minY: c.y, maxY: top })),
    // Beside the reef, up past its surface.
    { minX: leftX, maxX: rx0, minY: top, maxY: reefTop + pad },
    { minX: rx1, maxX: rightX, minY: top, maxY: reefTop + pad },
    // The wall between Whale fall and home, above the passage; the rock above Whale fall.
    { minX: wallX0, maxX: h.bounds.minX, minY: WHALE_FALL.passageTop, maxY: ceilY + pad },
    { minX: leftX, maxX: wallX0, minY: WHALE_FALL.height, maxY: top },
    // Under home and Whale fall, either side of the hole: the abyss' roof. Its top is
    // a little under the seabed, which holds the squid there.
    { minX: leftX, maxX: hole.x0, minY: abyssTop, maxY: SEABED_ROCK, front: true },
    { minX: hole.x1, maxX: rightX, minY: abyssTop, maxY: SEABED_ROCK, front: true },
    // Beside and under the abyss.
    { minX: leftX, maxX: ax0, minY: abyssOffset.y - pad, maxY: abyssTop },
    { minX: ax1, maxX: rightX, minY: abyssOffset.y - pad, maxY: abyssTop },
    { minX: ax0, maxX: ax1, minY: abyssOffset.y - pad, maxY: a.bounds.minY - 1 },
    // Solid rock beyond both ends of the world.
    { minX: wfOffset.x - pad, maxX: wfOffset.x, minY: h.bounds.minY - pad, maxY: WHALE_FALL.height },
    { minX: h.bounds.maxX, maxX: h.bounds.maxX + pad, minY: h.bounds.minY - pad, maxY: ceilY },
  ];

  const map: WorldMap = {
    bounds: { minX: Math.min(wfOffset.x, rx0), maxX: Math.max(h.bounds.maxX, rx1), minY: a.bounds.minY, maxY: reefTop },
    zones: [
      { name: 'home', rect: { minX: h.bounds.minX, maxX: h.bounds.maxX, minY: h.bounds.minY, maxY: ceilY }, offset: { x: 0, y: 0 } },
      { name: 'twilight', rect: { minX: tx0, maxX: tx1, minY: offset.y, maxY: top }, offset },
      { name: 'whale-fall', rect: { minX: wfOffset.x, maxX: wallX0, minY: h.bounds.minY, maxY: WHALE_FALL.height }, offset: wfOffset },
      { name: 'sunlit-reef', rect: { minX: rx0, maxX: rx1, minY: top, maxY: reefTop }, offset: reefOffset },
      { name: 'abyss', rect: { minX: ax0, maxX: ax1, minY: a.bounds.minY, maxY: abyssTop }, offset: abyssOffset },
    ],
    passages: [
      { from: 'home', to: 'twilight', rect: { minX: h.shaft.x0, maxX: h.shaft.x1, minY: ceilY, maxY: offset.y } },
      { from: 'home', to: 'whale-fall', rect: { minX: wallX0, maxX: h.bounds.minX, minY: h.bounds.minY, maxY: WHALE_FALL.passageTop } },
      { from: 'twilight', to: 'sunlit-reef', rect: { minX: t.shaft.x0, maxX: t.shaft.x1, minY: t.ceilings[0].y, maxY: top } },
      { from: 'home', to: 'abyss', rect: { minX: hole.x0, maxX: hole.x1, minY: abyssTop, maxY: h.bounds.minY } },
    ],
    blocks,
  };

  const level: Level = {
    name: 'world',
    bounds: map.bounds,
    cameraBounds: { ...map.bounds, minX: map.bounds.minX - WALL_VIEW, maxX: map.bounds.maxX + WALL_VIEW, minY: a.cameraBounds.minY },
    // Ceilings are replaced by the blocks above.
    ceilings: [],
    // Every way up is open now: Twilight's top passage into the reef too.
    shaft: { x0: t.shaft.x0, x1: t.shaft.x1, softFrom: Infinity },
    start: h.start,
    pieces: [...h.pieces, ...t.pieces, ...wf.pieces, ...r.pieces, ...a.pieces, ...holeRim(seed, hole), ...endWall(seed, h.bounds.maxX, h.bounds.minY, ceilY)],
    plants: h.plants,
    trails: [...h.trails, ...t.trails, ...wf.trails, ...r.trails, ...a.trails],
    cave: h.cave,
    // Two more under the hole: bubbles that come up out of it.
    bubbleVents: [...h.bubbleVents, ...wf.bubbleVents, holeMid - 1.2, holeMid + 0.9],
    jelly: h.jelly,
    lanterns: t.lanterns,
    rings: [...(h.rings ?? []), ...(t.rings ?? []), ...(wf.rings ?? []), ...(r.rings ?? []), ...(a.rings ?? [])],
    starfish: [...(h.starfish ?? []), ...(t.starfish ?? []), ...(wf.starfish ?? []), ...(r.starfish ?? []), ...(a.starfish ?? [])],
    fireflyGroups: t.fireflyGroups,
    nautilus: t.nautilus,
    skeleton: wf.skeleton,
    fishSchools: wf.fishSchools,
    corals: r.corals,
    cuttlefish: r.cuttlefish,
    landing: r.landing,
    sunbeam: r.sunbeam,
    abyss: a.abyss,
    under: { hole, below: -ABYSS.roof / 2 },
    blocks,
  };
  const shaftPass = map.passages[0].rect;
  const landing = r.landing!;
  const entries = {
    home: h.start,
    twilight: { x: (shaftPass.minX + shaftPass.maxX) / 2, y: offset.y + 3 },
    'whale-fall': wf.start,
    'sunlit-reef': landing,
    abyss: a.start,
  };
  const reefPassage = { x0: t.shaft.x0, x1: t.shaft.x1, y: top };
  return { seed, home, twilight, twilightOffset: offset, whaleFall, whaleFallOffset: wfOffset, reef, reefOffset, abyss, abyssOffset, hole, entries, landing, reefPassage, map, level };
}

/**
 * The way the giant squid carries the squid: from the tip of its offered
 * arm in Whale fall, through home and up to the stop: just inside the
 * bottom of Twilight, or the reef's landing at the top of the world. In
 * open water all the way (the squid's own size has room everywhere along
 * it). Built once per stop, when first needed: it searches the whole world.
 */
export function ridePath(w: GameWorld, stop: RideStop): Vec2[] {
  const from = whaleFallSpots(w.level.skeleton!).arm;
  const fields = new Fields(buildLevel(w.level).world, from);
  const path = findPath(fields, from, stop === 'twilight' ? w.entries.twilight : w.landing);
  if (!path) throw new Error('no way up from the giant squid');
  return resample(simplify(fields, path), 1);
}
