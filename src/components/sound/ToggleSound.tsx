"use client";

import { useSyncExternalStore } from "react";
import { getSound, subscribeToSound, toggleSound } from "./soundStore";

interface ToggleSoundProps {
  dict: Dictionary;
}

export default function ToggleSound({ dict }: ToggleSoundProps) {
  const isOn = useSyncExternalStore(subscribeToSound, getSound, () => false);

  // Los dos textos ocupan el mismo lugar, así el menú no se corre al cambiar.
  return (
    <button type="button" onClick={toggleSound} className="nav-link cursor-pointer">
      <span className="grid text-left">
        <span className={`col-start-1 row-start-1 ${isOn ? "invisible" : ""}`}>
          {dict.header.soundOn}
        </span>
        <span className={`col-start-1 row-start-1 ${isOn ? "" : "invisible"}`}>
          {dict.header.soundOff}
        </span>
      </span>
    </button>
  );
}
