// Geometry checks for the spectre tiling (used by test.js and while debugging).
const inside = (p, P) => {
  let c = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const [xi, yi] = P[i], [xj, yj] = P[j];
    if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c;
  }
  return c;
};
// Grid points inside both polygons (0 = no overlap of interiors, up to grid resolution).
function overlap(A, B, n = 30) {
  let k = 0;
  const xs = A.map(p => p[0]), ys = A.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  for (let i = 1; i < n; i++) for (let j = 1; j < n; j++) {
    const p = [x0 + (x1 - x0) * i / n + 1.3e-7, y0 + (y1 - y0) * j / n + 0.7e-7];
    if (inside(p, A) && inside(p, B)) k++;
  }
  return k;
}
module.exports = { inside, overlap };

if (require.main === module) {
  const S = require('./spectre.js');
  const L = +(process.argv[2] || 1);
  const s = S.build(L);
  const polys = [];
  s.Delta.children.forEach((c, i) => S.leaves(c.node, c.T).forEach((l, k) => polys.push({ i, k, P: S.polyOf(l.T) })));
  let bad = 0;
  for (let a = 0; a < polys.length; a++) for (let b = a + 1; b < polys.length; b++) {
    const o = overlap(polys[a].P, polys[b].P);
    if (o) { bad++; if (bad < 15) console.log('overlap: child', polys[a].i, polys[a].k, 'with', polys[b].i, polys[b].k, o); }
  }
  console.log('tiles', polys.length, 'overlapping pairs', bad);
}
