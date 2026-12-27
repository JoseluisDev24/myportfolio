import * as THREE from "three";
import { addMesh, drawTexture } from "../objects/helpers";
import { createMate } from "../objects/mate";
import { createThermos } from "../objects/thermos";
import { createFader, drawGlow } from "./fade";
import { FIRE_X, FIRE_Z, getHeight } from "./height";

const RING_RADIUS = 3.5;
const STONES = 11;
const LOGS = 5;
const SPARKS = 26;
const FLAME = { width: 8.5, height: 10.5 };
const STUMP = { x: 6.5, z: 2.2, radius: 2.5, height: 2.6 };
const MATE_SCALE = 0.085;
/** Del centro del mate a su base, en sus propias unidades. */
const MATE_BASE = 29;

/** Siempre el mismo valor para cada número, para que el fogón no cambie al recargar. */
const pseudoRandom = (seed: number) => {
  const value = Math.sin(seed * 127.1) * 43758.5453;
  return value - Math.floor(value);
};

/** La llama es una lámina: el shader la recorta y la mueve con ruido que sube. */
function createFlame() {
  const uniforms = { time: { value: 0 }, lit: { value: 0 } };
  const geometry = new THREE.PlaneGeometry(FLAME.width, FLAME.height);
  geometry.translate(0, FLAME.height / 2, 0);
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float time;
      uniform float lit;
      varying vec2 vUv;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }
      float noise(vec2 p) {
        vec2 cell = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(cell), hash(cell + vec2(1.0, 0.0)), f.x),
          mix(hash(cell + vec2(0.0, 1.0)), hash(cell + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        // El ruido se repite cada tanto para que el tiempo no pierda precisión.
        float rise = mod(time, 200.0);
        vec2 p = vec2(vUv.x * 2.0 - 1.0, vUv.y);
        float wide = noise(vec2(p.x * 1.8, p.y * 2.4 - rise * 1.7));
        float fine = noise(vec2(p.x * 5.0 + 7.0, p.y * 5.5 - rise * 3.1));
        float n = wide * 0.65 + fine * 0.35;

        // Más arriba, más se mueve.
        p.x += (wide - 0.5) * 0.7 * p.y;
        float width = 0.6 * pow(1.0 - p.y, 0.8) * (0.6 + 0.4 * smoothstep(0.0, 0.22, p.y)) + 0.001;
        float heat = 1.0 - abs(p.x) / width + (n - 0.5) * 1.3 - p.y * 0.45;
        float shape = smoothstep(0.0, 0.32, heat) * smoothstep(0.0, 0.07, p.y) * (1.0 - smoothstep(0.8, 1.0, p.y));

        vec3 color = mix(vec3(0.75, 0.13, 0.02), vec3(1.0, 0.45, 0.08), smoothstep(0.05, 0.5, heat));
        color = mix(color, vec3(1.0, 0.84, 0.48), smoothstep(0.45, 1.05, heat));
        gl_FragColor = vec4(color, shape * lit * 0.95);
      }
    `,
  });
  return { flame: new THREE.Mesh(geometry, material), uniforms };
}

/** Chispas que suben en espiral y se apagan. */
function createSparks() {
  const seeds = new Float32Array(SPARKS * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = pseudoRandom(i + 40);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));
  const uniforms = { time: { value: 0 }, lit: { value: 0 }, viewportHeight: { value: 1 } };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    vertexShader: /* glsl */ `
      uniform float time;
      uniform float viewportHeight;
      varying float vLight;
      void main() {
        float age = fract(time * (0.12 + position.y * 0.14) + position.x);
        float turn = position.z * 6.2831 + age * 5.0;
        float spread = 0.7 + age * 2.6 * position.y;
        vec3 p = vec3(cos(turn) * spread + age * age * 3.0, 2.5 + age * 15.0, sin(turn) * spread);
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = max(1.5, viewportHeight * 0.42 / -view.z);
        vLight = smoothstep(0.0, 0.1, age) * pow(1.0 - age, 1.5);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float lit;
      varying float vLight;
      void main() {
        float radius = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(1.0, 0.6, 0.22, vLight * lit * (1.0 - smoothstep(0.2, 1.0, radius)));
      }
    `,
  });
  const sparks = new THREE.Points(geometry, material);
  sparks.frustumCulled = false;
  return { sparks, uniforms };
}

/**
 * Un fogón con el mate al lado, donde termina el viaje.
 * `glow` es la luz que recibe el campo: la comparten el pasto y el suelo.
 */
export function createCampfire(glow: { value: number }) {
  const object = new THREE.Group();
  const ground = getHeight(FIRE_X, FIRE_Z);
  object.position.set(FIRE_X, ground, FIRE_Z);

  const stone = new THREE.MeshStandardMaterial({ color: "#74726d", roughness: 0.95, flatShading: true });
  const rock = new THREE.IcosahedronGeometry(0.95, 1);
  for (let i = 0; i < STONES; i++) {
    const angle = (i / STONES) * Math.PI * 2;
    const x = Math.cos(angle) * RING_RADIUS;
    const z = Math.sin(angle) * RING_RADIUS;
    const mesh = addMesh(object, rock, stone, x, getHeight(FIRE_X + x, FIRE_Z + z) - ground + 0.35, z);
    mesh.scale.set(1 + pseudoRandom(i) * 0.3, 0.7 + pseudoRandom(i + 20) * 0.3, 0.85);
    mesh.rotation.set(pseudoRandom(i + 5) * 3, angle, 0);
  }

  // Troncos apoyados entre sí, como una carpa.
  const bark = new THREE.MeshStandardMaterial({ color: "#5a4636", roughness: 0.95 });
  const log = new THREE.CylinderGeometry(0.34, 0.46, 5.4, 9);
  for (let i = 0; i < LOGS; i++) {
    const lean = new THREE.Group();
    lean.rotation.y = (i / LOGS) * Math.PI * 2 + 0.5;
    addMesh(lean, log, bark, 1.25, 1.9, 0).rotation.z = 0.62;
    object.add(lean);
  }
  const embers = new THREE.MeshBasicMaterial({ color: "#d1420e", toneMapped: false });
  addMesh(object, new THREE.SphereGeometry(1.9, 20, 10), embers, 0, -0.1).scale.y = 0.35;

  const stumpY = getHeight(FIRE_X + STUMP.x, FIRE_Z + STUMP.z) - ground;
  const cut = new THREE.MeshStandardMaterial({ color: "#a98d68", roughness: 0.85 });
  addMesh(
    object,
    new THREE.CylinderGeometry(STUMP.radius, STUMP.radius * 1.12, STUMP.height + 1, 28),
    [bark, cut, bark],
    STUMP.x,
    stumpY + STUMP.height / 2 - 0.5,
    STUMP.z
  );
  const top = stumpY + STUMP.height;
  const mate = createMate().object;
  mate.scale.setScalar(MATE_SCALE);
  mate.position.set(STUMP.x - 0.95, top + MATE_BASE * MATE_SCALE, STUMP.z + 0.5);
  mate.rotation.y = 0.35;
  const thermos = createThermos().object;
  thermos.position.set(STUMP.x + 1.35, top, STUMP.z - 0.5);
  object.add(mate, thermos);

  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: drawTexture(128, 128, drawGlow),
      color: "#ff9a4a",
      transparent: true,
      opacity: 0.4,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.setScalar(26);
  halo.position.y = 4;
  object.add(halo);

  const { fade, textures } = createFader(object);
  const { flame, uniforms: flameUniforms } = createFlame();
  flame.position.y = 0.2;
  const { sparks, uniforms: sparkUniforms } = createSparks();
  object.add(flame, sparks);

  // Siempre presente en la escena, por el mismo motivo que la del farol.
  const light = new THREE.PointLight("#ff9d52", 0, 60, 1.5);
  light.position.set(FIRE_X, ground + 5, FIRE_Z + 4.5);

  function update(seconds: number, arrival: number) {
    const lit = THREE.MathUtils.smoothstep(arrival, 0.3, 0.65);
    object.visible = lit > 0.001;
    // Tres ondas de distinto ritmo: juntas no se notan como repetición.
    const flicker =
      1 + Math.sin(seconds * 6.1) * 0.05 + Math.sin(seconds * 9.7 + 1) * 0.04 + Math.sin(seconds * 2.3) * 0.05;
    glow.value = lit * flicker;
    light.intensity = lit * 210 * flicker;
    if (!object.visible) return;
    fade(lit);
    flameUniforms.time.value = seconds;
    flameUniforms.lit.value = lit;
    sparkUniforms.time.value = seconds;
    sparkUniforms.lit.value = lit;
  }

  return { object, light, textures, viewportHeight: sparkUniforms.viewportHeight, update };
}
