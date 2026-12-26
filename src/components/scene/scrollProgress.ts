import { clamp01 } from "./interpolation";

/** Avance dentro de una sección más alta que la pantalla, de 0 a 1. */
export function getSectionTravel(section: HTMLElement): number {
  const { top, height } = section.getBoundingClientRect();
  return clamp01(-top / Math.max(1, height - window.innerHeight));
}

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
