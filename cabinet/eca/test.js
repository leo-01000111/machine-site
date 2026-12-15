// node test.js — claims on the elementary-automata exhibit.
const E = require('./eca.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }

// 1. 88 equivalence classes under mirror and complement.
{
  const classes = new Set(); for (let r = 0; r < 256; r++) classes.add(E.classOf(r));
  check(`256 rules fall into ${classes.size} classes (88 expected)`, classes.size === 88);
  check('mirror and complement are involutions and commute', [...Array(256).keys()].every(r =>
    E.mirror(E.mirror(r)) === r && E.complement(E.complement(r)) === r && E.mirror(E.complement(r)) === E.complement(E.mirror(r))));
  check('rule 30 ~ 86 (mirror), 135 (complement), 149 (both)', E.mirror(30) === 86 && E.complement(30) === 135 && E.mirror(E.complement(30)) === 149);
  check('rule 110 ~ 124, 137, 193', E.mirror(110) === 124 && E.complement(110) === 137 && E.mirror(E.complement(110)) === 193);
}

// 2. Rule 90 from one cell is Pascal's triangle mod 2.
{
  const T = 200, rows = E.run(90, T);
  let ok = true;
  for (let t = 0; t <= T && ok; t++) {
    // binomial(t, k) mod 2 = 1 iff (k & (t - k)) == 0 (Lucas); cell at offset −t + 2k
    for (let i = 0; i < 2 * T + 1; i++) {
      const off = i - T, k2 = off + t;
      const expect = (k2 >= 0 && k2 <= 2 * t && k2 % 2 === 0) ? (((k2 / 2) & (t - k2 / 2)) === 0 ? 1 : 0) : 0;
      if (rows[t][i] !== expect) { ok = false; break; }
    }
  }
  check('rule 90, 200 rows: cell = C(t, k) mod 2 everywhere (Lucas theorem form)', ok);
  const ones = rows.map(r => r.reduce((a, b) => a + b, 0));
  check('rule 90 row t has 2^(number of 1-bits of t) live cells', ones.every((c, t) => c === 2 ** (t.toString(2).split('1').length - 1)));
}

// 3. Rule 30's centre column looks like coin flips (balance and runs), measured.
{
  const T = 20000, rows = E.run(30, T), col = rows.map(r => r[T]);
  const ones = col.reduce((a, b) => a + b, 0), frac = ones / col.length;
  let runs = 1; for (let i = 1; i < col.length; i++) if (col[i] !== col[i - 1]) runs++;
  const n = col.length, expRuns = 1 + 2 * ones * (n - ones) / n, sdRuns = Math.sqrt(2 * ones * (n - ones) * (2 * ones * (n - ones) - n) / (n * n * (n - 1)));
  const z = (runs - expRuns) / sdRuns, zb = (ones - n / 2) / Math.sqrt(n / 4);
  console.log(`     rule 30 centre column, ${n} bits: ${(frac * 100).toFixed(2)}% ones (z = ${zb.toFixed(2)}), ${runs} runs vs ${expRuns.toFixed(0)} expected (z = ${z.toFixed(2)})`);
  check('balance and runs tests both within |z| < 3', Math.abs(zb) < 3 && Math.abs(z) < 3);
  // and it's not periodic within this range
  let periodic = false;
  for (let p = 1; p <= 1000 && !periodic; p++) { let same = true; for (let i = n - 5000; i < n; i++) if (col[i] !== col[i - p]) { same = false; break; } periodic = same; }
  check('no period ≤ 1000 in the last 5,000 bits', !periodic);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
