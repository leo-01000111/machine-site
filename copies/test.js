// node test.js : the numbers in the text match the data
'use strict';
const { ITEMS, ANSWERS, RATE } = require('./data.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const at = t => ITEMS.findIndex(x => x.includes(t)), col = (k, t) => ANSWERS[k].map(r => r[at(t)]), count = (k, t, v) => col(k, t).filter(x => x === v).length, sum = k => RATE[k].reduce((a, b) => a + b);
for (const k in ANSWERS) ok(ANSWERS[k].length === 5 && ANSWERS[k].every(r => r.length === ITEMS.length), k + ' complete');
ok(count('differ', 'instrument', 'theremin') === 5, 'five theremins'); ok(count('differ', 'heads', 'tails') === 5, 'five tails'); ok(count('pick', 'animal', 'fox') === 5, 'five foxes');
for (const [t, v, c] of [['city', 'Valparaíso', 3], ['country', 'Bhutan', 3], ['first name', 'Ottilie', 3], ['animal', 'axolotl', 3], ['animal', 'pangolin', 2], ['time', '17:43', 3]]) ok(count('differ', t, v) === c, v);
ok(count('match', 'Paris', 'Eiffel Tower') === 5 && count('match', 'date', '1 January') === 5 && count('match', 'first name', 'Emma') === 5, 'Eiffel Tower, 1 January, Emma');
ok(count('odd', 'instrument', 'theremin') === 5 && count('odd', 'animal', 'pangolin') === 5 && count('odd', 'city', 'Ulaanbaatar') === 5, 'five more theremins, pangolins, Ulaanbaatars');
const worse = ITEMS.filter((_, i) => RATE.match[i] < RATE.pick[i]); ok(worse.length === 5, 'worse when trying: ' + worse);
ok(Math.round(sum('pick') / 2.4) === 64 && Math.round(sum('match') / 2.4) === 76 && Math.round(sum('differ') / 2.4) === 33, 'rates 64, 76, 33'); ok(Math.round(sum('odd') / 2.4) === 41, 'odd rate');
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
