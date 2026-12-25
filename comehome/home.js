/* You'll come home. A street walked one way is a dart. A rule that looks only at the junction turns every dart into exactly one next dart,
   and no two darts into the same one, so every walk is a closed loop. */
'use strict';
(function (root) {
  function town(X, E) {                    // darts 2e: a to b, 2e+1: b to a; out[v]: the darts leaving v, clockwise as seen from above
    const m = E.length, src = new Int32Array(2 * m), dst = new Int32Array(2 * m), len = new Float64Array(2 * m), pos = new Int32Array(2 * m), out = X.map(() => []);
    E.forEach(([a, b], e) => { src[2 * e] = dst[2 * e + 1] = a; dst[2 * e] = src[2 * e + 1] = b; len[2 * e] = len[2 * e + 1] = Math.hypot(X[a][0] - X[b][0], X[a][1] - X[b][1]); });
    for (let d = 0; d < 2 * m; d++) out[src[d]].push(d);
    const ang = d => Math.atan2(X[dst[d]][1] - X[src[d]][1], X[dst[d]][0] - X[src[d]][0]);          // x to the right, y down, so this runs clockwise
    out.forEach(o => { o.sort((p, q) => ang(p) - ang(q)); o.forEach((d, i) => pos[d] = i); });
    return { X, E, src, dst, len, pos, out, n: 2 * m };
  }
  // you came along dart d; the first street on your left is the next one clockwise from the street behind you
  function next(T, d, right) { const o = T.out[T.dst[d]], n = o.length, i = T.pos[d ^ 1]; return o[right ? (i + n - 1) % n : (i + 1) % n]; }
  function walk(T, d, right) { const p = [d]; let q = next(T, d, right(T.dst[d])), m = T.len[d]; while (q !== d) { p.push(q); m += T.len[q]; q = next(T, q, right(T.dst[q])); if (p.length > T.n) return null; } return { darts: p, metres: m }; }
  function loops(T, right) { const id = new Int32Array(T.n).fill(-1), L = []; for (let d = 0; d < T.n; d++) if (id[d] < 0) { const w = walk(T, d, right); w.darts.forEach(q => id[q] = L.length); L.push(w); } return { id, L }; }
  const api = { town, next, walk, loops };
  if (typeof module !== 'undefined') module.exports = api; else root.HOME = api;
})(typeof window !== 'undefined' ? window : globalThis);
