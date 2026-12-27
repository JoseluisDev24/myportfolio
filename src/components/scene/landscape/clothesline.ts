import * as THREE from "three";
import { addMesh, drawTexture } from "../objects/helpers";
import { createFader, drawGlow } from "./fade";
import { createGarment, type GarmentName } from "./garments";
import { getHeight, LINE_X, LINE_Z } from "./height";

const HALF_WIDTH = 11;
const ROPE_HEIGHT = 12.6;
const ROPE_SAG = 1.1;

const GARMENTS: { name: GarmentName; x: number; width: number; height: number }[] = [
  { name: "tee", x: -7.6, width: 4.9, height: 5.9 },
  { name: "jeans", x: -3, width: 4.4, height: 7.6 },
  { name: "shirt", x: 1.9, width: 5.2, height: 6.6 },
  { name: "darkTee", x: 7, width: 4.9, height: 5.9 },
];

/** Altura de la cuerda, que cae un poco en el medio. */
const getRope = (x: number) => ROPE_HEIGHT - ROPE_SAG * (1 - (x / HALF_WIDTH) ** 2);

/** Ropa tendida entre dos postes, con una lámpara de chapa. */
export function createClothesline() {
  const object = new THREE.Group();
  const ground = getHeight(LINE_X, LINE_Z);
  object.position.set(LINE_X, ground, LINE_Z);

  const wood = new THREE.MeshStandardMaterial({ color: "#75675a", roughness: 0.9 });
  const post = new THREE.CylinderGeometry(0.42, 0.52, ROPE_HEIGHT + 9, 12);
  for (const side of [-1, 1]) {
    // Los postes ceden un poco hacia adentro por el peso.
    addMesh(object, post, wood, side * (HALF_WIDTH + 0.3), ROPE_HEIGHT / 2 - 3.9).rotation.z = side * 0.02;
  }

  const rope = new THREE.CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) => {
      const x = -HALF_WIDTH + (i / 12) * HALF_WIDTH * 2;
      return new THREE.Vector3(x, getRope(x), 0);
    })
  );
  addMesh(
    object,
    new THREE.TubeGeometry(rope, 48, 0.07, 6),
    new THREE.MeshStandardMaterial({ color: "#a79f8f", roughness: 1 })
  );

  const pin = new THREE.BoxGeometry(0.16, 0.75, 0.3);
  const pinWood = new THREE.MeshStandardMaterial({ color: "#b89a6c", roughness: 0.8 });
  const garments = GARMENTS.map(({ name, x, width, height }, i) => {
    const garment = createGarment(name, width, height, i * 1.9);
    garment.mesh.position.set(x, getRope(x) + 0.12, 0);
    garment.mesh.rotation.z = Math.atan((2 * ROPE_SAG * x) / HALF_WIDTH ** 2);
    object.add(garment.mesh);
    for (const side of [-1, 1]) {
      const pinX = x + side * width * 0.17;
      addMesh(object, pin, pinWood, pinX, getRope(pinX), 0.1);
    }
    return garment;
  });

  // Lámpara de chapa en la punta del poste derecho.
  const iron = new THREE.MeshStandardMaterial({ color: "#3a3d40", roughness: 0.55, side: THREE.DoubleSide });
  const lampX = HALF_WIDTH - 1.2;
  const lampY = ROPE_HEIGHT + 2.6;
  addMesh(object, new THREE.CylinderGeometry(0.1, 0.1, 2.4, 8), iron, HALF_WIDTH + 0.2, ROPE_HEIGHT + 1.6);
  addMesh(object, new THREE.CylinderGeometry(0.1, 0.1, 1.6, 8), iron, HALF_WIDTH - 0.5, lampY + 0.2).rotation.z =
    Math.PI / 2;
  addMesh(object, new THREE.CylinderGeometry(0.22, 1.15, 0.8, 28, 1, true), iron, lampX, lampY);
  addMesh(
    object,
    new THREE.SphereGeometry(0.42, 18, 12),
    new THREE.MeshBasicMaterial({ color: "#ffe2a6", toneMapped: false }),
    lampX,
    lampY - 0.4
  );
  const halo = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: drawTexture(128, 128, drawGlow),
      color: "#ffcf8a",
      transparent: true,
      opacity: 0.5,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  halo.scale.setScalar(11);
  halo.position.set(lampX, lampY - 0.4, 0.8);
  object.add(halo);

  const { fade, textures } = createFader(object);
  // Siempre presente en la escena, por el mismo motivo que la del farol.
  const light = new THREE.PointLight("#ffdcb0", 0, 60, 1.5);
  light.position.set(LINE_X + 5, ground + ROPE_HEIGHT + 1.5, LINE_Z + 10);

  function update(seconds: number, arrival: number, leaving: number) {
    const lit =
      THREE.MathUtils.smoothstep(arrival, 0.3, 0.65) *
      (1 - THREE.MathUtils.smoothstep(leaving, 0.2, 0.5));
    object.visible = lit > 0.001;
    light.intensity = lit * 130;
    if (!object.visible) return;
    fade(lit);
    garments.forEach((garment) => garment.update(seconds));
  }

  return {
    object,
    light,
    textures: [...new Set([...textures, ...garments.flatMap((garment) => garment.textures)])],
    update,
  };
}
