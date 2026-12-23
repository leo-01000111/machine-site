// node test.js : watch every clock and count how often it is really right
const { CLOCKS, D, MARS, at, mod, guess } = require('./clocks.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const by = id => CLOCKS.find(c => c.id === id), gap = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
const off = (c, t) => { const [h, m] = c.hands(t, true), [H, M] = at(t); return Math.max(gap(h, H), gap(m, M)); };
const T0 = 26.98 * 365.25 * 86400;
// go from one promised moment to the next: the hands must agree with the time there
for (const c of CLOCKS) { if (!isFinite(c.next(T0))) continue; let t = T0, k = 0, worst = 0; const end = T0 + (c.rate >= 1 ? 86400 * 10 : 86400 * 50000); while (k < 400) { const s = c.next(t); if (t + s > end) break; t += s; k++; worst = Math.max(worst, off(c, t)); } ok(k > 0 && worst < 2e-3, `${c.id}: right when it says (${k} times, worst ${worst.toExponential(1)})`);
  if (['stopped', 'back', 'double', 'swap', 'loose', 'fives'].includes(c.id)) { let u = Math.ceil(T0 / 86400) * 86400 - .5, q = 0; const e = u + 86400 * 5; for (;;) { u += c.next(u); if (u >= e) break; q++; } ok(q === c.rate * 5, `${c.id}: ${q / 5} a day`); } }
// and between those moments it must not be right: look every second for a day
for (const id of ['stopped', 'back', 'double', 'swap', 'loose']) { const c = by(id); let runs = 0, was = false; for (let s = 0; s < 86400; s++) { const r = off(c, T0 + s) < 1 / 3600; if (r && !was) runs++; was = r; } ok(Math.abs(runs - c.rate) <= 1, `${id}: seen right ${runs} times in a day`); }
for (const id of ['fast', 'six', 'shy']) { let m = 1; for (let s = 0; s < 86400; s += 7) m = Math.min(m, off(by(id), T0 + s)); ok(m > .016, id + ': never right while watched'); }
let six = 1; for (let s = 0; s < 86400; s += 7) six = Math.min(six, gap(by('six').hands(T0 + s)[0], at(T0 + s)[0])); ok(Math.abs(six - .5) < 1e-6, 'six hours out is always half a dial out');
let g = 0; const days = 3650, m0 = Math.floor(T0 / 60); for (let m = m0; m < m0 + days * 1440; m++) g += guess(m) === mod(m, 720); ok(Math.abs(g / days - 2) < .1, `the guesser: ${(g / days).toFixed(3)} a day over ten years`);
ok(MARS / 86400 > 18 && MARS / 86400 < 19, `Mars: every ${(MARS / 86400).toFixed(2)} days`);
ok(new Date(Date.UTC(2000, 0, 1) + D * 86400 * 1000).toISOString().startsWith('2118-04'), 'April 2118');
const again = new Date(Date.UTC(2000, 0, 1) + D * 86400 * 1000); console.log('the slow one is right again on', again.toISOString().slice(0, 10), '| guesser', (g / days).toFixed(3));
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
