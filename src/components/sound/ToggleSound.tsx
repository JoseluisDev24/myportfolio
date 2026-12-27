"use client";

import { useSyncExternalStore } from "react";
import HeadphonesIcon from "./HeadphonesIcon";
import { getSound, subscribeToSound, toggleSound } from "./soundStore";

interface ToggleSoundProps {
  dict: Dictionary;
}

export default function ToggleSound({ dict }: ToggleSoundProps) {
  const isOn = useSyncExternalStore(subscribeToSound, getSound, () => false);
  const label = isOn ? dict.header.soundOff : dict.header.soundOn;

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={label}
      title={label}
      className="nav-link min-w-11 cursor-pointer justify-center"
    >
      <HeadphonesIcon isPlaying={isOn} className="size-7" />
    </button>
  );
}
