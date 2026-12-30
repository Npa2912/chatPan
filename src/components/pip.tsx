"use client";
import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { attachSky, attachPuppet, Puppet } from "./pip-renderer";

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
