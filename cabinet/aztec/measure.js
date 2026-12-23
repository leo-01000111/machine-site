// node measure.js : the n = 800 row of the arctic-circle table (too slow for test.js),
// with the same 2 samples as on the page, seeded.
const A = require('./aztec.js');
const r = A.rng(800);
for (const [n, K] of [[800, 2]]) {
  let t = 0, re = 0; const t0 = Date.now();
  for (let k = 0; k < K; k++) { const a = A.arctic(n, A.sample(n, r)); t += a.temperate / K; re += a.reach.reduce((s, x) => s + x, 0) / (4 * K); }
  console.log(`n=${n}  samples=${K}  random share ${t.toFixed(3)}  π/4 − share ${(Math.PI / 4 - t).toFixed(3)}  corner reach ${re.toFixed(3)}  (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
