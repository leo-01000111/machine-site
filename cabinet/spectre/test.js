// node test.js — exhibit 12: the Tile(a,b) family and the Spectre tiling.
const S = require('./spectre.js');
const G = require('./geom.js');
const Hat = require('../hat/hat.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const close = (a, b, e = 1e-9) => Math.abs(a - b) < e;
const r3 = Math.sqrt(3);

// 1. The outline
{
  let ok = true;
  for (const [a, b] of [[1, 1], [1, r3], [r3, 1], [0.3, 2.1], [2, 0.01]]) ok = ok && S.closure(a, b) < 1e-12;
  check('Tile(a,b) closes for every a, b (a-edges and b-edges each sum to zero)', ok);
  const P = S.SPECTRE, e = P.map((p, i) => { const q = P[(i + 1) % 14]; return Math.hypot(q[0] - p[0], q[1] - p[1]); });
  const straight = P.filter((p, i) => { const o = P[(i + 13) % 14], q = P[(i + 1) % 14];
    return close((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]), 0); }).length;
  check('Tile(1,1): 14 unit edges, exactly one 180° vertex (two collinear sides)', e.every(x => close(x, 1)) && straight === 1);
  check(`Tile(1,1) area = 3 + 3√3 (${Math.abs(S.area(P)).toFixed(6)})`, close(Math.abs(S.area(P)), 3 + 3 * r3));
}

// 2. Tile(1,√3) is the hat of exhibit 10 (same shape up to rotation, translation and mirror)
{
  const drop = P => P.filter((p, i) => { const o = P[(i + P.length - 1) % P.length], q = P[(i + 1) % P.length];
    return !close((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]), 0); });
  const sig = P => P.map((p, i) => { const q = P[(i + 1) % P.length], o = P[(i + P.length - 1) % P.length];
    const t = Math.atan2((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]), (p[0] - o[0]) * (q[0] - p[0]) + (p[1] - o[1]) * (q[1] - p[1]));
    return [Math.hypot(q[0] - p[0], q[1] - p[1]), t]; });
  const T = sig(drop(S.tile(1, r3))), H0 = sig(drop(Hat.OUTLINE));
  const same = (A, B) => A.length === B.length && A.some((_, s) => A.every((x, i) => close(x[0], B[(i + s) % B.length][0], 1e-9) && close(x[1], B[(i + s) % B.length][1], 1e-9)));
  // mirror: reverse the order, negate turning angles, and shift lengths by one
  const Hr = drop(Hat.OUTLINE).map(([x, y]) => [-x, y]);
  const H1 = sig(Hr);
  check('Tile(1,√3) is congruent to the hat outline of exhibit 10', same(T, H0) || same(T, H1) || same(T, sig(Hr.slice().reverse())) || same(T, sig(drop(Hat.OUTLINE).slice().reverse())));
  check(`hat area = 8√3, eight kites of a hexagon grid (${Math.abs(S.area(S.tile(1, r3))).toFixed(6)})`, close(Math.abs(S.area(S.tile(1, r3))), 8 * r3));
}

// 3. Counting (substitution only)
{
  const c = S.counts(10), ratio = c[10].Delta / c[9].Delta;
  check(`tiles per Delta cluster: ${c.slice(0, 6).map(x => x.Delta).join(', ')}…; ratio → 4+√15 (${ratio.toFixed(12)})`,
    close(ratio, 4 + Math.sqrt(15), 1e-10));
  let n = {}, m = {};
  for (const l of S.LABELS) { n[l] = l === 'Gamma' ? 2 : 1; m[l] = l === 'Gamma' ? 1 : 0; }
  for (let k = 0; k < 12; k++) {
    const nn = {}, nm = {};
    for (const l of S.LABELS) { nn[l] = S.RULES[l].reduce((s, ch) => s + (ch ? n[ch] : 0), 0); nm[l] = S.RULES[l].reduce((s, ch) => s + (ch ? m[ch] : 0), 0); }
    n = nn; m = nm;
  }
  check(`share of tiles turned 30° off the others (the second tile of each mystic) → (5−√15)/10 (${(m.Delta / n.Delta).toFixed(12)})`,
    close(m.Delta / n.Delta, (5 - Math.sqrt(15)) / 10, 1e-12));
}

// 4. Geometry of the built tiling
{
  for (const L of [1, 2]) {
    const P = S.leaves(S.build(L).Delta).map(l => S.polyOf(l.T));
    let bad = 0;
    for (let a = 0; a < P.length; a++) for (let b = a + 1; b < P.length; b++) if (G.overlap(P[a], P[b], 20)) bad++;
    check(`level ${L}: ${P.length} spectres, no two overlap (all ${P.length * (P.length - 1) / 2} pairs)`, bad === 0);
  }
  const lv = S.leaves(S.build(4).Delta), polys = lv.map(l => S.polyOf(l.T));
  let cx = 0, cy = 0; polys.forEach(P => P.forEach(([x, y]) => { cx += x; cy += y; })); cx /= polys.length * 14; cy /= polys.length * 14;
  const near = polys.filter(P => Math.hypot(P[0][0] - cx, P[0][1] - cy) < 40);
  let seed = 3, one = 0; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let k = 0; k < 5000; k++) { const a = rnd() * 2 * Math.PI, d = 25 * Math.sqrt(rnd()); const p = [cx + d * Math.cos(a), cy + d * Math.sin(a)];
    if (near.filter(P => G.inside(p, P)).length === 1) one++; }
  check(`level 4 (${lv.length} spectres): 5,000 random points in the middle each lie in exactly one tile (${one})`, one === 5000);
  const dets = new Set(lv.map(l => Math.sign(S.det(l.T))));
  check(`level 4: all ${lv.length} spectres have the same handedness (no mirror images)`, dets.size === 1);
  const angs = new Set(lv.map(l => ((S.angleOf(l.T) % 360) + 360) % 360));
  check(`level 4: rotations are multiples of 30°, all 12 used`, angs.size === 12 && [...angs].every(a => a % 30 === 0));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
