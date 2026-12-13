import * as THREE from 'three';

/**
 * The water lit up around the squid and its friends in the abyss: a soft,
 * limited glow behind the play plane, so each circle of light can be seen in
 * open water too, not only on the rocks it falls on.
 */
export class LightHalos {
  readonly group = new THREE.Group();
  private readonly discs: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>[] = [];
  private used = 0;

  begin(): void {
    this.used = 0;
  }

  add(x: number, y: number, radius: number, color: THREE.Color, strength: number): void {
    if (strength <= 0.001) return;
    const disc = (this.discs[this.used++] ??= this.make());
    disc.visible = true;
    disc.position.set(x, y, -2.8);
    disc.scale.setScalar(radius * 2);
    disc.material.uniforms.uColor.value.copy(color);
    disc.material.uniforms.uStrength.value = strength;
  }

  end(): void {
    for (let i = this.used; i < this.discs.length; i++) this.discs[i].visible = false;
  }

  private make(): THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial> {
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: new THREE.Color() }, uStrength: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: `
        varying vec2 vUv;
        uniform vec3 uColor;
        uniform float uStrength;
        void main() {
          float d = length(vUv - 0.5) * 2.0;
          float f = max(0.0, 1.0 - d * d);
          f *= f;
          // A touch of noise keeps the very dark gradient from showing bands.
          float grain = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
          float a = max(0.0, f * (uStrength + grain * 0.02));
          gl_FragColor = vec4(uColor * a, 1.0);
        }`,
    });
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    this.group.add(disc);
    return disc;
  }
}
