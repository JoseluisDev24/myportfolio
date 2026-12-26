export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** Punto intermedio entre a y b: t = 0 da a, t = 1 da b. */
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/**
 * Acerca `current` a `target` un poco por cuadro. Usa el tiempo transcurrido
 * para que la velocidad sea la misma en pantallas de 60 y de 144 Hz.
 */
export const damp = (
  current: number,
  target: number,
  speed: number,
  deltaSeconds: number
) => lerp(current, target, 1 - Math.exp(-speed * deltaSeconds));
