import { clamp01 } from "./interpolation";

/** Cuánto se recorrió de una sección: llega a 1 cuando la siguiente toca el borde de arriba. */
export function getSectionTravel(section: HTMLElement): number {
  const { top, height } = section.getBoundingClientRect();
  return clamp01(-top / Math.max(1, height));
}

/** Viaje entre dos secciones: empieza cuando la anterior termina de leerse. */
export function getTravelBetween(previous: HTMLElement, next: HTMLElement): number {
  const { top } = next.getBoundingClientRect();
  const distance = window.innerHeight + top - previous.getBoundingClientRect().bottom;
  return clamp01(1 - top / distance);
}

/** Pantallas recorridas dentro de una sección. Negativo si todavía no llegó. */
export const getSectionDepth = (section: HTMLElement): number =>
  -section.getBoundingClientRect().top / window.innerHeight;

/**
 * Convierte el scroll en un número: 0 es la primera sección, 1 la segunda, etc.
 * Queda fijo mientras se lee una sección y avanza cuando su texto se va.
 */
export function getScrollProgress(sections: HTMLElement[]): number {
  const viewport = window.innerHeight;

  for (let index = 0; index < sections.length; index++) {
    const { top, bottom, height } = sections[index].getBoundingClientRect();
    if (bottom > 0) {
      const readingDistance = height - viewport;
      return index + clamp01((-top - readingDistance) / viewport);
    }
  }

  return sections.length;
}
