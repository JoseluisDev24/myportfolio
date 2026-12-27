import * as THREE from "three";
import { addMesh, lathe, metal, type SceneObject } from "./helpers";

/** Termo de acero, apoyado en y = 0. */
export function createThermos(): SceneObject {
  const object = new THREE.Group();
  const cap = new THREE.MeshStandardMaterial({ color: "#26292c", roughness: 0.5 });
  addMesh(object, lathe([[0, 0], [0.78, 0], [0.82, 0.1], [0.82, 3.7], [0.76, 4], [0.55, 4.3], [0.55, 4.45]], 40), metal("#c3c7ca", 0.3));
  addMesh(object, lathe([[0.6, 4.4], [0.62, 4.5], [0.6, 5.3], [0.52, 5.4], [0, 5.4]], 40), cap);
  return { object };
}
