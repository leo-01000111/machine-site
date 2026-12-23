// node test.js : the pieces are what the page says they are
'use strict';
const { space, read } = require('./core.js'), PUZZLES = require('./puzzles.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
for (const p of PUZZLES) {
  const S = space(p.n, p.turn), c = read(S, p.cells), [A, B] = S.cells(c), r = S.parting(c, true), nm = p.name;
  ok(p.cells.length === S.V, nm + ' size'); ok(A.length === B.length && A.every(i => c[S.twin[i]] === 2), nm + ': the second piece is the first, turned');
  ok(S.whole(A, c), nm + ': one connected piece'); ok(r.moves === p.moves, `${nm}: ${r.moves} moves`);
  for (let i = 0; i < S.V; i++) if (!c[i]) ok(S.xyz(i).every(v => v > 0 && v < p.n - 1), nm + ': holes hidden');
  // walk the path in twentieths of a step and check that the pieces never overlap
  const a = A.map(S.xyz), b = B.map(S.xyz); let at = [0, 0, 0], clash = 0;
  for (const to of r.path) { const d = to.map((v, k) => v - at[k]); ok(d.filter(v => v).length === 1, nm + ': straight slide'); const len = Math.abs(d.find(v => v)) * 20;
    for (let s = 0; s <= len; s++) { const o = at.map((v, k) => v + d[k] * s / len); for (const x of a) for (const y of b) if (Math.abs(x[0] + o[0] - y[0]) < 1 - 1e-9 && Math.abs(x[1] + o[1] - y[1]) < 1 - 1e-9 && Math.abs(x[2] + o[2] - y[2]) < 1 - 1e-9) clash++; } at = to; }
  ok(clash === 0, nm + ': clashes on the way out'); console.log(nm, r.moves, 'moves', A.length, 'cells', p.cells.split('0').length - 1, 'holes', JSON.stringify(r.path));
}
// one move or never: random full cubes (no holes) never need more
{ const S = space(4, 'face'); let one = 0, never = 0, more = 0; for (let k = 0; k < 60000; k++) { const c = new Uint8Array(64); if (k % 2) for (const [i, j] of S.pairs) { const d = S.xyz(i)[0] + Math.random() * (k % 9) < 1.5 + Math.random(); c[i] = d ? 1 : 2; c[j] = 3 - c[i]; } else for (const [i, j] of S.pairs) { c[i] = 1 + (Math.random() < .5); c[j] = 3 - c[i]; } const m = S.parting(c).moves; m === 1 ? one++ : m === 0 ? never++ : more++; }
  ok(more === 0 && one > 20, `full cubes: ${one} one move, ${never} never, ${more} more`); }
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
