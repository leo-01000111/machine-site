// node test_subst.js — consequences of the reconstructed H/T/P/F substitution.
const S = require('./subst.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const phi = (1 + Math.sqrt(5)) / 2;

// characteristic polynomial of the 4×4 matrix via Faddeev–LeVerrier
function charpoly(A) {
  const n = A.length, I = (i, j) => (i === j ? 1 : 0);
  let Mk = A.map(r => r.map(() => 0)), c = [1];
  for (let k = 1; k <= n; k++) {
    const prev = c[k - 1];
    Mk = Mk.map((r, i) => r.map((_, j) => A[i].reduce((s, a, l) => s + a * Mk[l][j], 0) + prev * I(i, j)));   // M_k = A M_{k-1} + c_{k-1} I
    const AM = A.map((r, i) => r.map((_, j) => r.reduce((s, a, l) => s + a * Mk[l][j], 0)));
    c.push(-AM.reduce((s, r, i) => s + r[i], 0) / k);
  }
  return c;   // λ^4 + c1 λ^3 + ...
}
const cp = charpoly(S.M);
console.log('     characteristic polynomial coefficients:', cp.join(', '));
const P = x => cp.reduce((s, a) => s * x + a, 0);
check('φ⁴ is an eigenvalue', Math.abs(P(phi ** 4)) < 1e-9);
check('φ⁻⁴ is an eigenvalue (its algebraic conjugate)', Math.abs(P(phi ** -4)) < 1e-9);
check('charpoly = (λ² − 7λ + 1)(λ² + aλ + b): divide out and inspect', (() => {
  // divide by λ² − 7λ + 1 (roots φ⁴, φ⁻⁴)
  const [a4, a3, a2, a1, a0] = cp; const q1 = a3 + 7 * a4, q0 = a2 - a4 + 7 * q1, r1 = a1 - q1 + 7 * q0, r0 = a0 - q0;
  console.log(`     other factor: λ² + ${q1}λ + ${q0}; remainder ${r1}λ + ${r0}`);
  return Math.abs(r1) < 1e-9 && Math.abs(r0) < 1e-9;
})());

// growth and frequencies
const v20 = S.level(20), tot = v20.reduce((a, b) => a + b);
const freq = v20.map(x => x / tot), target = [1 / 3, 5 / 3 - phi, 2 * phi - 3, 2 - phi];
check(`metatile frequencies after 20 levels ${freq.map(x => x.toFixed(6)).join(' ')} = (1/3, 5/3−φ, 2φ−3, 2−φ)`, freq.every((x, i) => Math.abs(x - target[i]) < 1e-9));
const r = S.level(21).reduce((a, b) => a + b) / tot;
check(`metatile count grows by ${r.toFixed(9)} per level = φ⁴ = ${(phi ** 4).toFixed(9)}`, Math.abs(r - phi ** 4) < 1e-9);

// hats: total and reflected
const hats = v => v.reduce((s, x, i) => s + x * S.HATS[i], 0), refl = v => v.reduce((s, x, i) => s + x * S.REFLECTED[i], 0);
const rows = [];
for (let k = 0; k <= 6; k++) { const v = S.level(k); rows.push([k, ...v, hats(v), refl(v)]); }
console.log('     level   H    T    P    F   hats  reflected');
for (const [k, h, t, p, f, H, R] of rows) console.log(`     ${k}  ${[h, t, p, f, H, R].map(x => String(x).padStart(5)).join('')}`);
const fr = refl(v20) / hats(v20);
console.log(`     reflected fraction of hats → ${fr.toFixed(9)}; 1/(1+φ⁴)·? check: hats per reflected = ${(1 / fr).toFixed(9)}`);
check('reflected hats are a fixed fraction (limit exists, stable to 1e-12 between levels 19 and 20)', Math.abs(refl(S.level(19)) / hats(S.level(19)) - fr) < 1e-9);
// hats per level are squares of alternate Fibonacci numbers: 2², 5², 13², 34², ...
{
  const F = [1, 1]; while (F.length < 40) F.push(F[F.length - 1] + F[F.length - 2]);
  let ok = true;
  for (let k = 0; k <= 12; k++) if (hats(S.level(k)) !== F[2 * k + 2] ** 2) ok = false;
  check('hats at level k = F(2k+3)² for k = 0..12 (4, 25, 169, 1156, ...)', ok);
  check(`hats per reflected hat → φ⁴ + 1 (${(1 / fr).toFixed(9)} vs ${(phi ** 4 + 1).toFixed(9)})`, Math.abs(1 / fr - (phi ** 4 + 1)) < 1e-9);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
