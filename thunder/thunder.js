/* Count the seconds: thunder from the shape of the lightning and where you stand.
   After Few (1970) and Ribner & Roy (1982): every short piece of the channel sends out one N-shaped wave at the same moment, and what
   you hear is all of them arriving in the order of their distance. Metres and seconds throughout. The field is flat; y is up. */
'use strict';
(function (root) {
  const C = 340, LAPSE = 9.8e-3, T0 = 300, BEND = 4 * T0 / LAPSE;   // a ray from height h can reach no farther than sqrt(BEND * h) over the ground
  const rnd = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  function rough(a, b, k, r, out) {      // midpoints pushed sideways until the pieces are about 6 m long
    const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); if (L < 7) { out.push(b); return; }
    const m = [0, 1, 2].map(i => (a[i] + b[i]) / 2 + (r() + r() - 1) * k * L); if (m[1] < 0) m[1] = -m[1];
    rough(a, m, k, r, out); rough(m, b, k, r, out);
  }
  /* A bolt: a wandering leg inside the cloud, then down to the ground at x = 0, z = 0, with a few branches. Each line is a list of points. */
  function bolt(seed) {
    const r = rnd(seed), side = r() < .5 ? -1 : 1, base = 1500 + 900 * r(), top = 4200 + 1800 * r(), run = side * (1500 + 3200 * r()), lines = [];
    const knots = [[run, top, (r() - .5) * 2400], [run * (.55 + .2 * r()), top - 500 * r(), (r() - .5) * 1800], [run * (.12 + .15 * r()), base + 900 * r(), (r() - .5) * 900], [run * .05 * r(), base * .5, (r() - .5) * 350], [0, 0, 0]];
    const main = [knots[0]]; for (let i = 1; i < knots.length; i++) rough(knots[i - 1], knots[i], .2, r, main); main.w = 1; main.fade = main.length * .2; lines.push(main);   // it thins out at its far end in the cloud
    const n = 3 + Math.floor(r() * 4);
    for (let i = 0; i < n; i++) { const j = Math.floor(main.length * (.25 + .6 * r())), a = main[j], L = 300 + 1300 * r() * r(), an = r() * 6.283, b = [a[0] + L * Math.cos(an) * .8, Math.max(60, a[1] - L * (.3 + .6 * r())), a[2] + L * Math.sin(an) * .8], l = [a]; rough(a, b, .22, r, l); l.w = .35; lines.push(l); }
    lines.seed = seed; for (const l of lines) for (const p of l) p[2] = 0;   // flat, in the plane of the picture, so that what you see is what you hear
    return lines;
  }
  const straight = (h, x = 0) => { const l = []; for (let y = 0; y <= h; y += 6) l.push([x, y, 0]); l.w = 1; return [l]; };
  const heard = (x, p) => { const g = Math.hypot(p[0] - x, p[2]); return g * g <= BEND * p[1] || g < 60; };   // the lowest part, right next to you, needs no height

  function arrivals(lines, x, f) {       // f(time, strength, point) for a point every metre
    for (const l of lines) for (let i = 1; i < l.length; i++) {
      const a = l[i - 1], b = l[i], L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.round(L)), wt = l.w * (l.fade ? Math.min(1, i / l.fade) : 1);
      for (let k = 0; k < n; k++) { const u = (k + .5) / n, p = [a[0] + u * (b[0] - a[0]), a[1] + u * (b[1] - a[1]), a[2] + u * (b[2] - a[2])]; const d = Math.hypot(p[0] - x, p[1], p[2]); f(d / C, heard(x, p) ? wt * (L / n) / Math.max(d, 5) : 0, p); }
    }
  }
  /* What the page draws: how much arrives in every hundredth of a second, and from what height. */
  function trace(lines, x) {
    const s = span(lines, x); if (!s) return null; const n = Math.ceil((s.to - s.from) * 100) + 1, a = new Float32Array(n), hgt = new Float32Array(n); let mx = 0;
    arrivals(lines, x, (t, g, p) => { if (!g) return; const j = Math.floor((t - s.from) * 100); a[j] += g; hgt[j] += g * p[1]; });
    for (let j = 0; j < n; j++) { if (a[j]) hgt[j] /= a[j]; mx = Math.max(mx, a[j]); } for (let j = 0; j < n; j++) a[j] = Math.sqrt(a[j] / mx); return { a, hgt, from: s.from, to: s.to, near: s.near };
  }
  function span(lines, x) { let a = 1e9, b = 0, near = 1e9; arrivals(lines, x, (t, s) => { near = Math.min(near, t); if (s) { a = Math.min(a, t); b = Math.max(b, t); } }); return b ? { from: a, to: b, near } : null; }

  function thunder(lines, x, rate = 44100, NW = .009) {
    const s = span(lines, x); if (!s) return null;
    const pre = .02, n = Math.ceil((s.to - s.from + pre + 1.2) * rate), I = new Float64Array(n), at = t => (t - s.from + pre) * rate;
    arrivals(lines, x, (t, g) => { if (!g) return; const q = at(t), i = Math.floor(q), u = q - i; I[i] += g * (1 - u); I[i + 1] += g * u; });
    // the N-wave, by running sums; it grows longer over the first kilometre
    const M = Math.round(NW * rate * (1 + Math.min(1, s.from * C / 1000))), y = new Float32Array(n); let s0 = 0, s1 = 0;
    for (let i = 0; i < n; i++) { s1 += s0; s0 += I[i]; if (i > M) { s0 -= I[i - M - 1]; s1 -= I[i - M - 1] * (M + 1); } y[i] = s0 - 2 / M * s1; }
    // air takes the high notes first: two gentle filters that close as the sound comes from farther away
    let a = 0, b = 0, pk = 0; for (let i = 0; i < n; i++) { const km = Math.max(.05, ((i / rate) - pre + s.from) * C / 1000), fc = Math.min(9000, 1900 / Math.pow(km, .75)), k = 1 - Math.exp(-2 * Math.PI * fc / rate); a += k * (y[i] - a); b += k * (a - b); y[i] = b; }
    let hp = 0, last = 0; const kh = Math.exp(-2 * Math.PI * 18 / rate); for (let i = 0; i < n; i++) { hp = kh * (hp + y[i] - last); last = y[i]; y[i] = hp; pk = Math.max(pk, Math.abs(hp)); }
    return { y, rate, start: s.from - pre, from: s.from, to: s.to, near: s.near, peak: pk };
  }
  /* Loudness for a loudspeaker: the true difference between 300 m and 15 km is too large, so distance counts for half (in decibels),
     and the loudest moments are pressed together a little. */
  function forSpeaker(th) { const g = .9 * Math.pow(Math.min(1, 700 / (th.from * C)), .5), o = new Float32Array(th.y.length); for (let i = 0; i < o.length; i++) o[i] = g * Math.tanh(4 * th.y[i] / th.peak) / Math.tanh(4); return o; }

  const api = { C, BEND, bolt, trace, straight, heard, arrivals, span, thunder, forSpeaker, floor: g => g * g / BEND };
  if (typeof module !== 'undefined') module.exports = api; else root.THUNDER = api;
})(typeof window !== 'undefined' ? window : globalThis);
