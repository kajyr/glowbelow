import * as THREE from 'three';
import type { Block } from '../game/collision';
import { HOLE_BACK } from './seabedCut';
import { envMaterial, type LocalLights } from './localLights';

/**
 * The solid rock around and between zones, drawn as dark rock walls just
 * behind the play plane, so no view ever shows empty water outside the
 * world. They use the environment material, so pulses and lights reach them
 * like the rocks; Twilight's ledges and wall rocks break up their edges.
 */
export function buildRockFill(blocks: Block[], lights: LocalLights, hole?: { x0: number; x1: number }): THREE.Group {
  const group = new THREE.Group();
  group.name = 'rock-fill';
  const base = new THREE.MeshStandardMaterial({ color: '#262c54', roughness: 0.95, metalness: 0, flatShading: true });
  const material = envMaterial(base, lights);
  material.side = THREE.FrontSide;
  const roofMaterial = envMaterial(new THREE.MeshStandardMaterial({ color: '#232a5c', roughness: 0.95, metalness: 0, flatShading: true }), lights);
  const over = blocks.find((b) => b.front);
  if (hole && over) {
    // The wall at the back of the hole, under the seabed that goes on behind it.
    const wall = { minX: hole.x0 - 1, maxX: hole.x1 + 1, minY: over.minY, maxY: -1 };
    group.add(roof(wall, roofMaterial, HOLE_BACK - 0.1));
  }
  for (const b of blocks) {
    if (b.front) {
      group.add(roof(b, roofMaterial));
      continue;
    }
    const w = b.maxX - b.minX;
    const h = b.maxY - b.minY;
    // A box from well behind the plane to just behind it; a few segments
    // with a little jitter so the face is not perfectly flat.
    const geo = new THREE.BoxGeometry(w, h, 6, Math.max(1, Math.round(w / 4)), Math.max(1, Math.round(h / 4)), 1);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      if (pos.getZ(i) > 0) pos.setZ(i, pos.getZ(i) + Math.sin(pos.getX(i) * 1.7 + pos.getY(i) * 1.3) * 0.35);
    }
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo.toNonIndexed(), material);
    mesh.geometry.computeVertexNormals();
    // Well behind the play plane: the rock columns and ledges along the walls sit in front of it.
    mesh.position.set(b.minX + w / 2, b.minY + h / 2, -5.5);
    group.add(mesh);
  }
  return group;
}

/**
 * The thick rock between home's seabed and the abyss: rough on its front,
 * its underside and the ends that make the hole's walls. Corners only move
 * into the rock, never into the water the squid swims in.
 */
function roof(b: Block, material: THREE.Material, front = 2.4): THREE.Mesh {
  const BACK = -8.5;
  const w = b.maxX - b.minX;
  const h = b.maxY - b.minY;
  const geo = new THREE.BoxGeometry(w, h, front - BACK, Math.round(w / 2.2), 4, 5);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) + b.minX + w / 2;
    const y = pos.getY(i) + b.minY + h / 2;
    const z = pos.getZ(i) + (BACK + front) / 2;
    // The same corner always moves the same way, so the sides stay closed.
    const n = (k: number) => 0.5 + 0.5 * Math.sin(x * 2.3 * k + y * 3.1 + z * 1.9 * k + k * 5);
    const edge = x === b.minX ? 1 : x === b.maxX ? -1 : 0;
    const top = Math.abs(y - b.maxY) < 1e-6;
    pos.setXYZ(i, x + (top ? 0 : edge * 0.6 * n(1)), y + (Math.abs(y - b.minY) < 1e-6 ? 0.5 * n(2) : 0), z - (z > front - 0.01 && !top ? 0.9 * n(3) : 0));
  }
  const flat = geo.toNonIndexed();
  flat.computeVertexNormals();
  return new THREE.Mesh(flat, material);
}
