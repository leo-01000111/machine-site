// Penrose rhombus tiling (P3) by subdividing Robinson triangles (a standard construction,
// as popularised by Jeff Preshing). A triangle is [kind, A, B, C] with points [x, y].
// kind 0: acute golden triangle (36° at A); kind 1: obtuse golden gnomon (108° at A).
// Pairs of triangles sharing their base BC form the thin and thick rhombi.
(function (root) {
  'use strict';
  const PHI = (1 + Math.sqrt(5)) / 2;
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];

  // Start: a wheel of 10 acute triangles around the origin ("sun").
  function sun(r) {
    const tris = [];
    for (let i = 0; i < 10; i++) {
      let B = [r * Math.cos((2 * i - 1) * Math.PI / 10), r * Math.sin((2 * i - 1) * Math.PI / 10)];
      let C = [r * Math.cos((2 * i + 1) * Math.PI / 10), r * Math.sin((2 * i + 1) * Math.PI / 10)];
      if (i % 2 === 0) [B, C] = [C, B];
      tris.push([0, [0, 0], B, C]);
    }
    return tris;
  }

  function subdivide(tris) {
    const out = [];
    for (const [k, A, B, C] of tris) {
      if (k === 0) {
        const P = lerp(A, B, 1 / PHI);
        out.push([0, C, P, B], [1, P, C, A]);
      } else {
        const Q = lerp(B, A, 1 / PHI), R = lerp(B, C, 1 / PHI);
        out.push([1, R, C, A], [1, Q, R, B], [0, R, Q, A]);
      }
    }
    return out;
  }

  function generate(levels, r) {
    let t = sun(r || 1);
    for (let i = 0; i < levels; i++) t = subdivide(t);
    return t;
  }

  const count = tris => tris.reduce((c, t) => (c[t[0]]++, c), [0, 0]);
  const api = { PHI, sun, subdivide, generate, count };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Penrose = api;
})(typeof window !== 'undefined' ? window : globalThis);
