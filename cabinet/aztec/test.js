// node test.js — exhibit 13: domino tilings of the Aztec diamond and the arctic circle.
const A = require('./aztec.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const r = A.rng(2026);

// 1. Counting by brute force, independent of shuffling
{
  const counts = [1, 2, 3, 4, 5].map(A.countTilings);
  check(`tilings of orders 1-5 by backtracking: ${counts.join(', ')} = 2^(n(n+1)/2)`,
    counts.every((c, i) => c === 2 ** ((i + 1) * (i + 2) / 2)));
}

// 2. Shuffling gives valid tilings
{
  let ok = 0;
  for (let k = 0; k < 300; k++) { const n = 1 + (k % 12); if (A.dominoes(n, A.sample(n, r))) ok++; }
  check(`300 shuffled samples of orders 1-12 are all valid tilings (${ok})`, ok === 300);
  const g = A.sample(120, r), d = A.dominoes(120, g);
  check(`order 120: valid, ${d ? d.length : 0} dominoes = n(n+1)`, d && d.length === 120 * 121);
}

// 3. Uniformity: every tiling equally likely (chi-square against the exact count)
for (const [n, T, lim] of [[2, 40000, 24.3], [3, 64000, 99.6]]) {   // limits: chi-square 0.999 quantiles for 7 and 63 dof
  const h = {};
  for (let k = 0; k < T; k++) { const s = A.key(n, A.sample(n, r)); h[s] = (h[s] || 0) + 1; }
  const v = Object.values(h), e = T / A.countTilings(n), chi = v.reduce((s, x) => s + (x - e) ** 2 / e, 0);
  check(`order ${n}: all ${A.countTilings(n)} tilings seen, chi-square ${chi.toFixed(1)} < ${lim}`, v.length === A.countTilings(n) && chi < lim);
}

// 4. The arctic circle: frozen corners shrink toward the circle inscribed in the diamond
{
  const rows = [];
  for (const [n, K] of [[50, 6], [100, 4], [200, 3], [400, 2]]) {
    let t = 0, re = 0;
    for (let k = 0; k < K; k++) { const a = A.arctic(n, A.sample(n, r)); t += a.temperate / K; re += a.reach.reduce((s, x) => s + x, 0) / (4 * K); }
    rows.push([n, t, re]);
  }
  console.log('      n   temperate   π/4 - t   reach (→ 1-1/√2 = 0.2929)');
  rows.forEach(([n, t, re]) => console.log(`    ${String(n).padStart(3)}   ${t.toFixed(4)}      ${(Math.PI / 4 - t).toFixed(4)}    ${re.toFixed(4)}`));
  const def = rows.map(([, t]) => Math.PI / 4 - t);
  check('temperate share stays below π/4 and approaches it as n grows', def.every(x => x > 0) && def[3] < def[0] / 2.5);
  const slope = Math.log(def[3] / def[0]) / Math.log(400 / 50);
  check(`the gap shrinks roughly like n^(-2/3) (fitted exponent ${slope.toFixed(2)})`, slope < -0.5 && slope > -0.9);
  check(`frozen corners reach ${rows[3][2].toFixed(3)} of the half-diagonal at n = 400 (circle: 0.293)`, Math.abs(rows[3][2] - (1 - Math.SQRT1_2)) < 0.03);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
