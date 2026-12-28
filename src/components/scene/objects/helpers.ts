import * as THREE from "three";

export interface SceneObject {
  object: THREE.Object3D;
  /** Movimiento propio del objeto, por ejemplo las rayas del poste. */
  tick?: (seconds: number) => void;
}

type Point = [number, number];
type Point3 = [number, number, number];

/** Superficie lisa con una capa de barniz. */
export const glossy = (
  color: string,
  options: THREE.MeshPhysicalMaterialParameters = {}
) =>
  new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.35,
    clearcoat: 0.6,
    clearcoatRoughness: 0.2,
    ...options,
  });

export const metal = (color: string, roughness = 0.22) =>
  new THREE.MeshStandardMaterial({ color, metalness: 1, roughness });

export function addMesh(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  x = 0,
  y = 0,
  z = 0
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

/** Dibuja en un canvas 2D y lo usa como imagen para cubrir un objeto. */
export function drawTexture(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  // Con esta opción dibuja el procesador. Si no, Chrome usa la tarjeta gráfica y
  // la tiene ocupada unos segundos justo cuando arranca la escena.
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (context) draw(context);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

/** Gira un perfil sobre su eje, como un torno. */
export const lathe = (profile: Point[], segments = 64) =>
  new THREE.LatheGeometry(
    profile.map(([x, y]) => new THREE.Vector2(x, y)),
    segments
  );

/** Un tubo que pasa por los puntos dados. */
export const tube = (points: Point3[], radius: number) =>
  new THREE.TubeGeometry(
    new THREE.CatmullRomCurve3(points.map((point) => new THREE.Vector3(...point))),
    60,
    radius,
    12
  );
