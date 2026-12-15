// node test.js — the golden ratio in the Penrose tiling.
const P = require('./penrose.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const d = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

// 1. Counts follow acute' = acute + obtuse, obtuse' = acute + 2·obtuse; ratio → φ.
{
  let t = P.sun(1), ok = true; const rows = [];
  for (let lv = 0; lv <= 10; lv++) {
    const [a, o] = P.count(t);
    rows.push([lv, a, o]);
    const next = P.subdivide(t), [a2, o2] = P.count(next);
    if (a2 !== a + o || o2 !== a + 2 * o) ok = false;
    t = next;
  }
  check('counts obey acute\' = acute + obtuse, obtuse\' = acute + 2·obtuse at every level', ok);
  for (const [lv, a, o] of rows) console.log(`     level ${String(lv).padStart(2)}: ${String(a).padStart(6)} acute, ${String(o).padStart(6)} obtuse` + (a ? `, obtuse/acute = ${(o / a).toFixed(6)}` : ''));
  const [, a, o] = rows[10];
  check(`ratio at level 10 = ${(o / a).toFixed(8)}, φ = ${P.PHI.toFixed(8)} (within 1e-6)`, Math.abs(o / a - P.PHI) < 1e-6);
}

// 2. Shapes: every triangle has the golden proportions of its kind.
{
  const t = P.generate(6, 1);
  let ok = true;
  for (const [k, A, B, C] of t) {
    const ab = d(A, B), ac = d(A, C), bc = d(B, C);
    // kind 0 (acute): legs AB = AC, base BC = legs / φ.  kind 1 (obtuse): base BC = legs · φ.
    const want = k === 0 ? 1 / P.PHI : P.PHI;
    if (Math.abs(ab - ac) > 1e-9 || Math.abs(bc / ab - want) > 1e-9) { ok = false; break; }
  }
  check('every triangle at level 6 is a golden triangle of its kind (isosceles, base/leg = 1/φ or φ)', ok);
  // all leg lengths at a level are equal to r/φ^level
  const legs = new Set(t.map(([, A, B]) => d(A, B).toFixed(9)));
  check(`one leg length per level: ${[...legs].join(', ')} = 1/φ^6 = ${(1 / P.PHI ** 6).toFixed(9)}`, legs.size === 1 && Math.abs(+[...legs][0] - 1 / P.PHI ** 6) < 1e-9);
}

// 3. Area is preserved by subdivision (it's a dissection, nothing lost or overlapping).
{
  const area = tris => tris.reduce((s, [, A, B, C]) => s + Math.abs((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2, 0);
  const a0 = area(P.sun(1)), a7 = area(P.generate(7, 1));
  check(`total area unchanged after 7 subdivisions (${a0.toFixed(12)} vs ${a7.toFixed(12)})`, Math.abs(a0 - a7) < 1e-9);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
