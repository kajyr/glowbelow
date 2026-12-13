import * as THREE from 'three';
import { GlowPass } from './glowPass';

/** World units visible from the bottom to the top of the screen at the play plane. */
export const VIEW_HEIGHT = 11;
const FOV = 35;
export const CAMERA_DISTANCE = VIEW_HEIGHT / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
export const WATER = new THREE.Color('#041233');

/**
 * Renderer, scene, side-on camera, the model viewer's three lights, fog and
 * soft glow. Sizes itself to its container (not the screen), so it works inside
 * an iframe.
 */
export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 16 / 9, 0.5, 500);
  private readonly glow = new GlowPass();
  /** Whether the soft glow is drawn (see game/glowFallback.ts for who decides). */
  glowOn = true;
  width = 1;
  height = 1;
  /** Called after every resize with the new size in CSS pixels. */
  onResize: (w: number, h: number) => void = () => {};

  constructor(private readonly container: HTMLElement) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.domElement.className = 'stage';
    container.appendChild(this.renderer.domElement);

    this.scene.background = WATER;
    this.scene.fog = new THREE.Fog(WATER, CAMERA_DISTANCE + 1, CAMERA_DISTANCE + 22);

    // Same lights as tools/viewer.html.
    this.scene.add(new THREE.HemisphereLight('#cfe6ff', '#3a4a80', 2.4));
    const key = new THREE.DirectionalLight('#ffffff', 3.0);
    key.position.set(-4, 6, 8);
    this.scene.add(key);
    const fill = new THREE.DirectionalLight('#ffd9c2', 1.6);
    fill.position.set(0, -6, 5);
    this.scene.add(fill);

    this.camera.position.set(0, 0, CAMERA_DISTANCE);

    new ResizeObserver(() => this.resize()).observe(container);
    this.resize();
  }

  /**
   * How bright the water around the camera is (0 dark … 1 the sunlit reef):
   * bright water would glow, so the glow only catches brighter things there.
   */
  setBrightWater(amount: number): void {
    const k = Math.min(1, Math.max(0, amount));
    this.glow.threshold = 0.8 + 0.15 * k;
    this.glow.strength = 0.8 - 0.35 * k;
  }

  /** How deep in the abyss the camera is (0 … 1): the fog comes closer, so far rocks sink into the dark. */
  setDeep(amount: number): void {
    const fog = this.scene.fog as THREE.Fog | null;
    if (fog) fog.far = CAMERA_DISTANCE + 22 - 8 * amount;
  }

  resize(): void {
    const w = Math.max(1, this.container.clientWidth);
    const h = Math.max(1, this.container.clientHeight);
    this.width = w;
    this.height = h;
    this.renderer.setSize(w, h);
    const size = this.renderer.getDrawingBufferSize(new THREE.Vector2());
    this.glow.setSize(size.x, size.y);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.onResize(w, h);
  }

  /** Half the visible width and height at the play plane. */
  get halfView(): { w: number; h: number } {
    return { w: (VIEW_HEIGHT / 2) * this.camera.aspect, h: VIEW_HEIGHT / 2 };
  }

  /** Screen position (CSS pixels) of a world point. */
  toScreen(p: THREE.Vector3): { x: number; y: number } {
    const v = p.clone().project(this.camera);
    return { x: ((v.x + 1) / 2) * this.width, y: ((1 - v.y) / 2) * this.height };
  }

  /** World point on the play plane under a screen position (CSS pixels). */
  toWorld(sx: number, sy: number): { x: number; y: number } {
    const ndc = new THREE.Vector3((sx / this.width) * 2 - 1, 1 - (sy / this.height) * 2, 0.5);
    ndc.unproject(this.camera);
    const dir = ndc.sub(this.camera.position).normalize();
    const t = -this.camera.position.z / dir.z;
    return { x: this.camera.position.x + dir.x * t, y: this.camera.position.y + dir.y * t };
  }

  render(): void {
    if (this.glowOn) this.glow.render(this.renderer, this.scene, this.camera);
    else this.renderer.render(this.scene, this.camera);
  }
}
