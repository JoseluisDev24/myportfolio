import { getScrollProgress, getSectionTravel } from "@/components/scene/scrollProgress";
import type { Ambience } from "./ambience";

// Vive fuera de React: así sigue sonando al cambiar de página y los dos
// controles, el del menú y el de celular, muestran siempre lo mismo.
const FADE_OUT_MS = 1200;
const QUIET_FIELD = 0.3;

let isOn = false;
let context: AudioContext | null = null;
let ambience: Ambience | null = null;
let followTimer: number | undefined;
let suspendTimer: number | undefined;
const listeners = new Set<() => void>();

function setOn(value: boolean) {
  isOn = value;
  listeners.forEach((listener) => listener());
}

/** Ajusta el sonido según el lugar del recorrido. */
function followScroll() {
  const hero = document.querySelector<HTMLElement>("[data-scene-section]");
  const left = hero ? getScrollProgress([hero]) : 1;
  const travel = hero ? getSectionTravel(hero) : 0;
  ambience?.setPlace(1 - left * (1 - QUIET_FIELD), travel * (1 - left));
}

function onVisibilityChange() {
  if (document.hidden) void context?.suspend();
  else if (isOn) void context?.resume();
}

async function turnOn() {
  setOn(true);
  window.clearTimeout(suspendTimer);
  try {
    // Va antes de cualquier espera: Safari solo permite audio dentro del clic.
    if (!context) {
      context = new AudioContext();
      document.addEventListener("visibilitychange", onVisibilityChange);
    }
    void context.resume();
    const { createAmbience } = await import("./ambience");
    ambience ??= createAmbience(context);
    // Pudo apagarse mientras cargaba.
    if (!isOn) return;
    followScroll();
    ambience.fadeTo(1);
    window.clearInterval(followTimer);
    followTimer = window.setInterval(followScroll, 150);
  } catch (error) {
    console.warn("No se pudo iniciar el sonido", error);
    setOn(false);
  }
}

function turnOff() {
  setOn(false);
  window.clearInterval(followTimer);
  window.clearTimeout(suspendTimer);
  ambience?.fadeTo(0);
  suspendTimer = window.setTimeout(() => void context?.suspend(), FADE_OUT_MS);
}

export const toggleSound = () => (isOn ? turnOff() : void turnOn());
export const getSound = () => isOn;

export function subscribeToSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
