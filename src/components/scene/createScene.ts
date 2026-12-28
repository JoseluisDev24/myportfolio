import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { clamp01, damp } from "./interpolation";
import { createLandscape } from "./landscape/createLandscape";
import { createParticles } from "./particles";
import { placeProjectsTitle, resetProjectsTitle } from "./projectsTitle";
import { getScrollProgress, getSectionDepth, getSectionTravel, getTravelBetween } from "./scrollProgress";

const MOBILE_WIDTH = 760;
// El corte `lg` de Tailwind: desde acá el texto va al lado del poste.
const SIDE_BY_SIDE_WIDTH = 1024;
// Con este ángulo y esta distancia, el alto de la pantalla mide 100 unidades.
const CAMERA_ANGLE = 30;
const CAMERA_DISTANCE = 187;

export interface SceneHandle {
  /** Vuelve a buscar las secciones de la página, por ejemplo al navegar. */
  refreshSections: () => void;
  dispose: () => void;
}

export function createScene(canvas: HTMLCanvasElement): SceneHandle {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const isMobile = window.innerWidth <= MOBILE_WIDTH;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  // Leer los errores de cada shader frena la página: solo hace falta al programar.
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production";
  // Va antes de compilar: cambiar el tamaño del canvas espera a que la tarjeta
  // gráfica termine todo lo pendiente, y con los shaders en cola son segundos.
  resizeCanvas();

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(CAMERA_ANGLE, 1, 1, 900);
  camera.position.z = CAMERA_DISTANCE;

  // Un cuarto virtual que se refleja en los materiales.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.04);
  room.dispose();
  pmrem.dispose();
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.25;

  const sun = new THREE.DirectionalLight("#dfe8f2", 0.7);
  sun.position.set(-60, 90, 110);
  scene.add(sun);

  const { points, uniforms } = createParticles(isMobile ? 700 : 1600);
  scene.add(points);

  const landscape = createLandscape(isMobile, CAMERA_DISTANCE);
  scene.add(landscape.object);
  let sections: HTMLElement[] = [];
  let progress = 0;
  let travel = 0;
  let pitchTravel = 0;
  let lineTravel = 0;
  let gateTravel = 0;
  let fireTravel = 0;
  let skyTravel = 0;
  // La escena aparece de a poco; el texto ya está desde el principio.
  let entrance = 0;
  let isDisposed = false;
  // Hasta que los shaders estén compilados no se dibuja nada.
  let isReady = false;
  let lastTime = 0;
  const pointer = { x: 0, y: 0, smoothX: 0, smoothY: 0 };

  /** Solo toca el canvas si el tamaño cambió de verdad. */
  function resizeCanvas() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, width <= MOBILE_WIDTH ? 1.5 : 2);
    const isSame =
      canvas.width === Math.floor(width * ratio) && canvas.height === Math.floor(height * ratio);
    if (!isSame) renderer.setDrawingBufferSize(width, height, ratio);
  }

  function resize() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height) return;

    resizeCanvas();
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    uniforms.viewportHeight.value = canvas.height;

    const copy = document.querySelector("[data-hero-copy]");
    const copyTop = copy ? copy.getBoundingClientRect().top + window.scrollY : height * 0.7;
    landscape.resize(width, height, canvas.height, copyTop);
  }

  /** Cuánto se apaga el campo: 0 se ve entero, 1 quedan solo las partículas. */
  function getFieldExit() {
    const last = sections.length - 1;
    if (last === 0) return clamp01(progress / 0.7);
    if (window.innerWidth >= SIDE_BY_SIDE_WIDTH) return clamp01((progress - last) / 0.7);

    // Con el texto abajo, al subir pasa por delante del objeto: el campo se
    // apaga mientras se lee y vuelve en el viaje a la sección siguiente.
    return sections.slice(1).reduce((exit, section, i) => {
      const reading = clamp01(getSectionDepth(section) / 0.4);
      const next = sections[i + 2];
      const leaving = next ? clamp01((getTravelBetween(section, next) - 0.4) / 0.3) : 0;
      return Math.max(exit, reading * (1 - leaving));
    }, 0);
  }

  /** La página puede cambiar con la escena andando: se compara en cada cuadro. */
  function syncSections() {
    const found = document.querySelectorAll<HTMLElement>("[data-scene-section]");
    const isSame =
      found.length === sections.length && sections.every((section, i) => section === found[i]);
    if (isSame) return;
    sections = [...found];
    resize();
  }

  function draw(seconds: number, deltaSeconds: number) {
    syncSections();
    const isStill = reducedMotion.matches;
    const target = sections.length ? getScrollProgress(sections) : 0;
    progress = isStill ? Math.round(target) : damp(progress, target, 5, deltaSeconds);
    pointer.smoothX = damp(pointer.smoothX, pointer.x, 4, deltaSeconds);
    pointer.smoothY = damp(pointer.smoothY, pointer.y, 4, deltaSeconds);

    const hasLandscape = sections.length > 0;
    const targetTravel = hasLandscape ? getSectionTravel(sections[0]) : 0;
    // Sin movimiento no hay viaje: se corta de la portada al poste.
    travel = isStill ? Math.round(targetTravel) : damp(travel, targetTravel, 5, deltaSeconds);
    const [, polePart, gatePart, linePart, pitchPart, firePart, skyPart] = sections;
    const targetGate = gatePart ? getTravelBetween(polePart, gatePart) : 0;
    gateTravel = isStill ? Math.round(targetGate) : damp(gateTravel, targetGate, 5, deltaSeconds);
    const targetLine = linePart ? getTravelBetween(gatePart, linePart) : 0;
    lineTravel = isStill ? Math.round(targetLine) : damp(lineTravel, targetLine, 5, deltaSeconds);
    const targetPitch = pitchPart ? getTravelBetween(linePart, pitchPart) : 0;
    pitchTravel = isStill ? Math.round(targetPitch) : damp(pitchTravel, targetPitch, 5, deltaSeconds);
    const targetFire = firePart ? getTravelBetween(pitchPart, firePart) : 0;
    fireTravel = isStill ? Math.round(targetFire) : damp(fireTravel, targetFire, 5, deltaSeconds);
    const targetSky = skyPart ? getTravelBetween(firePart, skyPart) : 0;
    skyTravel = isStill ? Math.round(targetSky) : damp(skyTravel, targetSky, 5, deltaSeconds);
    entrance = isStill ? 1 : clamp01(entrance + deltaSeconds / 1.4);
    // Quieto, el título cruzaría las letras y el poste: el campo se apaga mientras pasa.
    const isTitlePassing = isStill && targetTravel > 0.4 && targetTravel < 0.93;
    const exit = hasLandscape && !isTitlePassing ? getFieldExit() : 1;
    const veil = Math.max(1 - entrance, exit);
    landscape.update({
      seconds,
      travel,
      pitchTravel,
      lineTravel,
      gateTravel,
      fireTravel,
      skyTravel,
      veil,
      pointerX: pointer.smoothX,
      pointerY: pointer.smoothY,
    });

    // El texto se apaga antes de que las letras pasen por detrás.
    const page = document.documentElement;
    page.style.setProperty("--hero-fade", isStill ? "1" : clamp01(1 - travel * 6).toFixed(3));
    if (hasLandscape && !page.dataset.scene) page.dataset.scene = "ready";

    const title = document.querySelector<HTMLElement>("[data-projects-title]");
    if (title && isStill) resetProjectsTitle(title);
    else if (title) placeProjectsTitle(title, travel, window.innerWidth < SIDE_BY_SIDE_WIDTH);

    // Fuera del campo vuelve el túnel de partículas.
    uniforms.opacity.value = exit;
    // Las partículas cercanas se corren más que las lejanas y dan profundidad.
    points.position.set(-pointer.smoothX * 5, pointer.smoothY * 4, 0);
    uniforms.travel.value = progress * 285 + (isStill ? 0 : seconds * 3.5);
    renderer.render(scene, camera);
  }

  function frame(time: number) {
    // Tras una pausa larga no se salta: cada cuadro avanza como mucho 50 ms.
    const deltaSeconds = clamp01((time - lastTime) / 50) * 0.05;
    lastTime = time;
    draw(time / 1000, deltaSeconds);
  }

  /** Sin movimiento, o con la pestaña oculta, no hay bucle de dibujo. */
  function updateLoop() {
    if (!isReady) return;
    const shouldRun = !document.hidden && !reducedMotion.matches;
    renderer.setAnimationLoop(shouldRun ? frame : null);
    if (reducedMotion.matches) draw(0, 0);
  }

  function drawIfStill() {
    if (isReady && reducedMotion.matches) draw(0, 0);
  }

  function refreshSections() {
    syncSections();
    resize();
    drawIfStill();
  }

  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== "mouse") return;
    pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
  }

  const resizeObserver = new ResizeObserver(() => {
    resize();
    drawIfStill();
  });

  refreshSections();
  // Al llegar la tipografía, el texto puede cambiar de alto.
  document.fonts.ready.then(() => {
    if (isDisposed) return;
    resize();
    drawIfStill();
  });
  // Si se entra a mitad de página, la escena empieza en ese punto.
  if (sections.length) {
    progress = getScrollProgress(sections);
    travel = getSectionTravel(sections[0]);
    if (sections[2]) gateTravel = getTravelBetween(sections[1], sections[2]);
    if (sections[3]) lineTravel = getTravelBetween(sections[2], sections[3]);
    if (sections[4]) pitchTravel = getTravelBetween(sections[3], sections[4]);
    if (sections[5]) fireTravel = getTravelBetween(sections[4], sections[5]);
    if (sections[6]) skyTravel = getTravelBetween(sections[5], sections[6]);
  }
  resizeObserver.observe(canvas);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("scroll", drawIfStill, { passive: true });
  document.addEventListener("visibilitychange", updateLoop);
  reducedMotion.addEventListener("change", updateLoop);

  // Prepara todo de entrada: si no, la canchita traba el scroll al aparecer.
  // La tarjeta gráfica compila en paralelo y la página sigue respondiendo.
  renderer.compileAsync(scene, camera).then(() => {
    // Si se desmontó mientras compilaba, recién ahora se puede liberar.
    if (isDisposed) return freeMemory();
    landscape.textures.forEach((texture) => renderer.initTexture(texture));
    isReady = true;
    updateLoop();
  });

  function dispose() {
    isDisposed = true;
    renderer.setAnimationLoop(null);
    resizeObserver.disconnect();
    window.removeEventListener("pointermove", onPointerMove);
    window.removeEventListener("scroll", drawIfStill);
    document.removeEventListener("visibilitychange", updateLoop);
    reducedMotion.removeEventListener("change", updateLoop);
    delete document.documentElement.dataset.scene;
    const title = document.querySelector<HTMLElement>("[data-projects-title]");
    if (title) resetProjectsTitle(title);
    if (isReady) freeMemory();
  }

  /** Three.js no libera solo la memoria de la tarjeta gráfica. */
  function freeMemory() {
    scene.traverse((node) => {
      if (
        node instanceof THREE.Mesh ||
        node instanceof THREE.Points ||
        node instanceof THREE.LineSegments ||
        node instanceof THREE.Sprite
      ) {
        node.geometry.dispose();
        [node.material].flat().forEach((material) => {
          if (material.map instanceof THREE.Texture) material.map.dispose();
          material.dispose();
        });
      }
    });
    environment.dispose();
    renderer.dispose();
  }

  return { refreshSections, dispose };
}
