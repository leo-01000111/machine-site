// node test.js — exhibit 17: Rényi's parking constant, three ways.
const P = require('./parking.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const C = 0.7475979202534;   // Rényi's constant as usually quoted

// 0. helpers
check('E1(1) = 0.219383934395520 (exponential integral)', Math.abs(P.E1(1) - 0.21938393439552) < 1e-12);

// 1. simulation
{
  const r = P.rng(17);
  let ok = true;
  for (let k = 0; k < 50; k++) {
    const cars = P.park(30 + 7 * k, r);
    for (let i = 0; i < cars.length; i++) {
      if (cars[i] < -1e-12 || cars[i] + 1 > 30 + 7 * k + 1e-12) ok = false;           // inside the street
      if (i && cars[i] - cars[i - 1] < 1 - 1e-12) ok = false;                           // no overlap
    }
    const gaps = [cars[0], ...cars.slice(1).map((c, i) => c - cars[i] - 1), 30 + 7 * k - cars[cars.length - 1] - 1];
    if (gaps.some(g => g >= 1)) ok = false;                                              // jammed: no room left
  }
  check('50 simulated streets: cars inside, no overlaps, every gap shorter than a car', ok);
  let n = 0, len = 0; const vals = [];
  for (let k = 0; k < 400; k++) { const L = 5000, c = P.count(L, r); n += c; len += L; vals.push(c / L); }
  const m = n / len, sd = Math.sqrt(vals.reduce((s, v) => s + (v - m) ** 2, 0) / (vals.length - 1) / vals.length);
  check(`simulation, 2·10⁶ street length: coverage ${m.toFixed(5)} ± ${sd.toFixed(5)} vs ${C.toFixed(5)} (within 3 se)`, Math.abs(m - C) < 3 * sd + 1e-4);
}

// 2. Rényi's integral
{
  const c = P.renyi();
  check(`Rényi's integral by quadrature: ${c.toFixed(13)} (published 0.7475979202534)`, Math.abs(c - C) < 1e-12);
}

// 3. The delay equation for M(x), solved on a grid, extrapolated in the step
{
  const v = h => { const M = P.expectedCars(40, h); return (M[M.length - 1] + 1) / 41; };
  const a = v(1e-3), b = v(5e-4), c = v(2.5e-4);
  const ratio = (a - b) / (b - c), rich = (4 * (2 * c - b) - (2 * b - a)) / 3;
  check(`grid error halves with the step (ratio ${ratio.toFixed(4)}), so it is first order`, Math.abs(ratio - 2) < 0.01);
  check(`two Richardson steps: ${rich.toFixed(12)}, agrees with the integral to 1e-10`, Math.abs(rich - C) < 1e-10);
  const M = P.expectedCars(60, 1e-3);
  const at = x => (M[Math.round(x / 1e-3)] + 1) / (x + 1);
  check(`(M(x) + 1)/(x + 1) is already flat at x = 10: ${at(10).toFixed(9)}, ${at(30).toFixed(9)}, ${at(60).toFixed(9)}`,
    Math.abs(at(10) - at(60)) < 1e-8);
}

{
  // the flat level is c itself, not just flat: extrapolate (M(10)+1)/11 in the grid step, as above
  const v = h => { const M = P.expectedCars(10, h); return (M[Math.round(10 / h)] + 1) / 11; };
  const a = v(1e-3), b = v(5e-4), c = v(2.5e-4), r = (4 * (2 * c - b) - (2 * b - a)) / 3;
  check(`extrapolated (M(10) + 1)/11 = ${r.toFixed(12)}: the level is c itself (to 1e-10)`, Math.abs(r - C) < 1e-10);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
