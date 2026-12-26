import * as THREE from "three";
import { lerp } from "../interpolation";
import { createPole } from "../objects/pole";
import { createFireflies } from "./fireflies";
import { createGrass } from "./grass";
import { createGround } from "./ground";
import { getHeight, LETTERS_Z, POLE_Z, RIDGE_HEIGHT } from "./height";
import { createNameLetters } from "./nameLetters";
import { createSky } from "./sky";

const EYE_HEIGHT = 9;
const TRAVEL_DISTANCE = 236;
const POLE_SCALE = 0.4;
const GRID_MAX_WIDTH = 1440;
// El corte `md` de Tailwind, para cambiar junto con el resto de la página.
const COMPACT_WIDTH = 768;
const HEADER_HEIGHT = 64;
const LETTERS_GAP = 30;
const HALF_VIEW = Math.tan(Math.PI / 12);

interface LandscapeFrame {
  seconds: number;
  /** 0 en la portada, 1 frente al poste. */
  travel: number;
  /** 0 se ve el campo, 1 queda solo el fondo liso. */
  veil: number;
  pointerX: number;
  pointerY: number;
}

/** Noche en el campo: se mueve el mundo hacia la cámara, que queda quieta. */
export function createLandscape(isMobile: boolean, cameraZ: number) {
  // Composición de la portada. Se recalcula en cada cambio de tamaño.
  let isCompact = isMobile;
  let lookUp = 0;
  let startEyeHeight = 0;
  // Lugar del poste en pantalla: 0 es el centro y 1 el borde derecho.
  let poleStart = 0;
  let poleEnd = 0;
  let aspect = 1;

  const lamp = new THREE.Vector2(0, POLE_Z);
  const lettersSpan = new THREE.Vector2();
  const { object: letters, height: lettersRatio, top: lettersTop } = createNameLetters(["JOSÉ", "LUIS", "ROSANO"]);

  const { sky, cross, uniforms: skyUniforms } = createSky(isMobile);
  const { grass, uniforms: grassUniforms } = createGrass(isMobile ? 20000 : 70000, lamp, lettersSpan);
  const { fireflies, uniforms: fireflyUniforms } = createFireflies(isMobile ? 14 : 34);

  const pole = createPole();
  pole.object.scale.setScalar(POLE_SCALE);
  pole.object.position.set(0, getHeight(0, POLE_Z) + 25 * POLE_SCALE, POLE_Z);

  const field = new THREE.Group();
  field.add(createGround(lamp, lettersSpan), grass, letters, fireflies, pole.object);

  // Una lámina del color del fondo que tapa el campo para entrar y salir.
  const veilMaterial = new THREE.MeshBasicMaterial({
    color: "#0d0f12",
    transparent: true,
    depthTest: false,
    depthWrite: false,
    fog: false,
    toneMapped: false,
  });
  const veilMesh = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), veilMaterial);
  veilMesh.position.z = -5;
  veilMesh.renderOrder = 10;

  const landscape = new THREE.Group();
  landscape.position.z = cameraZ;
  landscape.add(sky, field, veilMesh);

  /** Posición lateral de la cámara para que el poste quede en ese lugar. */
  const getCameraX = (z: number, onScreen: number) =>
    -onScreen * HALF_VIEW * (z - POLE_Z) * aspect;

  /** `copyTop` es dónde empieza el texto de la portada, en píxeles. */
  function resize(width: number, height: number, viewportHeight: number, copyTop: number) {
    aspect = width / height;
    isCompact = width < COMPACT_WIDTH;
    startEyeHeight = isCompact ? 6 : 10;
    poleStart = isCompact ? 1.3 : 0.56;
    // En pantallas menos anchas el poste se corre a la derecha y deja lugar a la captura.
    poleEnd = isCompact ? 0.3 : THREE.MathUtils.clamp(0.4 + (1.9 - aspect) * 0.3, 0.4, 0.72);

    let maxHeightShare: number;
    if (isCompact) {
      // Las letras se apoyan justo encima del texto, esté donde esté.
      const base = (copyTop - LETTERS_GAP) / height;
      lookUp =
        Math.atan((0.5 - base) * 2 * HALF_VIEW) + Math.atan(startEyeHeight / -LETTERS_Z);
      maxHeightShare = Math.max(0.1, base - (HEADER_HEIGHT + 16) / height);
    } else {
      // Si el texto ocupa mucho, sube el horizonte para que no tape el poste.
      const copyShare = 1 - copyTop / height;
      const crowding = THREE.MathUtils.clamp((copyShare - 0.24) * 0.52, 0, 0.08);
      lookUp = -0.063 + crowding;
      maxHeightShare = 0.56 - crowding;
    }

    // El mismo ancho y margen que .site-grid en globals.css.
    const padding = THREE.MathUtils.clamp(width * 0.04, 20, 64);
    const margin = (Math.min(width, GRID_MAX_WIDTH) - 2 * padding) / width;
    const halfHeight = HALF_VIEW * -LETTERS_Z;
    const halfWidth = halfHeight * aspect;
    const lettersWidth = Math.min(
      margin * halfWidth * (isCompact ? 2 : 1.12),
      // En celular el nombre llega cerca del menú: ahí también cuenta la tilde.
      (halfHeight * 2 * maxHeightShare) / (isCompact ? lettersTop : lettersRatio)
    );
    const lettersX = getCameraX(0, poleStart) - margin * halfWidth;
    letters.scale.setScalar(lettersWidth);
    letters.position.set(lettersX, RIDGE_HEIGHT - 0.15, LETTERS_Z);
    lettersSpan.set(lettersX + lettersWidth / 2, lettersWidth / 2);
    skyUniforms.viewportHeight.value = viewportHeight;
    fireflyUniforms.viewportHeight.value = viewportHeight;
    // La Cruz del Sur, arriba a la derecha en cualquier pantalla.
    const halfView = THREE.MathUtils.radToDeg(Math.atan(HALF_VIEW * aspect));
    cross.rotation.set(
      THREE.MathUtils.degToRad(isCompact ? 7 : 14),
      -THREE.MathUtils.degToRad(Math.min(15, halfView * 0.55)),
      0,
      "YXZ"
    );
  }

  function update({ seconds, travel, veil, pointerX, pointerY }: LandscapeFrame) {
    landscape.visible = veil < 0.999;
    if (!landscape.visible) return;

    const z = -travel * TRAVEL_DISTANCE;
    // La cámara se abre hacia la derecha y pasa por al lado de las letras.
    const settle = THREE.MathUtils.smoothstep(travel, 0.1, 1);
    const x = getCameraX(z, lerp(poleStart, poleEnd, settle));
    const y = lerp(
      RIDGE_HEIGHT + startEyeHeight,
      getHeight(x, z) + EYE_HEIGHT,
      THREE.MathUtils.smoothstep(travel, 0, 0.75)
    );
    field.position.set(-x, -y, -z);
    landscape.rotation.set(lerp(lookUp, isCompact ? 0.02 : -0.105, settle) + pointerY * 0.012, pointerX * 0.03, 0);
    veilMaterial.opacity = veil;

    skyUniforms.time.value = seconds;
    grassUniforms.time.value = seconds;
    fireflyUniforms.time.value = seconds;
    grassUniforms.cameraX.value = x;
    fireflyUniforms.cameraX.value = x;
    grassUniforms.cameraZ.value = z;
    fireflyUniforms.cameraZ.value = z;
    pole.tick?.(seconds);
  }

  return { object: landscape, resize, update };
}
