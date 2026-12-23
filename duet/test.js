// node test.js : 20,000 random phrases; every answer is playable and keeps the one rule
'use strict';
const D = require('./duet.js'); let n = 0, bad = 0, seen = {}; const ok = (c, m) => { n++; if (!c && bad++ < 8) console.log('FAIL', m); };
let x = 7; const rnd = () => (x = (x * 48271) % 2147483647) / 2147483647;
let last;
for (let k = 0; k < 20000; k++) {
  const len = 1 + Math.floor(rnd() ** 1.6 * 22), p = []; let t = rnd() * 50;
  for (let i = 0; i < len; i++) { p.push({ s: Math.floor(rnd() * 12), t }); t += .09 + rnd() * .8; }
  if (rnd() < .02) last = undefined;
  const was = last, a = D.answer(p, last, rnd), s = a.notes.map(v => v.s), id = JSON.stringify(p) + ' ' + a.way + ' ' + s; last = a.way; seen[a.way] = (seen[a.way] || 0) + 1;
  ok(s.every(v => Number.isInteger(v) && v >= 0 && v < 12), 'on the harp ' + id);
  ok(a.notes[0].t === 0 && a.notes.every((v, i) => !i || v.t > a.notes[i - 1].t), 'in order ' + id);
  ok(D.isHome(s[s.length - 1]) === !D.isHome(p[p.length - 1].s), 'home rule ' + id);
  ok(s.length >= 2 && s.length <= D.LONGEST + 4, 'length ' + s.length);
  ok(s[s.length - 1] !== s[s.length - 2], 'the last note arrives from somewhere ' + id);
  if (was === undefined && len > 1) ok(a.way === 'copy', 'first answer is an echo');
  if (len <= D.LONGEST && s.length === len) ok(a.notes.every((v, i) => Math.abs(v.t - (p[i].t - p[0].t)) < 1e-9), 'keeps your rhythm ' + id);
}
console.log(seen); ok(Object.keys(seen).length === Object.keys(D.WAYS).length, 'every way gets used');
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
