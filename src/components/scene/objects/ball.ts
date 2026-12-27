import * as THREE from "three";
import { drawTexture } from "./helpers";

const PANEL_BLACK = [24, 26, 30];
const PANEL_WHITE = [240, 238, 232];
const SEAM = [110, 112, 116];

/** Centros de los 12 pentágonos y 20 hexágonos de una pelota clásica. */
function getPanels() {
  const golden = (1 + Math.sqrt(5)) / 2;
  const pentagons: number[][] = [];
  const hexagons: number[][] = [];
  for (const a of [-1, 1]) {
    for (const b of [-1, 1]) {
      pentagons.push([0, a, b * golden], [a, b * golden, 0], [b * golden, 0, a]);
      hexagons.push([0, a / golden, b * golden], [a / golden, b * golden, 0], [b * golden, 0, a / golden]);
      for (const c of [-1, 1]) hexagons.push([a, b, c]);
    }
  }
  const toPanel = (isPentagon: boolean) => (center: number[]) => ({
    center: new THREE.Vector3(...center).normalize(),
    isPentagon,
  });
  return [...pentagons.map(toPanel(true)), ...hexagons.map(toPanel(false))];
}

/** Pinta cada píxel según el panel más cercano; donde empatan, va la costura. */
function drawPanels(context: CanvasRenderingContext2D) {
  const { width, height } = context.canvas;
  const image = context.createImageData(width, height);
  const panels = getPanels();
  const direction = new THREE.Vector3();

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = (x / width) * Math.PI * 2;
      const v = (y / height) * Math.PI;
      direction.set(-Math.cos(u) * Math.sin(v), Math.cos(v), Math.sin(u) * Math.sin(v));

      // Se comparan cosenos, que son baratos; el ángulo se saca solo al final.
      let pentagon = -1;
      let hexagon = -1;
      let nextHexagon = -1;
      for (const { center, isPentagon } of panels) {
        const cosine = center.dot(direction);
        if (isPentagon) {
          pentagon = Math.max(pentagon, cosine);
        } else if (cosine > hexagon) {
          nextHexagon = hexagon;
          hexagon = cosine;
        } else if (cosine > nextHexagon) {
          nextHexagon = cosine;
        }
      }
      const toAngle = (cosine: number) => Math.acos(Math.min(1, cosine));
      const toPentagon = toAngle(pentagon) + 0.055;
      const toHexagon = toAngle(hexagon);
      const isBlack = toPentagon < toHexagon;
      const nearest = Math.min(toPentagon, toHexagon);
      const second = isBlack ? toHexagon : Math.min(toPentagon, toAngle(nextHexagon));

      const blend = Math.min(1, (second - nearest) / 0.035);
      const panelColor = isBlack ? PANEL_BLACK : PANEL_WHITE;
      const pixel = (y * width + x) * 4;
      for (let channel = 0; channel < 3; channel++) {
        image.data[pixel + channel] =
          panelColor[channel] * blend + SEAM[channel] * (1 - blend);
      }
      image.data[pixel + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
}

export function createBall() {
  return new THREE.Mesh(
    new THREE.SphereGeometry(8.5, 64, 40),
    new THREE.MeshPhysicalMaterial({
      map: drawTexture(512, 256, drawPanels),
      roughness: 0.4,
      clearcoat: 0.6,
    })
  );
}
