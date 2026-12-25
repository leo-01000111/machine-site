// node test.js   is it music both ways up, and can a music box play it? (one note in three may be a passing one, as in bar 13)
'use strict';
const T = require('./tune.js'); let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const CH = { C: 'CEG', Dm: 'DFA', Em: 'EGB', F: 'FAC', G7: 'GBDF', Am: 'ACE' }; ok(T.BARS.length === 16, 'sixteen bars');
const chord = ns => Object.entries(CH).map(([k, v]) => [k, ns.filter(x => v.includes(T.name(x))).length / ns.length]).sort((a, b) => b[1] - a[1]);
for (const up of [false, true]) {
  const f = up ? T.over : x => x, line = [];
  T.BARS.forEach((b, i) => { const all = b.flat().filter(([t]) => t !== 2).map(([, x]) => f(x)), c = chord(all.length ? all : b.flat().map(([, x]) => f(x))); line.push(c[0][0]); ok(c[0][1] >= .66, `bar ${i + 1} ${up ? 'over' : ''}: ${all.map(T.name)} is only ${c[0][1]} of ${c[0][0]}`); });
  console.log(up ? 'turned over:' : 'as written: ', line.join(' '));
  for (const q of new Set(T.notes.map(x => x.t))) { const s = T.notes.filter(x => x.t === q).map(x => T.midi(f(x.n))).sort((a, b) => a - b); for (let i = 1; i < s.length; i++) ok(![1, 2, 6, 11].includes((s[i] - s[i - 1]) % 12) || q % 3 === 2, `beat ${q + 1}: a rub of ${s[i] - s[i - 1]}`); }
}
const last = {}; for (const x of T.notes) { if (last[x.n] !== undefined) ok(x.t - last[x.n] >= 1.4, `tine ${x.n} again too soon at beat ${x.t}`); last[x.n] = x.t; } ok(T.notes.every(x => x.n >= 0 && x.n <= 14 && T.over(T.over(x.n)) === x.n), 'fifteen tines');
const e = T.notes.filter(x => x.t >= 45).map(x => x.n); ok(e.every(x => T.name(x) === 'C' && T.name(T.over(x)) === 'C'), 'both ways it ends on C'); ok(T.notes.some((x, i) => T.notes.every(y => y.t !== x.t || y.n !== T.over(x.n))), 'the two tunes differ');
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
