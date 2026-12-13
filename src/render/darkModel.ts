import * as THREE from 'three';
import { envMaterial, type LocalLights } from './localLights';

export interface DarkModel {
  /** The glowing parts' material, shared by the whole model, to brighten and dim. */
  glow: THREE.MeshStandardMaterial | null;
  /** How much light the body gives back: near 0 it melts into the dark, 1 is its full colours. */
  setBody(k: number): void;
}

/**
 * Gives a creature of the dark the environment's lighting: its body only
 * shows where light reaches it, while its glowing parts shine on their own.
 */
export function darkModel(model: THREE.Object3D, lights: LocalLights, body: number): DarkModel {
  const bodies = new Map<THREE.Material, THREE.MeshStandardMaterial>();
  let glow: THREE.MeshStandardMaterial | null = null;
  model.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const m = mesh.material as THREE.MeshStandardMaterial;
    if (m.name === 'Glow') {
      mesh.material = glow ??= m.clone();
      return;
    }
    if (!bodies.has(m)) bodies.set(m, envMaterial(m, lights));
    mesh.material = bodies.get(m)!;
  });
  const setBody = (k: number) => bodies.forEach((m) => m.color.setScalar(k));
  setBody(body);
  return { glow, setBody };
}
