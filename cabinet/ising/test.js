// node test.js — exhibit 16: exact Ising samples by coupling from the past.
const I = require('./ising.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const med = a => { a = a.slice().sort((x, y) => x - y); return a[a.length >> 1]; };

// 1. Exactness on a 3x3 torus: sample frequencies vs the Boltzmann weights of all 512 states
{
  const L = 3, beta = 0.35, N = 9, w = new Float64Array(512);
  for (let m = 0; m < 512; m++) { const s = Array.from({ length: N }, (_, i) => (m >> i) & 1 ? 1 : -1); w[m] = Math.exp(-beta * I.energy(s, L) * N); }
  const Z = w.reduce((a, b) => a + b, 0), S = 100000, cnt = new Float64Array(512);
  for (let k = 0; k < S; k++) { const r = I.cftp(L, beta, 77777 + k); let m = 0; for (let i = 0; i < N; i++) if (r.s[i] > 0) m |= 1 << i; cnt[m]++; }
  let chi = 0, cells = 0, pooled = 0, pooledE = 0;
  for (let m = 0; m < 512; m++) { const e = S * w[m] / Z; if (e >= 5) { chi += (cnt[m] - e) ** 2 / e; cells++; } else { pooled += cnt[m]; pooledE += e; } }
  if (pooledE > 0) { chi += (pooled - pooledE) ** 2 / pooledE; cells++; }
  // chi-square with cells-1 dof: mean = dof, sd = sqrt(2 dof); accept within 4 sd
  check(`3x3 torus, beta = 0.35: 100,000 CFTP samples vs exact Boltzmann weights, chi-square ${chi.toFixed(0)} on ${cells - 1} dof`,
    Math.abs(chi - (cells - 1)) < 4 * Math.sqrt(2 * (cells - 1)));
}

// 2. Onsager
check(`Onsager's formula: energy → −√2 at the critical point (${I.onsagerEnergy(I.BETA_C - 1e-7).toFixed(4)})`, Math.abs(I.onsagerEnergy(I.BETA_C - 1e-7) + Math.SQRT2) < 2e-3);
for (const beta of [0.2, 0.3]) {
  const K = 40, es = [];
  for (let k = 0; k < K; k++) es.push(I.energy(I.cftp(32, beta, 1000 + k).s, 32));
  const m = es.reduce((a, b) => a + b) / K, se = Math.sqrt(es.reduce((a, b) => a + (b - m) ** 2, 0) / (K - 1) / K);
  check(`L = 32, beta = ${beta}: energy ${m.toFixed(4)} ± ${se.toFixed(4)} vs Onsager ${I.onsagerEnergy(beta).toFixed(4)} (within 3 se)`,
    Math.abs(m - I.onsagerEnergy(beta)) < 3 * se + 1e-3);
}

// 3. Critical slowing down
{
  const T = b => med(Array.from({ length: 9 }, (_, k) => I.cftp(32, b, 300 + k).T));
  const t = [0.2, 0.35, 0.42].map(T);
  check(`coupling time on 32x32 grows toward the critical point: ${t.join(' → ')} sweeps`, t[0] < t[1] && t[1] < t[2]);
  const Ls = [8, 16, 32], tc = Ls.map(L => med(Array.from({ length: L === 32 ? 7 : 15 }, (_, k) => I.cftp(L, I.BETA_C, 5000 + k, 1 << 17).T)));
  check(`at the critical point the median coupling time grows with L: ${Ls.map((L, i) => `L=${L}: ${tc[i]}`).join(', ')}`, tc[1] >= 2.5 * tc[0] && tc[2] >= 2.5 * tc[1]);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
