import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";
import { CAP_HEIGHT, LETTERS } from "./letterOutlines";

const WORD_SPACE = 460;
const LETTER_SPACE = 30;
const DEPTH = 420;
const ROW_GAP = 230;

function createMaterial() {
  return new THREE.ShaderMaterial({
    uniforms: { rowsHeight: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vNormal;
      varying float vHeight;
      void main() {
        vNormal = normal;
        vec4 local = modelMatrix * vec4(position, 1.0);
        vHeight = position.y;
        gl_Position = projectionMatrix * viewMatrix * local;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float rowsHeight;
      varying vec3 vNormal;
      varying float vHeight;

      void main() {
        vec3 n = normalize(vNormal);
        float height = clamp(vHeight / rowsHeight, 0.0, 1.0);
        float facing = max(n.z, 0.0);
        // Luna fría desde arriba y focos cálidos escondidos en el pasto.
        vec3 color = vec3(0.13, 0.15, 0.17);
        color += vec3(0.46, 0.49, 0.51) * facing;
        color += vec3(0.24, 0.27, 0.3) * max(n.y, 0.0);
        color += vec3(0.44, 0.34, 0.2) * facing * exp(-height * 2.6);
        gl_FragColor = vec4(color, 1.0);
      }
    `,
  });
}

/** Una fila de letras que empieza en x = 0, en unidades de la tipografía. */
function createRow(text: string) {
  const loader = new SVGLoader();
  const geometries: THREE.BufferGeometry[] = [];
  let cursor = 0;

  for (const character of text) {
    const letter = LETTERS[character];
    if (!letter) {
      cursor += WORD_SPACE;
      continue;
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${letter.path}"/></svg>`;
    const shapes = loader.parse(svg).paths.flatMap((path) => SVGLoader.createShapes(path));
    const geometry = new THREE.ExtrudeGeometry(shapes, {
      depth: DEPTH,
      bevelEnabled: true,
      bevelSize: 14,
      bevelThickness: 14,
      bevelSegments: 2,
      curveSegments: 10,
    });
    geometry.translate(cursor, 0, 0);
    geometries.push(geometry);
    cursor += letter.advance + LETTER_SPACE;
  }

  // Cada letra trae un aire a su izquierda; se quita para alinear las filas.
  geometries[0].computeBoundingBox();
  const start = geometries[0].boundingBox?.min.x ?? 0;
  const last = geometries[geometries.length - 1];
  last.computeBoundingBox();
  const width = (last.boundingBox?.max.x ?? cursor) - start;
  geometries.forEach((geometry) => geometry.translate(-start, 0, -DEPTH / 2));
  return { geometries, width };
}

/**
 * El nombre como letras de ciudad: filas del mismo tamaño, alineadas a la
 * izquierda y apiladas desde el suelo. La fila más larga mide 1 de ancho.
 */
export function createNameLetters(texts: string[]) {
  const object = new THREE.Group();
  const material = createMaterial();
  const rows = texts.map(createRow);
  const scale = 1 / Math.max(...rows.map(({ width }) => width));
  const rowStep = CAP_HEIGHT + ROW_GAP;

  // La tilde de la fila de arriba sobresale de la altura de las mayúsculas.
  let top = 0;

  rows.reverse().forEach(({ geometries }, index) => {
    for (const geometry of geometries) {
      geometry.translate(0, index * rowStep, 0);
      geometry.scale(scale, scale, scale);
      geometry.computeBoundingBox();
      top = Math.max(top, geometry.boundingBox?.max.y ?? 0);
      object.add(new THREE.Mesh(geometry, material));
    }
  });

  const height = (rows.length * rowStep - ROW_GAP) * scale;
  material.uniforms.rowsHeight.value = height;
  return { object, height, top };
}
