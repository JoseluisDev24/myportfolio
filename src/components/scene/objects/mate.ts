import * as THREE from "three";
import { addMesh, glossy, lathe, metal, tube, type SceneObject } from "./helpers";

const MOUTH_RADIUS = 10.9;

/** Superficie irregular de yerba, más alta de un lado. */
function createYerba() {
  const geometry = new THREE.PlaneGeometry(23, 23, 70, 70);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    // Lo que sobra del cuadrado se lleva al borde de la boca.
    const fit = Math.min(1, MOUTH_RADIUS / (Math.hypot(x, y) || 1));
    position.setXYZ(i, x * fit, y * fit, Math.random() * 0.75 - x * fit * 0.13 + 0.6);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function createMate(): SceneObject {
  const object = new THREE.Group();
  const parts = new THREE.Group();
  parts.position.y = -6;
  object.add(parts);

  const silver = metal("#dfe1e4", 0.16);
  const body = new THREE.SplineCurve(
    [[0.01, -21], [6, -21], [10, -19.2], [14.5, -14], [17, -6], [16.6, 1], [14, 7.5], [11.8, 11], [11.4, 13]].map(
      ([x, y]) => new THREE.Vector2(x, y)
    )
  );
  addMesh(
    parts,
    new THREE.LatheGeometry(body.getPoints(60), 72),
    glossy("#6b3a20", { roughness: 0.5, clearcoat: 0.9 })
  );
  addMesh(parts, lathe([[11.2, 9.5], [12.7, 9.8], [12.9, 11], [13.1, 14.4], [12.5, 15.4], [11, 15.2], [10.6, 13]]), silver);
  addMesh(parts, lathe([[0, -23], [8, -23], [8.8, -22.2], [7.6, -20.4], [0, -20.4]]), silver);

  addMesh(
    parts,
    createYerba(),
    new THREE.MeshStandardMaterial({ color: "#6f8f2c", roughness: 1 }),
    0,
    12.6
  ).rotation.x = -Math.PI / 2;

  addMesh(
    parts,
    tube([[-3, 2, 0], [1, 14, 0], [6, 27, 0], [8.5, 33, 0], [12.5, 36, 0], [17, 36.6, 0]], 0.85),
    silver
  );
  addMesh(parts, lathe([[1.1, -1.4], [1.7, -1], [1.7, 1], [1.1, 1.4]], 32), metal("#e2b04a"), 6, 27).rotation.z = -0.36;

  return { object };
}
