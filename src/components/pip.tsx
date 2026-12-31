"use client";
import {
  memo,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type RefObject,
} from "react";
import { attachSky } from "./pip/sky";
import { attachPuppet } from "./pip/motion";
import { RobotArt } from "./pip/robot";

const Puppet = memo(RobotArt);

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
export function usePipEffects() {
  const system = useSyncExternalStore(watchMotion, systemMotion, () => false);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? system;
  return { playing, toggle: () => setChoice(!playing) };
}

export type PipAction = "talk" | "tumble" | "wave" | "mute" | "unlock";
type Trigger = RefObject<((action: PipAction) => void) | null>;

export function PipSky({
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
    <>
      <div className="sky-view" ref={sky} aria-hidden="true">
        <div className="mist" />
        <canvas className="distant" />
        <canvas className="stars" />
      </div>
      <canvas className="comet" aria-hidden="true" />
    </>
  );
}

export function PipLayer({
  slot,
  trigger,
  playing,
  voice,
  pulling,
  finish,
  greeting,
  hasName,
}: {
  slot: RefObject<HTMLButtonElement | null>;
  trigger: Trigger;
  playing: boolean;
  voice: boolean;
  pulling: boolean;
  finish: () => void;
  greeting: string;
  hasName: boolean;
}) {
  const layer = useRef<HTMLDivElement>(null);
  const config = useRef({
    playing,
    voice,
    phase: pulling ? "pull" : "home",
    finish,
    greeting,
    hasName,
  });
  useLayoutEffect(() => {
    config.current = {
      playing,
      voice,
      phase: pulling ? "pull" : "home",
      finish,
      greeting,
      hasName,
    };
  }, [playing, voice, pulling, finish, greeting, hasName]);
  useLayoutEffect(() => {
    if (layer.current && slot.current)
      return attachPuppet(layer.current, slot.current, config, trigger);
  }, [slot, trigger]);
  return (
    <div className="pip-layer" ref={layer} aria-hidden="true">
      <Puppet greeting={greeting} />
    </div>
  );
}

export function PipBadge() {
  return (
    <span className="pip-badge" aria-hidden="true">
      <span />
    </span>
  );
}
