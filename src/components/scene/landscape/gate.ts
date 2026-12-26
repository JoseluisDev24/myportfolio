import * as THREE from "three";
import { addMesh, drawTexture, metal } from "../objects/helpers";
import { createFader, drawGlow } from "./fade";
import { GATE_X, GATE_Z, getHeight } from "./height";

const GATE_WIDTH = 17;
const GATE_HEIGHT = 8;
const POST_GAP = 15;
const FENCE_POSTS = 6;
/** La caravana cuelga cerca del farol, para que las dos entren en el celular. */
const TAG_X = 2.6;

/** Una tabla entre dos puntos. */
function addPlank(
  parent: THREE.Object3D,
  material: THREE.Material,
  [x1, y1]: [number, number],
  [x2, y2]: [number, number],
  thickness: number,
  z = 0
) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const plank = addMesh(
    parent,
    new THREE.BoxGeometry(length, thickness, 0.35),
    material,
    (x1 + x2) / 2,
    (y1 + y2) / 2,
    z
  );
  plank.rotation.z = Math.atan2(y2 - y1, x2 - x1);
}

function drawTag(context: CanvasRenderingContext2D) {
  context.fillStyle = "#1d1a10";
  context.textAlign = "center";
  context.font = "700 62px Arial, sans-serif";
  context.fillText("UY", 256, 80);
  context.font = "700 74px Arial, sans-serif";
  context.fillText("0012", 256, 176);
  context.font = "900 190px Arial, sans-serif";
  context.fillText("3454", 256, 350);
}

/** Caravana: la chapa amarilla que lleva cada vaca en la oreja. */
function createTag(print: THREE.Texture) {
  const tag = new THREE.Group();
  const shape = new THREE.Shape();
  // Cuello angosto arriba y cuerpo ancho abajo.
  shape.moveTo(-0.75, 0.6);
  shape.quadraticCurveTo(-0.75, 1.1, 0, 1.1);
  shape.quadraticCurveTo(0.75, 1.1, 0.75, 0.6);
  shape.lineTo(0.85, -0.7);
  shape.quadraticCurveTo(1, -1.3, 2, -1.5);
  shape.quadraticCurveTo(2.6, -1.65, 2.6, -2.3);
  shape.lineTo(2.6, -5.6);
  shape.quadraticCurveTo(2.6, -6.2, 2, -6.2);
  shape.lineTo(-2, -6.2);
  shape.quadraticCurveTo(-2.6, -6.2, -2.6, -5.6);
  shape.lineTo(-2.6, -2.3);
  shape.quadraticCurveTo(-2.6, -1.65, -2, -1.5);
  shape.quadraticCurveTo(-1, -1.3, -0.85, -0.7);
  shape.closePath();
  addMesh(
    tag,
    new THREE.ExtrudeGeometry(shape, {
      depth: 0.16,
      bevelThickness: 0.07,
      bevelSize: 0.07,
      bevelSegments: 3,
      curveSegments: 10,
    }),
    new THREE.MeshStandardMaterial({
      color: "#f0b91c",
      emissive: "#f0b91c",
      emissiveIntensity: 0.16,
      roughness: 0.5,
    })
  );
  const label = addMesh(
    tag,
    new THREE.PlaneGeometry(4.8, 4),
    new THREE.MeshStandardMaterial({ map: print, transparent: true, roughness: 0.6 }),
    0,
    -4,
    0.25
  );
  label.renderOrder = 1;
  const button = addMesh(tag, new THREE.CylinderGeometry(0.42, 0.42, 0.3, 24), metal("#c9a02c", 0.4), 0, 0.3, 0.25);
  button.rotation.x = Math.PI / 2;
  return tag;
}

