import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { addMesh, drawTexture, glossy, tube, type SceneObject } from "./helpers";

const WIDTH = 32;
const HEIGHT = 36;
const DEPTH = 17;
const PAPER = "#dc9f2b";

function drawCart(context: CanvasRenderingContext2D) {
  context.fillStyle = PAPER;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  context.strokeStyle = context.fillStyle = "#16181c";
  context.lineWidth = 26;
  context.lineCap = context.lineJoin = "round";
  context.beginPath();
  for (const [x, y] of [[150, 250], [212, 250], [270, 470], [452, 470], [500, 310], [230, 310]]) {
    context.lineTo(x, y);
  }
  context.stroke();
  for (const x of [295, 430]) {
    context.beginPath();
    context.arc(x, 530, 25, 0, Math.PI * 2);
    context.fill();
  }
}

/** Bolsa de compras con tres productos adentro. */
export function createBag(): SceneObject {
  const object = new THREE.Group();
  const paper = glossy(PAPER, { roughness: 0.6, clearcoat: 0.15 });
  const front = glossy("#ffffff", {
    map: drawTexture(640, 720, drawCart),
    roughness: 0.6,
    clearcoat: 0.15,
  });

  const panel = new THREE.BoxGeometry(WIDTH, HEIGHT, 0.6);
  const side = new THREE.BoxGeometry(0.6, HEIGHT, DEPTH);
  addMesh(object, panel, [paper, paper, paper, paper, front, paper], 0, -8, DEPTH / 2);
  addMesh(object, panel, paper, 0, -8, -DEPTH / 2);
  addMesh(object, side, paper, -WIDTH / 2, -8);
  addMesh(object, side, paper, WIDTH / 2, -8);
  addMesh(object, new THREE.BoxGeometry(WIDTH, 0.6, DEPTH), paper, 0, -26);

  const rope = glossy("#f0ede5", { roughness: 0.7, clearcoat: 0 });
  for (const z of [-DEPTH / 2 - 0.6, DEPTH / 2 + 0.6]) {
    addMesh(
      object,
      tube(
        [[-8, 6, z], [-8, 12, z], [-6, 20, z * 0.9], [0, 23, z * 0.85], [6, 20, z * 0.9], [8, 12, z], [8, 6, z]],
        0.75
      ),
      rope
    );
  }

  addMesh(object, new RoundedBoxGeometry(11, 22, 10, 4, 1), glossy("#2f7a5b"), -8, 8).rotation.z = 0.1;
  addMesh(object, new RoundedBoxGeometry(9, 24, 9, 4, 1), glossy("#f0ede5"), 2.5, 10.5, -1).rotation.z = -0.04;
  addMesh(object, new THREE.CylinderGeometry(4, 4, 22, 40), glossy("#d4503f"), 10.4, 6.5, 1).rotation.z = -0.12;

  return { object };
}
