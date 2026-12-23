// node measure.js : the "random share" table (share of top faces not frozen to a corner),
// too slow for test.js at large n. Mean ± standard error over exact CFTP samples.
// Seeded, so a re-run gives the same numbers; the page's rows came from an earlier, unseeded session.
const L = require('./lozenge.js');
const target = Math.PI / (2 * Math.sqrt(3));
for (const [n, K] of [[10, 40], [20, 20], [40, 6], [60, 4]]) {
  const r = L.rng(1000 + n), xs = [], t0 = Date.now();
  for (let k = 0; k < K; k++) xs.push(L.topTemperate(L.cftp(n, n, n, r).h, n, n, n));
  const m = xs.reduce((a, b) => a + b, 0) / K;
  const se = Math.sqrt(xs.reduce((a, b) => a + (b - m) ** 2, 0) / (K - 1) / K);
  console.log(`n=${n}  samples=${K}  share=${m.toFixed(3)} ± ${se.toFixed(3)}  gap=${(target - m).toFixed(3)}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
