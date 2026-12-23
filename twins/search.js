// node search.js N face|edge seed seconds : (holes allowed inside only, where nobody sees them)
// hill-climb with restarts for the pair that takes the most moves to part
'use strict';
const { space } = require('./core.js'), [N, turn, seed, secs] = [+process.argv[2], process.argv[3], +process.argv[4], +process.argv[5]];
const S = space(N, turn), inner = new Set(S.inside.map(p => p[0])); let x = seed * 7919 + 11; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
const t0 = Date.now(); let best = { v: -1 }, tried = 0;
const val = a => { const [A] = S.cells(a); if (!S.whole(A, a)) return -1; const p = S.parting(a); return p.moves === 0 ? 0 : p.moves * 10 + Math.min(9, p.reach / 6); };
while (Date.now() - t0 < secs * 1000) {
  const a = new Uint8Array(S.V); // start from a half cube, which is whole
  for (const [i, j] of S.pairs) { const p = S.xyz(i), q = S.xyz(j), d = turn === 'face' ? p[0] - q[0] || p[1] - q[1] : p[2] - q[2] || p[0] - q[0]; a[d < 0 ? i : j] = 1; a[d < 0 ? j : i] = 2; }
  for (const [i, j] of S.inside) if (rnd() < .5) a[i] = a[j] = 0;
  let v = val(a), T = 6, still = 0;
  while (still < 9000 && Date.now() - t0 < secs * 1000) {
    const k = 1 + Math.floor(rnd() * 3), fl = []; for (let i = 0; i < k; i++) { const p = S.pairs[Math.floor(rnd() * S.pairs.length)]; fl.push([p[0], p[1], a[p[0]], a[p[1]]]); const hole = inner.has(p[0]) && rnd() < .4, one = a[p[0]] ? 3 - a[p[0]] : 1 + Math.floor(rnd() * 2); a[p[0]] = hole ? 0 : one; a[p[1]] = hole ? 0 : 3 - one; }
    const w = val(a); tried++;
    if (w >= v || (w > 0 && rnd() < Math.exp((w - v) / T))) { if (w > v) still = 0; v = w; if (w > best.v) best = { v: w, a: Array.from(a).join(''), moves: Math.floor(w / 10) }; }
    else for (const p of fl.reverse()) { a[p[0]] = p[2]; a[p[1]] = p[3]; }
    T = Math.max(.6, T * .9996); still++;
  }
}
console.log(`${N} ${turn} seed ${seed}: ${best.moves} moves, ${tried} tried  ${best.a}`);
