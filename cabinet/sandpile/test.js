// node test.js — checks the sandpile maths, not the drawing.
const S = require('./sandpile.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const eq = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

// 1. Stable means every cell < 4
for (const n of [5, 31, 64]) {
  const e = S.identity(n);
  check(`identity(${n}) is stable`, e.every(v => v >= 0 && v < 4));
  check(`identity(${n}) ⊕ identity = identity`, eq(S.add(e, e, n), e));
  check(`identity(${n}) is recurrent (burning test)`, S.isRecurrent(e, n));
  const cmax = S.filled(n, 3);
  check(`identity(${n}) ⊕ c_max = c_max`, eq(S.add(e, cmax, n), cmax));
  // random recurrent config: (c_max + random)° is recurrent
  const r = new Int32Array(n * n).map(() => Math.floor(Math.random() * 4));
  const c = S.add(cmax, r, n);
  check(`random recurrent c(${n}): e ⊕ c = c`, eq(S.add(e, c, n), c));
}

// 2. Empty grid is stable but not recurrent
check('zero config not recurrent', !S.isRecurrent(S.filled(4, 0), 4));

// 3. Abelian: order of adding grains doesn't matter
{
  const n = 20, a = new Int32Array(n * n).map(() => Math.floor(Math.random() * 7));
  const b = new Int32Array(n * n).map(() => Math.floor(Math.random() * 7));
  check('a ⊕ b = b ⊕ a', eq(S.add(a, b, n), S.add(b, a, n)));
  const c = new Int32Array(n * n).map(() => Math.floor(Math.random() * 4));
  check('(a ⊕ b) ⊕ c = a ⊕ (b ⊕ c)', eq(S.add(S.add(a, b, n), c, n), S.add(a, S.add(b, c, n), n)));
}

// 4. Counting recurrent configurations by brute force = det of the reduced Laplacian
for (const n of [1, 2, 3]) {
  const N = n * n, total = 4 ** N;
  let count = 0;
  const c = new Int32Array(N);
  for (let k = 0; k < total; k++) {
    let v = k;
    for (let i = 0; i < N; i++) { c[i] = v & 3; v >>= 2; }
    if (S.isRecurrent(c, n)) count++;
  }
  const det = S.groupOrder(n);
  check(`n=${n}: ${count} recurrent configs = det ${det}`, BigInt(count) === det);
}

// 5. Centre pile: grain count conserved minus what fell off; symmetric under the dihedral group
{
  const n = 101, N = 5000;
  const { h } = S.centrePile(N, n);
  const sum = h.reduce((s, v) => s + v, 0);
  check(`centre pile of ${N} fits: no grain lost (${sum})`, sum === N);
  let sym = true;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = h[y * n + x];
    if (v !== h[y * n + (n - 1 - x)] || v !== h[x * n + y]) sym = false;
  }
  check('centre pile has the square\'s symmetry', sym);
}

// 6. Timing for the page
{
  let t = Date.now(); S.identity(200); const ti = Date.now() - t;
  t = Date.now(); S.centrePile(1 << 16, 301); const tc = Date.now() - t;
  console.log(`time: identity(200) ${ti} ms, pile 2^16 ${tc} ms`);
  console.log(`group order n=4..6: ${[4, 5, 6].map(S.groupOrder).join(', ')}`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
