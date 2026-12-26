/**
 * Altura del campo en cada punto. Está escrita dos veces porque la usan
 * el procesador (cámara, letras y poste) y la tarjeta gráfica (suelo y pasto).
 * Si se cambia una, hay que cambiar la otra.
 */
const { sin, cos, exp } = Math;

export const POLE_Z = -330;
export const LETTERS_Z = -105;
/** Altura de la loma donde se apoyan las letras. */
export const RIDGE_HEIGHT = 6;

const smoothstep = (from: number, to: number, value: number) => {
  const t = Math.min(1, Math.max(0, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
};

export function getHeight(x: number, z: number) {
  const hills =
    6 * sin(x * 0.011 + 1.3) * cos(z * 0.009) +
    7 * sin(z * 0.0085 + x * 0.004 + 0.6) +
    2.5 * sin(x * 0.027 + z * 0.021) +
    0.7 * sin(x * 0.07 + z * 0.05) +
    9 * exp(-(x * x + (z - POLE_Z) ** 2) / 9000);
  const ridge =
    RIDGE_HEIGHT - 5 * (1 - exp(-(((z - LETTERS_Z) / 45) ** 2))) + hills * 0.06;
  const nearRidge = smoothstep(-200, -122, z);
  return hills + (ridge - hills) * nearRidge;
}

export const heightGLSL = /* glsl */ `
  float getHeight(vec2 p) {
    float toPole = p.y - (${POLE_Z.toFixed(1)});
    float hills = 6.0 * sin(p.x * 0.011 + 1.3) * cos(p.y * 0.009)
      + 7.0 * sin(p.y * 0.0085 + p.x * 0.004 + 0.6)
      + 2.5 * sin(p.x * 0.027 + p.y * 0.021)
      + 0.7 * sin(p.x * 0.07 + p.y * 0.05)
      + 9.0 * exp(-(p.x * p.x + toPole * toPole) / 9000.0);
    float toLetters = (p.y - (${LETTERS_Z.toFixed(1)})) / 45.0;
    float ridge = ${RIDGE_HEIGHT.toFixed(1)} - 5.0 * (1.0 - exp(-toLetters * toLetters)) + hills * 0.06;
    return mix(hills, ridge, smoothstep(-200.0, -122.0, p.y));
  }
`;

/** Luz cálida sobre el campo: la del poste y la de los focos de las letras. */
export const lampGLSL = /* glsl */ `
  uniform vec2 lamp;
  // x: centro de las letras, y: mitad de su ancho.
  uniform vec2 letters;

  vec3 getLamp(vec2 p) {
    vec2 d = p - lamp;
    float pole = exp(-dot(d, d) / 900.0);
    float side = max(abs(p.x - letters.x) - letters.y, 0.0) / 7.0;
    float front = (p.y - (${(LETTERS_Z + 3).toFixed(1)})) / 8.0;
    float spots = exp(-side * side - front * front);
    return vec3(0.62, 0.45, 0.26) * (pole + spots * 0.55);
  }
`;
