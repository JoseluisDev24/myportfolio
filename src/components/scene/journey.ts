import type { Object3D } from "three";
import { clamp01, lerp } from "./interpolation";

export interface Placement {
  x: number;
  y: number;
  scale: number;
  rotationX: number;
  rotationY: number;
  rotationZ?: number;
}

/**
 * Ubica un objeto según su distancia a su sección:
 * -1 está lejos en el fondo, 0 en su lugar, 1 ya se fue por arriba.
 */
export function placeOnJourney(
  object: Object3D,
  offset: number,
  { x, y, scale, rotationX, rotationY, rotationZ = 0 }: Placement
) {
  object.visible = Math.abs(offset) < 0.98;
  if (!object.visible) return;

  if (offset < 0) {
    const distance = -offset;
    const eased = distance * distance;
    object.position.set(
      lerp(x, -x * 0.3, eased),
      lerp(y, 10, eased),
      -300 * distance ** 1.5
    );
    object.rotation.set(rotationX, rotationY - eased * 4.2, rotationZ + eased * 0.5);
    object.scale.setScalar(scale * clamp01((1 - distance) * 3));
    return;
  }

  const eased = offset * offset;
  object.position.set(x + eased * 70, y + eased * 170, eased * 60);
  object.rotation.set(
    rotationX - offset * 1.1,
    rotationY + offset * 1.6,
    rotationZ - offset * 0.35
  );
  object.scale.setScalar(scale);
}
