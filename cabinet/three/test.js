// node test.js — exhibit 15: the period-3 window and the intermittency before it.
const T = require('./three.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }

const t = T.tangentR();
check(`the 3-cycle is born at R = ${t.toFixed(8)}, and 1 + √8 = ${T.RC.toFixed(8)} (7 digits)`, Math.abs(t - T.RC) < 2e-7);
check('just below R_c the equation f³(x) = x has only the fixed points; just above, 6 more roots',
  T.rootsOfG(T.RC - 1e-4) < 3 && T.rootsOfG(T.RC + 1e-4) === 7);
{
  const c = T.cycle3(3.835);
  check(`inside the window (R = 3.835) the orbit settles on a 3-cycle ${c.pts.map(x => x.toFixed(4)).join(', ')}`, c.closes);
  check(`Lyapunov exponent: ${T.lyapunov(3.82).toFixed(3)} at R = 3.82 (chaos), ${T.lyapunov(3.83).toFixed(3)} at 3.83 (window)`,
    T.lyapunov(3.82) > 0.2 && T.lyapunov(3.83) < -0.2);
}
{
  const ds = [3e-5, 1e-5, 3e-6, 1e-6, 3e-7], L = ds.map(d => T.laminar(T.RC - d, 2e7));
  const slopes = L.slice(1).map((l, i) => Math.log(l / L[i]) / Math.log(ds[i + 1] / ds[i]));
  console.log('      R_c - R : ' + ds.map(d => d.toExponential(0)).join('  '));
  console.log('      laminar : ' + L.map(l => l.toFixed(1)).join('  '));
  check(`mean laminar length grows as R → R_c: local slopes ${slopes.map(s => s.toFixed(2)).join(', ')} (theory −1/2)`,
    L.every((l, i) => i === 0 || l > L[i - 1]) && slopes.slice(1).every(s => Math.abs(s + 0.5) < 0.06));
  const far = Math.log(T.laminar(T.RC - 3e-4, 4e6) / T.laminar(T.RC - 1e-3, 4e6)) / Math.log(3e-4 / 1e-3);
  check(`further from R_c the slope is steeper (${far.toFixed(2)}): the laminar threshold isn't small there`, far < -0.6);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
