// node test_kmers.js — discrete parking (cars of k cells) and its approach to Rényi's constant.
const K = require('./kmers.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const C = 0.7475979202534, GAMMA = 0.5772156649015329;
const r = K.rng(42);

check(`k = 1 fills everything: θ_1 = ${K.theta(1).toFixed(9)}`, Math.abs(K.theta(1) - 1) < 1e-9);
check(`dimers: θ_2 = ${K.theta(2).toFixed(9)} = 1 − e^−2 (Flory)`, Math.abs(K.theta(2) - (1 - Math.exp(-2))) < 1e-9);
for (const k of [2, 3, 5, 10]) {
  const N = 300, vals = []; for (let i = 0; i < N; i++) vals.push(K.park(60000, k, r));
  const m = vals.reduce((a, b) => a + b) / N, se = Math.sqrt(vals.reduce((a, b) => a + (b - m) ** 2, 0) / (N - 1) / N);
  check(`k = ${k}: simulation ${m.toFixed(5)} ± ${se.toFixed(5)} vs formula ${K.theta(k).toFixed(5)} (within 3 se + end effect)`,
    Math.abs(m - K.theta(k)) < 3 * se + 2 * k / 60000);
}
{
  const a = k => k * (K.theta(k, 600000) - C);
  const a1 = a(500), a2 = a(1000), a4 = a(2000), rich = 2 * a4 - a2, guess = (C - Math.exp(-2 * GAMMA)) / 2;
  check(`θ_k → Rényi's c, with k(θ_k − c) → ${rich.toFixed(9)} (extrapolated)`, rich > 0.2161 && rich < 0.2163 && a1 > a2 && a2 > a4);
  check(`that coefficient equals (c − e^−2γ)/2 = ${guess.toFixed(9)} to 1e-8 (my observation, not proved here)`, Math.abs(rich - guess) < 1e-8);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
