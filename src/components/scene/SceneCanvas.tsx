"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { createScene, type SceneHandle } from "./createScene";

export default function SceneCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!canvasRef.current) return;
    try {
      sceneRef.current = createScene(canvasRef.current);
    } catch (error) {
      // Sin WebGL la página se lee igual, solo que sin fondo 3D.
      console.warn("No se pudo iniciar la escena 3D", error);
    }
    return () => {
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  useEffect(() => {
    sceneRef.current?.refreshSections();
  }, [pathname]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 block h-lvh w-full"
    />
  );
}
