import * as THREE from "three";
import { drawTexture } from "../objects/helpers";

const WIDTH = 512;
const HEIGHT = 640;
const COLUMNS = 14;
const ROWS = 18;

type Point = [number, number];
type Draw = (context: CanvasRenderingContext2D) => void;

interface GarmentStyle {
  color: string;
  /** Mitad derecha del contorno, de arriba a abajo. La izquierda es su espejo. */
  outline: Point[];
  /** Costuras, cuello, bolsillos: líneas finas sobre la tela. */
  drawDetails: Draw;
}

const SEAM = "rgba(0,0,0,0.3)";

function line(context: CanvasRenderingContext2D, points: Point[], color = SEAM, width = 3) {
  context.strokeStyle = color;
  context.lineWidth = width;
  context.lineJoin = context.lineCap = "round";
  context.beginPath();
  for (const [x, y] of points) context.lineTo(x, y);
  context.stroke();
}

/** La misma línea de los dos lados de la prenda. */
function mirrored(context: CanvasRenderingContext2D, points: Point[], color?: string, width?: number) {
  line(context, points, color, width);
  line(context, points.map(([x, y]): Point => [WIDTH - x, y]), color, width);
}

function curve(context: CanvasRenderingContext2D, y: number, halfWidth: number, depth: number, width = 4) {
  context.strokeStyle = SEAM;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(256 - halfWidth, y);
  context.quadraticCurveTo(256, y + depth, 256 + halfWidth, y);
  context.stroke();
}

const teeOutline: Point[] = [
  [256, 44], [290, 38], [322, 14], [372, 28], [422, 60], [500, 176], [430, 222], [388, 170],
  [392, 330], [398, 620], [256, 628],
];

const drawTee: Draw = (context) => {
  curve(context, 16, 66, 58, 5);
  curve(context, 14, 78, 78, 2);
  mirrored(context, [[388, 170], [380, 110], [384, 42]]);
  mirrored(context, [[486, 164], [420, 208]], SEAM, 2);
  line(context, [[112, 604], [256, 612], [400, 604]], SEAM, 2);
};

const styles: Record<"tee" | "darkTee" | "shirt" | "jeans", GarmentStyle> = {
  tee: { color: "#cdc5b4", outline: teeOutline, drawDetails: drawTee },
  darkTee: {
    color: "#34373b",
    outline: teeOutline,
    drawDetails: drawTee,
  },
  shirt: {
    color: "#7d4238",
    outline: [
      [256, 26], [300, 10], [330, 22], [392, 48], [428, 110], [486, 430], [434, 446], [388, 210],
      [390, 330], [396, 560], [360, 618], [256, 596],
    ],
    drawDetails: (context) => {
      line(context, [[256, 60], [256, 596]], SEAM, 4);
      line(context, [[276, 70], [276, 598]], "rgba(0,0,0,0.16)", 2);
      mirrored(context, [[256, 62], [306, 104], [330, 22]], SEAM, 5);
      mirrored(context, [[388, 210], [376, 130], [392, 48]]);
      mirrored(context, [[480, 398], [428, 412]], SEAM, 3);
      line(context, [[308, 190], [366, 190], [366, 252], [337, 268], [308, 252], [308, 190]], SEAM, 3);
      context.fillStyle = "rgba(240,230,215,0.75)";
      for (let y = 100; y < 580; y += 78) {
        context.beginPath();
        context.arc(266, y, 5, 0, Math.PI * 2);
        context.fill();
      }
    },
  },
  jeans: {
    color: "#4d657d",
    outline: [
      [256, 10], [380, 10], [394, 120], [408, 320], [404, 628], [286, 628], [280, 330], [258, 186],
    ],
    drawDetails: (context) => {
      const thread = "rgba(205,160,95,0.6)";
      line(context, [[132, 46], [380, 46]], SEAM, 4);
      line(context, [[256, 46], [256, 186]], SEAM, 4);
      line(context, [[274, 50], [272, 140], [256, 176]], thread, 2);
      mirrored(context, [[300, 48], [318, 92], [388, 104]], thread, 3);
      mirrored(context, [[296, 604], [404, 604]], thread, 2);
      mirrored(context, [[392, 120], [400, 320], [396, 620]], "rgba(0,0,0,0.2)", 3);
      // Desgaste en los muslos.
      for (const x of [190, 322]) {
        const fade = context.createRadialGradient(x, 300, 5, x, 300, 130);
        fade.addColorStop(0, "rgba(225,235,245,0.24)");
        fade.addColorStop(1, "rgba(225,235,245,0)");
        context.fillStyle = fade;
        context.fillRect(x - 130, 170, 260, 260);
      }
    },
  },
};

