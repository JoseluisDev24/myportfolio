import * as THREE from "three";
import { clamp01, lerp } from "../interpolation";
import { createPole } from "../objects/pole";
import { createFireflies } from "./fireflies";
import { createGate } from "./gate";
import { createGrass } from "./grass";
import { createGround } from "./ground";
import { GATE_X, GATE_Z, getHeight, GOAL_Z, LETTERS_Z, PITCH_HEIGHT, PITCH_X, PITCH_Z, POLE_Z, RIDGE_HEIGHT, LINE_X, LINE_Z } from "./height";
import { createNameLetters } from "./nameLetters";
import { BALL_Z, createPitch } from "./pitch";
import { createSky } from "./sky";
import { createClothesline } from "./clothesline";

const EYE_HEIGHT = 9;
const TRAVEL_DISTANCE = 236;
/** Dónde frena la cámara frente a la canchita. */
const PITCH_STOP_Z = PITCH_Z + 80;
/** Dónde frena frente a la tranquera. */
const GATE_STOP_Z = GATE_Z + 70;
/** Dónde frena frente a la ropa tendida. */
const LINE_STOP_Z = LINE_Z + 72;
/** En pantallas angostas se encuadra entre la caravana y el farol. */
const GATE_FOCUS_X = GATE_X + 4.5;
/** Cuánto se abre la cámara para no chocar el poste. */
const POLE_DETOUR = 14;
const POLE_SCALE = 0.4;
const GRID_MAX_WIDTH = 1440;
// El corte `md` de Tailwind, para cambiar junto con el resto de la página.
const COMPACT_WIDTH = 768;
// El corte `lg`: hasta acá el texto de los proyectos va debajo del objeto.
const STACKED_WIDTH = 1024;
const HEADER_HEIGHT = 64;
const LETTERS_GAP = 30;
const HALF_VIEW = Math.tan(Math.PI / 12);

interface LandscapeFrame {
  seconds: number;
  /** 0 en la portada, 1 frente al poste. */
  travel: number;
  /** 0 frente al poste, 1 frente a la tranquera. */
  gateTravel: number;
  /** 0 frente a la tranquera, 1 frente a la canchita. */
  pitchTravel: number;
  /** 0 frente a la canchita, 1 frente a la ropa tendida. */
  lineTravel: number;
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
  // Parada en la canchita: lugar de la cámara y de la pelota.
  let pitchCameraX = 0;
  let pitchLookUp = 0;
  let ballX = 0;
  let gateCameraX = 0;
  let gateLookUp = 0;
  let lineCameraX = 0;
  let lineLookUp = 0;

  const lamp = new THREE.Vector2(0, POLE_Z);
  const lettersSpan = new THREE.Vector2();
  const ballSpot = new THREE.Vector2();
  const { object: letters, height: lettersRatio, top: lettersTop } = createNameLetters(["JOSÉ", "LUIS", "ROSANO"]);

  const { sky, cross, uniforms: skyUniforms } = createSky(isMobile);
  const { grass, uniforms: grassUniforms } = createGrass(isMobile ? 20000 : 70000, lamp, lettersSpan);
  const { fireflies, uniforms: fireflyUniforms } = createFireflies(isMobile ? 14 : 34);

  const pole = createPole();
  pole.object.scale.setScalar(POLE_SCALE);
  pole.object.position.set(0, getHeight(0, POLE_Z) + 25 * POLE_SCALE, POLE_Z);

  const pitch = createPitch(ballSpot);
  const gate = createGate();
  const clothesline = createClothesline();

  const field = new THREE.Group();
  field.add(
    createGround(lamp, lettersSpan, ballSpot),
    grass,
    letters,
    fireflies,
    pole.object,
    pitch.object,
    gate.object,
    gate.light,
    clothesline.object,
    clothesline.light
  );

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
    // Igual que las media queries: el ancho cuenta la barra de scroll.
    isCompact = window.innerWidth < COMPACT_WIDTH;
    startEyeHeight = isCompact ? 6 : 10;
    poleStart = isCompact ? 1.3 : 0.56;
    // En pantallas menos anchas el poste se corre a la derecha y deja lugar a la captura.
    poleEnd = isCompact ? 0.3 : THREE.MathUtils.clamp(0.4 + (1.9 - aspect) * 0.3, 0.4, 0.72);

