// Small on-device robot voice for devices with no installed English speech service.
// The /h/, /e/, /l/ and /oʊ/ articulations are coupled to a pitched glottal source.
export function chirp(rate) {
  const keys = [
    [0, 302, 530, 1940, 2900, 0, 1],
    [0.045, 302, 548, 1940, 2920, 0.22, 1],
    [0.087, 302, 590, 1925, 2950, 0.34, 0.68],
    [0.135, 323, 665, 1810, 2770, 0.81, 0.045],
    [0.196, 313, 665, 1770, 2740, 0.8, 0.01],
    [0.25, 296, 451, 1330, 2660, 0.53, 0.01],
    [0.285, 285, 340, 1080, 2620, 0.36, 0.01],
    [0.348, 301, 367, 1020, 2570, 0.44, 0.01],
    [0.39, 341, 520, 970, 2520, 0.91, 0.01],
    [0.46, 383, 556, 920, 2490, 1, 0.008],
    [0.559, 401, 463, 841, 2450, 0.88, 0.006],
    [0.66, 374, 362, 780, 2510, 0.74, 0.01],
    [0.716, 353, 331, 772, 2500, 0.4, 0.01],
    [0.812, 340, 315, 760, 2510, 0, 0],
  ];
  let phase = 0,
    peak = 0,
    j = 1,
    seed = 94;
  const out = new Float32Array(Math.floor(rate * 0.812));
  const prev = [0, 0, 0],
    prev2 = [0, 0, 0];
  for (let i = 0; i < out.length; i++) {
    let t = i / rate;
    if (t >= keys[j][0] && j < keys.length - 1) j++;
    const a = keys[j - 1],
      b = keys[j];
    const q = (t - a[0]) / (b[0] - a[0]),
      blend = q * q * (3 - 2 * q);
    const at = (k) => a[k] + blend * (b[k] - a[k]);
    const freq = at(1),
      gain = at(5),
      hiss = at(6);
    phase = (phase + freq / rate) % 1;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const z = phase * Math.PI * 2;
    const src =
      (Math.pow(1 - phase, 8) - 0.112 + 0.11 * Math.sin(z)) * (1 - hiss) +
      hiss * 0.49 * (seed / 2147483648 - 1);
    let p = 0;
    for (let f = 0; f < 3; f++) {
      const formant = at(f + 2) * 1.245;
      const decay = Math.exp((-Math.PI * [156, 192, 266][f]) / rate);
      const w = ((Math.PI * 2) / rate) * formant;
      const v =
        2 * decay * Math.cos(w) * prev[f] -
        decay * decay * prev2[f] +
        src * Math.sin(w) * (1 - decay);
      prev2[f] = prev[f];
      prev[f] = v;
      p += v * [1, 0.65, 0.26][f];
    }
    const v = gain * (p + 0.022 * Math.sin(z) * (1 - hiss));
    peak = Math.max(peak, Math.abs(v));
    out[i] = v;
  }
  for (let i = 0; i < out.length; i++) out[i] = (0.47 * out[i]) / peak;
  return out;
}
export function deviceVoice() {
  let ctx, source, buffer;
  function arm() {
    if (!window.AudioContext) return;
    try {
      if (!ctx) ctx = new AudioContext();
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
    } catch {}
  }
  function stop() {
    if (source) {
      try {
        source.stop();
      } catch {}
      source = null;
    }
  }
  function hello() {
    stop();
    arm();
    if (!ctx || ctx.state !== "running") return false;
    if (!buffer) {
      const samples = chirp(24000);
      buffer = ctx.createBuffer(1, samples.length, 24000);
      buffer.copyToChannel(samples, 0);
    }
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start();
    return true;
  }
  return {
    arm,
    hello,
    stop,
    close() {
      stop();
      if (ctx && ctx.state !== "closed") ctx.close().catch(() => {});
    },
  };
}
