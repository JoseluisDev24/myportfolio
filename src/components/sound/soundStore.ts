import { createAmbience } from "./ambience";

// Vive fuera de React: así la música sigue al cambiar de página y los dos
// controles, el del menú y el de celular, muestran siempre lo mismo.

// "Sweet September", de Arulo. Mixkit Stock Music Free License.
const TRACK = "/audio/sweet-september.mp3";
// La mezcla: la música adelante y el campo apenas detrás.
const MUSIC_VOLUME = 0.25;
const FIELD_VOLUME = 0.6;
const FADE_OUT_MS = 1500;

interface Player {
  audio: HTMLAudioElement;
  context: AudioContext;
  /** Volumen general, para entrar y salir de a poco. */
  master: GainNode;
}

let isOn = false;
let player: Player | null = null;
let pauseTimer: number | undefined;
const listeners = new Set<() => void>();

function setOn(value: boolean) {
  isOn = value;
  listeners.forEach((listener) => listener());
}

/** El tema se descarga recién acá, la primera vez que alguien lo activa. */
function createPlayer(): Player {
  const audio = new Audio(TRACK);
  audio.loop = true;
  // En iPhone no se puede cambiar audio.volume; este nodo funciona en todos.
  const context = new AudioContext();
  const master = context.createGain();
  master.gain.value = 0;
  master.connect(context.destination);

  const music = context.createGain();
  music.gain.value = MUSIC_VOLUME;
  context.createMediaElementSource(audio).connect(music).connect(master);

  const field = context.createGain();
  field.gain.value = FIELD_VOLUME;
  field.connect(master);
  createAmbience(context, field);

  document.addEventListener("visibilitychange", onVisibilityChange);
  return { audio, context, master };
}

/** `seconds` marca el ritmo: el cambio se completa en unas tres veces ese tiempo. */
function fadeTo({ context, master }: Player, volume: number, seconds: number) {
  master.gain.cancelScheduledValues(context.currentTime);
  master.gain.setTargetAtTime(volume, context.currentTime, seconds);
}

async function play({ audio, context }: Player) {
  try {
    await Promise.all([context.resume(), audio.play()]);
  } catch (error) {
    // Si se apagó o se ocultó la pestaña mientras cargaba, no es un error.
    if (!isOn || document.hidden) return;
    console.warn("No se pudo reproducir la música", error);
    setOn(false);
  }
}

function pause({ audio, context }: Player) {
  audio.pause();
  void context.suspend();
}

function onVisibilityChange() {
  if (!player) return;
  if (document.hidden) pause(player);
  else if (isOn) void play(player);
}

export function toggleSound() {
  window.clearTimeout(pauseTimer);
  setOn(!isOn);

  if (isOn) {
    try {
      player ??= createPlayer();
    } catch (error) {
      console.warn("Este navegador no permite reproducir la música", error);
      setOn(false);
      return;
    }
    void play(player);
    fadeTo(player, 1, 1.2);
  } else if (player) {
    fadeTo(player, 0, 0.3);
    pauseTimer = window.setTimeout(pause, FADE_OUT_MS, player);
  }
}

export const getSound = () => isOn;

export function subscribeToSound(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
