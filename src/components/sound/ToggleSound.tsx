"use client";

import { useSyncExternalStore } from "react";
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
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-7"
      >
        <path d="M3.5 14v-2.5a8.5 8.5 0 0 1 17 0V14" />
        <rect x="2" y="14" width="3.5" height="6.5" rx="1.5" />
        <rect x="18.5" y="14" width="3.5" height="6.5" rx="1.5" />
        {/* Quietas y bajas en silencio; se mueven cuando hay música. */}
        <g className="sound-bars" data-playing={isOn}>
          <path d="M9 12v6" />
          <path d="M12 10v10" />
          <path d="M15 12v6" />
        </g>
      </svg>
    </button>
  );
}
