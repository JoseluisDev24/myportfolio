import * as THREE from "three";

/** Permite que todos los materiales de un grupo aparezcan y se vayan de a poco. */
export function createFader(object: THREE.Object3D) {
  const materials = new Map<THREE.Material, number>();
  const textures = new Set<THREE.Texture>();
  object.traverse((node) => {
    if (
      node instanceof THREE.Mesh ||
      node instanceof THREE.LineSegments ||
      node instanceof THREE.Sprite
    ) {
      const used: THREE.Material[] = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of used) {
        materials.set(material, material.opacity);
        material.transparent = true;
        if ("map" in material && material.map instanceof THREE.Texture) textures.add(material.map);
      }
    }
  });
  const fade = (amount: number) => {
    materials.forEach((opacity, material) => {
      material.opacity = opacity * amount;
    });
  };
  return { fade, textures: [...textures] };
}

/** Halo suave para los focos y el farol. */
export function drawGlow(context: CanvasRenderingContext2D) {
  const gradient = context.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,244,220,0.9)");
  gradient.addColorStop(0.25, "rgba(255,240,214,0.28)");
  gradient.addColorStop(1, "rgba(255,240,214,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 128, 128);
}
