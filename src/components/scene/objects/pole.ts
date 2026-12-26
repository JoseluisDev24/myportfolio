import * as THREE from "three";
import { addMesh, drawTexture, glossy, lathe, metal, type SceneObject } from "./helpers";

function drawStripes(context: CanvasRenderingContext2D) {
  const size = 256;
  const stripeWidth = 62;
  context.fillStyle = "#f4f2ec";
  context.fillRect(0, 0, size, size);

  for (const [color, start] of [["#d42f3a", 0], ["#245fd0", 128]] as const) {
    context.fillStyle = color;
    // Se repite a los costados para que la espiral no tenga cortes.
    for (const shift of [-size, 0, size]) {
      const x = start + shift;
      context.beginPath();
      context.moveTo(x, size);
      context.lineTo(x + stripeWidth, size);
      context.lineTo(x + stripeWidth + size, 0);
      context.lineTo(x + size, 0);
      context.fill();
    }
  }
}

/** Poste de barbería. Las rayas suben moviendo la imagen, no el cilindro. */
export function createPole(): SceneObject {
  const object = new THREE.Group();
  const steel = metal("#c3c6ca", 0.25);
  const stripes = drawTexture(256, 256, drawStripes);
  stripes.wrapS = stripes.wrapT = THREE.RepeatWrapping;
  stripes.repeat.set(1, 1.15);

  addMesh(
    object,
    new THREE.CylinderGeometry(8, 8, 38, 64),
    new THREE.MeshPhysicalMaterial({
      map: stripes,
      // Encendido por dentro, como los postes de verdad.
      emissive: "#ffffff",
      emissiveMap: stripes,
      emissiveIntensity: 1,
      roughness: 0.3,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
    })
  );

  const cap = lathe([
    [0, 0], [11, 0], [12, 0.8], [12, 2.6], [10.8, 3.6], [10, 4], [10, 6], [9, 7], [0, 7],
  ]);
  addMesh(object, cap, steel, 0, -26);
  addMesh(object, cap, steel, 0, 26).rotation.x = Math.PI;
  addMesh(object, new THREE.SphereGeometry(7, 48, 32), glossy("#f4f2ec", { emissive: "#ffd9a0", emissiveIntensity: 1.3 }), 0, 32);
  addMesh(object, new THREE.SphereGeometry(1.7, 24, 16), steel, 0, 39.6);
  addMesh(object, new THREE.SphereGeometry(4, 32, 24), steel, 0, -28);

  return {
    object,
    tick: (seconds) => {
      stripes.offset.y = -seconds * 0.12;
    },
  };
}
