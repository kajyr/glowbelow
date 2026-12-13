import * as THREE from 'three';
import type { Placement, PieceName } from '../levels/pieces';
import { instanceModel, placementMatrix } from './instancing';
import { cutOut, HOLE_BACK } from './seabedCut';
import { envMaterial, type LocalLights } from './localLights';
import { modelParts, type ModelPart, type Models } from './models';

/**
 * Places the zone's rocks, seabed, arch and cave from the level data. Each
 * model is loaded once; repeats are drawn with instancing. Seabed pieces of
 * home that cross the hole to the abyss are cut open there.
 */
export function buildWorld(models: Models, pieces: Placement[], lights: LocalLights, hole?: { x0: number; x1: number }): THREE.Group {
  const group = new THREE.Group();
  group.name = 'world';
  const byPiece = new Map<PieceName, THREE.Matrix4[]>();
  const cut: Placement[] = [];
  for (const p of pieces) {
    if (hole && p.piece.startsWith('seabed-') && p.y === 0 && p.x + 6 > hole.x0 && p.x - 6 < hole.x1) {
      cut.push(p);
      continue;
    }
    const list = byPiece.get(p.piece) ?? [];
    let z = p.z ?? 0;
    // Background rocks standing where the hole is move back onto the seabed behind it.
    const size = p.scale ?? 1;
    if (hole && p.decor && p.y > -0.3 && p.y < 1.5 && p.x + 1.7 * size > hole.x0 && p.x - 1.7 * size < hole.x1) z = Math.min(z, HOLE_BACK - 1.2 * size);
    list.push(placementMatrix(p.x, p.y, z, p.rot ?? 0, p.scale ?? 1, p.mirror ?? false));
    byPiece.set(p.piece, list);
  }
  const materials = new Map<THREE.Material, THREE.Material>();
  const dark = (part: ModelPart): THREE.Material => {
    if (part.glow) return part.material;
    let m = materials.get(part.material);
    if (!m) {
      m = envMaterial(part.material, lights);
      materials.set(part.material, m);
    }
    return m;
  };
  for (const p of cut) {
    for (const part of modelParts(models[p.piece])) {
      const matrix = placementMatrix(p.x, p.y, p.z ?? 0, p.rot ?? 0, p.scale ?? 1, p.mirror ?? false).multiply(part.matrix);
      const mesh = new THREE.Mesh(cutOut(part.geometry, matrix, hole!.x0, hole!.x1), dark(part));
      mesh.name = p.piece;
      group.add(mesh);
    }
  }
  for (const [piece, matrices] of byPiece) {
    const meshes = instanceModel(modelParts(models[piece]), matrices, dark);
    meshes.forEach((m) => {
      m.name = piece;
      group.add(m);
    });
  }
  return group;
}
