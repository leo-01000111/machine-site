// node test.js — the burning bijection, checked exhaustively on small grids.
const S = require('../sandpile/sandpile.js');
const B = require('./burn.js');
const W = require('../trees/wilson.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// 1. Exhaustive on 1×1, 2×2, 3×3: burning agrees with the toppling test, gives distinct
//    spanning trees, as many as det, and unburn inverts it.
for (const n of [1, 2, 3]) {
  const N = n * n, total = 4 ** N, c = new Int32Array(N), trees = new Set();
  let agree = true, rec = 0, inverse = true, valid = true;
  for (let k = 0; k < total; k++) {
    let v = k; for (let i = 0; i < N; i++) { c[i] = v & 3; v >>= 2; }
    const r = B.burn(c, n);
    if (r.recurrent !== S.isRecurrent(c, n)) agree = false;
    if (!r.recurrent) continue;
    rec++;
    trees.add([...r.parent].join(','));
    for (let i = 0; i < N; i++) {           // every parent must be an actual neighbour edge
      if (![0, 1, 2, 3].some(d => B.nb(i, d, n) === r.parent[i])) valid = false;
    }
    if (!eq(B.unburn(r.parent, n), c)) inverse = false;
  }
  check(`n=${n}: burning test agrees with toppling test on all ${total} configs`, agree);
  check(`n=${n}: ${rec} recurrent → ${trees.size} distinct trees, det = ${S.groupOrder(n)}`, trees.size === rec && BigInt(rec) === S.groupOrder(n));
  check(`n=${n}: every parent is a real edge; unburn(burn(c)) = c`, valid && inverse);
}

// 2. Wilson trees → unburn gives recurrent piles, and burn gives the tree back.
{
  const rng = W.mulberry32(99);
  let ok = true;
  for (let k = 0; k < 50; k++) {
    const n = 20 + k;
    const t = W.wilson(n, { rng }).parent;
    const h = B.unburn(t, n);
    const r = B.burn(h, n);
    if (!h.every(v => v >= 0 && v <= 3) || !r.recurrent || !eq(r.parent, t)) { ok = false; break; }
  }
  check('50 Wilson trees (n=20..69): unburn gives a stable recurrent pile; burn returns the same tree', ok);
}

// 3. The identity's tree, for the page: burn it, it must be recurrent.
{
  const n = 64, e = S.identity(n), r = B.burn(e, n);
  check('identity(64) burns completely', r.recurrent);
}

// 4. Uniform recurrent sandpiles via Wilson + unburn: mean height (measured, printed).
{
  const rng = W.mulberry32(2026);
  for (const n of [32, 64, 128, 256]) {
    const reps = n <= 64 ? 200 : n === 128 ? 60 : 15;
    let sum = 0, sumC = 0, cntC = 0;
    const freq = [0, 0, 0, 0];
    for (let k = 0; k < reps; k++) {
      const h = B.unburn(W.wilson(n, { rng }).parent, n);
      for (let i = 0; i < n * n; i++) {
        sum += h[i]; freq[h[i]]++;
        const x = i % n, y = (i / n) | 0;
        if (x >= n / 4 && x < 3 * n / 4 && y >= n / 4 && y < 3 * n / 4) { sumC += h[i]; cntC++; }
      }
    }
    const tot = reps * n * n;
    console.log(`     n=${n}: mean height ${(sum / tot).toFixed(4)}, central half ${(sumC / cntC).toFixed(4)}; P(0..3) ${freq.map(f => (f / tot).toFixed(4)).join(' ')}`);
  }
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
