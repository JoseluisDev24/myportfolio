"use client";

import { useSyncExternalStore } from "react";
import HeadphonesIcon from "./HeadphonesIcon";
import { getSound, subscribeToSound, toggleSound } from "./soundStore";

interface SoundHintProps {
  dict: Dictionary;
}

/** Invita a poner música desde la portada. Es el mismo control que el del menú. */
export default function SoundHint({ dict }: SoundHintProps) {
  const isOn = useSyncExternalStore(subscribeToSound, getSound, () => false);
  const { scroll, soundOn, soundOff } = dict.hero;

  return (
    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-soft">
      <span>{scroll}</span>
      <button
        type="button"
        onClick={toggleSound}
        className="group inline-flex min-h-11 cursor-pointer items-center gap-2 transition-colors duration-150 hover:text-ink"
      >
        <HeadphonesIcon isPlaying={isOn} className="size-5 shrink-0" />
        <span className="underline decoration-1 underline-offset-[0.2em]">
          {isOn ? soundOff : soundOn}
        </span>
      </button>
    </p>
  );
}
