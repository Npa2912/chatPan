export function attachSky(container, playing, light) {
  const near = container.querySelector(".stars");
  const far = container.querySelector(".distant");
  const sky = near.getContext("2d");
  const stars = far.getContext("2d");
  if (!sky || !stars) return;
  const colors = light
    ? ["#ac5916", "#53618d", "#715999", "#cc7800"]
    : ["#ffe4ae", "#d5e3ee", "#fff9e8", "#ffcc70"];
  const tau = Math.PI * 2;
  function sprite(color, spike) {
    const sprite = document.createElement("canvas");
    sprite.width = sprite.height = 96;
    const ctx = sprite.getContext("2d");
    ctx.translate(48, 48);
    const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, 47);
    glow.addColorStop(0, color);
    glow.addColorStop(0.09, color + "aa");
    glow.addColorStop(0.25, color + "47");
    glow.addColorStop(0.55, color + "14");
    glow.addColorStop(1, color + "00");
    ctx.fillStyle = glow;
    ctx.fillRect(-48, -48, 96, 96);
    ctx.fillStyle = light ? color : "#fff8e4";
    if (spike) {
      ctx.beginPath();
      ctx.moveTo(0, -45);
      ctx.quadraticCurveTo(2, -3, 36, 0);
      ctx.quadraticCurveTo(2, 3, 0, 45);
      ctx.quadraticCurveTo(-2, 3, -36, 0);
      ctx.quadraticCurveTo(-2, -3, 0, -45);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(0, 0, spike ? 5 : 6, 0, tau);
    ctx.fill();
    return sprite;
  }
  const balls = colors.map((c) => sprite(c, false)),
    bursts = colors.map((c) => sprite(c, true));
  const draw = (ctx, img, x, y, r, a) => {
    ctx.globalAlpha = Math.min(1, Math.max(0, a));
    ctx.drawImage(img, x - r, y - r, r * 2, r * 2);
  };
  let seed = 420;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  let w,
    h,
    front = [],
    id = null,
    previous = -100,
    clock = 0;
  let meteors = [],
    nextShooting = 2.6;
  const mobile = () => w < 650;
  function setSize(canvas, ctx, width, height) {
    const ratio = Math.min(
      window.devicePixelRatio || 1,
      1.75,
      Math.sqrt(3.6e6 / Math.max(width * height, 1)),
    );
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function resize() {
    const rc = container.getBoundingClientRect();
    w = rc.width;
    h = rc.height;
    if (!w || !h) return;
    seed = 312900;
    front = [];
    setSize(far, stars, w, h);
    setSize(near, sky, w, h);

    const n = Math.min(6600, Math.round((w * h) / (mobile() ? 450 : 520)));
    const quiet = (x, y) =>
      1 -
      0.9 *
        Math.exp(
          -Math.pow((x / w - 0.5) * 2.92, 4) -
            Math.pow((y / h - 0.565) * 3.9, 4),
        );
    // Subpixel dust is drawn once. The larger stars move at different depths.
    for (let i = 0; i < n; i++) {
      const x = random() * w,
        y = random() * h,
        r = 0.36 + Math.pow(random(), 2.7) * 1.25;
      const col = (random() * 4) | 0;
      stars.fillStyle = colors[col];
      stars.globalAlpha =
        (0.145 + random() * 0.675) * quiet(x, y) * (light ? 0.65 : 1);
      stars.fillRect(x, y, r, r);
    }
    const cnt = Math.min(750, Math.round((w * h) / (mobile() ? 2600 : 3650)));
    for (let i = 0; i < cnt; i++) {
      let x = random() * w,
        y = random() * h;
      const big = i % 14 === 0,
        col = (random() * 4) | 0;
      const r = big ? 5 + random() * 5 : 2.1 + Math.pow(random(), 1.9) * 5.8;
      front.push({
        x,
        y,
        r,
        big,
        col,
        t: random() * tau,
        v: random() * 1.8 + 0.65,
        a: quiet(x, y) * (0.59 + 0.41 * random()) * (light ? 0.64 : 1),
      });
    }
    meteors = [
      {
        x: 0.246,
        y: 0.112,
        born: -0.34 + clock,
        drift: -0.24,
        fall: 0.208,
        speed: 1.5,
        i: 0,
      },
      {
        x: 1.04,
        y: 0.3,
        born: -0.7 + clock,
        drift: -0.255,
        fall: 0.205,
        speed: 1.8,
        i: 1,
      },
    ];
    if (!playing) {
      render(0);
    }
  }
  function render(t) {
    sky.clearRect(0, 0, w, h);
    sky.globalCompositeOperation = light ? "source-over" : "lighter";
    for (const s of front) {
      const scint = 0.5 + 0.5 * Math.sin(s.v * t + s.t);
      const x = s.x + Math.sin(t * 0.105 + s.t) * s.r * 0.9;
      const y = s.y + Math.cos(t * 0.125 + s.t) * s.r * 0.64;
      const r = s.r * (0.79 + 0.24 * scint);
      draw(
        sky,
        s.big ? bursts[s.col] : balls[s.col],
        x,
        y,
        r,
        s.a * (0.41 + 0.59 * scint),
      );
      if (s.r < 4.8) {
        sky.fillStyle = colors[s.col];
        sky.fillRect(x - 0.58, y - 0.58, 1.15, 1.15);
      }
    }
    if (t >= nextShooting) {
      const right = random() < 0.52;
      meteors.push({
        x: right ? 0.96 + random() * 0.12 : 0.11 + random() * 0.35,
        y: 0.015 + random() * (right ? 0.42 : 0.22),
        born: t,
        drift: -0.21 - random() * 0.14,
        fall: 0.13 + random() * 0.12,
        speed: 1.35 + random() * 0.72,
        i: random() > 0.45 ? 0 : 1,
      });
      nextShooting = t + 2.1 + random() * 3.8;
    }
    meteors = meteors.filter((m) => {
      const a = (t - m.born) / m.speed;
      if (a >= 1) return false;
      const size = Math.min(w, 1500),
        x = m.x * w + a * m.drift * size,
        y = m.y * h + a * m.fall * h;
      const x0 = x - m.drift * size * 0.3,
        y0 = y - m.fall * h * 0.3,
        b = Math.sqrt(Math.max(0, Math.sin(a * Math.PI)));
      const g = sky.createLinearGradient(x0, y0, x, y);
      g.addColorStop(0, colors[m.i] + "00");
      g.addColorStop(0.68, colors[m.i] + "58");
      g.addColorStop(1, colors[m.i]);
      sky.lineWidth = 1;
      sky.globalAlpha = b * 0.89;
      sky.strokeStyle = g;
      sky.beginPath();
      sky.moveTo(x0, y0);
      sky.lineTo(x, y);
      sky.stroke();
      draw(sky, balls[m.i], x, y, 8, b);
      draw(sky, bursts[m.i], x, y, 5, b);
      return true;
    });
    sky.globalAlpha = 1;
  }
  function frame(now) {
    id = requestAnimationFrame(frame);
    const elapsed = now - previous;
    if (elapsed < 30 || !w || !h) return;
    previous = now;
    clock += Math.min(0.055, elapsed / 1000);
    render(clock);
  }
  function visibility() {
    if (document.hidden) {
      cancelAnimationFrame(id);
      id = null;
    } else if (playing && id === null) id = requestAnimationFrame(frame);
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(container);
  resize();
  document.addEventListener("visibilitychange", visibility);
  visibility();
  return () => {
    cancelAnimationFrame(id);
    watcher.disconnect();
    document.removeEventListener("visibilitychange", visibility);
  };
}
