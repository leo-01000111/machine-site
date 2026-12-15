// The hat monotile: outline on the triangular lattice (step 1 of hat-notes.md).
// Vertices as I recall them from Kaplan's visualisation code (hexPt lattice coordinates);
// test.js checks them against the paper's stated properties instead of trusting memory.
(function (root) {
  'use strict';
  const HR3 = Math.sqrt(3) / 2;
  const hexPt = (x, y) => [x + 0.5 * y, HR3 * y];
  const OUTLINE = [[0, 0], [-1, -1], [0, -2], [2, -2], [2, -1], [4, -2], [5, -1], [4, 0], [3, 0], [2, 2], [0, 3], [0, 2], [-1, 2]].map(([x, y]) => hexPt(x, y));

  function area(poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; s += x1 * y2 - x2 * y1; }
    return s / 2;
  }
  function edges(poly) {
    return poly.map((p, i) => { const q = poly[(i + 1) % poly.length]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  }
  function transform(poly, ang, dx, dy, mirror) {
    const c = Math.cos(ang), s = Math.sin(ang);
    return poly.map(([x, y]) => { if (mirror) x = -x; return [c * x - s * y + dx, s * x + c * y + dy]; });
  }

  const api = { OUTLINE, hexPt, area, edges, transform };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Hat = api;
})(typeof window !== 'undefined' ? window : globalThis);
