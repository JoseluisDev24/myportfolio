import * as THREE from "three";

const TUNNEL_DEPTH = 460;
// Casi todas blancas o grises. La azul aparece una de cada 24.
const GRAYS = ["#ffffff", "#e9e7e1", "#b9bcc0", "#8b8f95"];
const BLUE = "#58a6ff";

const vertexShader = /* glsl */ `
  attribute vec3 color;
  attribute float size;
  uniform float travel;
  uniform float viewportHeight;
  uniform float opacity;
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    vec3 p = position;
    p.z = mod(p.z + travel, ${TUNNEL_DEPTH.toFixed(1)}) - 270.0;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    float depth = -view.z;
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp(size * viewportHeight / depth, 1.0, viewportHeight * 0.009);
    vAlpha = opacity * smoothstep(12.0, 60.0, depth) * (1.0 - smoothstep(260.0, 440.0, depth));
    vColor = color;
  }
`;

const fragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vAlpha;

  void main() {
    float radius = length(gl_PointCoord - 0.5) * 2.0;
    gl_FragColor = vec4(vColor, vAlpha * (1.0 - smoothstep(0.5, 1.0, radius)) * 0.7);
    #include <colorspace_fragment>
  }
`;

/** Un túnel de puntos que se repite, así el viaje no termina nunca. */
export function createParticles(count: number) {
  const positions = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  const color = new THREE.Color();

  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 430;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 260;
    positions[i * 3 + 2] = Math.random() * TUNNEL_DEPTH;
    sizes[i] = 0.3 + Math.random() ** 3 * 0.9;
    const tone = i % 24 === 0 ? BLUE : GRAYS[i % GRAYS.length];
    color.set(tone).toArray(colors, i * 3);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));

  const uniforms = { travel: { value: 0 }, viewportHeight: { value: 1 }, opacity: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    depthWrite: false,
  });

  const points = new THREE.Points(geometry, material);
  // La tarjeta gráfica mueve los puntos; Three.js no sabe dónde terminan.
  points.frustumCulled = false;
  points.renderOrder = 20;

  return { points, uniforms };
}
