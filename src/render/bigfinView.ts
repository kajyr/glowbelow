import * as THREE from 'three';
import type { Bigfin } from '../game/bigfin';
import type { Vec2 } from '../game/vec';
import { darkModel, type DarkModel } from './darkModel';
import type { LocalLights } from './localLights';
import { part, type Models } from './models';

/** Behind the play plane: it never covers the squid, and passes behind rocks. */
export const BIGFIN_Z = -1.5;
/** How much of the light its body gives back: next to nothing while it hides. */
const HIDDEN = 0.06;
const AWAKE = 0.5;

/**
 * The bigfin squid on screen: in the dark only the tiny lights along its arms
 * show; once woken its body lights up (the light itself comes from
 * game/abyssLight.ts). Its fins beat slowly, its long arms sway out of step
 * and drift aside when the squid swims through them.
 */
export class BigfinView {
  readonly root = new THREE.Group();
  private readonly fins: THREE.Object3D[];
  private readonly eyes: THREE.Object3D[];
  private readonly arms: { arm: THREE.Object3D; hang: THREE.Object3D; x: number; bend: number }[];
  private readonly look: DarkModel;
  private time = 0;
  private lean = 0;

  constructor(models: Models, lights: LocalLights) {
    const model = models['bigfin-squid'].clone(true);
    this.look = darkModel(model, lights, HIDDEN);
    this.root.add(model);
    this.fins = [part(model, 'fin-l'), part(model, 'fin-r')];
    this.eyes = [part(model, 'eye-l'), part(model, 'eye-r')];
    this.arms = [1, 2, 3, 4, 5].map((k) => {
      const arm = part(model, `arm-${k}`);
      const hang = part(model, `hang-${k}`);
      const x = hang.position.x;
      // Each long lower arm hangs from its own elbow.
      arm.attach(hang);
      return { arm, hang, x, bend: 0 };
    });
  }

  update(dt: number, b: Bigfin, squid: Vec2): void {
    this.time += dt;
    const t = this.time;
    const waving = Math.min(1, b.wave * 2) * b.glow;
    this.root.position.set(b.pos.x, b.pos.y + 0.12 * Math.sin(t * 0.9), BIGFIN_Z);
    this.lean += (-b.vel.x * 0.06 - this.lean) * Math.min(1, dt * 2);
    this.root.rotation.z = this.lean;
    // Turned a little toward the squid.
    const look = Math.max(-0.4, Math.min(0.4, (squid.x - b.pos.x) * 0.1));
    this.root.rotation.y += (look * b.glow - this.root.rotation.y) * Math.min(1, dt * 1.5);

    const beat = 0.16 * Math.sin(t * 1.5) + waving * 0.45 * Math.sin(t * 7);
    this.fins[0].rotation.z = -beat;
    this.fins[1].rotation.z = beat;
    // Eyes closed in the dark; they open as it lights up, and blink now and then.
    const open = Math.max(0.1, Math.min(1, b.glow * 2 - 1)) * (t % 4.3 < 0.14 ? 0.15 : 1);
    for (const e of this.eyes) e.scale.y = open;

    this.arms.forEach((a, i) => {
      // The squid in between them: the arms near it swing away from it.
      const dx = b.pos.x + a.x - squid.x;
      const among = squid.y < b.pos.y + 0.5 && squid.y > b.pos.y - 8 && Math.abs(dx) < 1.6;
      const want = among ? (dx >= 0 ? 1 : -1) * 0.22 * (1 - Math.abs(dx) / 1.6) : 0;
      a.bend += (want - a.bend) * Math.min(1, dt * 4);
      a.arm.rotation.z = 0.04 * Math.sin(t * 0.8 + i * 1.3);
      a.hang.rotation.z = 0.06 * Math.sin(t * 0.6 + i * 1.9) - b.vel.x * 0.04 + a.bend - a.arm.rotation.z - this.lean;
    });
    // Tiny lights twinkle in the dark, and shine once it is awake.
    this.look.setBody(HIDDEN + (AWAKE - HIDDEN) * b.glow);
    this.look.glow!.emissiveIntensity = 1 + 0.25 * Math.sin(t * 1.7) + 0.9 * b.glow + 0.8 * waving;
  }
}