/** Alambrado con tranquera, un farol y una caravana colgada. */
export function createGate() {
  const object = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: "#75675a", roughness: 0.9 });
  const ground = getHeight(GATE_X, GATE_Z);
  const left = -GATE_WIDTH / 2;
  const right = GATE_WIDTH / 2;

  const gate = new THREE.Group();
  gate.position.set(GATE_X, ground, GATE_Z);
  object.add(gate);
  // La hoja va aparte, con el origen en la bisagra, para poder abrirla.
  const leaf = new THREE.Group();
  leaf.position.x = left;
  gate.add(leaf);
  const levels = [1.6, 3.1, 4.7, 6.3, GATE_HEIGHT];
  const end = GATE_WIDTH - 0.8;
  const middle = GATE_WIDTH / 2;
  for (const y of levels) addPlank(leaf, wood, [0.8, y], [end, y], 0.62);
  for (const x of [1.2, middle, end - 0.4]) {
    addPlank(leaf, wood, [x, 1.2], [x, GATE_HEIGHT + 0.4], 0.6, 0.35);
  }
  addPlank(leaf, wood, [1.2, 1.5], [middle, GATE_HEIGHT], 0.5, -0.35);
  addPlank(leaf, wood, [middle, GATE_HEIGHT], [end - 0.4, 1.5], 0.5, -0.35);
  for (const x of [left, right]) {
    addMesh(gate, new THREE.CylinderGeometry(0.75, 0.85, 14, 14), wood, x, 4);
  }

  // Alambrado a los dos lados: los postes siguen las lomas.
  const thinPost = new THREE.CylinderGeometry(0.32, 0.36, 9, 8);
  const wires: number[] = [];
  for (const side of [-1, 1]) {
    let lastX = side * (GATE_WIDTH / 2);
    let lastY = 0;
    for (let i = 1; i <= FENCE_POSTS; i++) {
      const x = side * (GATE_WIDTH / 2 + i * POST_GAP);
      const y = getHeight(GATE_X + x, GATE_Z) - ground;
      addMesh(gate, thinPost, wood, x, y + 2.8);
      for (const level of [1.6, 3, 4.4, 5.8, 7]) {
        wires.push(lastX, lastY + level, 0, x, y + level, 0);
      }
      lastX = x;
      lastY = y;
    }
  }
  const wire = new THREE.BufferGeometry();
  wire.setAttribute("position", new THREE.Float32BufferAttribute(wires, 3));
  gate.add(
    new THREE.LineSegments(
      wire,
      new THREE.LineBasicMaterial({ color: "#aeb3b5", transparent: true, opacity: 0.35 })
    )
  );

  // Farol sobre el poste de la derecha.
  const iron = new THREE.MeshStandardMaterial({ color: "#2b2d30", roughness: 0.6 });
  const flame = new THREE.MeshBasicMaterial({ color: "#ffe2a6", toneMapped: false });
  addMesh(gate, new THREE.CylinderGeometry(0.75, 0.85, 0.35, 20), iron, right, 11.2);
  addMesh(gate, new THREE.CylinderGeometry(0.55, 0.55, 1.5, 20), flame, right, 12.1);
  addMesh(gate, new THREE.ConeGeometry(1, 0.8, 20), iron, right, 13.2);
  const glow = drawTexture(128, 128, drawGlow);
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glow,
      color: "#ffcf8a",
      transparent: true,
      opacity: 0.6,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.setScalar(15);
  halo.position.set(right, 12.1, 1);
  gate.add(halo);

  const print = drawTexture(512, 420, drawTag);
  const tag = createTag(print);
  tag.position.set(GATE_WIDTH / 2 + TAG_X, GATE_HEIGHT + 0.3, 0.85);
  tag.scale.setScalar(0.95);
  leaf.add(tag);

  const fade = createFader(object);
  // La luz va aparte y nunca se oculta: si cambia la cantidad de luces,
  // Three.js rehace todos los materiales y la página se traba.
  const light = new THREE.PointLight("#ffdcb0", 0, 60, 1.6);
  light.position.set(GATE_X + right - 2, ground + 12, GATE_Z + 7);

  /** Aparece al llegar y se abre cuando la cámara sigue viaje. */
  function update(seconds: number, arrival: number, leaving: number) {
    const lit = THREE.MathUtils.smoothstep(arrival, 0.3, 0.65);
    object.visible = lit > 0.001 && leaving < 0.6;
    fade(lit);
    leaf.rotation.y = THREE.MathUtils.smoothstep(leaving, 0.02, 0.24) * 1.75;
    light.intensity = lit * 190 * (1 + Math.sin(seconds * 7) * 0.025);
    tag.rotation.z = Math.sin(seconds * 1.1) * 0.06;
    tag.rotation.y = Math.sin(seconds * 0.8 + 1) * 0.16;
  }

  return { object, light, textures: [glow, print], update };
}
