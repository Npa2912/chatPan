import { deviceVoice } from "./hello.js";
const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
const ease = (t) => {
  t = clamp(t);
  return t * t * (3 - 2 * t);
};
const step = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, t) => a + (b - a) * t;
const round = (v) => Math.round(v * 100) / 100;
const tr = (x, y) => "translate(" + round(x) + " " + round(y) + ")";
const rot = (deg, x = 0, y = 0) =>
  "rotate(" + round(deg) + " " + x + " " + y + ")";
const scale = (x, y = x) => "scale(" + round(x) + " " + round(y) + ")";
const set = (n, k, v) => n.setAttribute(k, v);
const position = (n, p) => set(n, "transform", p);
const opacity = (n, v) => set(n, "opacity", round(clamp(v)));
export const pullDuration = 2.56;
export function pull(t, top, floor, unit) {
  const catchUp = step(t, 0.03, 0.53),
    hold = step(t, 0.57, 0.76),
    release = step(t, 1.91, 2.05);
  const lift = step(t, 0.04, 0.59) - release;
  const effort = step(t, 0.75, 1.2) - step(t, 1.83, 2.18);
  const draw = step(t, 0.98, 2.39);
  const kick = step(t, 0.53, 0.74) - step(t, 0.74, 1.04);
  const home = top + 130 * unit;
  const reachY = 130 + effort * 78;
  const displacement = draw * (floor + 60 * unit) - kick * 9 * unit;
  const handY = top + displacement + unit * reachY;
  const progress = step(t, 1.7, 2.35);
  const stretched = handY - home - Math.max(0, 80 * unit - top) * effort;
  const edge = clamp(mix(stretched, floor * draw, progress), 0, floor);
  const bounce = step(t, 2.35, 2.43) - step(t, 2.43, 2.56);
  const endY = mix(mix(-38, handY, catchUp), edge - 24, release);
  return {
    lift,
    hold: hold - release,
    effort,
    draw,
    reachY,
    displacement,
    edge: Math.max(0, edge - 7 * bounce),
    endY,
    release,
    catchUp,
  };
}
export function tumble(t, extent) {
  const prep = step(t, 0, 0.11) - step(t, 0.11, 0.25);
  const difficulty = step(t, 0.035, 0.23) - step(t, 2.16, 2.48);
  const roll = step(t, 0.12, 0.885);
  const right = step(t, 2.1, 2.77);
  const progress = roll - right;
  const leap = step(t, 0.11, 0.39) - step(t, 0.39, 0.89);
  const shock = step(t, 0.84, 0.914) - step(t, 0.914, 1.03);
  const spring = step(t, 2.08, 2.38) - step(t, 2.38, 2.78);
  const recoil =
    t > 0.876 ? Math.sin((t - 0.876) * 18) * Math.exp(-(t - 0.876) * 4.3) : 0;
  const land =
    t > 2.71 ? Math.sin((t - 2.71) * 17) * Math.exp(-(t - 2.71) * 7) : 0;
  return {
    x: -(extent * progress) + 7 * prep,
    y:
      20 * progress -
      56 * leap -
      38 * spring +
      10 * prep -
      21 * Math.abs(recoil) +
      6 * land,
    rot: 9 * prep - 450 * roll + 90 * right - 11 * recoil + 7 * land,
    squash: 1 - 0.09 * prep - 0.13 * shock + 0.04 * leap - 0.045 * land,
    dizzy: difficulty,
    air: leap + spring,
    stars: step(t, 0.51, 0.88) - step(t, 2.1, 2.4),
  };
}
export function attachPuppet(root, slot, props, trigger) {
  const find = (id) => root.querySelector("#" + id),
    parts = {};
  for (const n of root.querySelectorAll("[id]")) parts[n.id] = n;
  const stage = root.parentElement;
  const getClass = (n) => Array.from(root.querySelectorAll("." + n));
  const happy = getClass("happy"),
    dizzy = getClass("dizzy"),
    tug = getClass("tug");
  const hands = ["a", "b"].map((name) => {
    const elem = find("hand-" + name);
    return {
      arm: find("arm-" + name).children,
      elem,
      digits: elem.querySelector(".digits"),
      fist: elem.querySelector(".closed"),
    };
  });
  const starlets = Array.from(parts["dizzy-stars"].children);
  const start = performance.now();
  let last = start - 50,
    frame = 0,
    started = 0,
    state = "idle",
    walk = 0,
    dim = {},
    until = 0;
  let waveAt = 1.04,
    blinkAt = 0.47,
    lookAt = 3.4,
    tiltAt = 2.91,
    tiltDir = 1,
    said = false,
    voice = null;
  let x = 0,
    y = 0,
    lookX = 0,
    lookY = 0,
    blink = -1,
    blink2 = -1,
    paused = false;
  const clock = () => performance.now() / 1000 - start / 1000;
  const geom = () => {
    paused = false;
    const a = slot.getBoundingClientRect(),
      b = stage.getBoundingClientRect();
    dim = {
      ox: a.left + a.width / 2 - b.left,
      oy: a.top - b.top,
      unit: a.height / 300,
      w: b.width,
      h: b.height,
      cx: a.left + a.width / 2,
      cy: a.top + a.height * 0.4,
    };
  };
  const observer = new ResizeObserver(geom);
  observer.observe(stage);
  observer.observe(slot);
  observer.observe(slot.parentElement);
  const scroller = stage.querySelector(".start-view");
  scroller.addEventListener("scroll", geom, { passive: true });
  geom();
  document.fonts.ready.then(() => {
    if (root.isConnected) geom();
  });
  const aim = (e) => {
    if (e.pointerType === "touch") return;
    x = clamp((e.clientX - dim.cx) / 260, -1, 1);
    y = clamp((e.clientY - dim.cy) / 210, -1, 1);
    until = clock() + 4;
  };
  const leave = () => {
    x = y = 0;
  };
  document.addEventListener("pointermove", aim, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  const vocal = deviceVoice();
  const unlock = () => {
    if (props.current.voice && !props.current.hasName) vocal.arm();
  };
  document.addEventListener("pointerdown", unlock, { passive: true });
  document.addEventListener("pointerup", unlock, { passive: true });
  document.addEventListener("keydown", unlock);
  function hush() {
    vocal.stop();
    if (voice && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      voice = null;
    }
  }
  function speak() {
    if (!props.current.voice || document.hidden) return;
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive)
      return;
    const { hasName, greeting } = props.current;
    if (!hasName && window.AudioContext && vocal.hello()) return;
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) return;
    try {
      const sy = window.speechSynthesis;
      if (sy.speaking) return;
      voice = new SpeechSynthesisUtterance(greeting);
      const lang = hasName ? "vi-VN" : "en-US";
      const voices = sy
        .getVoices()
        .filter((v) => v.lang.toLowerCase().startsWith(lang.slice(0, 2)));
      const pick = voices.find((v) => v.localService);
      if (pick) voice.voice = pick;
      voice.lang = pick?.lang || lang;
      voice.pitch = 1.35;
      voice.rate = 1.03;
      voice.volume = 0.64;
      voice.onend = voice.onerror = () => {
        voice = null;
      };
      sy.speak(voice);
    } catch {
      voice = null;
    }
  }
  const change = (s, at = clock()) => {
    if (s === "tumble" || s === "pull") hush();
    state = s;
    started = at;
    root.dataset.pose = s;
    if (s === "wave") {
      said = false;
      waveAt = at + 13 + Math.random() * 10;
    }
    if (s === "tumble") waveAt = at + 10 + Math.random() * 6;
  };
  trigger.current = (command) => {
    if (command === "unlock") {
      if (!props.current.hasName) vocal.arm();
      return;
    }
    if (command === "mute") {
      hush();
      return;
    }
    if (state === "pull" || props.current.phase === "pull") return;
    if (command === "talk" && state === "wave") {
      said = true;
      speak();
      return;
    }
    if (command === "tumble" && state === "tumble") return;
    if (state !== "tumble" || command === "tumble")
      change(command === "talk" ? "wave" : command);
  };
  function arm(index, side, elX, elY, hX, hY, angle, open) {
    const { arm, elem, digits, fist } = hands[index];
    const sx = side * 46,
      sy = 193;
    const xy = (a, b) => round(a) + " " + round(b);
    const path = (a, b, c, d) => "M" + xy(a, b) + "L" + xy(c, d);
    set(arm[0], "d", path(sx, sy, elX, elY) + "L" + xy(hX, hY));
    const pointDown = (dx, dy) => rot((Math.atan2(-dx, dy) * 180) / Math.PI);
    const a = pointDown(elX - sx, elY - sy),
      b = pointDown(hX - elX, hY - elY);
    position(
      arm[1],
      tr(sx, sy) +
        a +
        scale(1, Math.max(0.77, Math.hypot(elX - sx, elY - sy) / 35)),
    );
    position(arm[2], tr(elX, elY));
    position(
      arm[3],
      tr(elX, elY) +
        b +
        scale(1, Math.max(0.68, Math.hypot(hX - elX, hY - elY) / 28)),
    );
    position(elem, tr(hX, hY) + rot(angle) + scale(side, 1));
    opacity(digits, open);
    opacity(fist, 1 - open);
    position(digits, scale(1, 0.15 + 0.85 * open));
  }
  function run(now) {
    frame = requestAnimationFrame(run);
    const { playing, phase, finish } = props.current;
    const active = phase === "pull" || state !== "idle";
    if (now - last < (active ? 12 : 26)) return;
    if (!active && !playing && paused) return;
    paused = !active && !playing;
    const dt = clamp((now - last) * 0.001, 0, 0.075);
    last = now;
    const time = (now - start) * 0.001;
    if (playing) walk += dt;
    if (phase !== "pull" && state === "pull") {
      change("idle", time);
      set(parts.tow, "visibility", "hidden");
    }
    if (phase === "pull" && state !== "pull") {
      geom();
      change("pull", time);
      stage.dataset.scene = "pull";
    }
    if (state === "idle" && playing && time >= waveAt) change("wave", time);
    let t = time - started;
    if ((state === "wave" && t > 2.28) || (state === "tumble" && t > 3.12)) {
      change("idle", time);
      t = 0;
    }
    if (state === "pull" && t >= pullDuration) {
      cancelAnimationFrame(frame);
      finish();
      return;
    }
    const wave = state === "wave",
      fall = state === "tumble",
      pulling = state === "pull";
    if (wave && !said && t > 0.37) {
      said = true;
      speak();
    }
    if (playing && time > blinkAt) {
      blink = time;
      blinkAt = time + 2.12 + Math.random() * 3.2;
      blink2 = Math.random() < 0.27 ? time + 0.24 : -1;
    }
    if (time > tiltAt + 1.72) {
      tiltDir *= -1;
      tiltAt = time + 2 + Math.random() * 3;
    }
    if (playing && time > lookAt && time > until) {
      x = (Math.random() - 0.5) * 1.45;
      y = (Math.random() - 0.5) * 0.7;
      lookAt = time + 1.4 + Math.random() * 2;
    }
    const bob = Math.sin(walk * 2.1),
      breath = Math.sin(walk * 1.6);
    const { ox, oy, unit, w, h } = dim;
    if (!unit || !h) return;
    const p = pulling ? pull(t, oy, h, unit) : null;
    const f = fall ? tumble(t, Math.min(79, (w * 0.43) / unit - 126)) : null;
    const raise = wave ? step(t, 0, 0.38) - step(t, 1.81, 2.24) : 0;
    const wiggle = raise * Math.sin(t * 12.9 - 0.78);
    const inclin = playing
      ? (step(time, tiltAt, tiltAt + 0.5) -
          step(time, tiltAt + 1.15, tiltAt + 1.72)) *
        tiltDir
      : 0;
    const bobHeight = playing ? bob * 5.45 : 0;
    const dizzyAmt = f?.dizzy || 0;
    const boost = p?.effort || 0;
    const glanceX = pulling ? 0.95 : playing ? x : 0,
      glanceY = pulling ? -0.86 : playing ? y : 0;
    lookX = mix(lookX, glanceX, 1 - Math.exp(-7 * dt));
    lookY = mix(lookY, glanceY, 1 - Math.exp(-7 * dt));
    const dx = f?.x || 0,
      dy = p ? p.displacement / unit : f ? f.y : bow();
    function bow() {
      return bobHeight - raise * 5;
    }
    const angle = f ? f.rot : p ? 0 : breath * 1.6 - raise * 3;
    const squish = f ? f.squash : 1;
    const headTilt = clamp(
      lookX * 4.4 +
        7 * inclin +
        breath * 1.4 -
        raise * 9 +
        wiggle * 1.6 +
        (f ? 9 * f.air : 0) +
        boost * 7,
      -13,
      13,
    );
    const base = tr(ox, oy) + scale(unit);
    position(
      parts.pivot,
      base +
        tr(dx, dy + 157) +
        rot(angle) +
        scale(1 / squish, squish) +
        tr(0, -157),
    );
    position(parts.platform, base);
    opacity(
      parts.platform,
      (1 - raise * 0.08) *
        (1 - step(t, 0.16, 0.71) * Number(pulling)) *
        (1 - dizzyAmt * 0.7),
    );
    position(
      parts["pip-head"],
      tr(lookX * 1.8, lookY * 1.6 + breath * 1.33 + boost * 5) +
        rot(headTilt, 0, 154),
    );
    position(
      parts.antenna,
      rot(
        4 * Math.sin(walk * 2.5) - wiggle * 7 + dizzyAmt * 12 * Math.sin(t * 9),
        0,
        49,
      ),
    );
    position(parts.display, tr(lookX * 3, lookY * 2));
    position(parts.expression, tr(lookX * 4.4, lookY * 3.5));
    position(
      parts["boot-a"],
      rot(
        11 +
          bob * 6 +
          raise * 13 +
          dizzyAmt * 27 * Math.sin(t * 10) -
          boost * 23,
        0,
        1,
      ),
    );
    position(
      parts["boot-b"],
      rot(
        -10 +
          breath * 6 +
          raise * 9 -
          dizzyAmt * 21 * Math.sin(t * 10) +
          boost * 31,
        0,
        1,
      ),
    );
    const blinkFn = (at) =>
      at < 0
        ? 0
        : step(time, at, at + 0.072) - step(time, at + 0.077, at + 0.183);
    const wink = wave ? step(t, 0.58, 0.65) - step(t, 0.89, 1) : 0;
    const closed = playing ? Math.max(blinkFn(blink), blinkFn(blink2)) : 0;
    const laughing = wave ? step(t, 1.27, 1.4) - step(t, 1.78, 1.98) : 0;
    const face = clamp(1 - dizzyAmt - laughing - boost);
    for (let i = 0; i < 2; i++) {
      const eye = i === 0 ? parts["eye-a"] : parts["eye-b"];
      opacity(eye, face);
      position(eye, scale(1, 1 - 0.89 * Math.max(closed, i ? wink : 0)));
      opacity(happy[i], laughing);
      opacity(dizzy[i], dizzyAmt);
      position(dizzy[i], rot(t * 310));
      opacity(tug[i], boost);
    }
    const voiceOpen = step(t, 0.31, 0.53) - step(t, 1.05, 1.21);
    const smile = wave ? voiceOpen * (11 + 3 * Math.sin(17 * t)) : 0;
    const curve = 12 + smile - 17 * dizzyAmt - 16 * boost;
    set(
      parts.lip,
      "d",
      dizzyAmt > 0.6
        ? "M-11 140q3 -8 7 0t8 0t7 0"
        : "M-10 135Q0 " +
            round(135 + curve) +
            " 10 135" +
            (smile > 1 ? "Z" : ""),
    );
    set(parts.lip, "stroke", dizzyAmt > 0.6 ? "#ffe28b" : "#91faff");
    set(parts.lip, "fill", smile > 1 ? "#28b5ed" : "none");
    const folded = dizzyAmt * 0.85;
    arm(
      0,
      -1,
      -70 - folded * 13,
      208 - bob * 2 - folded * 15,
      -72 - bob * 4 - raise * 11 - folded * 37 - boost * 21,
      232 + breath * 4 - folded * 40 - boost * 6,
      179 + breath * 7 - raise * 13 + folded * 88,
      clamp(folded + boost),
    );
    const lift = p ? p.lift : raise;
    const riseX = p ? 122 : 131 + wiggle * 10;
    const riseY = p ? p.reachY : 143 + Math.abs(wiggle) * 4;
    const hx = mix(74 - bob * 4, riseX, lift) + folded * 40;
    const hy = mix(230 + breath * 4, riseY, lift) - folded * 43;
    arm(
      1,
      1,
      70 + lift * 25,
      209 - lift * 28 + boost * 27,
      hx,
      hy,
      mix(179, 14 + wiggle * 23 + boost * 45, lift) - folded * 90,
      clamp(lift - (p?.hold || 0) + folded),
    );
    const pop = wave ? step(t, 0.25, 0.47) - step(t, 1.7, 2.04) : 0;
    opacity(parts.hi, pop * step(oy, -75 * unit, -20 * unit));
    const bubbleWidth = Number(parts.hi.dataset.width);
    // The bubble is a sibling of the scaled puppet. Position and scale it
    // in stage pixels, with room for the tilt and the short spring animation.
    const available = w - ox - 58 * unit - 16;
    const bubbleScale = Math.min(
      clamp(unit * 1.24, 0.76, 1.08),
      available / bubbleWidth,
    );
    const half = (bubbleWidth * bubbleScale) / 2;
    const bx = Math.min(ox + 85 * unit + half, w - half - 16);
    const spring = 1 + 0.14 * Math.sin((t - 0.3) * 15) * Math.exp(-t * 1.75);
    position(
      parts.hi,
      tr(bx, Math.max(40 * bubbleScale, oy + unit * (35 + bob * 4))) +
        rot(-7 + 2 * breath) +
        scale(Math.max(0.01, bubbleScale * pop * spring)),
    );
    opacity(parts["dizzy-stars"], f?.stars || 0);
    if (f)
      starlets.forEach((obj, i) => {
        const a = t * 4.6 + i * Math.PI * 0.4;
        position(
          obj,
          base +
            tr(
              dx - 28 + Math.cos(a) * 75,
              58 + Math.sin(a) * 21 + Math.sin(t * 5) * 7,
            ) +
            rot(t * 135 + i * 37) +
            scale(1 + 0.29 * Math.sin(a)),
        );
      });
    if (p) {
      const gripX = ox + (122 + Math.sin(t * 9) * 9 * (1 - p.catchUp)) * unit;
      const endY = p.endY;
      set(parts.tow, "visibility", "visible");
      const wire =
        "M" +
        round(ox + 122 * unit) +
        " " +
        round(p.edge - 1) +
        " Q" +
        round(gripX + unit * 10 * Math.sin(t * 15) * (1 - p.hold)) +
        " " +
        round((endY + p.edge) / 2) +
        " " +
        round(gripX) +
        " " +
        round(endY - 13 * unit);
      for (const part of [
        parts.wire,
        parts["wire-behind"],
        parts["wire-light"],
      ])
        set(part, "d", wire);
      position(parts.grip, tr(gripX, endY) + scale(unit));
      opacity(parts.tow, 1 - p.release);
      const pos = round(p.edge);
      stage.style.setProperty("--cut", pos + "px");
      stage.style.setProperty(
        "--offset",
        round(-(1 - p.edge / h) * Math.min(36, h * 0.032)) + "px",
      );
      stage.style.setProperty("--knob", round(ox + 122 * unit) + "px");
      stage.style.setProperty("--revealed", round(1 - step(t, 2.45, 2.55)));
      stage.style.setProperty("--dim", round(1 - 0.86 * step(t, 0.54, 1.63)));
    }
  }
  const refocus = () => {
    if (document.hidden) {
      hush();
    } else {
      geom();
      last = performance.now() - 40;
    }
  };
  document.addEventListener("visibilitychange", refocus);
  root.dataset.pose = "idle";
  run(start);
  return () => {
    hush();
    vocal.close();
    document.removeEventListener("pointerdown", unlock);
    document.removeEventListener("pointerup", unlock);
    document.removeEventListener("keydown", unlock);
    trigger.current = null;
    observer.disconnect();
    cancelAnimationFrame(frame);
    document.removeEventListener("visibilitychange", refocus);
    document.removeEventListener("pointermove", aim);
    document.documentElement.removeEventListener("pointerleave", leave);
    scroller.removeEventListener("scroll", geom);
    stage.removeAttribute("data-scene");
    for (const v of ["--cut", "--offset", "--knob", "--revealed", "--dim"])
      stage.style.removeProperty(v);
  };
}
