import * as THREE from "three";
import { heightGLSL, lampGLSL } from "./height";

/** El suelo: una malla plana que la tarjeta gráfica ondula. */
export function createGround(lamp: THREE.Vector2, letters: THREE.Vector2) {
  const geometry = new THREE.PlaneGeometry(1400, 1100, 170, 200);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -500);

  const material = new THREE.ShaderMaterial({
    uniforms: { lamp: { value: lamp }, letters: { value: letters } },
    vertexShader: /* glsl */ `
      ${heightGLSL}
      varying vec3 vNormal;
      varying vec2 vField;
      varying float vDepth;

      void main() {
        vec3 p = position;
        p.y = getHeight(p.xz);
        float slopeX = getHeight(p.xz + vec2(2.0, 0.0)) - getHeight(p.xz - vec2(2.0, 0.0));
        float slopeZ = getHeight(p.xz + vec2(0.0, 2.0)) - getHeight(p.xz - vec2(0.0, 2.0));
        vNormal = normalize(vec3(-slopeX, 4.0, -slopeZ));
        vField = p.xz;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      ${lampGLSL}
      varying vec3 vNormal;
      varying vec2 vField;
      varying float vDepth;

      void main() {
        float moon = max(dot(normalize(vNormal), normalize(vec3(-0.55, 0.5, -0.4))), 0.0);
        vec3 color = vec3(0.028, 0.036, 0.036) + vec3(0.055, 0.068, 0.07) * moon;
        color += getLamp(vField) * 0.55;
        // Con la distancia, el campo toma el color del aire.
        color = mix(color, vec3(0.115, 0.14, 0.165), smoothstep(120.0, 760.0, vDepth) * 0.85);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const ground = new THREE.Mesh(geometry, material);
  ground.frustumCulled = false;
  return ground;
}