    // El arco y la pelota van a la izquierda; con el texto abajo, al centro.
    const isStacked = window.innerWidth < STACKED_WIDTH;
    const halfWidthAt = (distance: number) => HALF_VIEW * distance * aspect;
    pitchCameraX = PITCH_X - (isStacked ? 0.1 : -0.5) * halfWidthAt(PITCH_STOP_Z - GOAL_Z);
    ballX = pitchCameraX + (isStacked ? -0.35 : -0.42) * halfWidthAt(PITCH_STOP_Z - BALL_Z);
    pitchLookUp = isStacked ? 0.12 : 0.03;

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
    // La tranquera va en el hueco entre el texto y la captura.
    gateCameraX = isStacked
      ? GATE_FOCUS_X
      : GATE_X - 0.1 * margin * halfWidthAt(GATE_STOP_Z - GATE_Z);
    // Se mira más arriba o más abajo según el desnivel, para que el objeto
    // se apoye siempre a la misma altura de la pantalla.
    const getLookUp = (cameraX: number, stopZ: number, x: number, z: number) =>
      Math.atan((getHeight(cameraX, stopZ) + EYE_HEIGHT - getHeight(x, z)) / (stopZ - z)) -
      (isStacked ? 0.062 : 0.15);
    gateLookUp = getLookUp(gateCameraX, GATE_STOP_Z, GATE_X, GATE_Z);

    // La ropa ocupa la mitad derecha; con el texto abajo, va al centro.
    lineCameraX = isStacked
      ? LINE_X
      : LINE_X - 0.54 * margin * halfWidthAt(LINE_STOP_Z - LINE_Z);
    lineLookUp = getLookUp(lineCameraX, LINE_STOP_Z, LINE_X, LINE_Z);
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

  function update({ seconds, travel, gateTravel, pitchTravel, lineTravel, veil, pointerX, pointerY }: LandscapeFrame) {
    landscape.visible = veil < 0.999;
    if (!landscape.visible) return;

    const { smoothstep } = THREE.MathUtils;
    const toGate = smoothstep(gateTravel, 0, 1);
    const toPitch = smoothstep(pitchTravel, 0, 1);
    const poleStopZ = -travel * TRAVEL_DISTANCE;
    const toLine = smoothstep(lineTravel, 0, 1);
    const pitchZ = lerp(lerp(poleStopZ, GATE_STOP_Z, toGate), PITCH_STOP_Z, toPitch);
    const z = lerp(pitchZ, LINE_STOP_Z, toLine);

    // La cámara se abre hacia la derecha y pasa por al lado de las letras.
    const settle = smoothstep(travel, 0.1, 1);
    const poleX = getCameraX(poleStopZ, lerp(poleStart, poleEnd, settle));
    // Rodea el poste por la izquierda antes de ir hacia la tranquera.
    const detour = Math.sin(Math.PI * clamp01(gateTravel / 0.6)) * POLE_DETOUR;
    const gateX = lerp(poleX, gateCameraX, smoothstep(gateTravel, 0.4, 1)) - detour;
    // Cruza la tranquera por el medio y recién después dobla hacia la cancha.
    const throughGate = lerp(gateX, GATE_X, smoothstep(pitchTravel, 0, 0.22));
    const pitchX = lerp(throughGate, pitchCameraX, smoothstep(pitchTravel, 0.36, 1));
    // Se corre primero al costado, para no atravesar el arco.
    const x = lerp(pitchX, lineCameraX, smoothstep(lineTravel, 0, 0.5));

    const walkY = lerp(
      RIDGE_HEIGHT + startEyeHeight,
      getHeight(x, z) + EYE_HEIGHT,
      smoothstep(travel, 0, 0.75)
    );
    const pitchY = lerp(walkY, PITCH_HEIGHT + EYE_HEIGHT, smoothstep(pitchTravel, 0.6, 1));
    const y = lerp(pitchY, getHeight(x, z) + EYE_HEIGHT, smoothstep(lineTravel, 0, 0.3));
    field.position.set(-x, -y, -z);
    const poleLook = lerp(lookUp, isCompact ? 0.02 : -0.105, settle);
    const pitchLook = lerp(lerp(poleLook, gateLookUp, toGate), pitchLookUp, toPitch);
    const look = lerp(pitchLook, lineLookUp, toLine);
    landscape.rotation.set(look + pointerY * 0.012, pointerX * 0.03, 0);
    veilMaterial.opacity = veil;

    skyUniforms.time.value = seconds;
    grassUniforms.time.value = seconds;
    fireflyUniforms.time.value = seconds;
    grassUniforms.cameraX.value = x;
    fireflyUniforms.cameraX.value = x;
    grassUniforms.cameraZ.value = z;
    fireflyUniforms.cameraZ.value = z;
    pole.tick?.(seconds);
    gate.update(seconds, gateTravel, pitchTravel);
    pitch.update(pitchTravel, lineTravel, ballX);
    clothesline.update(seconds, lineTravel);
  }

  return { object: landscape, textures: [...pitch.textures, ...gate.textures, ...clothesline.textures], resize, update };
}
