import * as THREE from "three";

const RADIUS = 800;
const { degToRad } = THREE.MathUtils;

// Ascensión recta (horas), declinación (grados) y magnitud de cada estrella.
// Cuanto menor es la magnitud, más brilla.
const SOUTHERN_CROSS = [
  { hours: 12.443, degrees: -63.1, magnitude: 0.8 }, // Acrux
  { hours: 12.795, degrees: -59.69, magnitude: 1.25 }, // Mimosa
  { hours: 12.519, degrees: -57.11, magnitude: 1.6 }, // Gacrux
  { hours: 12.252, degrees: -58.75, magnitude: 2.8 }, // Imai
  { hours: 12.356, degrees: -60.4, magnitude: 3.6 }, // Ginan
  { hours: 14.66, degrees: -60.83, magnitude: -0.3 }, // Alfa Centauri
  { hours: 14.064, degrees: -60.37, magnitude: 0.6 }, // Hadar
];
const CROSS_CENTER = { hours: 12.5, degrees: -60 };

const toDirection = (azimuth: number, elevation: number) =>
  new THREE.Vector3(
    Math.sin(degToRad(azimuth)) * Math.cos(degToRad(elevation)),
    Math.sin(degToRad(elevation)),
    -Math.cos(degToRad(azimuth)) * Math.cos(degToRad(elevation))
  );

// La Vía Láctea cruza el cielo en diagonal.
const BAND_NORMAL = new THREE.Vector3(0.42, 0.86, 0.3).normalize();

// `spread`: grados de cielo que se llenan, de izquierda a derecha.
const WIDE_SKY = { count: 2600, spread: 100, scale: 1, glow: 1 };
// El celular ve una franja angosta: más estrellas en menos cielo, y más chicas
// para que se sientan lejos.
const NARROW_SKY = { count: 4800, spread: 70, scale: 0.85, glow: 1.3 };

interface Star {
  direction: THREE.Vector3;
  size: number;
  light: number;
}

function createStars(stars: Star[], uniforms: Record<string, THREE.IUniform>) {
  const positions = new Float32Array(stars.length * 3);
  const looks = new Float32Array(stars.length * 3);
  stars.forEach(({ direction, size, light }, i) => {
    direction.clone().multiplyScalar(RADIUS).toArray(positions, i * 3);
    looks.set([size, light, Math.random()], i * 3);
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("look", new THREE.BufferAttribute(looks, 3));

  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      attribute vec3 look;
      uniform float time;
      uniform float viewportHeight;
      varying float vLight;
      varying float vTone;

      void main() {
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        gl_PointSize = max(1.2, look.x * viewportHeight / 1000.0);
        float twinkle = 0.85 + 0.15 * sin(time * (0.6 + look.z * 1.6) + look.z * 60.0);
        vLight = look.y * twinkle;
        vTone = look.z;
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLight;
      varying float vTone;
      void main() {
        float radius = length(gl_PointCoord - 0.5) * 2.0;
        vec3 color = mix(vec3(0.8, 0.86, 0.95), vec3(0.95, 0.93, 0.88), step(0.35, vTone));
        gl_FragColor = vec4(color, vLight * (1.0 - smoothstep(0.3, 1.0, radius)));
      }
    `,
  });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  return points;
}

function createBackgroundStars({ count, spread, scale, glow }: typeof WIDE_SKY): Star[] {
  const stars: Star[] = [];
  while (stars.length < count) {
    const direction = toDirection((Math.random() - 0.5) * spread, Math.random() * 40 - 2);
    const toBand = Math.abs(direction.dot(BAND_NORMAL));
    // Cerca de la Vía Láctea entran casi todas; lejos, una de cada tres.
    if (Math.random() > 0.3 + 0.7 * Math.exp(-((toBand / 0.13) ** 2))) continue;
    const magnitude = Math.random() ** 5;
    stars.push({ direction, size: (1.8 + magnitude * 2.6) * scale, light: Math.min(1, (0.32 + Math.random() * 0.35 + magnitude * 0.33) * glow) });
  }
  return stars;
}

const createCrossStars = (): Star[] =>
  SOUTHERN_CROSS.map(({ hours, degrees, magnitude }) => ({
    // Mirando al sur, el este queda a la izquierda.
    direction: toDirection(
      -(hours - CROSS_CENTER.hours) * 15 * Math.cos(degToRad(degrees)),
      degrees - CROSS_CENTER.degrees
    ),
    size: 9.5 - magnitude * 1.2,
    light: 1 - magnitude * 0.09,
  }));

export function createSky(isMobile: boolean) {
  const uniforms = { time: { value: 0 }, viewportHeight: { value: 1 } };

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(RADIUS + 40, 48, 32),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: { bandNormal: { value: BAND_NORMAL } },
      vertexShader: /* glsl */ `
        varying vec3 vDirection;
        void main() {
          vDirection = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 bandNormal;
        varying vec3 vDirection;

        float hash(vec3 p) {
          return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453);
        }
        float noise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
            mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
            f.z);
        }

        void main() {
          vec3 d = normalize(vDirection);
          float horizon = exp(-max(d.y, 0.0) * 9.0);
          vec3 color = mix(vec3(0.051, 0.059, 0.071), vec3(0.17, 0.205, 0.24), horizon);

          float clouds = noise(d * 9.0) * 0.55 + noise(d * 21.0) * 0.3 + noise(d * 47.0) * 0.15;
          float band = exp(-pow(dot(d, bandNormal) / 0.12, 2.0));
          color += vec3(0.12, 0.128, 0.14) * band * smoothstep(0.25, 0.8, clouds);

          // Grano mínimo para que el cielo no se vea en franjas.
          color += (hash(vec3(gl_FragCoord.xy, 1.0)) - 0.5) / 180.0;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
    })
  );
  dome.renderOrder = -2;

  const stars = createStars(createBackgroundStars(isMobile ? NARROW_SKY : WIDE_SKY), uniforms);
  const cross = createStars(createCrossStars(), uniforms);
  stars.renderOrder = cross.renderOrder = -1;

  const sky = new THREE.Group();
  sky.add(dome, stars, cross);
  return { sky, cross, uniforms };
}
