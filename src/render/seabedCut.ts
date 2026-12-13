import * as THREE from 'three';

/** How far behind the play plane the hole reaches; the seabed behind it stays whole. */
export const HOLE_BACK = -3.3;
/** The cut edges go down this far, into the rock under the seabed. */
const SKIRT = -1.6;

/** A corner of a triangle: its position, normal and colour. */
interface Corner {
  p: number[];
  n: number[];
  c: number[];
}

/** The part of a polygon on one side of a plane across an axis (0 x, 2 z); corners on the plane are kept exactly. */
function clip(poly: Corner[], axis: 0 | 2, edge: number, side: 1 | -1): Corner[] {
  const inside = (c: Corner) => (c.p[axis] - edge) * side >= 0;
  const out: Corner[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (edge - a.p[axis]) / (b.p[axis] - a.p[axis]);
      const mix = (u: number[], v: number[]) => u.map((x, k) => x + (v[k] - x) * t);
      const cut = { p: mix(a.p, b.p), n: mix(a.n, b.n), c: mix(a.c, b.c) };
      cut.p[axis] = edge;
      out.push(cut);
    }
  });
  return out;
}

/**
 * A copy of a seabed piece with the hole down to the abyss cut out of it:
 * between `x0` and `x1`, from the front back to `HOLE_BACK`. The cut edges
 * get a rim going down into the rock, so no gap shows. `matrix` places the
 * piece in the world first.
 */
export function cutOut(geometry: THREE.BufferGeometry, matrix: THREE.Matrix4, x0: number, x1: number): THREE.BufferGeometry {
  const placed = (geometry.index ? geometry.toNonIndexed() : geometry.clone()).applyMatrix4(matrix);
  // A mirrored piece turns its triangles inside out: swap two corners back.
  const order = matrix.determinant() < 0 ? [0, 2, 1] : [0, 1, 2];
  const read = (name: string, i: number) => {
    const a = placed.getAttribute(name);
    return [a.getX(i), a.getY(i), a.getZ(i)];
  };
  const out: Corner[] = [];
  const fan = (poly: Corner[]) => {
    for (let i = 1; i + 1 < poly.length; i++) out.push(poly[0], poly[i], poly[i + 1]);
  };
  /** Adds what is left of a triangle and, along the cut, the rim facing into the hole. */
  const keep = (poly: Corner[], axis: 0 | 2, edge: number, n: number[]) => {
    fan(poly);
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length];
      if (a.p[axis] !== edge || b.p[axis] !== edge || Math.min(a.p[1], b.p[1]) <= SKIRT) return;
      const rim = (c: Corner, y: number): Corner => ({ p: [c.p[0], y, c.p[2]], n, c: c.c.map((v) => v * 0.6) });
      fan([rim(b, b.p[1]), rim(a, a.p[1]), rim(a, SKIRT), rim(b, SKIRT)]);
    });
  };
  for (let i = 0; i < placed.getAttribute('position').count; i += 3) {
    const tri = order.map((o) => ({ p: read('position', i + o), n: read('normal', i + o), c: read('color', i + o) }));
    keep(clip(tri, 0, x0, -1), 0, x0, [1, 0, 0]);
    keep(clip(tri, 0, x1, 1), 0, x1, [-1, 0, 0]);
    keep(clip(clip(clip(tri, 0, x0, 1), 0, x1, -1), 2, HOLE_BACK, -1), 2, HOLE_BACK, [0, 0, 1]);
  }
  const g = new THREE.BufferGeometry();
  for (const [name, key] of [['position', 'p'], ['normal', 'n'], ['color', 'c']] as const) g.setAttribute(name, new THREE.Float32BufferAttribute(out.flatMap((c) => c[key]), 3));
  return g;
}
