import * as THREE from 'three';
import { FullScreenQuad } from 'three/examples/jsm/postprocessing/Pass.js';

const VERTEX = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }';

/** Keeps only what is brighter than the threshold, and shrinks to a quarter: four taps between texels cover all 16 under a pixel, so small stars do not flicker. */
const BRIGHT = `
  varying vec2 vUv;
  uniform sampler2D tInput;
  uniform vec2 uTexel;
  uniform float uThreshold;
  vec3 tap( vec2 o ) {
    vec3 c = min( texture2D( tInput, vUv + o * uTexel ).rgb, vec3( 8.0 ) );
    float luma = dot( c, vec3( 0.299, 0.587, 0.114 ) );
    return c * smoothstep( uThreshold, uThreshold + 0.05, luma );
  }
  void main() {
    gl_FragColor = vec4( ( tap( vec2( -1.0, -1.0 ) ) + tap( vec2( 1.0, -1.0 ) ) + tap( vec2( -1.0, 1.0 ) ) + tap( vec2( 1.0, 1.0 ) ) ) * 0.25, 1.0 );
  }`;

/** Dual-filter blur, going down to half the size. */
const DOWN = `
  varying vec2 vUv;
  uniform sampler2D tInput;
  uniform vec2 uTexel;
  void main() {
    vec3 c = texture2D( tInput, vUv ).rgb * 4.0;
    c += texture2D( tInput, vUv + vec2( -1.0, -1.0 ) * uTexel ).rgb;
    c += texture2D( tInput, vUv + vec2( 1.0, -1.0 ) * uTexel ).rgb;
    c += texture2D( tInput, vUv + vec2( -1.0, 1.0 ) * uTexel ).rgb;
    c += texture2D( tInput, vUv + vec2( 1.0, 1.0 ) * uTexel ).rgb;
    gl_FragColor = vec4( c / 8.0, 1.0 );
  }`;

/** Dual-filter blur, going up to twice the size, plus the sharper level of that size. */
const UP = `
  varying vec2 vUv;
  uniform sampler2D tInput;
  uniform sampler2D tSharper;
  uniform vec2 uTexel;
  uniform float uSharper;
  void main() {
    vec2 t = uTexel;
    vec3 c = texture2D( tInput, vUv + vec2( -t.x, 0.0 ) ).rgb + texture2D( tInput, vUv + vec2( t.x, 0.0 ) ).rgb;
    c += texture2D( tInput, vUv + vec2( 0.0, -t.y ) ).rgb + texture2D( tInput, vUv + vec2( 0.0, t.y ) ).rgb;
    c += 2.0 * ( texture2D( tInput, vUv + vec2( -0.5, -0.5 ) * t ).rgb + texture2D( tInput, vUv + vec2( 0.5, -0.5 ) * t ).rgb );
    c += 2.0 * ( texture2D( tInput, vUv + vec2( -0.5, 0.5 ) * t ).rgb + texture2D( tInput, vUv + vec2( 0.5, 0.5 ) * t ).rgb );
    gl_FragColor = vec4( c / 12.0 + uSharper * texture2D( tSharper, vUv ).rgb, 1.0 );
  }`;

/** The scene plus its halo, straight to the screen with the renderer's tone mapping and colour space. */
const OUTPUT = `
  varying vec2 vUv;
  uniform sampler2D tScene;
  uniform sampler2D tGlow;
  uniform float uStrength;
  void main() {
    gl_FragColor = vec4( texture2D( tScene, vUv ).rgb + uStrength * texture2D( tGlow, vUv ).rgb, 1.0 );
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }`;

const shader = (fragmentShader: string, uniforms: Record<string, THREE.IUniform>, output = false) =>
  new THREE.ShaderMaterial({ vertexShader: VERTEX, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: output });

const target = (depthBuffer = false) => new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, depthBuffer });

/**
 * The soft glow around bright things, made for tablets: seven draws a
 * frame, only two of them full size (the scene and the output). The bright
 * parts shrink to a quarter, an eighth and a sixteenth and are blurred on the
 * way down and up again; the output adds them to the scene in the same draw
 * that puts it on the screen.
 */
export class GlowPass {
  /** How bright something must be to glow. */
  threshold = 0.8;
  strength = 0.8;

  private readonly scene = target(true);
  private readonly quarter = target();
  private readonly eighth = target();
  private readonly sixteenth = target();
  private readonly eighthUp = target();
  private readonly quarterUp = target();
  private readonly bright = shader(BRIGHT, { tInput: { value: this.scene.texture }, uTexel: { value: new THREE.Vector2() }, uThreshold: { value: 0 } });
  private readonly down = shader(DOWN, { tInput: { value: null }, uTexel: { value: new THREE.Vector2() } });
  private readonly up = shader(UP, { tInput: { value: null }, tSharper: { value: null }, uTexel: { value: new THREE.Vector2() }, uSharper: { value: 0.65 } });
  private readonly output = shader(OUTPUT, { tScene: { value: this.scene.texture }, tGlow: { value: this.quarterUp.texture }, uStrength: { value: 0 } }, true);
  private readonly quad = new FullScreenQuad();

  /** Size in device pixels. */
  setSize(w: number, h: number): void {
    const at = (t: THREE.WebGLRenderTarget, k: number) => t.setSize(Math.max(1, Math.round(w / k)), Math.max(1, Math.round(h / k)));
    at(this.scene, 1);
    at(this.quarter, 4);
    at(this.quarterUp, 4);
    at(this.eighth, 8);
    at(this.eighthUp, 8);
    at(this.sixteenth, 16);
  }

  /** Draws the scene with its glow to the screen. */
  render(renderer: THREE.WebGLRenderer, scene: THREE.Scene, camera: THREE.Camera): void {
    renderer.setRenderTarget(this.scene);
    renderer.render(scene, camera);
    this.bright.uniforms.uThreshold.value = this.threshold;
    this.draw(renderer, this.bright, this.scene, this.quarter);
    this.draw(renderer, this.down, this.quarter, this.eighth);
    this.draw(renderer, this.down, this.eighth, this.sixteenth);
    this.draw(renderer, this.up, this.sixteenth, this.eighthUp, this.eighth);
    this.draw(renderer, this.up, this.eighthUp, this.quarterUp, this.quarter);
    this.output.uniforms.uStrength.value = this.strength;
    this.quad.material = this.output;
    renderer.setRenderTarget(null);
    this.quad.render(renderer);
  }

  private draw(renderer: THREE.WebGLRenderer, material: THREE.ShaderMaterial, from: THREE.WebGLRenderTarget, to: THREE.WebGLRenderTarget, sharper?: THREE.WebGLRenderTarget) {
    material.uniforms.tInput.value = from.texture;
    material.uniforms.uTexel.value.set(1 / from.width, 1 / from.height);
    if (sharper) material.uniforms.tSharper.value = sharper.texture;
    this.quad.material = material;
    renderer.setRenderTarget(to);
    this.quad.render(renderer);
  }
}
