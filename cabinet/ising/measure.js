// node measure.js : the coupling-time table at T_c, including the 64 × 64 row that is too slow
// for test.js. Median over samples of the sweeps CFTP had to start back (powers of two).
const I = require('./ising.js');
const med = a => { const s = [...a].sort((x, y) => x - y); return s[s.length >> 1]; };
for (const [L, k] of [[8, 15], [16, 15], [32, 7], [64, 5]]) {
  const t0 = Date.now();
  const Ts = Array.from({ length: k }, (_, j) => I.cftp(L, I.BETA_C, 5000 + j, 1 << 18).T);
  console.log(`${L} x ${L}: median ${med(Ts)} sweeps (samples ${Ts.join(', ')}) ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
