/* The film as a function of time. scene(t) says where everyone is; draw(ctx, t) paints it.
   Nothing is remembered between frames, so any second can be shown (and checked) on its own.
   Units are font units: x-height about 507, baseline y = 0, x = 0 is the middle of the stage. */
(function (root) {
  'use strict';
  const LET = typeof LETTERS !== 'undefined' ? LETTERS : require('./letters.js');
  const SIDE = 95, CLASP = 190, END = 38, OFF = 2300;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), mix = (a, b, u) => a + (b - a) * u;
  const ease = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const out = u => 1 - (1 - clamp(u, 0, 1)) ** 3;
  // where each letter of a word stands, with an optional gap after some letters
  function places(word, gaps = {}) {
    const xs = {}; let x = 0;
    for (const c of word) { xs[c] = x + SIDE + LET[c].w / 2; x += LET[c].w + 2 * SIDE + (gaps[c] || 0); }
    for (const c of word) xs[c] -= x / 2;
    return xs;
  }
  const P = { i: places('i'), in: places('in'), fin: places('fin'), find: places('find'), gapE: places('find', { i: LET.e.w + 2 * SIDE + 60 }), fiend: places('fiend'), gapR: places('fiend', { f: LET.r.w + 2 * SIDE + 120 }), friend: places('friend'), friends: places('friends') };

  // keyframes: [time, value]; the value eases from one to the next
  const X = {
    i: [[0, P.i.i], [5.3, P.i.i], [6.1, P.in.i], [10.4, P.in.i], [11.2, P.fin.i], [16.9, P.fin.i], [17.5, P.find.i], [19.2, P.find.i], [19.7, P.gapE.i], [20.4, P.gapE.i], [20.9, P.fiend.i], [23.9, P.fiend.i], [24.7, P.gapR.i], [26, P.gapR.i], [26.7, P.friend.i], [30.6, P.friend.i], [31.3, P.friends.i]],
    n: [[0, OFF], [3.1, OFF], [5.6, P.in.n + 110], [6.1, P.in.n], [10.4, P.in.n], [11.2, P.fin.n], [16.9, P.fin.n], [17.5, P.find.n], [19.2, P.find.n], [19.7, P.gapE.n], [20.4, P.gapE.n], [20.9, P.fiend.n], [23.9, P.fiend.n], [24.7, P.gapR.n], [26, P.gapR.n], [26.7, P.friend.n], [30.6, P.friend.n], [31.3, P.friends.n]],
    f: [[0, -OFF], [8.3, -OFF], [10.8, P.fin.f - 100], [11.3, P.fin.f], [16.9, P.fin.f], [17.5, P.find.f], [19.2, P.find.f], [19.7, P.gapE.f], [20.4, P.gapE.f], [20.9, P.fiend.f], [23.9, P.fiend.f], [24.7, P.gapR.f], [26, P.gapR.f], [26.7, P.friend.f], [30.6, P.friend.f], [31.3, P.friends.f]],
    d: [[0, OFF], [15.7, OFF], [17.1, P.find.d + 60], [17.6, P.find.d], [19.2, P.find.d], [19.7, P.gapE.d], [20.4, P.gapE.d], [20.9, P.fiend.d], [23.9, P.fiend.d], [24.7, P.gapR.d], [26, P.gapR.d], [26.7, P.friend.d], [30.6, P.friend.d], [31.3, P.friends.d]],
    e: [[0, (P.gapE.i + P.gapE.n) / 2], [20.4, (P.gapE.i + P.gapE.n) / 2], [20.9, P.fiend.e], [23.9, P.fiend.e], [24.7, P.gapR.e], [26, P.gapR.e], [26.7, P.friend.e], [30.6, P.friend.e], [31.3, P.friends.e]],
    r: [[0, -OFF], [22.6, -OFF], [25.9, (P.gapR.f + LET.f.w / 2 + P.gapR.i - LET.i.w / 2) / 2], [26, (P.gapR.f + LET.f.w / 2 + P.gapR.i - LET.i.w / 2) / 2], [26.7, P.friend.r], [30.6, P.friend.r], [31.3, P.friends.r]],
    s: [[0, OFF], [29.2, OFF], [30.7, P.friends.s + 90], [31.3, P.friends.s]],
  };
  const LEAN = {     // degrees; negative leans left
    i: [[0, 0], [1, 0], [1.4, -9], [2.1, -9], [2.5, 9], [4.4, 9], [5.4, 0], [19.8, 0], [20, -9], [25.3, -9], [26.4, 0]],
    n: [[0, 0], [19.8, 0], [20, 9], [25.3, 9], [26.4, 0]], d: [[0, 0], [16.9, 0], [17.1, 10], [17.6, 0], [19.8, 0], [20, 11], [25.3, 11], [26.4, 0]],
    f: [[0, 0], [19.8, 0], [20, -10], [23.6, -10], [24.4, 0]], e: [[0, 0]], r: [[0, 0]], s: [[0, 0], [30.6, 0], [30.8, 8], [31.3, 0]],
  };
  // who holds whose hand, and when (from, to)
  const HOLD = [['i', 'n', 6.2, 19.1], ['f', 'i', 11.3, 23.7], ['n', 'd', 17.6, 99], ['i', 'e', 20.9, 99], ['e', 'n', 20.9, 99], ['f', 'r', 26.8, 99], ['r', 'i', 26.8, 99], ['d', 's', 31.4, 99]];
  const HOPS = [['i', 5.2, 60], ['i', 6.9, 90], ['n', 7.0, 90], ['f', 11.9, 90], ['i', 12.0, 90], ['n', 12.1, 90], ['f', 18.1, 90], ['i', 18.2, 90], ['n', 18.3, 90], ['d', 18.4, 90],
    ['e', 21.6, 120], ['e', 22.1, 120], ['e', 22.6, 120], ...'friend'.split('').map((c, k) => [c, 27.5 + k * .12, 130]), ...'friend'.split('').map((c, k) => [c, 28.5 + k * .12, 130]), ...'friends'.split('').map((c, k) => [c, 32.1 + k * .1, 150])];
  const SKY = [[0, [198, 212, 222]], [6, [198, 212, 222]], [7, [208, 226, 214]], [19.7, [208, 226, 214]], [19.85, [222, 84, 58]], [25.6, [222, 84, 58]], [27.2, [255, 212, 94]], [40, [255, 212, 94]]];
  const IRIS = [[0, 1], [12.9, 1], [14.6, .2], [15.1, .2], [15.4, 0], [16, 0], [16.6, 1], [33.8, 1], [35.6, .16], [36.9, .16], [37.3, 0], [40, 0]];

  const ZOOM = [[0, 1.5], [5, 1.5], [6.4, 1.38], [10, 1.38], [11.4, 1.2], [16.4, 1.2], [17.6, 1.06], [19.2, 1.06], [19.9, 1], [23.2, 1], [24.8, .9], [27, .96], [29.6, .96], [31, .84], [40, .84]];

  function key(tr, t, f = ease) {
    if (t <= tr[0][0]) return tr[0][1];
    for (let i = 1; i < tr.length; i++) if (t < tr[i][0]) { const [a, u] = tr[i - 1], [b, v] = tr[i], k = f((t - a) / (b - a)); return Array.isArray(u) ? u.map((x, j) => mix(x, v[j], k)) : mix(u, v, k); }
    return tr[tr.length - 1][1];
  }
  const walk = u => { u = clamp(u, 0, 1); return u < .85 ? u / .925 : 1 - (1 - u) ** 2 / (.15 * 2 * .925); };       // steady steps, short stop
  const xOf = (c, t) => { const tr = X[c]; for (let i = 1; i < tr.length; i++) if (t < tr[i][0]) return mix(tr[i - 1][1], tr[i][1], (Math.abs(tr[i][1] - tr[i - 1][1]) > 900 ? walk : ease)((t - tr[i - 1][0]) / (tr[i][0] - tr[i - 1][0]))); return tr[tr.length - 1][1]; };
  const STRIDE = { r: 150, s: 190, d: 190 };

  function scene(t) {
    const who = {};
    for (const c of 'friends') {
      const x = xOf(c, t), v = (xOf(c, t + .02) - xOf(c, t - .02)) / .04, go = clamp(Math.abs(v) / 500, 0, 1), ph = x / (STRIDE[c] || 170) * Math.PI;
      let y = Math.abs(Math.sin(ph)) * 34 * go, dot = 0, squash = 1;
      if (c === 'e') { const u = (t - 19.35) / .42; if (u < 1) y = 1900 * (1 - clamp(u, 0, 1) ** 2); else squash = 1 - .28 * Math.exp(-(t - 19.77) * 7) * Math.cos((t - 19.77) * 16); }
      for (const [h, at, up] of HOPS) if (h === c) { const u = (t - at) / .42; if (u > 0 && u < 1) y += up * 4 * u * (1 - u); if (u > .1 && u < 1.5) dot = Math.max(dot, up * .7 * Math.sin((u - .1) / 1.4 * Math.PI)); }
      if (c === 'i' && t > 19.77 && t < 20.6) dot = 260 * Math.sin((t - 19.77) / .83 * Math.PI);          // the fright
      who[c] = { x, y, v, go, ph, dot, squash, lean: (key(LEAN[c], t) + (c === 'e' && t > 21 && t < 25.3 ? 5 * Math.sin(t * 19) * ease((25.3 - t) / 1.2) : 0) + clamp(v / 260, -6, 6) * go) * Math.PI / 180 };
    }
    const holds = HOLD.map(([a, b, from, to]) => ({ a, b, k: ease((t - from) / .45) * (1 - ease((t - to) / .3)) }));
    const boom = t > 19.77 ? 26 * Math.exp(-(t - 19.77) * 5) * Math.sin((t - 19.77) * 60) : 0;
    return { who, holds, sky: key(SKY, t), iris: key(IRIS, t), zoom: key(ZOOM, t), boom };
  }
  // a point of the letter, after squash, lean and hop
  function at(L, p) { const x = p[0] * (2 - L.squash), y = p[1] * L.squash, c = Math.cos(L.lean), s = Math.sin(L.lean); return [L.x + x * c + y * s, L.y + y * c - x * s]; }

  function draw(g, W, H, t) {
    const S = scene(t), k = Math.min(W / 3300, H / 1900) * S.zoom, ink = '#22233f';
    const q = p => [W / 2 + p[0] * k, H * .66 - p[1] * k + S.boom * k];
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgb(${S.sky.map(Math.round)})`; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(34,35,63,.13)'; g.fillRect(0, q([0, 0])[1] + 2 * k, W, H);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = ink;
    const disc = (p, r) => { const [x, y] = q(p); g.beginPath(); g.arc(x, y, r * k, 0, 7); g.fill(); };
    const hand = {};
    for (const c of 'friends') {
      const L = S.who[c], sh = { L: at(L, LET[c].L), R: at(L, LET[c].R) };
      for (const side of 'LR') {
        const s = side === 'R' ? 1 : -1, half = LET[c].w / 2 + 38, swing = Math.sin(L.ph + (s > 0 ? 0 : Math.PI)) * 95 * L.go;
        const lift = L.y > 40 ? 120 * clamp(L.y / 130, 0, 1) : 0;                                      // arms fly up in a hop
        const rest = at(L, [s * half + swing, CLASP - 60 + (c === 'r' && s > 0 ? 95 : 0) + Math.abs(swing) * .4 + lift]);       // a long arm there makes r an n
        const h = S.holds.find(o => (side === 'R' ? o.a : o.b) === c && o.k > .001);
        let end = rest;
        if (h) { const o = S.who[side === 'R' ? h.b : h.a], a1 = L.x + s * (LET[c].w / 2), a2 = o.x - s * (LET[side === 'R' ? h.b : h.a].w / 2), m = [(a1 + a2) / 2, CLASP + (L.y + o.y) / 2]; end = [mix(rest[0], m[0], h.k), mix(rest[1], m[1], h.k)]; }
        hand[c + side] = { from: sh[side], end, k: h ? h.k : 0, s };
      }
    }
    for (const c of 'rfiends') {          // r first, so it passes behind f
      const L = S.who[c]; if (Math.abs(L.x) > OFF - 5 || L.y > 1850) continue;
      for (const side of 'LR') {
        const h = hand[c + side], [x0, y0] = q(h.from), [x1, y1] = q(h.end);
        const hang = [h.end[0] + h.s * 12, h.from[1] - 5], hold = [mix(h.from[0], h.end[0], .55), h.end[1] - 28], m = q([mix(hang[0], hold[0], h.k), mix(hang[1], hold[1], h.k)]);
        g.lineWidth = 36 * k; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(m[0], m[1], x1, y1); g.stroke(); disc(h.end, 42);
      }
      g.lineWidth = 74 * k;
      for (const st of LET[c].strokes) { g.beginPath(); st.forEach((p, i) => { const [x, y] = q(at(L, p)); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke(); }
      for (const d of LET[c].dots) disc(at(L, [d[0], d[1] + L.dot]), 50);
    }
    if (S.iris < 1) {
      const R = Math.hypot(W, H) / 2 * S.iris, c = q([S.who.i.x * ease((1.02 - S.iris) * 1.6), 320]);
      g.fillStyle = ink; g.beginPath(); g.rect(0, 0, W, H); g.moveTo(c[0] + R, c[1]); g.arc(c[0], c[1], Math.max(0, R), 0, 2 * Math.PI, true); g.closePath(); g.fill();
    }
  }

  // sounds: steps (from the walking), one note for each letter when a word is complete, and a thud
  const NOTE = { f: 60, r: 64, i: 67, e: 69, n: 72, d: 76, s: 79 };
  function sounds() {
    const ev = [];
    for (const c of 'friends') for (let t = 0; t < END; t += .01) {
      const a = scene(t - .01).who[c], b = scene(t).who[c];
      if (b.go > .6 && Math.abs(b.x) < 1750 && Math.floor(a.ph / Math.PI) !== Math.floor(b.ph / Math.PI)) ev.push({ t, kind: 'step', note: NOTE[c], pan: b.x / 1700 });
    }
    const word = (w, t, gap = .16, bend = {}) => [...w].forEach((c, i) => ev.push({ t: t + i * gap, kind: 'note', note: bend[c] || NOTE[c], pan: (i / Math.max(1, w.length - 1) - .5) * .8 }));
    word('i', .5); word('in', 6.9); word('fin', 11.9); word('fin', 13.1, .5); word('find', 18.1); ev.push({ t: 19.77, kind: 'thud', pan: 0 });
    word('fiend', 21.6, .2, { e: 66 }); word('friend', 27.5, .12); word('friend', 28.5, .12); word('friends', 32.1, .1); word('friends', 34.2, .24);
    return ev.sort((a, b) => a.t - b.t);
  }
  const api = { scene, draw, sounds, END, P, X, HOLD };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Film = api;
})(typeof window !== 'undefined' ? window : globalThis);
