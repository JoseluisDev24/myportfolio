import { clamp01, lerp } from "./interpolation";

/** Momentos del viaje al poste (0 es la portada, 1 es Turnafy). */
interface Timing {
  appear: number;
  read: number;
  leave: number;
  gone: number;
}

// Nace chica y lejos mientras las letras del nombre salen por la izquierda.
const WIDE: Timing = { appear: 0.16, read: 0.47, leave: 0.54, gone: 0.63 };
// Con el texto abajo, Turnafy tarda más en asomar y hay más camino libre.
const STACKED: Timing = { appear: 0.24, read: 0.54, leave: 0.65, gone: 0.79 };

const FAR_SCALE = 0.1;
const READ_SCALE = 0.94;
const NEAR_SCALE = 3.4;

/** Ubica la palabra "Proyectos" como si la cámara pasara a través de ella. */
export function placeProjectsTitle(word: HTMLElement, travel: number, isStacked: boolean) {
  const { appear, read, leave, gone } = isStacked ? STACKED : WIDE;
  const arrival = clamp01((travel - appear) / (read - appear));
  const reading = clamp01((travel - read) / (leave - read));
  const exit = clamp01((travel - leave) / (gone - leave));

  // Se multiplica en vez de sumar: así crece como algo que se acerca.
  // Arranca y frena suave, para que no aparezca de golpe.
  const eased = arrival * arrival * (3 - 2 * arrival);
  const scale =
    FAR_SCALE * (READ_SCALE / FAR_SCALE) ** eased *
    (1 / READ_SCALE) ** reading *
    NEAR_SCALE ** (exit * exit);
  // Llega desde el lado del poste y termina en el centro.
  const x = lerp(isStacked ? 0 : 20, 0, eased);
  // En celular el poste queda detrás: la palabra sube al cielo para no pisarlo.
  const y = isStacked ? -20 * eased : 0;
  const opacity = clamp01(arrival * 2.2) * (1 - clamp01(exit * 1.15));

  word.style.transform = `translate3d(${x.toFixed(2)}vw, ${y.toFixed(2)}vh, 0) scale(${scale.toFixed(4)})`;
  word.style.opacity = opacity.toFixed(3);
}

/** Devuelve la palabra a su lugar quieto, el que define la hoja de estilos. */
export function resetProjectsTitle(word: HTMLElement) {
  word.style.removeProperty("transform");
  word.style.removeProperty("opacity");
}
