// node test.js
'use strict';
const H = require('./home.js'), fs = require('fs'), path = require('path'), g = {}; new Function('g', fs.readFileSync(path.join(__dirname, 'city.js'), 'utf8') + ';g.C=CITY')(g);
const T = H.town(g.C.x, g.C.e); let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
let s = 5; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
// left is left: coming from the south to a crossroads, the first on the left is west
{ const Q = H.town([[0, 0], [0, 100], [-100, 0], [100, 0], [0, -100]], [[1, 0], [0, 2], [0, 3], [0, 4]]), d = H.next(Q, 0, false), e = H.next(Q, 0, true); ok(Q.dst[d] === 2, 'left is west'); ok(Q.dst[e] === 3, 'right is east'); const de = H.next(Q, 2, false); ok(de === 3, 'a dead end turns you round'); }
// every rule that looks only at the junction brings everybody home, from every door, both ways
for (let k = 0; k < 300; k++) { const p = r(), R = T.X.map(() => r() < p), { id, L } = H.loops(T, v => R[v]); ok(L.every(Boolean) && id.every(i => i >= 0) && L.reduce((a, w) => a + w.darts.length, 0) === T.n, 'closed loops, each street once each way'); }
// and also when the rule is "the k-th on the left" with k different at every junction
for (let k = 0; k < 50; k++) { const R = T.X.map(() => Math.floor(r() * 7)), seen = new Set(); for (let d = 0; d < T.n; d++) { const o = T.out[T.dst[d]]; seen.add(o[(T.pos[d ^ 1] + R[T.dst[d]]) % o.length]); } ok(seen.size === T.n, 'one way out for every way in'); }
// a rule that asks where you came from can strand you: left if you're heading east, right if not
{ let lost = 0; for (let d0 = 0; d0 < T.n; d0++) { const seen = new Set(); let d = d0; do { seen.add(d); d = H.next(T, d, T.X[T.dst[d]][0] <= T.X[T.src[d]][0]); } while (!seen.has(d)); if (d !== d0) lost++; } console.log('left when heading east, right otherwise: never home from', (100 * lost / T.n).toFixed(0), '% of doors'); ok(lost > T.n / 10, 'some rules strand you'); }
{ const { L } = H.loops(T, () => false), m = L.flatMap(w => w.darts.map(() => w.metres)).sort((a, b) => a - b); console.log('all left: half within', m[m.length >> 1].toFixed(0), 'm;', T.X.length, 'junctions,', T.E.length, 'streets'); }
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
