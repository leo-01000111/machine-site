// node test.js: is the rule really the best one, and what does it say?
const { PLACE, THING, start, next, miss } = require('./model.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
// expected time of a fixed order of looks, for small random houses: the rule against every possible order of 7 looks (then the rule takes over)
let s = 5; const R = () => (s = s * 16807 % 2147483647) / 2147483647;
function cost(p, d, c, order) { const left = p.slice(); let alive = 1, t = 0; for (const i of order) { t += alive * c[i]; alive -= left[i] * d[i]; left[i] *= 1 - d[i]; } return { t, left, alive }; }
function greedy(p, d, c, k) { const left = p.slice(), o = []; for (let j = 0; j < k; j++) { let b = 0; for (let i = 1; i < p.length; i++) if (left[i] * d[i] / c[i] > left[b] * d[b] / c[b]) b = i; o.push(b); left[b] *= 1 - d[b]; } return o; }
for (let trial = 0; trial < 60; trial++) {
  const p = [R(), R(), R()], sum = p[0] + p[1] + p[2]; for (let i = 0; i < 3; i++) p[i] /= sum; const d = [0, 0, 0].map(() => .3 + .6 * R()), c = [0, 0, 0].map(() => 1 + 4 * R()), K = 7;
  const total = o => { const left = p.slice(); let alive = 1, t = 0; for (const i of o) { t += alive * c[i]; alive -= left[i] * d[i]; left[i] *= 1 - d[i]; } const g = greedy(left, d, c, 200); for (const i of g) { t += alive * c[i]; alive -= left[i] * d[i]; left[i] *= 1 - d[i]; } return t; };
  const mine = total(greedy(p, d, c, K)); let best = Infinity; for (let x = 0; x < 3 ** K; x++) { let y = x; const o = []; for (let j = 0; j < K; j++) { o.push(y % 3); y = y / 3 | 0; } best = Math.min(best, total(o)); } ok(mine <= best + 1e-9, 'no order beats the rule ' + mine + ' ' + best);
}
// what it says about each thing
const out = {};
for (const thing in THING) {
  let st = start(thing), alive = 1, again = 0, t = 0, firstBack = null, seq = [], once = 0, onceOut = 1; ok(Math.abs(Object.values(st.p).reduce((a, b) => a + b) - 1) < 1e-9, 'adds up'); const left = { ...st.p };
  for (let i = 0; i < 400; i++) { const k = next(st), f = left[k] * PLACE[k][1]; if (seq.includes(k)) { again += f; if (firstBack === null) firstBack = [i, k, Object.keys(st.p).filter(x => !seq.includes(x))]; } seq.push(k); t += alive * PLACE[k][2]; alive -= f; left[k] *= 1 - PLACE[k][1]; st = miss(st, k); }
  // the usual way: every place once, likeliest first, then round again
  const by = Object.keys(THING[thing]).sort((a, b) => THING[thing][b] - THING[thing][a]); let a2 = 1, t2 = 0; const l2 = start(thing).p; for (let i = 0; i < 1200; i++) { const k = by[i % by.length], f = l2[k] * PLACE[k][1]; t2 += a2 * PLACE[k][2]; a2 -= f; l2[k] *= 1 - PLACE[k][1]; }
  out[thing] = { again: +again.toFixed(3), minutes: +(t / 60).toFixed(1), usual: +(t2 / 60).toFixed(1), firstBack: firstBack && PLACE[firstBack[1]][0] + ' at look ' + (firstBack[0] + 1), unvisited: firstBack[2].map(x => PLACE[x][0]).join(', ') }; ok(t <= t2 + 1e-6, 'never slower than the usual way'); ok(alive < 1e-3, 'finds it in the end');
}
console.log(out); console.log(bad ? bad + ' failed' : n + ' checks, all good'); process.exit(bad ? 1 : 0);
