import * as THREE from "three";
import { heightGLSL } from "./height";

/** Bichitos de luz: pocos, cerca del pasto, cada uno titila a su ritmo. */
export function createFireflies(count: number) {
  const seeds = new Float32Array(count * 3);
  for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random();
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(seeds, 3));

  const uniforms = {
    time: { value: 0 },
    cameraX: { value: 0 },
    cameraZ: { value: 0 },
    viewportHeight: { value: 1 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    vertexShader: /* glsl */ `
      ${heightGLSL}
      uniform float time;
      uniform float cameraX;
      uniform float cameraZ;
      uniform float viewportHeight;
      varying float vLight;

      void main() {
        float ahead = 45.0 + mod(cameraZ - position.y * 150.0, 150.0);
        vec2 spot = vec2(cameraX - 85.0 + mod(position.x * 170.0 - cameraX, 170.0), cameraZ - ahead);
        float phase = position.z * 6.2831;
        spot.x += sin(time * 0.3 + phase) * 3.0;
        vec3 p = vec3(spot.x, getHeight(spot) + 3.0 + position.z * 4.0 + sin(time * 0.5 + phase * 3.0), spot.y);
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * view;
        gl_PointSize = max(1.5, viewportHeight * 0.55 / -view.z);
        vLight = pow(max(sin(time * (0.5 + position.x * 0.5) + phase * 5.0), 0.0), 3.0)
          * (1.0 - smoothstep(150.0, 195.0, ahead));
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vLight;
      void main() {
        float radius = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(0.88, 0.86, 0.5, vLight * (1.0 - smoothstep(0.2, 1.0, radius)));
      }
    `,
  });

  const fireflies = new THREE.Points(geometry, material);
  fireflies.frustumCulled = false;
  return { fireflies, uniforms };
}
