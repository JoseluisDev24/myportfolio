import * as THREE from "three";
import { heightGLSL, lampGLSL, GOAL_Z, PITCH_X, PITCH_Z } from "./height";

const PITCH_CENTER = `vec2(${PITCH_X.toFixed(1)}, ${PITCH_Z.toFixed(1)})`;
const GOAL_CENTER = `vec2(${PITCH_X.toFixed(1)}, ${GOAL_Z.toFixed(1)})`;

/** El suelo: una malla plana que la tarjeta gráfica ondula. */
export function createGround(lamp: THREE.Vector2, letters: THREE.Vector2, ball: THREE.Vector2, fire: { value: number }) {
  const geometry = new THREE.PlaneGeometry(1400, 2200, 170, 398);
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, 0, -1050);

  const material = new THREE.ShaderMaterial({
    uniforms: { lamp: { value: lamp }, letters: { value: letters }, ball: { value: ball }, fire },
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
      ${heightGLSL}
      ${lampGLSL}
      uniform vec2 ball;
      varying vec3 vNormal;
      varying vec2 vField;
      varying float vDepth;

      /** Una línea de cal, con el borde suavizado según la distancia. */
      float chalk(float distanceToLine) {
        float blur = max(fwidth(distanceToLine), 0.05);
        return 1.0 - smoothstep(0.32, 0.32 + blur, abs(distanceToLine));
      }

      vec3 getTurf(vec2 p) {
        vec2 fromCenter = p - ${PITCH_CENTER};
        vec2 fromGoal = p - ${GOAL_CENTER};
        // Franjas del corte, como en una cancha de verdad.
        float stripe = smoothstep(-0.15, 0.15, sin(fromCenter.y * 0.224));
        vec3 turf = mix(vec3(0.05, 0.13, 0.065), vec3(0.066, 0.158, 0.08), stripe);

        float lines = chalk(getPitchEdge(p) + 2.0);
        float inside = step(getPitchEdge(p), -2.0);
        lines = max(lines, inside * chalk(fromCenter.y));
        lines = max(lines, inside * chalk(length(fromCenter) - 14.0));
        lines = max(lines, inside * chalk(length(fromGoal) - 32.0));

        // Cerca de la cámara la cal se pierde en la sombra: ahí va el texto.
        lines *= 1.0 - smoothstep(76.0, 104.0, fromGoal.y);

        // Más luz cerca del arco, donde están las torres.
        float light = 0.62 + 0.75 * exp(-dot(fromGoal, fromGoal) / 6500.0);
        vec3 color = mix(turf, vec3(0.62, 0.64, 0.6), lines * 0.75) * light;
        vec2 toBall = (p - ball) / vec2(4.2, 3.4);
        return color * (1.0 - 0.75 * exp(-dot(toBall, toBall) * 1.6));
      }

      void main() {
        float moon = max(dot(normalize(vNormal), normalize(vec3(-0.55, 0.5, -0.4))), 0.0);
        vec3 color = vec3(0.028, 0.036, 0.036) + vec3(0.055, 0.068, 0.07) * moon;
        color += getLamp(vField) * 0.55;
        color = mix(color, getTurf(vField), 1.0 - smoothstep(-0.5, 1.5, getPitchEdge(vField)));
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
