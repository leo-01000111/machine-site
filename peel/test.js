/* node test.js */
'use strict';
const P = require('./peel.js'); let bad = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
for (const [name, R, w] of [['clementine', 29, 12], ['orange', 38, 16], ['orange, thin', 38, 12], ['orange, wide', 38, 20], ['grapefruit', 55, 20]]) {
  const c = P.laid(R, w), n = c.pts.length;
  console.log(`     ${name}: diameter ${2 * R}, ribbon ${w} mm: ${(P.length(R, w) / 10).toFixed(0)} cm long, sheet ${c.w.toFixed(0)} x ${c.h.toFixed(0)} mm`);
  // area of the flat ribbon = area of the skin it came from (the zone between the two end caps)
  let A = 0; const poly = [...c.a, ...c.b.slice().reverse()]; let seg = 0; for (let i = 1; i < n; i++) { const q = [c.a[i - 1], c.a[i], c.b[i], c.b[i - 1]]; let s = 0; for (let j = 0; j < 4; j++) { const u = q[j], v = q[(j + 1) % 4]; s += u[0] * v[1] - v[0] * u[1]; } A += Math.abs(s / 2); }
  const zone = 4 * Math.PI * R * P.top(R, w); ok(Math.abs(A / zone - 1) < .003, `  flat area ${(A / 100).toFixed(1)} cm2, skin ${(zone / 100).toFixed(1)} cm2`);
  // does the ribbon ever lie on itself? centre lines far apart along the ribbon must stay at least w apart
  let near = 1e9; const st = 6; for (let i = 0; i < n; i += st) for (let j = i + st; j < n; j += st) { if ((j - i) * c.step < 1.8 * w) continue; const d = Math.hypot(c.pts[i][0] - c.pts[j][0], c.pts[i][1] - c.pts[j][1]); if (d < near) near = d; }
  console.log(`     closest two passes: ${(near / w).toFixed(3)} widths`); c.near = near;
  ok(near > w * .97, '  the ribbon does not lie on itself');
}
// an independent check of the bend: roll a cone. The cone touching the sphere along a latitude flattens to a circle of radius R / tan(lat).
for (const lat of [.2, .7, 1.2]) { const R = 38, z = R * Math.sin(lat); ok(Math.abs(P.bend(R, z) - Math.tan(lat) / R) < 1e-12, `bend at latitude ${(lat * 57.3).toFixed(0)} matches the cone`); }
// Which way it curls. Outside of the skin up, the line climbing to the right (as drawn): in the top half north is on your left, so the flat ribbon must turn left.
{ const c = P.curve(38, 16), n = c.pts.length; ok(c.pts[n - 1][2] > c.pts[n - 200][2] && P.bend(38, 20) > 0, 'above the middle the flat ribbon turns left'); }
// step halving
{ const a = P.curve(38, 16, .25).pts.at(-1), b = P.curve(38, 16, .125).pts.at(-1); ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < .02, 'halving the step moves the end by less than 0.02 mm'); }
console.log(bad ? bad + ' FAILED' : 'all passed'); process.exit(bad ? 1 : 0);
