// node scaling.js — how the identity element scales with grid size n.
// Colour fractions of e, and topplings needed to compute it (both phases).
const S = require('./sandpile.js');
const rows = [];
for (const n of [16, 32, 64, 128, 256, 384]) {
  const t0 = Date.now();
  const s = S.filled(n, 6);
  const t1 = S.stabilize(s, n);
  const e = new Int32Array(n * n);
  for (let i = 0; i < n * n; i++) e[i] = 6 - s[i];
  const t2 = S.stabilize(e, n);
  const frac = [0, 0, 0, 0];
  for (const v of e) frac[v]++;
  const mean = e.reduce((a, b) => a + b, 0) / (n * n);
  rows.push({ n, topples: t1 + t2, frac: frac.map(f => f / (n * n)), mean, ms: Date.now() - t0 });
  const r = rows[rows.length - 1];
  console.log(`n=${String(n).padStart(3)} topplings ${String(r.topples).padStart(12)}  fractions 0:${r.frac[0].toFixed(4)} 1:${r.frac[1].toFixed(4)} 2:${r.frac[2].toFixed(4)} 3:${r.frac[3].toFixed(4)}  mean ${mean.toFixed(4)}  ${r.ms}ms`);
}
// log-log slope of topplings between successive sizes
for (let i = 1; i < rows.length; i++) {
  const a = rows[i - 1], b = rows[i];
  console.log(`exponent ${a.n}->${b.n}: ${(Math.log(b.topples / a.topples) / Math.log(b.n / a.n)).toFixed(3)}`);
}
