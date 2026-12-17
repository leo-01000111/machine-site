// Exhibit 18: what the tests caught. Browser + Node.
// The Spectre outline as I first wrote it from memory (two edge directions swapped) next to the right one,
// pushed through the same construction and the same checks. Uses ../spectre/spectre.js for the construction.
(function (root) {
  'use strict';
  const RIGHT = [0, -60, 30, 90, 0, 60, 150, 210, 120, 180, 180, 240, -30, 270];
  const WRONG = [0, -60, 30, 90, 0, 60, 120, 210, 150, 180, 180, 240, -30, 270];
  function outline(dirs, a = 1, b = 1) {
    const pts = [[0, 0]]; let x = 0, y = 0;
    for (let i = 0; i < dirs.length - 1; i++) {
      const d = dirs[i], len = ((d % 60) + 60) % 60 === 0 ? a : b, t = d * Math.PI / 180;
      x += len * Math.cos(t); y += len * Math.sin(t); pts.push([x, y]);
    }
    return pts;
  }
  function closure(dirs, a, b) {
    let x = 0, y = 0;
    for (const d of dirs) { const len = ((d % 60) + 60) % 60 === 0 ? a : b, t = d * Math.PI / 180; x += len * Math.cos(t); y += len * Math.sin(t); }
    return Math.hypot(x, y);
  }
  function area(P) { let s = 0; for (let i = 0; i < P.length; i++) { const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % P.length]; s += x1 * y2 - x2 * y1; } return Math.abs(s) / 2; }
  const inside = (p, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
  function overlapPts(A, B, n = 24) {
    let k = 0; const xs = A.map(p => p[0]), ys = A.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) { const p = [x0 + (x1 - x0) * i / n + 1.3e-7, y0 + (y1 - y0) * j / n + 0.7e-7]; if (inside(p, A) && inside(p, B)) k++; }
    return k;
  }
  // Build a level-L cluster with a given outline, using the same rules as exhibit 12. Returns polygons + overlap pairs.
  function cluster(S, dirs, L) {
    const P0 = outline(dirs);
    const saved = S.SPECTRE.map(p => p.slice());
    for (let i = 0; i < 14; i++) S.SPECTRE[i] = P0[i];     // swap the outline in, build, swap back
    let polys;
    try { polys = S.leaves(S.build(L).Delta).map(l => l.T).map(T => P0.map(p => S.apply(T, p))); }
    finally { for (let i = 0; i < 14; i++) S.SPECTRE[i] = saved[i]; }
    const pairs = [];
    for (let a = 0; a < polys.length; a++) for (let b = a + 1; b < polys.length; b++) if (overlapPts(polys[a], polys[b])) pairs.push([a, b]);
    return { polys, pairs };
  }
  const api = { RIGHT, WRONG, outline, closure, area, overlapPts, cluster };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Caught = api;
})(typeof window !== 'undefined' ? window : globalThis);
