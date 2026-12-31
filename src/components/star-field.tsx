"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { attachSky } from "./stars";

const motionQuery = "(prefers-reduced-motion: reduce)";
function watchMotion(update: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
function systemMotion() {
  return !window.matchMedia(motionQuery).matches;
}

// The system sets the initial preference. An explicit choice in the UI wins.
export function useStarEffects() {
  const system = useSyncExternalStore(watchMotion, systemMotion, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? system;
  return { playing, toggle: () => setChoice(!playing) };
}

export function StarField({
  playing,
  light,
}: {
  playing: boolean;
  light: boolean;
}) {
  const sky = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (sky.current) return attachSky(sky.current, playing, light);
  }, [playing, light]);
  return (
    <div className="sky-view" ref={sky} aria-hidden="true">
      <div className="mist" />
      <canvas className="distant" />
      <canvas className="stars" />
    </div>
  );
}
