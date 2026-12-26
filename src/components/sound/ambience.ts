/** El campo de noche, generado por código: no hay archivos de audio. */
const { PI, sin, random } = Math;

export interface Ambience {
  /** `field`: volumen del campo, de 0 a 1. `pole`: cercanía al poste, de 0 a 1. */
  setPlace: (field: number, pole: number) => void;
  fadeTo: (volume: number) => void;
}

function createBuffer(
  context: BaseAudioContext,
  seconds: number,
  fill: (samples: Float32Array, rate: number) => void
) {
  const buffer = context.createBuffer(1, seconds * context.sampleRate, context.sampleRate);
  fill(buffer.getChannelData(0), context.sampleRate);
  return buffer;
}

/** Suma un tono corto que entra y sale suave, para que no haga "clic". */
function addPulse(
  samples: Float32Array,
  rate: number,
  start: number,
  duration: number,
  pitch: number,
  volume: number
) {
  const first = Math.floor(start * rate);
  const length = Math.min(Math.floor(duration * rate), samples.length - first);
  for (let i = 0; i < length; i++) {
    const envelope = sin((PI * i) / length) ** 2;
    samples[first + i] += sin((2 * PI * pitch * i) / rate) * envelope * volume;
  }
}

/** Un grillo es un tono muy agudo cortado en grupos de pulsos. */
const createCricket = (context: BaseAudioContext, seconds: number, pitch: number, period: number) =>
  createBuffer(context, seconds, (samples, rate) => {
    let time = random() * period;
    while (time < seconds - 0.2) {
      for (let pulse = 0; pulse < 4; pulse++) {
        addPulse(samples, rate, time + pulse * 0.032, 0.021, pitch, 0.55 + pulse * 0.15);
      }
      // Cada tanto se calla un momento, como los de verdad.
      time += period * (0.94 + random() * 0.12) + (random() < 0.07 ? 1.4 : 0);
    }
  });

/** Una rana lejana: pulsos graves muy seguidos, en grupos de dos o tres. */
const createFrog = (context: BaseAudioContext, seconds: number) =>
  createBuffer(context, seconds, (samples, rate) => {
    for (let time = 3; time < seconds - 2; time += 5 + random() * 5) {
      const croaks = random() < 0.5 ? 2 : 3;
      for (let croak = 0; croak < croaks; croak++) {
        for (let pulse = 0; pulse < 9; pulse++) {
          const volume = sin((PI * (pulse + 1)) / 10);
          addPulse(samples, rate, time + croak * 0.45 + pulse * 0.022, 0.02, 640 - pulse * 9, volume);
        }
      }
    }
  });

const createNoise = (context: BaseAudioContext, seconds: number) =>
  createBuffer(context, seconds, (samples) => {
    for (let i = 0; i < samples.length; i++) samples[i] = random() * 2 - 1;
  });

export function createAmbience(context: BaseAudioContext): Ambience {
  const createGain = (value: number, output: AudioNode) => {
    const gain = context.createGain();
    gain.gain.value = value;
    gain.connect(output);
    return gain;
  };

  const createFilter = (type: BiquadFilterType, frequency: number, output: AudioNode) => {
    const filter = context.createBiquadFilter();
    filter.type = type;
    filter.frequency.value = frequency;
    filter.connect(output);
    return filter;
  };

  const loop = (buffer: AudioBuffer, output: AudioNode) => {
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.connect(output);
    source.start();
  };

  const oscillate = (frequency: number, output: AudioNode | AudioParam) => {
    const oscillator = context.createOscillator();
    oscillator.frequency.value = frequency;
    // connect() tiene dos firmas y TypeScript pide elegir una.
    if (output instanceof AudioParam) oscillator.connect(output);
    else oscillator.connect(output);
    oscillator.start();
  };

  /** Mueve un parámetro despacio, hacia arriba y hacia abajo. */
  const sway = (param: AudioParam, frequency: number, amount: number) => {
    const depth = context.createGain();
    depth.gain.value = amount;
    depth.connect(param);
    oscillate(frequency, depth);
  };

  const pan = (position: number, output: AudioNode) => {
    const panner = context.createStereoPanner();
    panner.pan.value = position;
    panner.connect(output);
    return panner;
  };

  const master = createGain(0, context.destination);
  const field = createGain(1, master);

  // Duraciones distintas: las vueltas no coinciden y no se nota la repetición.
  const crickets = [
    { seconds: 13, pitch: 4350, period: 0.62, side: -0.7, volume: 0.03 },
    { seconds: 17, pitch: 4720, period: 0.71, side: 0.55, volume: 0.02 },
    { seconds: 19, pitch: 4080, period: 0.55, side: 0.15, volume: 0.011 },
    { seconds: 11, pitch: 5050, period: 0.83, side: -0.25, volume: 0.008 },
  ];
  for (const { seconds, pitch, period, side, volume } of crickets) {
    loop(createCricket(context, seconds, pitch, period), createGain(volume, pan(side, field)));
  }

  loop(createFrog(context, 37), createGain(0.022, pan(0.8, field)));

  const noise = createNoise(context, 7);
  const wind = createGain(0.09, field);
  const windTone = createFilter("lowpass", 420, wind);
  sway(wind.gain, 0.07, 0.035);
  sway(wind.gain, 0.031, 0.025);
  sway(windTone.frequency, 0.05, 160);
  loop(noise, windTone);

  // El roce del pasto sube y baja con la misma ráfaga que el viento.
  const rustle = createGain(0.007, field);
  sway(rustle.gain, 0.07, 0.005);
  loop(noise, createFilter("bandpass", 2600, rustle));

  // La red uruguaya es de 50 Hz y las lámparas zumban al doble, 100 Hz.
  const hum = createGain(0, master);
  for (const [frequency, volume] of [[100, 0.5], [200, 0.3], [300, 0.22], [500, 0.1]]) {
    oscillate(frequency, createGain(volume, hum));
  }

  return {
    setPlace: (fieldVolume, pole) => {
      field.gain.setTargetAtTime(fieldVolume, context.currentTime, 0.4);
      hum.gain.setTargetAtTime(pole ** 3 * 0.05, context.currentTime, 0.3);
    },
    fadeTo: (volume) => master.gain.setTargetAtTime(volume, context.currentTime, volume ? 0.7 : 0.2),
  };
}
