import { floorAt, seabedAt, type Block, type Ceiling, type CollisionWorld, type HeightLine } from '../game/collision';
import type { Rect } from '../game/sparkleField';
import type { Vec2 } from '../game/vec';
import { plantId } from './ids';
import type { RingChain } from './rings';
import type { StarfishSpot } from './starfish';
import type { CoralColour } from '../game/colours';
import { placedCircles, placedFloor, type CoralPiece, type Placement } from './pieces';

export interface PlantSpot {
  x: number;
  /** Height of the plant's base; on the seabed when left out. */
  y?: number;
  /** Turn, radians, for plants on sloping rock. */
  rot?: number;
  scale?: number;
}

/** A zone as data. Later zones are more files of this shape. */
export interface Level {
  name: string;
  /** Where the squid can swim. */
  bounds: Rect;
  /** What the camera may show. */
  cameraBounds: Rect;
  /** Lower ceilings than bounds.maxY, except where the way up is. */
  ceilings: Ceiling[];
  /** A closed way up: a gentle push down starts at `softFrom` (Infinity: none). */
  shaft: { x0: number; x1: number; softFrom: number };
  start: Vec2;
  pieces: Placement[];
  plants: PlantSpot[];
  trails: Vec2[][];
  /** Where dumbo hides; null in zones without a cave. */
  cave: { x: number; y: number; r: number; eyes: Vec2 } | null;
  /** Jellyfish lanterns (Twilight). */
  lanterns?: Vec2[];
  /** Chains of bubble rings to swim through. */
  rings?: RingChain[];
  /** Starfish tucked on rocks and the seabed. */
  starfish?: StarfishSpot[];
  /** Where the firefly groups hover (Twilight). */
  fireflyGroups?: Vec2[];
  /** The nautilus' vertical cruise (Twilight): its x and lowest and highest y. */
  nautilus?: { x: number; y0: number; y1: number } | null;
  /** The garden and the creatures' places (the abyss). */
  abyss?: AbyssSpots;
  /** The assembled world only: where the hole down to the abyss is, and the height (inside the rock) below which the abyss' seabed counts. */
  under?: { hole: { x0: number; x1: number }; below: number };
  /** Solid rock blocks between and around zones (the assembled world). */
  blocks?: Block[];
  /** Spots on the seabed where bubbles rise. */
  bubbleVents: number[];
  /** Where the phantom jelly starts roaming, if the zone has one. */
  jelly: { start: Vec2 } | null;
  /** The whale skeleton (Whale fall): where its seabed origin is, and whether its head points left. */
  skeleton?: SkeletonPlacement | null;
  /** Small fish schools, set dressing (Whale fall). */
  fishSchools?: Vec2[];
  /** Corals that change colour when touched (Sunlit reef). Not solid: the squid brushes past them. */
  corals?: CoralSpot[];
  /** Where the cuttlefish hides among the corals, disguised as a coral of this shape (Sunlit reef). */
  cuttlefish?: { x: number; y: number; piece: CoralPiece } | null;
  /** Where the giant squid's ride sets the squid down (Sunlit reef). */
  landing?: Vec2;
  /** The gap in the surface where the journey ends: its middle, at the surface (Sunlit reef). */
  sunbeam?: Vec2;
}

/** Something in the abyss' garden that lights up and stays lit. */
export interface GardenSpot {
  kind: 'sea-pen' | 'glass-sponge';
  x: number;
  y: number;
  scale: number;
}

/** Where everything that lives in the abyss is. */
export interface AbyssSpots {
  garden: GardenSpot[];
  /** Where the bigfin squid hides (its body; the arms hang far below). */
  bigfin: Vec2;
  /** Where it waits while the squid is in another zone: open water under the hole. */
  wait: Vec2;
  /** The middle of the anglerfish's slow drift. */
  angler: Vec2;
  /** The gulper eel's swim, back and forth. */
  eel: { x0: number; x1: number; y: number };
  /** The sea pig's walk along the seabed. */
  seaPig: { x0: number; x1: number };
  /** The abyss' own water, without the hole. */
  area: Rect;
}

/** A coral in the garden, with the colour it starts in. */
export interface CoralSpot extends Placement {
  piece: CoralPiece;
  colour: CoralColour;
}

export interface SkeletonPlacement {
  x: number;
  y: number;
  mirror: boolean;
}

/** A point in the skeleton's own units (src/levels/skeleton.ts), where it lies in the level. */
export function onSkeleton(s: SkeletonPlacement, p: Vec2): Vec2 {
  return { x: s.x + (s.mirror ? -p.x : p.x), y: s.y + p.y };
}

/** The skeleton as a placed piece, for its colliders. */
export const skeletonPiece = (s: SkeletonPlacement): Placement => ({ piece: 'whale-skeleton', x: s.x, y: s.y, mirror: s.mirror });

export interface BuiltLevel {
  level: Level;
  world: CollisionWorld;
  floor: (x: number, y: number) => number;
  plants: { id: string; x: number; y: number; rot: number; scale: number }[];
}

/** Builds the collision world and resolves plant heights. */
export function buildLevel(level: Level): BuiltLevel {
  // Lanterns are drawn on their own (they bob), but their bells are soft obstacles too.
  const lanternColliders = (level.lanterns ?? []).flatMap((l) => placedCircles({ piece: 'jellyfish-lantern', x: l.x, y: l.y }));
  const skeleton = level.skeleton ? placedCircles(skeletonPiece(level.skeleton)) : [];
  const circles = [...level.pieces.flatMap(placedCircles), ...lanternColliders, ...skeleton];
  const all = level.pieces.map(placedFloor).filter((l): l is HeightLine => l !== null);
  const below = level.under?.below ?? -Infinity;
  const floor = mergeLines(all.filter((l) => l.ys[0] >= below));
  const under = level.under && { line: mergeLines(all.filter((l) => l.ys[0] < below)), ...level.under };
  const world: CollisionWorld = { circles, floor, under, bounds: level.bounds, ceilings: level.ceilings, blocks: level.blocks ?? [] };
  const floorFn = (x: number, y: number) => seabedAt(world, x, y);
  const plants = level.plants.map((p, i) => ({
    id: plantId(i),
    x: p.x,
    y: p.y ?? floorAt(floor, p.x) - 0.05,
    rot: p.rot ?? 0,
    scale: p.scale ?? 1,
  }));
  return { level, world, floor: floorFn, plants };
}

/** Joins seabed segment lines into one line, highest point wins on overlaps. */
export function mergeLines(lines: HeightLine[]): HeightLine {
  const xs = [...new Set(lines.flatMap((l) => l.xs))].sort((a, b) => a - b);
  const ys = xs.map((x) => {
    let best = -Infinity;
    for (const l of lines) if (x >= l.xs[0] && x <= l.xs[l.xs.length - 1]) best = Math.max(best, floorAt(l, x));
    return best;
  });
  return { xs, ys };
}

/** Where drifting sparkles live: the whole zone below its ceiling (and above the seabed). */
export function sparkleBounds(level: Level): Rect {
  const ceiling = level.ceilings.length > 0 ? Math.min(...level.ceilings.map((c) => c.y)) : level.bounds.maxY;
  return { minX: level.bounds.minX, maxX: level.bounds.maxX, minY: 0.5, maxY: ceiling - 1 };
}
