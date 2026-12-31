/* Preserved motion and SVG artwork from the approved Píp demo. */
/* eslint-disable @typescript-eslint/no-unused-expressions */
import * as I from "react/jsx-runtime";
export function attachSky(e, t, n) {
  let r = e.parentElement,
    i = e.querySelector(`.stars`),
    a = e.querySelector(`.distant`),
    o = r.querySelector(`.comet`),
    s = i.getContext(`2d`),
    c = a.getContext(`2d`),
    l = o.getContext(`2d`);
  if (!s || !c || !l) return;
  let u = n
      ? [`#ac5916`, `#53618d`, `#715999`, `#cc7800`]
      : [`#ffe4ae`, `#d5e3ee`, `#fff9e8`, `#ffcc70`],
    d = Math.PI * 2;
  function f(e, t) {
    let r = document.createElement(`canvas`);
    r.width = r.height = 96;
    let i = r.getContext(`2d`);
    i.translate(48, 48);
    let a = i.createRadialGradient(0, 0, 0, 0, 0, 47);
    return (
      a.addColorStop(0, e),
      a.addColorStop(0.09, e + `aa`),
      a.addColorStop(0.25, e + `47`),
      a.addColorStop(0.55, e + `14`),
      a.addColorStop(1, e + `00`),
      (i.fillStyle = a),
      i.fillRect(-48, -48, 96, 96),
      (i.fillStyle = n ? e : `#fff8e4`),
      t &&
        (i.beginPath(),
        i.moveTo(0, -45),
        i.quadraticCurveTo(2, -3, 36, 0),
        i.quadraticCurveTo(2, 3, 0, 45),
        i.quadraticCurveTo(-2, 3, -36, 0),
        i.quadraticCurveTo(-2, -3, 0, -45),
        i.fill()),
      i.beginPath(),
      i.arc(0, 0, t ? 5 : 6, 0, d),
      i.fill(),
      r
    );
  }
  let p = u.map((e) => f(e, !1)),
    m = u.map((e) => f(e, !0)),
    h = (e, t, n, r, i, a) => {
      ((e.globalAlpha = Math.min(1, Math.max(0, a))),
        e.drawImage(t, n - i, r - i, i * 2, i * 2));
    },
    g = 420;
  function _() {
    return (g = (Math.imul(1664525, g) + 0x3c6ef35f) >>> 0) / 4294967296;
  }
  let v,
    y,
    b,
    x,
    ee,
    te = [],
    S = null,
    ne = -100,
    re = null,
    C = 0,
    w = [],
    T = [],
    ie = [],
    ae = [],
    oe = 2.6,
    se,
    ce = 0,
    E = 0,
    D = 0,
    O = 0,
    k = null,
    le = null,
    A = 0,
    j = 0,
    M = !1,
    N = e.firstElementChild;
  r.querySelector(`.planet-drift`);
  let ue = () => v < 650;
  function de(e, t, n, r) {
    let i = Math.min(
      window.devicePixelRatio || 1,
      1.75,
      Math.sqrt(36e5 / Math.max(n * r, 1)),
    );
    ((e.width = Math.round(n * i)),
      (e.height = Math.round(r * i)),
      t.setTransform(i, 0, 0, i, 0, 0));
  }
  function fe() {
    let r = e.getBoundingClientRect();
    if (
      ((v = r.width),
      (y = r.height),
      (b = r.left),
      (x = document.documentElement.clientWidth),
      (ee = window.innerHeight),
      !v || !y)
    )
      return;
    ((g = 312900),
      (te = []),
      (T = []),
      (w = []),
      (ie = []),
      (le = null),
      (k = null),
      de(a, c, v, y),
      de(i, s, v, y),
      de(o, l, x, ee));
    let f = Math.min(6600, Math.round((v * y) / (ue() ? 450 : 520))),
      p = (e, t) =>
        1 -
        0.9 *
          Math.exp(
            -(((e / v - 0.5) * 2.92) ** 4) - ((t / y - 0.565) * 3.9) ** 4,
          );
    for (let e = 0; e < f; e++) {
      let e = _() * v,
        t = _() * y,
        r = 0.36 + _() ** 2.7 * 1.25,
        i = (_() * 4) | 0;
      ((c.fillStyle = u[i]),
        (c.globalAlpha = (0.145 + _() * 0.675) * p(e, t) * (n ? 0.65 : 1)),
        c.fillRect(e, t, r, r));
    }
    let m = Math.min(750, Math.round((v * y) / (ue() ? 2600 : 3650)));
    for (let e = 0; e < m; e++) {
      let t = _() * v,
        r = _() * y,
        i = e % 14 == 0,
        a = (_() * 4) | 0,
        o = i ? 5 + _() * 5 : 2.1 + _() ** 1.9 * 5.8;
      te.push({
        x: t,
        y: r,
        r: o,
        big: i,
        col: a,
        t: _() * d,
        v: _() * 1.8 + 0.65,
        a: p(t, r) * (0.59 + 0.41 * _()) * (n ? 0.64 : 1),
      });
    }
    ((ae = [
      {
        x: 0.246,
        y: 0.112,
        born: -0.34 + C,
        drift: -0.24,
        fall: 0.208,
        speed: 1.5,
        i: 0,
      },
      {
        x: 1.04,
        y: 0.3,
        born: -0.7 + C,
        drift: -0.255,
        fall: 0.205,
        speed: 1.8,
        i: 1,
      },
    ]),
      t || (pe(0), l.clearRect(0, 0, x, ee)));
  }
  function pe(e) {
    s.clearRect(0, 0, v, y);
    let t = k ? k.x - b : -500,
      r = k ? k.y : -500;
    s.globalCompositeOperation = n ? `source-over` : `lighter`;
    for (let n of te) {
      let i = 0.5 + 0.5 * Math.sin(n.v * e + n.t),
        a = n.x + (D * 1.08 + Math.sin(e * 0.105 + n.t) * 0.59) * n.r * 1.52,
        o = n.y + (O * 1.04 + Math.cos(e * 0.125 + n.t) * 0.54) * n.r * 1.18,
        c = A * Math.max(0, 1 - ((t - a) ** 2 + (r - o) ** 2) / 23800),
        l = n.r * (0.79 + 0.24 * i + 0.45 * c);
      (h(
        s,
        n.big ? m[n.col] : p[n.col],
        a,
        o,
        l,
        n.a * (0.41 + 0.59 * i) + c * 0.6,
      ),
        n.r < 4.8 &&
          ((s.fillStyle = u[n.col]),
          s.fillRect(a - 0.58, o - 0.58, 1.15, 1.15)));
    }
    if (e >= oe) {
      let t = _() < 0.52;
      (ae.push({
        x: t ? 0.96 + _() * 0.12 : 0.11 + _() * 0.35,
        y: 0.015 + _() * (t ? 0.42 : 0.22),
        born: e,
        drift: -0.21 - _() * 0.14,
        fall: 0.13 + _() * 0.12,
        speed: 1.35 + _() * 0.72,
        i: _() > 0.45 ? 0 : 1,
      }),
        (oe = e + 2.1 + _() * 3.8));
    }
    ((ae = ae.filter((t) => {
      let n = (e - t.born) / t.speed;
      if (n >= 1) return !1;
      let r = Math.min(v, 1500),
        i = t.x * v + n * t.drift * r,
        a = t.y * y + n * t.fall * y,
        o = i - t.drift * r * 0.3,
        c = a - t.fall * y * 0.3,
        l = Math.sqrt(Math.max(0, Math.sin(n * Math.PI))),
        d = s.createLinearGradient(o, c, i, a);
      return (
        d.addColorStop(0, u[t.i] + `00`),
        d.addColorStop(0.68, u[t.i] + `58`),
        d.addColorStop(1, u[t.i]),
        (s.lineWidth = 1),
        (s.globalAlpha = l * 0.89),
        (s.strokeStyle = d),
        s.beginPath(),
        s.moveTo(o, c),
        s.lineTo(i, a),
        s.stroke(),
        h(s, p[t.i], i, a, 8, l),
        h(s, m[t.i], i, a, 5, l),
        !0
      );
    })),
      (s.globalAlpha = 1));
  }
  function P(e, t, n, r = 0, i = 0) {
    let a = Math.random() * d,
      o = n ? 39 + Math.random() * 163 : 10 + Math.random() * 61,
      s = Math.random(),
      c = s < 0.57 ? 0 : s < 0.76 ? 3 : s < 0.88 ? 1 : 2,
      l = Math.random() < (n ? 0.21 : 0.095),
      u = n ? 0.5 + Math.random() * 0.64 : 0.3 + Math.random() * 0.61;
    w.push({
      x: e,
      y: t,
      vx: o * Math.cos(a) + r,
      vy: o * Math.sin(a) + i,
      star: l,
      color: c,
      r: l ? 4 + Math.random() * 6 : 2.28 + Math.random() * 4.9,
      phase: Math.random() * d,
      duration: u,
      age: 0,
    });
  }
  function me(e) {
    if (!t || !e.isPrimary) return;
    ((k = {
      x: e.clientX,
      y: e.clientY,
      overBot: !!e.target.closest?.(`.pip-slot`),
    }),
      (ce = Math.min(1, Math.max(-1, (2 * (e.clientX - b)) / v - 1))),
      (E = (2 * e.clientY) / y - 1));
    let n = e.target.closest?.(
      `.composer,.suggestions button,.new-chat,.welcome-login`,
    );
    if ((n !== se && (se?.removeAttribute(`data-hover`), (se = n)), n)) {
      let t = n.getBoundingClientRect();
      (n.style.setProperty(`--hx`, e.clientX - t.left + `px`),
        n.style.setProperty(`--hy`, e.clientY - t.top + `px`),
        n.setAttribute(`data-hover`, ``));
    }
    M = !0;
  }
  function he(e) {
    if (
      t &&
      e.isPrimary &&
      e.button === 0 &&
      !e.target.closest?.(`.pip-slot`) &&
      (me(e), k)
    ) {
      for (let e = 0; e < (ue() ? 26 : 42); e++) P(k.x, k.y, !0);
      ie.push({ ...k, t: C });
    }
  }
  function F() {
    ((k = null),
      (le = null),
      (D = ce = 0),
      (O = E = 0),
      (A = 0),
      (T = []),
      se?.removeAttribute(`data-hover`),
      (se = null));
  }
  function ge(e) {
    e.pointerType !== `mouse` && F();
  }
  function _e(e, t) {
    if (k || w.length || T.length || ie.length || A) {
      if (
        (l.clearRect(0, 0, x, ee),
        (l.globalCompositeOperation = n ? `source-over` : `lighter`),
        (A = k ? Math.min(1, A + t * 10) : Math.max(0, A - t * 6)),
        k && M)
      ) {
        M = !1;
        let t = le || k,
          n = k.x - t.x,
          r = k.y - t.y,
          i = Math.hypot(n, r);
        if (!le || i > Math.max(270, x * 0.22)) ((T = []), (j = 0));
        else if (i > 0.5 && !k.overBot) {
          let e = Math.min(53, Math.ceil(i / (ue() ? 3.7 : 2.36)));
          for (let i = 0; i < e; i++) {
            let a = (i + Math.random()) / e;
            P(t.x + n * a, t.y + r * a, !1, -n * 0.33, -r * 0.33);
          }
          j += i;
        }
        (k.overBot ? (T = []) : T.push({ ...k, t: e, dist: j }), (le = k));
      }
      ((T = T.filter((t) => e - t.t < 0.5)),
        k &&
          !k.overBot &&
          (h(l, p[0], k.x, k.y, 77, n ? 0.075 : 0.116),
          h(l, m[0], k.x, k.y, 9 + 2 * Math.sin(e * 3), 0.69 * A),
          h(l, p[3], k.x, k.y, 19, 0.53 * A)));
      for (let t = 1; t < T.length; t++) {
        let n = T[t - 1],
          r = T[t],
          i = r.x - n.x,
          a = r.y - n.y,
          o = Math.hypot(i, a) || 1,
          s = 1 - (e - n.t) / 0.5,
          c = 1 - (e - r.t) / 0.5;
        for (let t = -1; t <= 1; t++) {
          let d = (n, r) =>
              t *
              Math.sin(n.dist * 0.033 - e * 5 + t) *
              Math.min(1, (1 - r) * 5) *
              8,
            f = d(n, s),
            p = d(r, c);
          (l.beginPath(),
            l.moveTo(n.x - (a / o) * f, n.y + (i / o) * f),
            l.lineTo(r.x - (a / o) * p, r.y + (i / o) * p),
            (l.lineCap = `round`),
            t ||
              ((l.lineWidth = s * 6 + 0.4),
              (l.strokeStyle = u[3]),
              (l.globalAlpha = s * 0.14),
              l.stroke()),
            (l.lineWidth = Math.max(0.28, (t ? 0.88 : 1.9) * s)),
            (l.strokeStyle = u[+(t > 0)]),
            (l.globalAlpha = s ** 1.7 * (t ? 0.58 : 0.92)),
            l.stroke());
        }
      }
      ((ie = ie.filter((t) => {
        let n = (e - t.t) / 0.69;
        return n >= 1
          ? !1
          : (h(l, m[0], t.x, t.y, 18 + 38 * n, 0.8 * (1 - n) ** 3),
            (l.globalAlpha = 0.46 * (1 - n) ** 3),
            (l.strokeStyle = u[0]),
            (l.lineWidth = 1),
            l.beginPath(),
            l.arc(t.x, t.y, 5 + 78 * (1 - (1 - n) ** 2), 0, d),
            l.stroke(),
            !0);
      })),
        w.length > 410 && w.splice(0, w.length - 410),
        (w = w.filter((e) => {
          e.age += t;
          let n = e.age / e.duration;
          if (n >= 1) return !1;
          ((e.x += e.vx * t),
            (e.y += e.vy * t),
            (e.vx *= Math.exp(-1.5 * t)),
            (e.vy = e.vy * Math.exp(-1.4 * t) + t * 13));
          let r = (1 - n) ** 1.32 * (0.77 + 0.23 * Math.cos(e.phase + n * 11));
          return (
            h(
              l,
              e.star ? m[e.color] : p[e.color],
              e.x,
              e.y,
              e.r * (1 - 0.53 * n),
              r,
            ),
            !0
          );
        })),
        (l.globalAlpha = 1));
    }
  }
  function ve(e) {
    if (((S = null), document.hidden || !t)) return;
    S = requestAnimationFrame(ve);
    let n = e - ne;
    if (n < (M || w.length || T.length || Math.abs(ce - D) > 0.007 ? 12 : 30))
      return;
    re === null && (re = e);
    let r = Math.min(0.055, n / 1e3);
    ((ne = e), (C += r));
    let i = 1 - Math.exp(-r * 5);
    ((D += (ce - D) * i),
      (O += (E - O) * i),
      v &&
        y &&
        ((Math.abs(ce - D) > 5e-4 || Math.abs(E - O) > 5e-4 || ce === 0) &&
          ((N.style.transform =
            `translate3d(` + D * 3 + `px,` + O * 3 + `px,0)`),
          (a.style.transform =
            `translate3d(` + D * 4 + `px,` + O * 4 + `px,0)`)),
        pe(C),
        _e(C, r)));
  }
  function ye() {
    document.hidden
      ? (F(), cancelAnimationFrame(S), (S = null))
      : t && S == null && (S = requestAnimationFrame(ve));
  }
  function I() {
    (F(), l.clearRect(0, 0, x, ee));
  }
  let be = new ResizeObserver(fe);
  return (
    be.observe(e),
    fe(),
    t
      ? (window.addEventListener(`pointermove`, me, { passive: !0 }),
        window.addEventListener(`pointerdown`, he, { passive: !0 }),
        window.addEventListener(`pointerup`, ge, { passive: !0 }),
        window.addEventListener(`pointercancel`, I),
        document.documentElement.addEventListener(`pointerleave`, I),
        window.addEventListener(`blur`, I),
        document.addEventListener(`visibilitychange`, ye),
        ye())
      : (N.style.transform = a.style.transform = ``),
    () => {
      (cancelAnimationFrame(S),
        be.disconnect(),
        I(),
        window.removeEventListener(`pointermove`, me),
        window.removeEventListener(`pointerdown`, he),
        window.removeEventListener(`pointerup`, ge),
        window.removeEventListener(`pointercancel`, I),
        document.documentElement.removeEventListener(`pointerleave`, I),
        window.removeEventListener(`blur`, I),
        document.removeEventListener(`visibilitychange`, ye));
    }
  );
}
let Ee = (e, t = 0, n = 1) => Math.max(t, Math.min(n, e)),
  et = (e) => (e = Ee(e)) * e * (3 - 2 * e),
  L = (e, t, n) => et((e - t) / (n - t)),
  tt = (e, t, n) => e + (t - e) * n,
  R = (e) => Math.round(e * 100) / 100,
  nt = (e, t) => `translate(` + R(e) + ` ` + R(t) + `)`,
  rt = (e, t = 0, n = 0) => `rotate(` + R(e) + ` ` + t + ` ` + n + `)`,
  it = (e, t = e) => `scale(` + R(e) + ` ` + R(t) + `)`,
  at = (e, t, n) => e.setAttribute(t, n),
  z = (e, t) => at(e, `transform`, t),
  ot = (e, t) => at(e, `opacity`, R(Ee(t)));