function traceOutline(context: CanvasRenderingContext2D, outline: Point[]) {
  const left = outline.map(([x, y]): Point => [WIDTH - x, y]).reverse();
  context.beginPath();
  for (const [x, y] of [...outline, ...left]) context.lineTo(x, y);
  context.closePath();
}

function drawFabric({ color, drawDetails }: GarmentStyle): Draw {
  return (context) => {
    context.fillStyle = color;
    context.fillRect(0, 0, WIDTH, HEIGHT);
    // Pliegues que caen desde los broches.
    for (let i = 0; i < 9; i++) {
      const x = 40 + i * 54 + Math.sin(i * 7.3) * 18;
      const reach = 14 + Math.abs(Math.sin(i * 3.1)) * 22;
      const fold = context.createLinearGradient(x - reach, 0, x + reach, 0);
      const tone = i % 2 ? "255,255,255" : "0,0,0";
      fold.addColorStop(0, `rgba(${tone},0)`);
      fold.addColorStop(0.5, `rgba(${tone},${i % 2 ? 0.07 : 0.16})`);
      fold.addColorStop(1, `rgba(${tone},0)`);
      context.fillStyle = fold;
      context.fillRect(x - reach, 0, reach * 2, HEIGHT);
    }
    // Trama de la tela.
    for (let i = 0; i < 5000; i++) {
      context.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.07)";
      context.fillRect(Math.random() * WIDTH, Math.random() * HEIGHT, 2, 3);
    }
    drawDetails(context);
  };
}

export type GarmentName = keyof typeof styles;

/** Una prenda colgada: una malla que se ondula, recortada con la silueta. */
export function createGarment(name: GarmentName, width: number, height: number, phase: number) {
  const style = styles[name];
  const silhouette = drawTexture(WIDTH, HEIGHT, (context) => {
    context.fillStyle = "#000";
    context.fillRect(0, 0, WIDTH, HEIGHT);
    // El borde redondeado evita puntas de papel.
    context.fillStyle = context.strokeStyle = "#fff";
    context.lineWidth = 8;
    context.lineJoin = "round";
    traceOutline(context, style.outline);
    context.fill();
    context.stroke();
  });
  silhouette.colorSpace = THREE.NoColorSpace;
  const fabric = drawTexture(WIDTH, HEIGHT, drawFabric(style));

  const geometry = new THREE.PlaneGeometry(width, height, COLUMNS, ROWS);
  geometry.translate(0, -height / 2, 0);
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({
      map: fabric,
      alphaMap: silhouette,
      transparent: true,
      alphaTest: 0.02,
      side: THREE.DoubleSide,
      roughness: 1,
    })
  );
  // Al ondular se sale de la caja original y desaparecería en los bordes.
  mesh.frustumCulled = false;

  const position = geometry.attributes.position;
  const rest = Float32Array.from(position.array);

  /** Arriba la sujetan los broches; abajo el viento la mueve más. */
  function update(seconds: number) {
    const breeze = 0.55 + 0.3 * Math.sin(seconds * 0.45 + phase * 0.4);
    for (let i = 0; i < position.count; i++) {
      const x = rest[i * 3];
      const y = rest[i * 3 + 1];
      const down = -y / height;
      const across = x / width;
      const swing = breeze * down * down * 1.5;
      const wave =
        Math.sin(seconds * 1.7 - down * 4.2 + across * 3 + phase) * 0.42 * down +
        Math.sin(seconds * 2.6 - down * 7 - across * 6 + phase * 2) * 0.14 * down;
      const folds = Math.cos(across * 17 + phase) * 0.13 * (0.5 + down * 0.6);
      position.setXYZ(
        i,
        x * (1 - down * 0.04) + breeze * down * down * 0.35,
        y + swing * 0.2,
        swing + wave + folds
      );
    }
    position.needsUpdate = true;
    geometry.computeVertexNormals();
  }

  return { mesh, textures: [fabric, silhouette], update };
}
