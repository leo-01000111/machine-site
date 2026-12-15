// node test.js — Lyapunov exponent and forecast horizon of the Lorenz system.
const L = require('./lorenz.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }

// 1. RK4 sanity: over a short window (T = 0.5, before chaos mixes the errors) the error
//    against a fine reference shrinks 16x per halving of dt: 4th order. Over T = 1 or 2 the
//    ratio wanders (28, 208, 2.1...) because the error itself is being amplified chaotically.
{
  const run = (dt, T) => { const q = Float64Array.from([1, 1, 20]); const N = Math.round(T / dt); for (let k = 0; k < N; k++) L.rk4(q, dt); return q; };
  const ref = run(0.00005, 0.5);
  const e1 = L.dist(run(0.01, 0.5), ref), e2 = L.dist(run(0.005, 0.5), ref);
  check(`RK4 order: error ratio on halving dt = ${(e1 / e2).toFixed(2)} (16 for 4th order)`, Math.abs(e1 / e2 - 16) < 0.5);
}

// 2. Largest Lyapunov exponent. Literature value for σ=10, ρ=28, β=8/3: about 0.9056.
const ests = [];
for (const start of [[1, 1, 20], [-5, 3, 30], [0.1, 0, 0]]) {
  const l = L.lyapunov({ T: 4000, start });
  ests.push(l);
  console.log(`     start ${JSON.stringify(start)}: λ ≈ ${l.toFixed(4)}`);
}
const mean = ests.reduce((a, b) => a + b, 0) / ests.length;
check(`λ estimates agree with each other (spread ${(Math.max(...ests) - Math.min(...ests)).toFixed(4)} < 0.03)`, Math.max(...ests) - Math.min(...ests) < 0.03);
check(`mean λ = ${mean.toFixed(4)} within 0.02 of 0.9056`, Math.abs(mean - 0.9056) < 0.02);
// dt independence
const l2 = L.lyapunov({ T: 4000, dt: 0.0025 });
check(`λ with half the step: ${l2.toFixed(4)} (same within 0.02)`, Math.abs(l2 - ests[0]) < 0.02);

// 3. Non-chaotic parameters: ρ = 10 settles on a fixed point, λ < 0.
{
  const l = L.lyapunov({ T: 500, p: { s: 10, r: 10, b: 8 / 3 } });
  check(`ρ = 10 (not chaotic): λ = ${l.toFixed(3)} < 0`, l < 0);
}

// 4. Forecast horizon vs initial error: each factor 10 should buy ln(10)/λ ≈ 2.5 time units.
{
  const rows = [];
  for (const e of [1e-2, 1e-4, 1e-6, 1e-8, 1e-10, 1e-12]) {
    // average over 20 starting points along the attractor
    let s = 0;
    for (let k = 0; k < 20; k++) s += L.horizon(e, 5, { transient: 50 + 3.7 * k });
    rows.push([e, s / 20]);
    console.log(`     initial error ${e.toExponential(0)}: forecast fails (error > 5) after ${(s / 20).toFixed(2)} time units`);
  }
  const slope = (rows[rows.length - 1][1] - rows[0][1]) / 10;   // per decade
  check(`time gained per factor-10 better start: ${slope.toFixed(3)} (ln10/λ = ${(Math.LN10 / mean).toFixed(3)}, within 15%)`, Math.abs(slope / (Math.LN10 / mean) - 1) < 0.15);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