function st(e, t, n, r) {
  let i = L(e, 0.03, 0.53),
    a = L(e, 0.57, 0.76),
    o = L(e, 1.91, 2.05),
    s = L(e, 0.04, 0.59) - o,
    c = L(e, 0.75, 1.2) - L(e, 1.83, 2.18),
    l = L(e, 0.98, 2.39),
    u = L(e, 0.53, 0.74) - L(e, 0.74, 1.04),
    d = t + 130 * r,
    f = 130 + c * 78,
    p = l * (n + 60 * r) - u * 9 * r,
    m = t + p + r * f,
    h = L(e, 1.7, 2.35),
    g = m - d - Math.max(0, 80 * r - t) * c,
    _ = Ee(tt(g, n * l, h), 0, n),
    v = L(e, 2.35, 2.43) - L(e, 2.43, 2.56),
    y = tt(tt(-38, m, i), _ - 24, o);
  return {
    lift: s,
    hold: a - o,
    effort: c,
    draw: l,
    reachY: f,
    displacement: p,
    edge: Math.max(0, _ - 7 * v),
    endY: y,
    release: o,
    catchUp: i,
  };
}
function ct(e, t) {
  let n = L(e, 0, 0.11) - L(e, 0.11, 0.25),
    r = L(e, 0.035, 0.23) - L(e, 2.16, 2.48),
    i = L(e, 0.12, 0.885),
    a = L(e, 2.1, 2.77),
    o = i - a,
    s = L(e, 0.11, 0.39) - L(e, 0.39, 0.89),
    c = L(e, 0.84, 0.914) - L(e, 0.914, 1.03),
    l = L(e, 2.08, 2.38) - L(e, 2.38, 2.78),
    u =
      e > 0.876 ? Math.sin((e - 0.876) * 18) * Math.exp(-(e - 0.876) * 4.3) : 0,
    d = e > 2.71 ? Math.sin((e - 2.71) * 17) * Math.exp(-(e - 2.71) * 7) : 0;
  return {
    x: -(t * o) + 7 * n,
    y: 20 * o - 56 * s - 38 * l + 10 * n - 21 * Math.abs(u) + 6 * d,
    rot: 9 * n - 450 * i + 90 * a - 11 * u + 7 * d,
    squash: 1 - 0.09 * n - 0.13 * c + 0.04 * s - 0.045 * d,
    dizzy: r,
    air: s + l,
    stars: L(e, 0.51, 0.88) - L(e, 2.1, 2.4),
  };
}
export function attachPuppet(e, t, n, r) {
  let i = (t) => e.querySelector(`#` + t),
    a = {};
  for (let t of e.querySelectorAll(`[id]`)) a[t.id] = t;
  let o = e.parentElement,
    s = (t) => Array.from(e.querySelectorAll(`.` + t)),
    c = s(`happy`),
    l = s(`dizzy`),
    u = s(`tug`),
    d = [`a`, `b`].map((e) => {
      let t = i(`hand-` + e);
      return {
        arm: i(`arm-` + e).children,
        elem: t,
        digits: t.querySelector(`.digits`),
        fist: t.querySelector(`.closed`),
      };
    }),
    f = Array.from(a[`dizzy-stars`].children),
    p = performance.now(),
    m = p - 50,
    h = 0,
    g = 0,
    _ = `idle`,
    v = 0,
    y = {},
    b = 0,
    x = 1.04,
    ee = 0.47,
    te = 3.4,
    S = 2.91,
    ne = 1,
    re = !1,
    C = null,
    w = 0,
    T = 0,
    ie = 0,
    ae = 0,
    oe = -1,
    se = -1,
    ce = !1,
    E = () => performance.now() / 1e3 - p / 1e3,
    D = () => {
      let e = t.getBoundingClientRect(),
        n = o.getBoundingClientRect();
      y = {
        ox: e.left + e.width / 2 - n.left,
        oy: e.top - n.top,
        unit: e.height / 300,
        w: n.width,
        h: n.height,
        cx: e.left + e.width / 2,
        cy: e.top + e.height * 0.4,
      };
    },
    O = new ResizeObserver(D);
  (O.observe(o), O.observe(t), O.observe(t.parentElement));
  let k = o.querySelector(`.start-view`);
  (k.addEventListener(`scroll`, D, { passive: !0 }),
    D(),
    document.fonts.ready.then(() => {
      e.isConnected && D();
    }));
  let le = (e) => {
      e.pointerType !== `touch` &&
        ((w = Ee((e.clientX - y.cx) / 260, -1, 1)),
        (T = Ee((e.clientY - y.cy) / 210, -1, 1)),
        (b = E() + 4));
    },
    A = () => {
      w = T = 0;
    };
  (document.addEventListener(`pointermove`, le, { passive: !0 }),
    document.documentElement.addEventListener(`pointerleave`, A));
  let M = () => {},
    j = { arm: M, stop: M, close: M };
  function N() {
    if (C && window.speechSynthesis) {
      window.speechSynthesis.cancel();
      C = null;
    }
  }
  function ue() {
    if (
      !n.current.voice ||
      document.hidden ||
      !window.speechSynthesis ||
      !window.SpeechSynthesisUtterance ||
      (navigator.userActivation && !navigator.userActivation.hasBeenActive)
    )
      return;
    try {
      let e = window.speechSynthesis;
      if (e.speaking) return;
      C = new SpeechSynthesisUtterance(n.current.greeting);
      // Keep Vietnamese names in Vietnamese even if the only installed
      // local voice is English. Let the browser resolve the requested locale.
      const lang = n.current.hasName ? "vi" : "en";
      const voice = e
        .getVoices()
        .find((v) => v.localService && v.lang.toLowerCase().startsWith(lang));
      if (voice) C.voice = voice;
      C.lang = voice?.lang || (n.current.hasName ? "vi-VN" : "en-US");
      C.pitch = 1.35;
      C.rate = 1.03;
      C.volume = 0.64;
      C.onend = C.onerror = () => {
        C = null;
      };
      e.speak(C);
    } catch {
      C = null;
    }
  }
  let de = (t, n = E()) => {
    ((t === `tumble` || t === `pull`) && N(),
      (_ = t),
      (g = n),
      (e.dataset.pose = t),
      t === `wave` && ((re = !1), (x = n + 13 + Math.random() * 10)),
      t === `tumble` && (x = n + 10 + Math.random() * 6));
  };
  r.current = (e) => {
    e === `unlock`
      ? j.arm()
      : e === `mute`
        ? N()
        : _ !== `pull` &&
          n.current.phase !== `pull` &&
          (e === `talk` && _ === `wave`
            ? ((re = !0), ue())
            : (e === `tumble` && _ === `tumble`) ||
              (_ === `tumble` && e !== `tumble`) ||
              de(e === `talk` ? `wave` : e));
  };
  function fe(e, t, n, r, i, a, o, s) {
    let { arm: c, elem: l, digits: u, fist: f } = d[e],
      p = t * 46,
      m = (e, t) => R(e) + ` ` + R(t);
    at(
      c[0],
      `d`,
      ((e, t, n, r) => `M` + m(e, t) + `L` + m(n, r))(p, 193, n, r) +
        `L` +
        m(i, a),
    );
    let h = (e, t) => rt((Math.atan2(-e, t) * 180) / Math.PI),
      g = h(n - p, r - 193),
      _ = h(i - n, a - r);
    (z(
      c[1],
      nt(p, 193) + g + it(1, Math.max(0.77, Math.hypot(n - p, r - 193) / 35)),
    ),
      z(c[2], nt(n, r)),
      z(
        c[3],
        nt(n, r) + _ + it(1, Math.max(0.68, Math.hypot(i - n, a - r) / 28)),
      ),
      z(l, nt(i, a) + rt(o) + it(t, 1)),
      ot(u, s),
      ot(f, 1 - s),
      z(u, it(1, 0.15 + 0.85 * s)));
  }
  function pe(e) {
    h = requestAnimationFrame(pe);
    let { playing: t, phase: r, finish: i } = n.current,
      s = r === `pull` || _ !== `idle`;
    if (e - m < (s ? 12 : 26) || (!s && !t && ce)) return;
    ce = !s && !t;
    let d = Ee((e - m) * 0.001, 0, 0.075);
    m = e;
    let C = (e - p) * 0.001;
    (t && (v += d),
      r === `pull` &&
        _ !== `pull` &&
        (D(), de(`pull`, C), (o.dataset.scene = `pull`)),
      _ === `idle` && t && C >= x && de(`wave`, C));
    let E = C - g;
    if (
      (((_ === `wave` && E > 2.28) || (_ === `tumble` && E > 3.12)) &&
        (de(`idle`, C), (E = 0)),
      _ === `pull` && E >= 2.56)
    ) {
      (cancelAnimationFrame(h), i());
      return;
    }
    let O = _ === `wave`,
      k = _ === `tumble`,
      le = _ === `pull`;
    (O && !re && E > 0.37 && ((re = !0), ue()),
      t &&
        C > ee &&
        ((oe = C),
        (ee = C + 2.12 + Math.random() * 3.2),
        (se = Math.random() < 0.27 ? C + 0.24 : -1)),
      C > S + 1.72 && ((ne *= -1), (S = C + 2 + Math.random() * 3)),
      t &&
        C > te &&
        C > b &&
        ((w = (Math.random() - 0.5) * 1.45),
        (T = (Math.random() - 0.5) * 0.7),
        (te = C + 1.4 + Math.random() * 2)));
    let A = Math.sin(v * 2.1),
      j = Math.sin(v * 1.6),
      { ox: M, oy: N, unit: P, w: me, h: he } = y;
    if (!P || !he) return;
    let F = le ? st(E, N, he, P) : null,
      ge = k ? ct(E, Math.min(79, (me * 0.43) / P - 126)) : null,
      _e = O ? L(E, 0, 0.38) - L(E, 1.81, 2.24) : 0,
      ve = _e * Math.sin(E * 12.9 - 0.78),
      ye = t ? (L(C, S, S + 0.5) - L(C, S + 1.15, S + 1.72)) * ne : 0,
      I = t ? A * 5.45 : 0,
      be = ge?.dizzy || 0,
      xe = F?.effort || 0,
      Se = le ? 0.95 : t ? w : 0,
      Ce = le ? -0.86 : t ? T : 0;
    ((ie = tt(ie, Se, 1 - Math.exp(-7 * d))),
      (ae = tt(ae, Ce, 1 - Math.exp(-7 * d))));
    let we = ge?.x || 0,
      Te = F ? F.displacement / P : ge ? ge.y : I - _e * 5,
      et = ge ? ge.rot : F ? 0 : j * 1.6 - _e * 3,
      lt = ge ? ge.squash : 1,
      ut = Ee(
        ie * 4.4 +
          7 * ye +
          j * 1.4 -
          _e * 9 +
          ve * 1.6 +
          (ge ? 9 * ge.air : 0) +
          xe * 7,
        -13,
        13,
      ),
      dt = nt(M, N) + it(P);
    (z(a.pivot, dt + nt(we, Te + 157) + rt(et) + it(1 / lt, lt) + nt(0, -157)),
      z(a.platform, dt),
      ot(
        a.platform,
        (1 - _e * 0.08) * (1 - L(E, 0.16, 0.71) * Number(le)) * (1 - be * 0.7),
      ),
      z(
        a[`pip-head`],
        nt(ie * 1.8, ae * 1.6 + j * 1.33 + xe * 5) + rt(ut, 0, 154),
      ),
      z(
        a.antenna,
        rt(4 * Math.sin(v * 2.5) - ve * 7 + be * 12 * Math.sin(E * 9), 0, 49),
      ),
      z(a.display, nt(ie * 3, ae * 2)),
      z(a.expression, nt(ie * 4.4, ae * 3.5)),
      z(
        a[`boot-a`],
        rt(11 + A * 6 + _e * 13 + be * 27 * Math.sin(E * 10) - xe * 23, 0, 1),
      ),
      z(
        a[`boot-b`],
        rt(-10 + j * 6 + _e * 9 - be * 21 * Math.sin(E * 10) + xe * 31, 0, 1),
      ));
    let ft = (e) =>
        e < 0 ? 0 : L(C, e, e + 0.072) - L(C, e + 0.077, e + 0.183),
      pt = O ? L(E, 0.58, 0.65) - L(E, 0.89, 1) : 0,
      mt = t ? Math.max(ft(oe), ft(se)) : 0,
      ht = O ? L(E, 1.27, 1.4) - L(E, 1.78, 1.98) : 0,
      gt = Ee(1 - be - ht - xe);
    for (let e = 0; e < 2; e++) {
      let t = e === 0 ? a[`eye-a`] : a[`eye-b`];
      (ot(t, gt),
        z(t, it(1, 1 - 0.89 * Math.max(mt, e ? pt : 0))),
        ot(c[e], ht),
        ot(l[e], be),
        z(l[e], rt(E * 310)),
        ot(u[e], xe));
    }
    let _t = L(E, 0.31, 0.53) - L(E, 1.05, 1.21),
      vt = O ? _t * (11 + 3 * Math.sin(17 * E)) : 0,
      yt = 12 + vt - 17 * be - 16 * xe;
    (at(
      a.lip,
      `d`,
      be > 0.6
        ? `M-11 140q3 -8 7 0t8 0t7 0`
        : `M-10 135Q0 ` + R(135 + yt) + ` 10 135` + (vt > 1 ? `Z` : ``),
    ),
      at(a.lip, `stroke`, be > 0.6 ? `#ffe28b` : `#91faff`),
      at(a.lip, `fill`, vt > 1 ? `#28b5ed` : `none`));
    let bt = be * 0.85;
    fe(
      0,
      -1,
      -70 - bt * 13,
      208 - A * 2 - bt * 15,
      -72 - A * 4 - _e * 11 - bt * 37 - xe * 21,
      232 + j * 4 - bt * 40 - xe * 6,
      179 + j * 7 - _e * 13 + bt * 88,
      Ee(bt + xe),
    );
    let xt = F ? F.lift : _e,
      St = F ? 122 : 131 + ve * 10,
      Ct = F ? F.reachY : 143 + Math.abs(ve) * 4,
      wt = tt(74 - A * 4, St, xt) + bt * 40,
      Tt = tt(230 + j * 4, Ct, xt) - bt * 43;
    fe(
      1,
      1,
      70 + xt * 25,
      209 - xt * 28 + xe * 27,
      wt,
      Tt,
      tt(179, 14 + ve * 23 + xe * 45, xt) - bt * 90,
      Ee(xt - (F?.hold || 0) + bt),
    );
    let Et = O ? L(E, 0.25, 0.47) - L(E, 1.7, 2.04) : 0;
    ot(a.hi, Et);
    // Bubble coordinates are in stage pixels, independent of the puppet scale.
    const width = Number(a.hi.dataset.width);
    const bubbleScale = Math.min(
      Ee(P * 1.24, 0.76, 1.08),
      (me - M - 58 * P - 16) / width,
    );
    const half = (width * bubbleScale) / 2;
    const bubbleX = Math.min(M + 85 * P + half, me - half - 16);
    if (
      (z(
        a.hi,
        nt(bubbleX, Math.max(40 * bubbleScale, N + P * (35 + A * 4))) +
          rt(-7 + 2 * j) +
          it(
            Math.max(
              0.01,
              bubbleScale *
                Et *
                (1 + 0.14 * Math.sin((E - 0.3) * 15) * Math.exp(-E * 1.75)),
            ),
          ),
      ),
      ot(a[`dizzy-stars`], ge?.stars || 0),
      ge &&
        f.forEach((e, t) => {
          let n = E * 4.6 + t * Math.PI * 0.4;
          z(
            e,
            dt +
              nt(
                we - 28 + Math.cos(n) * 75,
                58 + Math.sin(n) * 21 + Math.sin(E * 5) * 7,
              ) +
              rt(E * 135 + t * 37) +
              it(1 + 0.29 * Math.sin(n)),
          );
        }),
      F)
    ) {
      let e = M + (122 + Math.sin(E * 9) * 9 * (1 - F.catchUp)) * P,
        t = F.endY;
      at(a.tow, `visibility`, `visible`);
      let n =
        `M` +
        R(M + 122 * P) +
        ` ` +
        R(F.edge - 1) +
        ` Q` +
        R(e + P * 10 * Math.sin(E * 15) * (1 - F.hold)) +
        ` ` +
        R((t + F.edge) / 2) +
        ` ` +
        R(e) +
        ` ` +
        R(t - 13 * P);
      for (let e of [a.wire, a[`wire-behind`], a[`wire-light`]]) at(e, `d`, n);
      (z(a.grip, nt(e, t) + it(P)), ot(a.tow, 1 - F.release));
      let r = R(F.edge);
      (o.style.setProperty(`--cut`, r + `px`),
        o.style.setProperty(
          `--offset`,
          R(-(1 - F.edge / he) * Math.min(36, he * 0.032)) + `px`,
        ),
        o.style.setProperty(`--knob`, R(M + 122 * P) + `px`),
        o.style.setProperty(`--revealed`, R(1 - L(E, 2.45, 2.55))),
        o.style.setProperty(`--dim`, R(1 - 0.86 * L(E, 0.54, 1.63))));
    }
  }
  let P = () => {
    document.hidden ? N() : (D(), (m = performance.now() - 40));
  };
  return (
    document.addEventListener(`visibilitychange`, P),
    (e.dataset.pose = `idle`),
    pe(p),
    () => {
      (N(),
        j.close(),
        document.removeEventListener(`pointerdown`, M),
        document.removeEventListener(`pointerup`, M),
        document.removeEventListener(`keydown`, M),
        (r.current = null),
        O.disconnect(),
        cancelAnimationFrame(h),
        document.removeEventListener(`visibilitychange`, P),
        document.removeEventListener(`pointermove`, le),
        document.documentElement.removeEventListener(`pointerleave`, A),
        k.removeEventListener(`scroll`, D),
        o.removeAttribute(`data-scene`));
      for (let e of [`--cut`, `--offset`, `--knob`, `--revealed`, `--dim`])
        o.style.removeProperty(e);
    }
  );
}
let ut = {
  pearl: [`#fffffa`, `#f2f6ff`, `#bbcce4`, `#7184a7`, `#3b5175`],
  porcelain: [`#ffffff`, `#f7fbff`, `#d5dff1`, `#92a7c7`, `#465878`],
  honey: [`#fff8b2`, `#ffdb60`, `#ffae21`, `#e7710d`, `#9b4006`],
  amber: [`#fffbde`, `#ffe89d`, `#ffbd38`, `#f27e12`, `#9d410a`],
  metal: [`#8ea4c9`, `#43587a`, `#273956`, `#142138`, `#0d1626`],
  glass: [`#31466d`, `#1e3353`, `#0b182d`, `#070e1e`, `#040916`],
  lamp: [`#ffffff`, `#ebfeff`, `#93fbff`, `#37e1ff`, `#2391ed`],
  sole: [`#697c9c`, `#485675`, `#212f4c`, `#101a33`, `#060d1e`],
};
function dt() {
  return /* @__PURE__ */ I.jsxs(`defs`, {
    children: [
      Object.entries(ut).map(([e, t]) =>
        /* @__PURE__ */ I.jsx(
          `radialGradient`,
          {
            id: e,
            cx: e === `glass` ? `.36` : `.34`,
            cy: e === `lamp` ? `.23` : `.16`,
            r: e === `glass` ? `.84` : `.91`,
            fx: `.32`,
            fy: `.12`,
            children: t.map((e, t) =>
              /* @__PURE__ */ I.jsx(
                `stop`,
                { stopColor: e, offset: [0, 0.34, 0.65, 0.91, 1][t] },
                e,
              ),
            ),
          },
          e,
        ),
      ),
      /* @__PURE__ */ I.jsxs(`linearGradient`, {
        id: `rim`,
        x2: `.16`,
        y2: `1`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, { stopColor: `#fdfdfd` }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.24`,
            stopColor: `#b1bcd7`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.68`,
            stopColor: `#7483a2`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, { offset: `1`, stopColor: `#ffffff` }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`linearGradient`, {
        id: `shine`,
        x2: `.4`,
        y2: `1`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, {
            stopColor: `#d4f1ff`,
            stopOpacity: `.46`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.5`,
            stopColor: `#c8e3ff`,
            stopOpacity: `.09`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `1`,
            stopColor: `#8faded`,
            stopOpacity: `0`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`linearGradient`, {
        id: `tube`,
        x2: `.04`,
        y2: `1`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, { stopColor: `#fff6ba` }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.32`,
            stopColor: `#fff4af`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.58`,
            stopColor: `#ffb738`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, { offset: `1`, stopColor: `#b7590b` }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`linearGradient`, {
        id: `lower`,
        x2: `0`,
        y2: `1`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, { stopColor: `#3b516f` }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.37`,
            stopColor: `#18273f`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.75`,
            stopColor: `#0a152a`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, { offset: `1`, stopColor: `#687991` }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`linearGradient`, {
        id: `voiceFill`,
        x2: `.24`,
        y2: `1`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, { stopColor: `#fffef3` }),
          /* @__PURE__ */ I.jsx(`stop`, { offset: `1`, stopColor: `#fff1c7` }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`radialGradient`, {
        id: `cheek`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, {
            stopColor: `#ffad99`,
            stopOpacity: `1`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.5`,
            stopColor: `#ff7b82`,
            stopOpacity: `.74`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `1`,
            stopColor: `#ff5579`,
            stopOpacity: `0`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`radialGradient`, {
        id: `glare`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, {
            stopColor: `#00eaff`,
            stopOpacity: `.5`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `1`,
            stopColor: `#16c7ff`,
            stopOpacity: `0`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`radialGradient`, {
        id: `eng`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, {
            stopColor: `#fff7cf`,
            stopOpacity: `.85`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.48`,
            stopColor: `#ffcd5a`,
            stopOpacity: `.52`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `1`,
            stopColor: `#ff953a`,
            stopOpacity: `0`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`radialGradient`, {
        id: `pool`,
        children: [
          /* @__PURE__ */ I.jsx(`stop`, {
            stopColor: `#a4f8ff`,
            stopOpacity: `.65`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `.54`,
            stopColor: `#70d6ff`,
            stopOpacity: `.18`,
          }),
          /* @__PURE__ */ I.jsx(`stop`, {
            offset: `1`,
            stopColor: `#449eee`,
            stopOpacity: `0`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        id: `starlit`,
        d: `M0-11 Q1.8-1.8 10 0 Q1.8 2.4 0 11 Q-2 2-10 0 Q-1.5-2 0-11`,
        fill: `url(#amber)`,
        stroke: `#ffedaa`,
        strokeWidth: `.9`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        id: `twirl`,
        d: `M0 0 Q-3 -4 1 -6 C8 -8 12 2 6 7 C-5 17 -19 4 -12 -8 C-3 -24 24 -13 18 6`,
        fill: `none`,
        strokeWidth: `5.2`,
        strokeLinecap: `round`,
      }),
    ],
  });
}
function ft({ dir: e }) {
  return /* @__PURE__ */ I.jsxs(`g`, {
    transform: `translate(` + e * 94 + ` 119) scale(` + e + ` 1)`,
    children: [
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `-9`,
        y: `-29`,
        width: `26`,
        height: `58`,
        rx: `13`,
        fill: `url(#metal)`,
        stroke: `#bbc6db`,
      }),
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `-1`,
        y: `-26.5`,
        width: `19`,
        height: `53`,
        rx: `9.5`,
        fill: `url(#amber)`,
        stroke: `#fff0bf`,
        strokeWidth: `.9`,
      }),
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `2`,
        y: `-16`,
        width: `9`,
        height: `33`,
        rx: `4.5`,
        fill: `url(#lower)`,
        opacity: `.87`,
      }),
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `4`,
        y: `-11`,
        width: `4`,
        height: `21`,
        rx: `2`,
        fill: `#99f8ff`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M11-21q3 2 3 8`,
        stroke: `white`,
        opacity: `.95`,
        strokeWidth: `2.6`,
        strokeLinecap: `round`,
        fill: `none`,
      }),
    ],
  });
}
function pt() {
  return /* @__PURE__ */ I.jsxs(`g`, {
    id: `pip-head`,
    children: [
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `antenna`,
        children: [
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M0 53Q1 38 0 26`,
            stroke: `#363958`,
            strokeWidth: `9`,
            fill: `none`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M-1 51V26`,
            stroke: `url(#amber)`,
            strokeWidth: `5`,
            fill: `none`,
          }),
          /* @__PURE__ */ I.jsx(`circle`, {
            id: `bulb`,
            cy: `21`,
            r: `28`,
            fill: `url(#eng)`,
          }),
          /* @__PURE__ */ I.jsx(`circle`, {
            cy: `21`,
            r: `11.6`,
            fill: `url(#honey)`,
            stroke: `#fff09d`,
            strokeWidth: `1.4`,
          }),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cx: `-3`,
            cy: `17`,
            rx: `4.2`,
            ry: `3.3`,
            fill: `white`,
            opacity: `.92`,
          }),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cy: `46`,
            rx: `14`,
            ry: `8`,
            fill: `url(#metal)`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsx(ft, { dir: -1 }),
      /* @__PURE__ */ I.jsx(ft, { dir: 1 }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M0 41 C72 41 99 63 99 118 Q100 170 57 180 Q0 193-57 180 Q-100 170-99 118 C-99 63-72 41 0 41Z`,
        fill: `url(#pearl)`,
        stroke: `#d6e5ff`,
        strokeWidth: `1.45`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-92 113Q-91 47 0 44 C59 42 87 65 93 100 Q90 54 0 45Q-87 45-92 113`,
        fill: `#ffefbe`,
        opacity: `.95`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-74 74Q-50 46 7 49`,
        stroke: `white`,
        strokeWidth: `4`,
        strokeLinecap: `round`,
        fill: `none`,
        opacity: `.85`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-88 148Q-84 164-53 174 Q12 192 71 168`,
        stroke: `#f8fbff`,
        opacity: `.57`,
        strokeWidth: `1.6`,
        fill: `none`,
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `display`,
        children: [
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M0 65 C66 65 87 80 87 120 C87 160 64 174 0 174 C-64 174-87 160-87 120 C-87 80-66 65 0 65`,
            fill: `url(#rim)`,
            stroke: `#b6c3da`,
            strokeWidth: `.8`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M0 69 C62 69 83.5 81 83.5 120 Q86 169 0 169 Q-86 169-83.5 120 C-83.5 81-62 69 0 69Z`,
            stroke: `#4d6080`,
            strokeWidth: `2.4`,
            fill: `url(#glass)`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M-78 116 C-80 84-57 74-1 74 C36 74 55 77 69 88 Q30 84-15 105 T-78 116`,
            fill: `url(#shine)`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M-77 113 C-73 81-44 79-24 78`,
            stroke: `#cbeaff`,
            strokeWidth: `1.7`,
            opacity: `.43`,
            strokeLinecap: `round`,
            fill: `none`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M45 162 Q78 157 78 129`,
            stroke: `#7296c4`,
            strokeOpacity: `.28`,
            strokeWidth: `1.7`,
            fill: `none`,
          }),
          /* @__PURE__ */ I.jsxs(`g`, {
            id: `expression`,
            children: [
              [-1, 1].map((e) =>
                /* @__PURE__ */ I.jsxs(
                  `g`,
                  {
                    transform: `translate(` + 36 * e + ` 116)`,
                    children: [
                      /* @__PURE__ */ I.jsx(`ellipse`, {
                        cy: `22`,
                        cx: e * 21,
                        rx: `16`,
                        ry: `8.5`,
                        fill: `url(#cheek)`,
                      }),
                      /* @__PURE__ */ I.jsx(`g`, {
                        transform: `translate(` + e * 21 + ` 22)`,
                        stroke: `#ffc9b3`,
                        opacity: `.89`,
                        strokeWidth: `1.9`,
                        strokeLinecap: `round`,
                        children: /* @__PURE__ */ I.jsx(`path`, {
                          d: `M-5 1l1-3M0 1l1-3M5 1l1-3`,
                        }),
                      }),
                      /* @__PURE__ */ I.jsxs(`g`, {
                        id: e === -1 ? `eye-a` : `eye-b`,
                        children: [
                          /* @__PURE__ */ I.jsx(`ellipse`, {
                            rx: `26`,
                            ry: `34`,
                            fill: `url(#glare)`,
                          }),
                          /* @__PURE__ */ I.jsx(`rect`, {
                            x: `-11`,
                            y: `-18`,
                            width: `22`,
                            height: `36`,
                            rx: `11`,
                            fill: `url(#lamp)`,
                            stroke: `#8dffff`,
                            strokeWidth: `1`,
                          }),
                          /* @__PURE__ */ I.jsx(`ellipse`, {
                            cx: `-3.8`,
                            cy: `-10.4`,
                            rx: `4.8`,
                            ry: `4.2`,
                            fill: `white`,
                          }),
                          /* @__PURE__ */ I.jsx(`ellipse`, {
                            cx: `4`,
                            cy: `8`,
                            rx: `2.9`,
                            ry: `3`,
                            fill: `#edffff`,
                            opacity: `.8`,
                          }),
                        ],
                      }),
                      /* @__PURE__ */ I.jsx(`path`, {
                        className: `happy`,
                        d: `M-12 2 Q-1-19 12 2`,
                        stroke: `#64efff`,
                        strokeWidth: `7`,
                        fill: `none`,
                        strokeLinecap: `round`,
                        opacity: `0`,
                      }),
                      /* @__PURE__ */ I.jsx(`g`, {
                        className: `dizzy`,
                        opacity: `0`,
                        children: /* @__PURE__ */ I.jsx(`use`, {
                          href: `#twirl`,
                          stroke: `#ffe27e`,
                        }),
                      }),
                      /* @__PURE__ */ I.jsx(`g`, {
                        className: `tug`,
                        opacity: `0`,
                        children: /* @__PURE__ */ I.jsx(`path`, {
                          d: e < 0 ? `M-10-9L10 0-10 10` : `M10-9L-10 0 10 10`,
                          fill: `none`,
                          stroke: `#95faff`,
                          strokeWidth: `6.5`,
                          strokeLinecap: `round`,
                          strokeLinejoin: `round`,
                        }),
                      }),
                    ],
                  },
                  e,
                ),
              ),
              /* @__PURE__ */ I.jsx(`path`, {
                id: `lip`,
                d: `M-9 135Q0 147 9 135`,
                stroke: `#91faff`,
                strokeWidth: `4.5`,
                fill: `none`,
                strokeLinecap: `round`,
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ I.jsx(`g`, {
        transform: `translate(0 55)`,
        children: /* @__PURE__ */ I.jsx(`path`, {
          d: `M-8-4 Q0 0 8-4L5 4H-5Z`,
          fill: `url(#honey)`,
        }),
      }),
    ],
  });
}
function mt() {
  return /* @__PURE__ */ I.jsxs(`g`, {
    children: [
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-39 176L-44 211 Q-45 245 0 250 Q45 245 44 211 L38 176`,
        fill: `url(#metal)`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-47 188 Q-45 170 0 171 Q45 170 47 188 L42 222 Q37 242 0 242 Q-37 242-42 222Z`,
        stroke: `#adbeda`,
        strokeWidth: `1.6`,
        fill: `url(#porcelain)`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-46 193Q0 210 46 193L44 180H-44Z`,
        fill: `#384662`,
        opacity: `.34`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-39 205Q-36 229-25 231`,
        stroke: `white`,
        opacity: `.8`,
        strokeWidth: `3`,
        strokeLinecap: `round`,
        fill: `none`,
      }),
      /* @__PURE__ */ I.jsx(`path`, {
        d: `M-45 215Q-43 232-28 237L-33 222Z M45 215Q43 232 28 237L33 222Z`,
        fill: `url(#amber)`,
      }),
      /* @__PURE__ */ I.jsx(`circle`, {
        cy: `215`,
        r: `17.5`,
        fill: `url(#rim)`,
        stroke: `#e7f6ff`,
      }),
      /* @__PURE__ */ I.jsx(`circle`, {
        cy: `215`,
        r: `14.3`,
        fill: `url(#glass)`,
      }),
      /* @__PURE__ */ I.jsx(`circle`, {
        cy: `215`,
        r: `12.6`,
        fill: `url(#eng)`,
        opacity: `.47`,
      }),
      /* @__PURE__ */ I.jsx(`use`, {
        href: `#starlit`,
        transform: `translate(0 215) scale(.88)`,
      }),
    ],
  });
}
function ht({ dir: e }) {
  return /* @__PURE__ */ I.jsx(`g`, {
    transform: `translate(` + e * 22 + ` 234)`,
    children: /* @__PURE__ */ I.jsxs(`g`, {
      id: e < 0 ? `boot-a` : `boot-b`,
      children: [
        /* @__PURE__ */ I.jsx(`rect`, {
          x: `-10`,
          y: `-3`,
          width: `20`,
          height: `23`,
          rx: `8`,
          fill: `url(#metal)`,
        }),
        /* @__PURE__ */ I.jsx(`rect`, {
          x: `-18`,
          y: `20`,
          width: `36`,
          height: `17`,
          rx: `8.5`,
          fill: `url(#sole)`,
        }),
        /* @__PURE__ */ I.jsx(`rect`, {
          x: `-19.5`,
          y: `13`,
          width: `39`,
          height: `21.5`,
          rx: `9`,
          fill: `url(#honey)`,
          stroke: `#ffe5a6`,
        }),
        /* @__PURE__ */ I.jsx(`rect`, {
          x: `-20`,
          y: `5`,
          width: `40`,
          height: `26`,
          rx: `12`,
          fill: `url(#porcelain)`,
          stroke: `#edf6ff`,
        }),
        /* @__PURE__ */ I.jsx(`path`, {
          d: `M-13 17Q-11 10 0 11`,
          stroke: `white`,
          strokeLinecap: `round`,
          strokeWidth: `2.5`,
          fill: `none`,
        }),
      ],
    }),
  });
}
function gt({ name: e }) {
  return /* @__PURE__ */ I.jsxs(`g`, {
    id: `arm-` + e,
    children: [
      /* @__PURE__ */ I.jsx(`path`, {
        stroke: `#334462`,
        strokeWidth: `20`,
        strokeLinecap: `round`,
        fill: `none`,
      }),
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `-14`,
        y: `-9`,
        width: `28`,
        height: `39`,
        rx: `14`,
        fill: `url(#pearl)`,
        stroke: `#b9cce1`,
        strokeWidth: `.8`,
      }),
      /* @__PURE__ */ I.jsx(`circle`, {
        r: `12`,
        fill: `url(#metal)`,
        stroke: `#1a2845`,
        strokeWidth: `.8`,
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        children: [
          /* @__PURE__ */ I.jsx(`rect`, {
            x: `-13`,
            y: `5`,
            width: `26`,
            height: `20`,
            rx: `10`,
            fill: `url(#porcelain)`,
          }),
          /* @__PURE__ */ I.jsx(`rect`, {
            x: `-14`,
            y: `-2`,
            width: `28`,
            height: `12.8`,
            rx: `6.4`,
            fill: `url(#amber)`,
            stroke: `#fff2b2`,
            strokeWidth: `.7`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M-10 2Q-6 0 3 1`,
            fill: `none`,
            stroke: `white`,
            opacity: `.66`,
            strokeWidth: `1.5`,
            strokeLinecap: `round`,
          }),
        ],
      }),
    ],
  });
}
function _t({ name: e }) {
  return /* @__PURE__ */ I.jsxs(`g`, {
    id: `hand-` + e,
    children: [
      /* @__PURE__ */ I.jsxs(`g`, {
        className: `digits`,
        children: [
          [-1, 0, 1].map((e) =>
            /* @__PURE__ */ I.jsx(
              `rect`,
              {
                x: e * 11 - 5.6,
                y: e === 0 ? -30 : -26,
                width: `11.2`,
                height: `23.5`,
                rx: `5.6`,
                transform: `rotate(` + e * 13 + ` ` + e * 11 + ` -9)`,
                fill: `url(#porcelain)`,
                stroke: `#c7d5eb`,
                strokeWidth: `.8`,
              },
              e,
            ),
          ),
          /* @__PURE__ */ I.jsx(`rect`, {
            x: `-22.3`,
            y: `-13`,
            width: `11.5`,
            height: `23`,
            rx: `5.75`,
            transform: `rotate(-34 -16 0)`,
            fill: `url(#porcelain)`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsx(`rect`, {
        x: `-17`,
        y: `-11.5`,
        width: `34`,
        height: `30`,
        rx: `14`,
        fill: `url(#pearl)`,
        stroke: `#d9e6ff`,
      }),
      /* @__PURE__ */ I.jsx(`ellipse`, {
        cy: `4`,
        rx: `9.3`,
        ry: `7.3`,
        fill: `url(#amber)`,
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        className: `closed`,
        opacity: `0`,
        children: [
          [-1, 0, 1].map((e) =>
            /* @__PURE__ */ I.jsx(
              `rect`,
              {
                x: e * 10 - 5.5,
                y: `-11`,
                width: `11.4`,
                height: `19`,
                rx: `5.7`,
                fill: `url(#porcelain)`,
                stroke: `#9fafca`,
                strokeWidth: `.8`,
              },
              e,
            ),
          ),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cx: `-11.5`,
            cy: `5`,
            rx: `8.4`,
            ry: `7`,
            fill: `url(#porcelain)`,
          }),
        ],
      }),
    ],
  });
}
export function Puppet({ greeting = "Hello!" }) {
  const width = Math.min(
    200,
    Math.max(130, 32 + Array.from(greeting).length * 13.6),
  );
  const side = width / 2 - 25;
  return /* @__PURE__ */ I.jsxs(`svg`, {
    className: `puppet`,
    "aria-hidden": `true`,
    children: [
      /* @__PURE__ */ I.jsx(dt, {}),
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `platform`,
        children: [
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cy: `282`,
            rx: `130`,
            ry: `15`,
            fill: `url(#pool)`,
            opacity: `.58`,
          }),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cy: `282`,
            rx: `97`,
            ry: `9`,
            stroke: `#72d8fe`,
            strokeOpacity: `.6`,
            strokeWidth: `1.2`,
            fill: `none`,
          }),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cy: `282`,
            rx: `68`,
            ry: `6`,
            stroke: `#ffe597`,
            strokeOpacity: `.67`,
            fill: `none`,
            strokeWidth: `1.4`,
            strokeDasharray: `24 12 5 24 90`,
          }),
          /* @__PURE__ */ I.jsx(`ellipse`, {
            cy: `280`,
            rx: `48`,
            ry: `4.8`,
            fill: `#102040`,
            opacity: `.36`,
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `tow`,
        visibility: `hidden`,
        children: [
          /* @__PURE__ */ I.jsx(`path`, {
            id: `wire-behind`,
            fill: `none`,
            stroke: `#141932`,
            strokeWidth: `5`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            id: `wire`,
            fill: `none`,
            stroke: `#ffc862`,
            strokeWidth: `3.1`,
          }),
          /* @__PURE__ */ I.jsx(`path`, {
            id: `wire-light`,
            fill: `none`,
            stroke: `#fff3b7`,
            strokeWidth: `1`,
            strokeDasharray: `3 2`,
          }),
          /* @__PURE__ */ I.jsxs(`g`, {
            id: `grip`,
            children: [
              /* @__PURE__ */ I.jsx(`circle`, { r: `17`, fill: `url(#eng)` }),
              /* @__PURE__ */ I.jsx(`rect`, {
                x: `-5.5`,
                y: `-20`,
                width: `11`,
                height: `10`,
                rx: `3.5`,
                fill: `url(#amber)`,
              }),
              /* @__PURE__ */ I.jsx(`circle`, {
                r: `13.4`,
                stroke: `url(#tube)`,
                strokeWidth: `5.5`,
                fill: `none`,
              }),
            ],
          }),
        ],
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `pivot`,
        children: [
          /* @__PURE__ */ I.jsx(ht, { dir: -1 }),
          /* @__PURE__ */ I.jsx(ht, { dir: 1 }),
          /* @__PURE__ */ I.jsx(gt, { name: `a` }),
          /* @__PURE__ */ I.jsx(gt, { name: `b` }),
          /* @__PURE__ */ I.jsx(mt, {}),
          /* @__PURE__ */ I.jsx(pt, {}),
          /* @__PURE__ */ I.jsx(_t, { name: `a` }),
          /* @__PURE__ */ I.jsx(_t, { name: `b` }),
        ],
      }),
      /* @__PURE__ */ I.jsx(`g`, {
        id: `dizzy-stars`,
        opacity: `0`,
        children: [1, 2, 3, 4, 5].map((e) =>
          /* @__PURE__ */ I.jsx(
            `g`,
            {
              children: /* @__PURE__ */ I.jsx(`path`, {
                d: `M0-12 3.4-4 12-3 5.5 3 7 11 0 7-7 11-5.5 3-12-3-3.4-4Z`,
                fill: e % 2 ? `url(#amber)` : `url(#lamp)`,
                stroke: `#fff7c4`,
                strokeWidth: `.8`,
                strokeLinejoin: `round`,
              }),
            },
            e,
          ),
        ),
      }),
      /* @__PURE__ */ I.jsxs(`g`, {
        id: `hi`,
        "data-width": width,
        opacity: `0`,
        children: [
          /* @__PURE__ */ I.jsx(`path`, {
            d: `M-${side} -25H${side}A25 25 0 0 1 ${side} 25H-11Q-25 38-39 38Q-31 30-33 25H-${side}A25 25 0 0 1-${side}-25Z`,
            fill: `url(#voiceFill)`,
            stroke: `#ffcf75`,
            strokeWidth: `2`,
          }),
          /* @__PURE__ */ I.jsx(`text`, {
            x: `0`,
            y: `8.6`,
            fill: `#402512`,
            fontSize: "23",
            fontWeight: `830`,
            letterSpacing: `-.5`,
            textAnchor: `middle`,
            textLength: greeting.length > 12 ? width - 24 : undefined,
            lengthAdjust: "spacingAndGlyphs",
            children: greeting,
          }),
        ],
      }),
    ],
  });
}
