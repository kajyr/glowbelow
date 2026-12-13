import * as THREE from 'three';
import { describe, expect, test } from 'vitest';
import { cutOut, HOLE_BACK } from './seabedCut';

describe('cutting the hole out of the seabed', () => {
  // A flat sheet, 12 wide and 8 deep, like a seabed piece.
  const sheet = () => {
    const g = new THREE.PlaneGeometry(12, 8, 5, 4).rotateX(-Math.PI / 2).toNonIndexed();
    g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count * 3).fill(0.5), 3));
    return g;
  };
  const corners = (g: THREE.BufferGeometry) => {
    const p = g.getAttribute('position');
    return Array.from({ length: p.count }, (_v, i) => [p.getX(i), p.getY(i), p.getZ(i)]);
  };
  /** Area of the flat part, leaving out the rim going down. */
  const area = (g: THREE.BufferGeometry) => {
    const c = corners(g);
    let sum = 0;
    for (let i = 0; i < c.length; i += 3) if (c.slice(i, i + 3).every((q) => Math.abs(q[1]) < 1e-6)) sum += Math.abs((c[i + 1][0] - c[i][0]) * (c[i + 2][2] - c[i][2]) - (c[i + 2][0] - c[i][0]) * (c[i + 1][2] - c[i][2])) / 2;
    return sum;
  };

  test('exactly the hole is gone, also from a mirrored piece; the seabed behind it stays', () => {
    for (const mirror of [1, -1]) {
      const m = new THREE.Matrix4().makeTranslation(20, 0, 0).scale(new THREE.Vector3(mirror, 1, 1));
      const g = cutOut(sheet(), m, 17.3, 22.9);
      expect(area(g)).toBeCloseTo(12 * 8 - 5.6 * (4 - HOLE_BACK), 3);
      for (const [x, , z] of corners(g)) expect(x <= 17.3 + 1e-5 || x >= 22.9 - 1e-5 || z <= HOLE_BACK + 1e-5).toBe(true);
    }
  });

  test('its edges go down into the rock', () => {
    const g = cutOut(sheet(), new THREE.Matrix4(), -2, 2);
    const low = corners(g).filter((c) => c[1] < -1);
    expect(low.some((c) => c[0] === -2)).toBe(true);
    expect(low.some((c) => c[0] === 2)).toBe(true);
    expect(low.some((c) => Math.abs(c[2] - HOLE_BACK) < 1e-5)).toBe(true);
  });
});
