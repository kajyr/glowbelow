import * as THREE from 'three';
import type { AbyssCreature } from '../game/abyssCreatures';
import { TUNING } from '../game/tuning';
import { darkModel, type DarkModel } from './darkModel';
import type { LocalLights } from './localLights';
import { part, type Models } from './models';

const LAMP_LIGHT = new THREE.Color('#ffc862');
const EEL_LIGHT = new THREE.Color('#ff8ccb');
/** A little behind the play plane: the squid passes in front of them. */
const Z = -0.7;

const smooth = THREE.MathUtils.smoothstep;

interface Animal {
  creature: AbyssCreature;
  root: THREE.Group;
  yaw: number;
  update(dt: number, t: number, lights: LocalLights): void;
}

/**
 * The anglerfish, the sea pig and the gulper eel. Their bodies take the
 * abyss' darkness, so they show only where light reaches; the anglerfish's
 * lamp and the eel's tail tip shine on their own. What each does when a glow
 * reaches it lives here: light up and blink, hop, puff up like a balloon.
 */
export class AbyssCreaturesView {
  readonly group = new THREE.Group();
  private readonly animals: Animal[];
  private time = 0;

  constructor(models: Models, creatures: AbyssCreature[], lights: LocalLights) {
    this.animals = creatures.map((c) => {
      const model = models[c.name].clone(true);
      const look = darkModel(model, lights, 0.45);
      const root = new THREE.Group();
      root.add(model);
      this.group.add(root);
      const make = { anglerfish: this.anglerfish, 'sea-pig': this.seaPig, 'gulper-eel': this.gulperEel }[c.name];
      return { creature: c, root, yaw: 0, update: make(c, model, look) };
    });
  }

  update(dt: number, lights: LocalLights): void {
    this.time += dt;
    for (const a of this.animals) {
      a.root.position.set(a.creature.pos.x, a.creature.pos.y, Z);
      a.update(dt, this.time, lights);
    }
  }

  /** Faces the camera; reached by a glow it lights up, smiles and blinks shyly, then fades back into the dark. */
  private anglerfish = (c: AbyssCreature, model: THREE.Object3D, look: DarkModel): Animal['update'] => {
    const eyes = [part(model, 'eye-l'), part(model, 'eye-r')];
    const fins = [part(model, 'fin-l'), part(model, 'fin-r')];
    const tail = part(model, 'tail');
    const lamp = part(model, 'lamp');
    const A = TUNING.abyss.angler;
    const at = new THREE.Vector3();
    return (dt, t, lights) => {
      const r = c.reacting;
      const lit = r === null ? 0 : smooth(r, 0, 0.6) * (1 - smooth(r, c.surprise - 1.6, c.surprise));
      const yaw = c.facing * 0.5 * (1 - lit);
      model.rotation.y += (yaw - model.rotation.y) * Math.min(1, dt * 1.5);
      model.position.y = 0.08 * Math.sin(t * 1.1);
      fins[0].rotation.z = -0.25 * Math.sin(t * 2.4);
      fins[1].rotation.z = 0.25 * Math.sin(t * 2.4);
      tail.rotation.y = 0.35 * Math.sin(t * 2);
      lamp.rotation.z = 0.08 * Math.sin(t * 0.9);
      // Two shy, slow blinks while it is lit; a quick one now and then.
      const shy = r !== null && ((r > 1 && r < 1.35) || (r > 1.7 && r < 2.05));
      for (const e of eyes) e.scale.y = shy || t % 3.9 < 0.13 ? 0.12 : 1;
      // Away from light only its lamp shows.
      look.setBody(0.12 + 0.4 * lit);
      look.glow!.emissiveIntensity = 1.2 + 0.15 * Math.sin(t * 2.2) + 1.1 * lit;
      model.updateWorldMatrix(true, true);
      lamp.localToWorld(at.set(0.16, 0.45, 0.8));
      lights.add(at.x, at.y, at.z, A.lampRadius + 2.6 * lit, LAMP_LIGHT, 0.5 + 1.3 * lit);
    };
  };

  /** Plods along on alternate legs; reached by a glow it wiggles its feelers and gives a small hop. */
  private seaPig = (c: AbyssCreature, model: THREE.Object3D): Animal['update'] => {
    const legs = [part(model, 'legs-a'), part(model, 'legs-b')];
    const up = part(model, 'feelers-up');
    const mouth = part(model, 'feelers');
    // Modelled facing right, side on.
    let turn = c.facing;
    return (dt, t) => {
      turn += (c.facing - turn) * Math.min(1, dt * 2);
      model.rotation.y = -0.25 + (Math.PI * (1 - turn)) / 2;
      const r = c.reacting;
      const k = r === null ? 0 : r / c.surprise;
      // Wiggle first, then the hop.
      const hop = k > 0.4 && k < 0.8 ? Math.sin(((k - 0.4) / 0.4) * Math.PI) : 0;
      const squash = k > 0.8 ? 0.12 * Math.sin(((k - 0.8) / 0.2) * Math.PI) : 0;
      model.position.y = 0.45 * hop;
      model.scale.set(1 + squash, 1 - squash, 1 + squash);
      const step = r === null ? 0.35 * Math.sin(t * 3) : 0.3 * hop;
      legs[0].rotation.z = step;
      legs[1].rotation.z = -step;
      up.rotation.z = 0.06 * Math.sin(t * 1.3) + (r === null ? 0 : 0.3 * (1 - k) * Math.sin(t * 22));
      mouth.rotation.z = 0.15 * Math.sin(t * 2.1);
    };
  };

  /** Ripples along; reached by a glow its throat puffs up into a round balloon, holds, and deflates. */
  private gulperEel = (c: AbyssCreature, model: THREE.Object3D, look: DarkModel): Animal['update'] => {
    const pouch = part(model, 'pouch');
    const head = part(model, 'head');
    const tail = [1, 2, 3, 4].map((i) => part(model, `tail-${i}`));
    tail.forEach((s, i) => i > 0 && tail[i - 1].attach(s));
    let turn = c.facing;
    const at = new THREE.Vector3();
    return (dt, t, lights) => {
      turn += (c.facing - turn) * Math.min(1, dt * 1.6);
      model.rotation.y = -0.2 + (Math.PI * (1 - turn)) / 2;
      const r = c.reacting;
      // Up over a second, a held breath, then out with a wobble.
      const puff = r === null ? 0 : smooth(r, 0, 1) * (1 - smooth(r, 2, c.surprise));
      const wobble = r !== null && r > 2 ? 0.08 * Math.sin(t * 34) * puff : 0;
      pouch.scale.set(1 + 1.5 * puff + wobble, 1 + 2.5 * puff - wobble, 1 + 2.4 * puff + wobble);
      head.scale.setScalar(1 + 0.18 * puff);
      tail.forEach((s, i) => (s.rotation.z = (0.1 + 0.05 * i) * Math.sin(t * 2.2 - i * 0.9) * (1 - 0.6 * puff)));
      look.glow!.emissiveIntensity = 1.1 + 0.3 * Math.sin(t * 3) + puff;
      model.updateWorldMatrix(true, true);
      tail[3].localToWorld(at.set(-0.65, 0, 0));
      lights.add(at.x, at.y, at.z + 0.5, 1.3, EEL_LIGHT, 0.4);
    };
  };
}
