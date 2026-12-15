// node test.js — the hat outline against the paper's stated geometry (arXiv:2303.10798).
const H = require('./hat.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const close = (a, b) => Math.abs(a - b) < 1e-9;
const e = H.edges(H.OUTLINE), R3 = Math.sqrt(3);

check('13 vertices', H.OUTLINE.length === 13);
check('edges have lengths 1, √3 or 2 only', e.every(x => close(x, 1) || close(x, R3) || close(x, 2)));
check('exactly one edge of length 2 (two collinear unit edges: 14 edges counted the paper\'s way)', e.filter(x => close(x, 2)).length === 1);
const units = e.filter(x => close(x, 1)).length + 2 * e.filter(x => close(x, 2)).length, longs = e.filter(x => close(x, R3)).length;
check(`unit-length edges ${units}, √3 edges ${longs}: 14 in total`, units + longs === 14);
// Laves [3.4.6.4] kite with short edge 1, long edge √3: two right triangles of legs 1 and √3 → area √3
const kite = R3;
check(`area = ${Math.abs(H.area(H.OUTLINE)).toFixed(6)} = 8 kites of area √3 (paper: union of 8 kites)`, close(Math.abs(H.area(H.OUTLINE)), 8 * kite));
// the outline is simple (no self-intersection)
{
  const P = H.OUTLINE, n = P.length;
  const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  let simple = true;
  for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) {
    if (i === 0 && j === n - 1) continue;
    const a = P[i], b = P[(i + 1) % n], c = P[j], d = P[(j + 1) % n];
    if (cross(a, b, c) * cross(a, b, d) < -1e-12 && cross(c, d, a) * cross(c, d, b) < -1e-12) simple = false;
  }
  check('outline is a simple polygon', simple);
}
// mirror image has the same area and edge multiset (a hat and its reflection are congruent shapes)
{
  const m = H.transform(H.OUTLINE, 0, 0, 0, true);
  check('reflection preserves area', close(Math.abs(H.area(m)), Math.abs(H.area(H.OUTLINE))));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
