import * as THREE from "three";
import { FIRE_X, FIRE_Z, GATE_X, GATE_Z, heightGLSL, lampGLSL, LETTERS_Z, LINE_X, LINE_Z } from "./height";

/**
 * Miles de pastos que son copias de una sola hoja. Los que quedan atrás de la
 * cámara reaparecen adelante, así alcanza con pocos para todo el campo.
 */
export function createGrass(
  count: number,
  lamp: THREE.Vector2,
  letters: THREE.Vector2,
  fire: { value: number }
) {
  const geometry = new THREE.InstancedBufferGeometry();
  // Cada vértice: lado de la hoja y altura, de 0 a 1.
  geometry.setAttribute(
    "position",
    new THREE.BufferAttribute(
      new Float32Array([-1, 0, 0, 1, 0, 0, -0.7, 0.55, 0, 0.7, 0.55, 0, 0, 1, 0]),
      3
    )
  );
  geometry.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);

  const blades = new Float32Array(count * 4);
  for (let i = 0; i < blades.length; i++) blades[i] = Math.random();
  geometry.setAttribute("blade", new THREE.InstancedBufferAttribute(blades, 4));
  geometry.instanceCount = count;

  const uniforms = {
    lamp: { value: lamp },
    letters: { value: letters },
    fire,
    time: { value: 0 },
    cameraX: { value: 0 },
    cameraZ: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${heightGLSL}
      attribute vec4 blade;
      uniform float time;
      uniform float cameraX;
      uniform float cameraZ;
      varying float vTip;
      varying float vTone;
      varying float vDepth;
      varying vec2 vField;

      void main() {
        float distanceAhead = 16.0 + mod(cameraZ - blade.y * 170.0, 170.0);
        vec2 root = vec2(cameraX - 115.0 + mod(blade.x * 230.0 - cameraX, 230.0), cameraZ - distanceAhead);
        float tip = position.y;

        float size = (1.5 + blade.z * 2.4) * (1.0 - smoothstep(125.0, 186.0, distanceAhead));
        size *= mix(0.45, 1.0, smoothstep(16.0, 45.0, distanceAhead));
        // Alrededor de las letras el pasto está cortado.
        size *= mix(0.2, 1.0, smoothstep(10.0, 45.0, abs(root.y - (${LETTERS_Z.toFixed(1)}))));
        // En la cancha no crece, y alrededor está corto.
        size *= smoothstep(1.0, 22.0, getPitchEdge(root));
        // Frente a la tranquera está pisado, así se lee la caravana.
        vec2 toGate = (root - vec2(${GATE_X.toFixed(1)}, ${(GATE_Z + 8).toFixed(1)})) / vec2(1.3, 1.0);
        size *= mix(0.28, 1.0, smoothstep(9.0, 24.0, length(toGate)));
        vec2 toLine = (root - vec2(${LINE_X.toFixed(1)}, ${(LINE_Z + 4).toFixed(1)})) / vec2(1.4, 1.0);
        size *= mix(0.2, 1.0, smoothstep(9.0, 24.0, length(toLine)));
        vec2 toFire = (root - vec2(${(FIRE_X + 2).toFixed(1)}, ${(FIRE_Z + 5).toFixed(1)})) / vec2(1.3, 1.0);
        size *= mix(0.12, 1.0, smoothstep(8.0, 24.0, length(toFire)));
        float gust = sin(time * 0.7 + root.x * 0.035 + root.y * 0.05);
        float flutter = sin(time * 2.1 + blade.w * 40.0) * 0.18;
        float bend = (0.35 + gust * 0.35 + flutter + (blade.w - 0.5) * 0.7) * tip * tip;

        vec3 p = vec3(root.x, getHeight(root) - 0.15, root.y);
        p.x += position.x * 0.11 + bend * size * 0.6;
        p.y += tip * size * (1.0 - abs(bend) * 0.18);

        vTip = tip;
        vTone = blade.w;
        vField = root;
        vec4 view = modelViewMatrix * vec4(p, 1.0);
        vDepth = -view.z;
        gl_Position = projectionMatrix * view;
      }
    `,
    fragmentShader: /* glsl */ `
      ${lampGLSL}
      varying float vTip;
      varying float vTone;
      varying float vDepth;
      varying vec2 vField;

      void main() {
        vec3 tipColor = mix(vec3(0.13, 0.16, 0.145), vec3(0.19, 0.205, 0.18), vTone);
        vec3 color = mix(vec3(0.03, 0.038, 0.036), tipColor, vTip * vTip);
        color += getLamp(vField) * (0.35 + vTip * 0.9);
        color = mix(color, vec3(0.07, 0.085, 0.092), smoothstep(90.0, 200.0, vDepth) * 0.6);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });

  const grass = new THREE.Mesh(geometry, material);
  grass.frustumCulled = false;
  return { grass, uniforms };
}
