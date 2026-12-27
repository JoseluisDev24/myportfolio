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

// La canchita: un rectángulo plano detrás de la ropa tendida.
export const PITCH_X = -60;
export const PITCH_Z = -1190;
export const PITCH_HALF_WIDTH = 46;
export const PITCH_HALF_DEPTH = 70;
export const PITCH_HEIGHT = 0;
export const GOAL_Z = PITCH_Z - PITCH_HALF_DEPTH + 2;
// La tranquera, entre el poste y la ropa tendida.
export const GATE_X = 26;
export const GATE_Z = -600;
// La ropa tendida, entre la tranquera y la canchita.
export const LINE_X = 40;
export const LINE_Z = -850;
// El fogón, donde termina el viaje.
export const FIRE_X = 30;
export const FIRE_Z = -1400;
/** Franja donde las lomas bajan hasta la cancha. */
const PITCH_SLOPE = 45;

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
  const field = hills + (ridge - hills) * nearRidge;
  const toPitch = Math.max(
    Math.abs(x - PITCH_X) - PITCH_HALF_WIDTH,
    Math.abs(z - PITCH_Z) - PITCH_HALF_DEPTH
  );
  return PITCH_HEIGHT + (field - PITCH_HEIGHT) * smoothstep(3, PITCH_SLOPE, toPitch);
}

export const heightGLSL = /* glsl */ `
  /** Distancia al borde de la cancha: negativa adentro. */
  float getPitchEdge(vec2 p) {
    vec2 d = abs(p - vec2(${PITCH_X.toFixed(1)}, ${PITCH_Z.toFixed(1)}));
    return max(d.x - ${PITCH_HALF_WIDTH.toFixed(1)}, d.y - ${PITCH_HALF_DEPTH.toFixed(1)});
  }

  float getHeight(vec2 p) {
    float toPole = p.y - (${POLE_Z.toFixed(1)});
    float hills = 6.0 * sin(p.x * 0.011 + 1.3) * cos(p.y * 0.009)
      + 7.0 * sin(p.y * 0.0085 + p.x * 0.004 + 0.6)
      + 2.5 * sin(p.x * 0.027 + p.y * 0.021)
      + 0.7 * sin(p.x * 0.07 + p.y * 0.05)
      + 9.0 * exp(-(p.x * p.x + toPole * toPole) / 9000.0);
    float toLetters = (p.y - (${LETTERS_Z.toFixed(1)})) / 45.0;
    float ridge = ${RIDGE_HEIGHT.toFixed(1)} - 5.0 * (1.0 - exp(-toLetters * toLetters)) + hills * 0.06;
    float field = mix(hills, ridge, smoothstep(-200.0, -122.0, p.y));
    return mix(${PITCH_HEIGHT.toFixed(1)}, field, smoothstep(3.0, ${PITCH_SLOPE.toFixed(1)}, getPitchEdge(p)));
  }
`;

/** Luz sobre el campo: el poste, los focos de las letras, las torres de la cancha, el farol, la ropa tendida y el fogón. */
export const lampGLSL = /* glsl */ `
  uniform vec2 lamp;
  // x: centro de las letras, y: mitad de su ancho.
  uniform vec2 letters;
  // Cuánto alumbra el fogón en este momento.
  uniform float fire;

  vec3 getLamp(vec2 p) {
    vec2 d = p - lamp;
    float pole = exp(-dot(d, d) / 900.0);
    float side = max(abs(p.x - letters.x) - letters.y, 0.0) / 7.0;
    float front = (p.y - (${(LETTERS_Z + 3).toFixed(1)})) / 8.0;
    float spots = exp(-side * side - front * front);
    vec2 toPitch = max(abs(p - vec2(${PITCH_X.toFixed(1)}, ${PITCH_Z.toFixed(1)})) - vec2(${PITCH_HALF_WIDTH.toFixed(1)}, ${PITCH_HALF_DEPTH.toFixed(1)}), 0.0);
    float towers = exp(-dot(toPitch, toPitch) / 500.0);
    vec2 toLine = (p - vec2(${LINE_X.toFixed(1)}, ${(LINE_Z + 8).toFixed(1)})) / vec2(1.25, 1.0);
    vec2 toFire = p - vec2(${FIRE_X.toFixed(1)}, ${FIRE_Z.toFixed(1)});
    vec2 toLantern = p - vec2(${(GATE_X + 6).toFixed(1)}, ${(GATE_Z + 6).toFixed(1)});
    return vec3(0.62, 0.45, 0.26) * (pole + spots * 0.55) + vec3(0.2, 0.22, 0.17) * towers
      + vec3(0.62, 0.45, 0.26) * 0.8 * exp(-dot(toLantern, toLantern) / 420.0)
      + vec3(0.62, 0.45, 0.26) * 0.75 * exp(-dot(toLine, toLine) / 380.0)
      + vec3(0.72, 0.36, 0.13) * fire * exp(-dot(toFire, toFire) / 420.0);
  }
`;
