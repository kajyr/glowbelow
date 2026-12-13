import { floorAt, type HeightLine } from '../game/collision';
import { makeRng } from '../game/rng';
import type { Level } from './level';
import { mergeLines } from './level';
import { placedCircles, placedFloor, type Placement } from './pieces';

/** The gap in home's seabed that leads down into the abyss. */
export interface Hole {
  x0: number;
  x1: number;
}

/** Width and clear room on each side, best first; the last is still two squid widths wide. */
export const HOLE_SIZES: { width: number; room: number }[] = [
  { width: 7.2, room: 2.6 },
  { width: 7.2, room: 2 },
  { width: 7.2, room: 1.3 },
  { width: 6.2, room: 1.3 },
  { width: 5.2, room: 1.3 },
];
/** The hole keeps this far from home's side edges and from the start. */
const FROM_EDGE = 10;
export const FROM_START = 8;
/** Rocks lower than this would stand in the way down. */
const CLEAR_HEIGHT = 3.5;
/** How far the cave and the arch are drawn to the left and right of their middle: wider than their colliders. */
const DRAWN: Record<string, [number, number]> = { cave: [-5.2, 3.4], arch: [-3.5, 3.4] };
/** The hole keeps this far from anything in `DRAWN`, so none of it hangs over the edge. */
const FROM_DRAWN = 0.4;

const q = (v: number): number => Math.round(v * 20) / 20;

/**
 * Finds room for the hole in a finished home, without changing anything
 * home's generator made: saves point at plants by their number, so the same
 * seed must keep the same home. Uses its own random stream.
 */
export function placeHole(home: Level, seed: number): Hole {
  const rng = makeRng((seed ^ 0x3ab1559d) >>> 0);
  const solid = home.pieces.flatMap(placedCircles).filter((c) => c.y - c.r < CLEAR_HEIGHT);
  /** Clear room around a hole here: negative when a rock reaches into it. */
  const roomAt = (x: number, width: number) => Math.min(...solid.map((c) => Math.abs(c.x - x) - c.r - width / 2));
  const drawn = home.pieces
    .filter((p) => DRAWN[p.piece])
    .map((p) => {
      const k = p.scale ?? 1;
      const [l, r] = DRAWN[p.piece];
      return p.mirror ? { x0: p.x - r * k, x1: p.x - l * k } : { x0: p.x + l * k, x1: p.x + r * k };
    });
  const overhung = (x: number, width: number) => drawn.some((d) => x + width / 2 + FROM_DRAWN > d.x0 && x - width / 2 - FROM_DRAWN < d.x1);
  const xs: number[] = [];
  for (let x = home.bounds.minX + FROM_EDGE; x <= home.bounds.maxX - FROM_EDGE; x += 0.25) if (Math.abs(x - home.start.x) >= FROM_START) xs.push(x);
  for (const { width, room } of HOLE_SIZES) {
    const spots = xs.filter((x) => roomAt(x, width) >= room && !overhung(x, width));
    if (spots.length === 0) continue;
    const x = spots[Math.floor(rng() * spots.length)];
    return { x0: q(x - width / 2), x1: q(x + width / 2) };
  }
  // Never seen (see the tests over thousands of seeds): the roomiest spot there is.
  const { width } = HOLE_SIZES[HOLE_SIZES.length - 1];
  const x = xs.reduce((a, b) => (roomAt(b, width) > roomAt(a, width) ? b : a));
  return { x0: q(x - width / 2), x1: q(x + width / 2) };
}

/**
 * Home with the hole in it: plants and starfish that stood there sit on its
 * nearer rim instead. Their number and order stay the same, so saved ids
 * still mean the same things.
 */
export function openHole(home: Level, hole: Hole): Level {
  const line: HeightLine = mergeLines(home.pieces.map(placedFloor).filter((l): l is HeightLine => l !== null));
  const beside = { left: 0, right: 0 };
  /** Where something standing in the hole goes; null when it is not on the seabed there. */
  const toRim = (x: number, y: number): { x: number; dy: number } | null => {
    if (x < hole.x0 - 0.4 || x > hole.x1 + 0.4 || y > floorAt(line, x) + 1.2) return null;
    const side = x - hole.x0 < hole.x1 - x ? 'left' : 'right';
    const off = 0.5 + 0.6 * beside[side]++;
    const to = q(side === 'left' ? hole.x0 - off : hole.x1 + off);
    return { x: to, dy: floorAt(line, to) - floorAt(line, x) };
  };
  // A hole that found no room of its own (see placeHole): the rocks in it make way.
  const inHole = (p: Placement) => p.piece.startsWith('rock-') && placedCircles(p).some((c) => c.y - c.r < CLEAR_HEIGHT && c.x + c.r > hole.x0 && c.x - c.r < hole.x1);
  return {
    ...home,
    pieces: home.pieces.some(inHole) ? home.pieces.filter((p) => !inHole(p)) : home.pieces,
    plants: home.plants.map((p) => {
      const at = toRim(p.x, p.y ?? 0);
      return at ? { ...p, x: at.x, y: p.y === undefined ? undefined : p.y + at.dy } : p;
    }),
    starfish: home.starfish?.map((s) => {
      const at = toRim(s.x, s.y);
      return at ? { ...s, x: at.x, y: s.y + at.dy } : s;
    }),
  };
}
