// node test.js — Buffon's needle, honestly, and Lazzarini's 1901 result.
const N = require('./needle.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const l = 5, d = 6;                     // Lazzarini's ratio 5/6 (25 mm needle, 30 mm lines)
const p = 2 * l / (Math.PI * d);

// 1. Lazzarini's numbers reduce to 355/113.
{
  const est = N.estimate(l, d, 3408, 1808);
  check(`2·(5/6)·3408/1808 = ${est.toFixed(8)} = 355/113 (${(355 / 113).toFixed(8)})`, Math.abs(est - 355 / 113) < 1e-12);
  check(`error vs π: ${(est - Math.PI).toExponential(2)}`, Math.abs(est - Math.PI) < 3e-7);
}

// 2. The simulation's crossing rate matches 2l/(πd), and the error shrinks like 1/√n.
{
  const r = N.rng(1);
  const rows = [];
  for (const n of [100, 1000, 10000]) {
    const reps = 2000;
    let se = 0, hitsTotal = 0;
    for (let k = 0; k < reps; k++) {
      let h = 0; for (let i = 0; i < n; i++) h += N.drop(r, l, d);
      hitsTotal += h;
      const e = N.estimate(l, d, n, h) - Math.PI; se += e * e;
    }
    rows.push([n, Math.sqrt(se / reps), hitsTotal / (reps * n)]);
  }
  const rate = rows[2][2];
  check(`crossing rate ${rate.toFixed(4)} vs 2l/(πd) = ${p.toFixed(4)}`, Math.abs(rate - p) < 0.002);
  for (const [n, rms] of rows) console.log(`     n=${n}: RMS error ${rms.toFixed(4)}  (theory ${N.sdTheory(l, d, n).toFixed(4)})`);
  const slope = Math.log(rows[2][1] / rows[0][1]) / Math.log(100);
  check(`error ∝ n^${slope.toFixed(3)} (theory −0.5)`, Math.abs(slope + 0.5) < 0.03);
  check('RMS error at n=1000 within 10% of the delta-method formula', Math.abs(rows[1][1] / N.sdTheory(l, d, 1000) - 1) < 0.1);
}

// 3. How likely was 1808 out of 3408, honestly?
{
  const P1808 = Math.exp(N.logBinom(3408, 1808, p));
  console.log(`     P(exactly 1808 crossings in 3408 honest drops) = ${(P1808 * 100).toFixed(2)}%`);
  console.log(`     typical error of an honest 3408-drop estimate: ±${N.sdTheory(l, d, 3408).toFixed(3)}`);
  check('P(h = 1808 | n = 3408) is between 1% and 2%', P1808 > 0.01 && P1808 < 0.02);
}

// 4. The stopping strategy: drop in batches of 213; after each batch k, stop if crossings
//    = 113·k exactly (estimate = 355/113). How often does that succeed within 16 batches?
{
  const r = N.rng(2026);
  const trials = 20000;
  let ok16 = 0, ok100 = 0, sumStop = 0;
  for (let t = 0; t < trials; t++) {
    let h = 0, stopped = 0;
    for (let k = 1; k <= 100; k++) {
      for (let i = 0; i < 213; i++) h += N.drop(r, l, d);
      if (h === 113 * k) { stopped = k; break; }
    }
    if (stopped && stopped <= 16) ok16++;
    if (stopped) { ok100++; sumStop += stopped; }
  }
  console.log(`     batches of 213, stop on 113·k: success by batch 16: ${(ok16 / trials * 100).toFixed(1)}%, by batch 100: ${(ok100 / trials * 100).toFixed(1)}%`);
  check('stopping strategy succeeds within 16 batches more than 15% of the time', ok16 / trials > 0.15);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
