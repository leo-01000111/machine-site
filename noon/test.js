/* Every number the page says. node test.js */
'use strict';
const B = require('./bells.js'), P = B.PLACE; let bad = 0;
const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad++; };
const perms = a => a.length < 2 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));

/* Exact, over the whole flat plane: an order is heard somewhere iff its five half-planes share an open region. Clip a huge square by
   each half-plane in turn (Sutherland-Hodgman) and see whether anything is left. */
const R = 1e8;
const region = (S, o) => {
  let poly = [[-R, -R], [R, -R], [R, R], [-R, R]];
  for (let k = 0; k + 1 < o.length && poly.length; k++) {
    const a = S[o[k]].at, b = S[o[k + 1]].at, d = [b[0] - a[0], b[1] - a[1]], L = Math.hypot(...d), m = (d[0] * (a[0] + b[0]) + d[1] * (a[1] + b[1])) / 2;
    const f = p => (d[0] * p[0] + d[1] * p[1] - m) / L, out = [];
    poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length], u = f(p), v = f(q); if (u <= 0) out.push(p); if (u * v < 0) out.push([p[0] + (q[0] - p[0]) * u / (u - v), p[1] + (q[1] - p[1]) * u / (u - v)]); });
    poly = out;
  }
  let A = 0; poly.forEach((p, i) => { const q = poly[(i + 1) % poly.length]; A += (p[0] - poly[0][0]) * (q[1] - poly[0][1]) - (q[0] - poly[0][0]) * (p[1] - poly[0][1]); });
  return Math.abs(A / 2);
};
const heard = S => perms(S.map((_, i) => i)).filter(o => region(S, o) > 1);

for (const c of ['danes', 'eastcheap']) for (const m of ['fields', 'orgar']) {
  const S = B.six(c, m), all = heard(S), keys = new Set(all.map(o => o.join('')));
  ok(all.length === 101, `${c}/${m}: 101 of 720 orders can be heard (${all.length})`);
  ok(!keys.has('012345'), '  the rhyme is not one of them');
  ok(!keys.has('543210'), '  nor is its reverse, so a round globe does not help');
  const map = B.ordersOnMap(S, 10); ok([...map].every(k => keys.has(k)), `  ${map.size} of them on the map (page's grid finds ${B.ordersOnMap(S).size})`);
  const w = B.walk(S, ...B.WALK), sw = w.slice(1).map((r, k) => r.o.filter((x, i) => x !== w[k].o[i]).length); console.log(`     the walk: ${w.length} rows, ${w[0].o.join('')} to ${w.at(-1).o.join('')}`);
  ok(sw.every(x => x === 2) && w.slice(1).every((r, k) => { const d = r.o.map((x, i) => x !== w[k].o[i] ? i : -1).filter(i => i >= 0); return d[1] === d[0] + 1; }), '  each step of the walk swaps one pair of neighbours');
  ok(new Set(w.map(r => r.o.join(''))).size === w.length && w.length === 16, '  16 rows, none twice: every pair swaps exactly once');
  const n = B.nearest(S), h = B.cheat(S, .6), t = B.arrive(h.p, S, h.off);
  console.log(`     nearest: ${n.n} swaps, ${n.o.join('')}, gap ${n.gap.toFixed(2)} s at ${n.p};  clocks: ${h.e.toFixed(2)} s at ${h.p}, off ${h.off.map(x => x.toFixed(2))}`);
  ok(B.order(t).join('') === '012345' && h.off.every(x => Math.abs(x) <= h.e + 1e-9), '  the wrong clocks do play the rhyme');
  ok(t.every((x, i) => !i || x - t[i - 1] > .599), '  with 0.6 s between bells');
}
const last = ['bailey', 'shoreditch', 'stepney', 'bow'].map(k => P[k]), four = heard(last).map(o => o.join(''));
ok(four.length === 18 && !four.includes('0123'), `the last four lines alone: ${four.length} of 24 orders, and not theirs`);
ok(heard(last.slice(0, 3)).length === 6 && heard(last.slice(1)).length === 6, 'any three of them in a row can be heard');
ok(four.includes('3210'), 'the last four backwards can be heard, so on a round globe the last four can be, near the antipode');
let most = 0; for (let x = -60000; x <= 60000; x += 200) for (let y = -60000; y <= 60000; y += 200) most = Math.max(most, B.meets([x, y])); ok(most === 2, 'no place meets more than two of the three demands');
let tri = 0, wrong = 0; for (let x = -4000; x <= 6000; x += 20) for (let y = -6000; y <= 4000; y += 20) if (B.meets([x, y]) === 0) { tri++; const p = [x, y], d = last.map(b => B.dist(p, b)); if (!(d[3] < d[2] && d[2] < d[1] && d[1] < d[0])) wrong++; }
ok(tri > 0 && !wrong, `none of the three is met on ${(tri * 400 / 1e6).toFixed(2)} km2, and there the four come out backwards`);
// robust against sloppy coordinates: move every church up to 60 m, 400 times
let broke = 0; for (let k = 0; k < 400; k++) { const S = last.map(b => ({ at: b.at.map(v => v + (Math.random() - .5) * 120) })); if (region(S, [0, 1, 2, 3]) > 1) broke++; } ok(!broke, 'still impossible with the churches moved by up to 60 m');
console.log('to the antipode:', (20015e3 / B.C / 3600).toFixed(1), 'hours');
console.log(bad ? `${bad} FAILED` : 'all passed'); process.exit(bad ? 1 : 0);
