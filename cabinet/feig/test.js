// node test.js — exhibit 11: Feigenbaum's constants, measured from superstable parameters.
const F = require('./feig.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const DELTA = 4.669201609102990, ALPHA = -2.502907875095892;   // Feigenbaum (OEIS A006890, A006891)

const L = F.zmap(2), S = F.sine;
const RL = F.superstable(L, 13), RS = F.superstable(S, 13);
const best = d => d[d.length - 3];   // the last values drown in round-off (R_13 - R_12 is ~1e-10)

check(`logistic: R_0 = 1/2 and R_1 = (1+√5)/4 (got ${RL[1].toFixed(12)})`,
  Math.abs(RL[0] - 0.5) < 1e-14 && Math.abs(RL[1] - (1 + Math.sqrt(5)) / 4) < 1e-13);
check(`logistic: R_n are increasing and squeezing together`,
  RL.every((r, n) => n === 0 || r > RL[n - 1]) && F.deltas(RL).every(d => d > 4 && d < 5));
{
  let ok = true;
  for (let n = 1; n <= 8; n++) {   // at R_n the hump comes back after exactly 2^n steps, not sooner
    let x = 0.5, first = 0;
    for (let k = 1; k <= 2 ** n; k++) { x = L.f(x, RL[n]); if (Math.abs(x - 0.5) < 1e-9) { first = k; break; } }
    ok = ok && first === 2 ** n;
  }
  check('logistic: at R_n the hump point returns after exactly 2^n steps (n = 1..8)', ok);
}
const dL = best(F.deltas(RL)), dS = best(F.deltas(RS));
check(`logistic δ_10 = ${dL.toFixed(9)} vs Feigenbaum ${DELTA.toFixed(9)} (within 2e-6)`, Math.abs(dL - DELTA) < 2e-6);
check(`sine map δ_10 = ${dS.toFixed(9)}: same constant, different map (within 2e-6)`, Math.abs(dS - DELTA) < 2e-6);
const aL = best(F.alphas(L, RL)), aS = best(F.alphas(S, RS));
check(`α: logistic ${aL.toFixed(7)}, sine ${aS.toFixed(7)} vs ${ALPHA.toFixed(7)} (within 1e-5)`,
  Math.abs(aL - ALPHA) < 1e-5 && Math.abs(aS - ALPHA) < 1e-5);

// Universality class = the shape of the top. Quartic: Briggs (Math. Comp. 1991) gives 7.2846...
const R4 = F.superstable(F.zmap(4), 13), d4 = F.aitken(F.deltas(R4).slice(0, -2));
check(`quartic top (z = 4): δ ≈ ${d4.toFixed(5)} vs 7.2846 (Briggs 1991), within 2e-4`, Math.abs(d4 - 7.2846) < 2e-4);
{
  const zs = [1.2, 1.5, 2, 3, 4, 6], ds = zs.map(z => best(F.deltas(F.superstable(F.zmap(z), 11))));
  check(`δ grows with the flatness of the top: ${zs.map((z, i) => `z=${z}: ${ds[i].toFixed(3)}`).join(', ')}`,
    ds.every((d, i) => i === 0 || d > ds[i - 1]));
}

// Lyapunov exponent: negative in the cascade, ln 2 at the top (logistic r = 1 is conjugate to the tent map)
check(`Lyapunov < 0 at R_5 (periodic), ≈ ln 2 at r = 1`,
  F.lyapunov(L, RL[5]) < -0.5 && Math.abs(F.lyapunov(L, 1, 1000, 200000) - Math.LN2) < 0.01);

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
