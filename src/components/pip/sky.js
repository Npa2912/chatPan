export function attachSky(container, playing, light) {
  const main = container.parentElement,
    near = container.querySelector(".stars"),
    far = container.querySelector(".distant"),
    glint = main.querySelector(".comet");
  const sky = near.getContext("2d"),
    stars = far.getContext("2d"),
    fx = glint.getContext("2d");
  if (!sky || !stars || !fx) return;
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
    left,
    fw,
    fh,
    front = [],
    id = null,
    previous = -100,
    clock = 0;
  let particles = [],
    line = [],
    ripples = [],
    meteors = [],
    nextShooting = 2.6,
    hoverBlock;
  let nx = 0,
    ny = 0,
    ax = 0,
    ay = 0,
    point = null,
    emission = null,
    fade = 0,
    dist = 0,
    dirty = false;
  const mist = container.firstElementChild;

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
    left = rc.left;
    fw = document.documentElement.clientWidth;
    fh = window.innerHeight;
    if (!w || !h) return;
    seed = 312900;
    front = [];
    line = [];
    particles = [];
    ripples = [];
    emission = null;
    point = null;
    setSize(far, stars, w, h);
    setSize(near, sky, w, h);
    setSize(glint, fx, fw, fh);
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
      fx.clearRect(0, 0, fw, fh);
    }
  }
  function render(t) {
    sky.clearRect(0, 0, w, h);
    const origX = point ? point.x - left : -500,
      origY = point ? point.y : -500;
    sky.globalCompositeOperation = light ? "source-over" : "lighter";
    for (const s of front) {
      const scint = 0.5 + 0.5 * Math.sin(s.v * t + s.t);
      const x =
        s.x + (ax * 1.08 + Math.sin(t * 0.105 + s.t) * 0.59) * s.r * 1.52;
      const y =
        s.y + (ay * 1.04 + Math.cos(t * 0.125 + s.t) * 0.54) * s.r * 1.18;
      const boost =
        fade * Math.max(0, 1 - ((origX - x) ** 2 + (origY - y) ** 2) / 23800);
      const r = s.r * (0.79 + 0.24 * scint + 0.45 * boost);
      draw(
        sky,
        s.big ? bursts[s.col] : balls[s.col],
        x,
        y,
        r,
        s.a * (0.41 + 0.59 * scint) + boost * 0.6,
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
  function spark(x, y, burst, vx = 0, vy = 0) {
    const a = Math.random() * tau,
      speed = burst ? 39 + Math.random() * 163 : 10 + Math.random() * 61;
    const pick = Math.random(),
      color = pick < 0.57 ? 0 : pick < 0.76 ? 3 : pick < 0.88 ? 1 : 2;
    const star = Math.random() < (burst ? 0.21 : 0.095);
    const duration = burst
      ? 0.5 + Math.random() * 0.64
      : 0.3 + Math.random() * 0.61;
    particles.push({
      x,
      y,
      vx: speed * Math.cos(a) + vx,
      vy: speed * Math.sin(a) + vy,
      star,
      color,
      r: star ? 4 + Math.random() * 6 : 2.28 + Math.random() * 4.9,
      phase: Math.random() * tau,
      duration,
      age: 0,
    });
  }
  function move(e) {
    if (!playing || !e.isPrimary) return;
    point = {
      x: e.clientX,
      y: e.clientY,
      overBot: !!e.target.closest?.(".pip-slot"),
    };
    nx = Math.min(1, Math.max(-1, (2 * (e.clientX - left)) / w - 1));
    ny = (2 * e.clientY) / h - 1;
    const card = e.target.closest?.(
      ".composer,.suggestions button,.new-chat,.welcome-login",
    );
    if (card !== hoverBlock) {
      hoverBlock?.removeAttribute("data-hover");
      hoverBlock = card;
    }
    if (card) {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--hx", e.clientX - rect.left + "px");
      card.style.setProperty("--hy", e.clientY - rect.top + "px");
      card.setAttribute("data-hover", "");
    }
    dirty = true;
  }
  function press(e) {
    if (
      !playing ||
      !e.isPrimary ||
      e.button !== 0 ||
      e.target.closest?.(".pip-slot")
    )
      return;
    move(e);
    if (!point) return;
    for (let i = 0; i < (mobile() ? 26 : 42); i++)
      spark(point.x, point.y, true);
    ripples.push({ ...point, t: clock });
  }
  function leave() {
    point = null;
    emission = null;
    ax = nx = 0;
    ay = ny = 0;
    fade = 0;
    line = [];
    hoverBlock?.removeAttribute("data-hover");
    hoverBlock = null;
  }
  function end(e) {
    if (e.pointerType !== "mouse") leave();
  }
  function trail(t, dt) {
    if (!point && !particles.length && !line.length && !ripples.length && !fade)
      return;
    fx.clearRect(0, 0, fw, fh);
    fx.globalCompositeOperation = light ? "source-over" : "lighter";
    fade = point ? Math.min(1, fade + dt * 10) : Math.max(0, fade - dt * 6);
    if (point && dirty) {
      dirty = false;
      const prev = emission || point,
        dx = point.x - prev.x,
        dy = point.y - prev.y,
        delta = Math.hypot(dx, dy);
      if (!emission || delta > Math.max(270, fw * 0.22)) {
        line = [];
        dist = 0;
      } else if (delta > 0.5 && !point.overBot) {
        const count = Math.min(53, Math.ceil(delta / (mobile() ? 3.7 : 2.36)));
        for (let j = 0; j < count; j++) {
          const a = (j + Math.random()) / count;
          spark(
            prev.x + dx * a,
            prev.y + dy * a,
            false,
            -dx * 0.33,
            -dy * 0.33,
          );
        }
        dist += delta;
      }
      if (point.overBot) line = [];
      else line.push({ ...point, t, dist });
      emission = point;
    }
    line = line.filter((p) => t - p.t < 0.5);
    if (point && !point.overBot) {
      draw(fx, balls[0], point.x, point.y, 77, light ? 0.075 : 0.116);
      draw(
        fx,
        bursts[0],
        point.x,
        point.y,
        9 + 2 * Math.sin(t * 3),
        0.69 * fade,
      );
      draw(fx, balls[3], point.x, point.y, 19, 0.53 * fade);
    }
    // Two fading strands follow the measured pointer path, with a fine dust wake.
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i],
        dx = b.x - a.x,
        dy = b.y - a.y,
        d = Math.hypot(dx, dy) || 1;
      const life = 1 - (t - a.t) / 0.5;
      const tail = 1 - (t - b.t) / 0.5;
      for (let j = -1; j <= 1; j++) {
        const sway = (p, l) =>
          j *
          Math.sin(p.dist * 0.033 - t * 5 + j) *
          Math.min(1, (1 - l) * 5) *
          8;
        const v = sway(a, life),
          u = sway(b, tail);
        fx.beginPath();
        fx.moveTo(a.x - (dy / d) * v, a.y + (dx / d) * v);
        fx.lineTo(b.x - (dy / d) * u, b.y + (dx / d) * u);
        fx.lineCap = "round";
        if (!j) {
          fx.lineWidth = life * 6 + 0.4;
          fx.strokeStyle = colors[3];
          fx.globalAlpha = life * 0.14;
          fx.stroke();
        }
        fx.lineWidth = Math.max(0.28, (j ? 0.88 : 1.9) * life);
        fx.strokeStyle = colors[j > 0 ? 1 : 0];
        fx.globalAlpha = life ** 1.7 * (j ? 0.58 : 0.92);
        fx.stroke();
      }
    }
    ripples = ripples.filter((p) => {
      const age = (t - p.t) / 0.69;
      if (age >= 1) return false;
      draw(fx, bursts[0], p.x, p.y, 18 + 38 * age, 0.8 * (1 - age) ** 3);
      fx.globalAlpha = 0.46 * (1 - age) ** 3;
      fx.strokeStyle = colors[0];
      fx.lineWidth = 1;
      fx.beginPath();
      fx.arc(p.x, p.y, 5 + 78 * (1 - (1 - age) ** 2), 0, tau);
      fx.stroke();
      return true;
    });
    if (particles.length > 410) particles.splice(0, particles.length - 410);
    particles = particles.filter((p) => {
      p.age += dt;
      const age = p.age / p.duration;
      if (age >= 1) return false;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.exp(-1.5 * dt);
      p.vy = p.vy * Math.exp(-1.4 * dt) + dt * 13;
      const a =
        Math.pow(1 - age, 1.32) * (0.77 + 0.23 * Math.cos(p.phase + age * 11));
      draw(
        fx,
        p.star ? bursts[p.color] : balls[p.color],
        p.x,
        p.y,
        p.r * (1 - 0.53 * age),
        a,
      );
      return true;
    });
    fx.globalAlpha = 1;
  }
  function frame(now) {
    id = null;
    if (document.hidden || !playing) return;
    id = requestAnimationFrame(frame);
    const elapsed = now - previous;
    if (
      elapsed <
      (dirty || particles.length || line.length || Math.abs(nx - ax) > 0.007
        ? 12
        : 30)
    )
      return;

    const dt = Math.min(0.055, elapsed / 1e3);
    previous = now;
    clock += dt;
    const f = 1 - Math.exp(-dt * 5);
    ax += (nx - ax) * f;
    ay += (ny - ay) * f;
    if (!w || !h) return;
    if (Math.abs(nx - ax) > 0.0005 || Math.abs(ny - ay) > 0.0005 || nx === 0) {
      mist.style.transform = "translate3d(" + ax * 3 + "px," + ay * 3 + "px,0)";
      far.style.transform = "translate3d(" + ax * 4 + "px," + ay * 4 + "px,0)";
    }
    render(clock);
    trail(clock, dt);
  }
  function visible() {
    if (document.hidden) {
      leave();
      cancelAnimationFrame(id);
      id = null;
    } else if (playing && id == null) id = requestAnimationFrame(frame);
  }
  function leaveAndClear() {
    leave();
    fx.clearRect(0, 0, fw, fh);
  }
  const watcher = new ResizeObserver(resize);
  watcher.observe(container);
  resize();
  if (playing) {
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("pointerup", end, { passive: true });
    window.addEventListener("pointercancel", leaveAndClear);
    document.documentElement.addEventListener("pointerleave", leaveAndClear);
    window.addEventListener("blur", leaveAndClear);
    document.addEventListener("visibilitychange", visible);
    visible();
  } else {
    mist.style.transform = far.style.transform = "";
  }
  return () => {
    cancelAnimationFrame(id);
    watcher.disconnect();
    leaveAndClear();
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerdown", press);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", leaveAndClear);
    document.documentElement.removeEventListener("pointerleave", leaveAndClear);
    window.removeEventListener("blur", leaveAndClear);
    document.removeEventListener("visibilitychange", visible);
  };
}
