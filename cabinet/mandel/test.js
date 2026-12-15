// node test.js — bulb periods, the Farey mediant rule, and how bulb size falls off.
const B = require('./bulbs.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }

// 1. The p/q bulb has period q, for every reduced p/q with q ≤ 12.
{
  let ok = true, count = 0;
  const bad = [];
  for (let q = 2; q <= 12; q++) for (let p = 1; p < q; p++) {
    if (B.gcd(p, q) !== 1) continue;
    count++;
    const b = B.bulb(p, q);
    const per = B.period(b.centre);
    if (per !== q) { ok = false; bad.push(`${p}/${q}→${per}`); }
  }
  check(`all ${count} bulbs p/q with q ≤ 12 have period q` + (bad.length ? ' — bad: ' + bad.join(' ') : ''), ok);
}

// 2. Known centres: period 2 bulb at −1, period 3 "rabbit" at −0.1226 + 0.7449i.
{
  const c2 = B.bulb(1, 2).centre, c3 = B.bulb(1, 3).centre;
  check(`1/2 bulb centre = −1 (got ${c2[0].toFixed(12)}, ${c2[1].toExponential(1)})`, Math.abs(c2[0] + 1) < 1e-12 && Math.abs(c2[1]) < 1e-12);
  check(`1/3 bulb centre ≈ −0.12256 + 0.74486i (got ${c3[0].toFixed(5)} + ${c3[1].toFixed(5)}i)`, Math.abs(c3[0] + 0.12256) < 1e-5 && Math.abs(c3[1] - 0.74486) < 1e-5);
}

// 3. Farey: between neighbours a/b and c/d on the cardioid, the largest bulb is (a+c)/(b+d).
{
  const pairs = [[0, 1, 1, 2], [1, 3, 1, 2], [1, 3, 2, 5], [2, 5, 1, 2], [1, 4, 1, 3], [3, 8, 2, 5]];
  let ok = true; const notes = [];
  for (const [a, b, c, d] of pairs) {
    let best = null;
    for (let q = 2; q <= 30; q++) for (let p = 1; p < q; p++) {
      if (B.gcd(p, q) !== 1) continue;
      if (p / q <= a / b || p / q >= c / d) continue;
      const r = B.radius(B.bulb(p, q));
      if (!best || r > best.r) best = { p, q, r };
    }
    const med = [a + c, b + d];
    if (best.p !== med[0] || best.q !== med[1]) ok = false;
    notes.push(`(${a}/${b}, ${c}/${d}) → ${best.p}/${best.q}`);
  }
  check('largest bulb between Farey neighbours is their mediant: ' + notes.join('; '), ok);
}

// 4. Size law: radius ≈ sin(π p/q) / q² (a known approximation). Measure the ratio.
{
  const rows = [];
  for (const [p, q] of [[1, 2], [1, 3], [1, 4], [1, 5], [2, 5], [1, 7], [3, 7], [1, 10], [3, 10], [1, 20], [9, 20]]) {
    const b = B.bulb(p, q), r = B.radius(b);
    rows.push([p, q, r, r / b.approxRadius]);
  }
  console.log('     p/q   radius     radius ÷ (sin(πp/q)/q²)');
  for (const [p, q, r, k] of rows) console.log(`     ${(p + '/' + q).padEnd(5)} ${r.toFixed(6)}  ${k.toFixed(3)}`);
  const big = rows.filter(r => r[1] >= 7).map(r => r[3]);
  check(`for q ≥ 7 the ratio stays within 15% of 1 (${big.map(x => x.toFixed(2)).join(', ')})`, big.every(x => Math.abs(x - 1) < 0.15));
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
