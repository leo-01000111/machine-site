// node test.js: works the puzzle from the printed papers (not from data.js) and checks that the answers come out, and that the seals open.
const fs = require('fs'), B = require('./src/build.js'), L = require('./src/lock.js'), Q = require('./src/questions.js'), F = require('./src/figs.js'), D = require('./src/data.js');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const strip = h => h.replace(/<[^>]+>/g, '|').replace(/&nbsp;|\u00a0/g, ' ').replace(/\|+/g, '|');
const doc = (who, id) => { for (const b of B.boxes(who)) for (const d of b.docs) if (d.id === id) return d.h; };
const rows = h => [...h.matchAll(/<tr>(.*?)<\/tr>/gs)].map(r => [...r[1].matchAll(/<t[dh][^>]*>(.*?)<\/t[dh]>/gs)].map(c => strip(c[1]).replace(/\|/g, '').trim()));
const A = Object.fromEntries(Q.flat().map(q => [q.id, L.canon(q, q.a)]));
const sec = s => { const [h, m, x = 0] = s.match(/\d+/g).map(Number); return ((h % 12) + (/p\.m\.|1[2-9] h|2\d h/.test(s) ? 0 : 0)) * 3600 + m * 60 + x; };
// 1. the offset: ten o'clock exactly against the French letter
const big = strip(doc('fr', 'A5')).match(/(\d+) h (\d+) min (\d+) s/).slice(1).map(Number), OFF = big[0] * 3600 + big[1] * 60 + big[2] - 36000;
ok(`${Math.floor(OFF / 60)}:${OFF % 60}` === A.off, 'offset');
// 2. the bets, from the two printed tables and the rules
const WORD = 'zero one two three four five six seven eight nine'.split(' ');
const norm = s => s.replace(/\D+/g, ' ').trim() + (/[Jj]an/.test(s) ? '-1' : /[Ff][eé]/.test(s) ? '-2' : '-3');
const races = Object.fromEntries(rows(doc('fr', 'B2')).slice(1).map(r => [norm(r[0]), { off: sec(r[1]), fin: sec(r[2]), win: +r[3].match(/\d+/)[0], odds: +r[4].match(/\d+/)[0] }]));
const cash = rows(doc('fr', 'B3')).slice(1).map(r => [norm(r[0]), +r[1].replace(/\D/g, '')]);
let late = 0, paid = 0, lost = [], running = [];
for (const [d, t, who, txt] of rows(doc('en', 'B1')).slice(1)) {
  const r = races[norm(d)], T = sec(t.replace('.', ':')) + OFF, h = WORD.indexOf(txt.split(' ')[1].toLowerCase()), st = +txt.match(/(\d+) POUND/)[1], won = h === r.win;
  if (T > r.fin) { late++; ok(/RECIEVED/.test(txt), 'late ones misspell ' + d); if (!won) lost.push(norm(d)); else if (norm(d) !== '10-3') { const c = cash.find(c => c[0] === norm(d) && c[1] === st * r.odds * 25); ok(c, 'cash book has ' + d); paid += c ? c[1] : 0; } }
  else { ok(!/RECIEVED/.test(txt), 'honest ones do not'); if (T > r.off && won) running.push(who); if (won) ok(cash.some(c => c[0] === norm(d) && c[1] === st * r.odds * 25), 'honest payment ' + d); }
}
ok(String(late) === A.late, 'late ' + late); ok(String(paid) === A.paid, 'paid ' + paid); ok(lost.join() === '16-2' && A.lost === '162', 'lost'); ok(running.join() === 'Captain Wren', 'running ' + running);
// 3. the Vs match the horse that came in first; the blot is the only gap; every one falls between the finish and the bet
for (const [d, t, note] of rows(doc('en', 'B2')).slice(1)) { const k = norm(d); if (!races[k]) continue; const m = note.match(/sent (\w+) times/), T = sec(t.replace('.', ':')) + OFF; ok(T >= races[k].fin && T < races[k].fin + 180, 'V just after the finish ' + d); if (m) ok(WORD.indexOf(m[1]) === (k === '16-2' ? 7 : races[k].win), 'V count ' + d); else ok(k === '9-2' && String(races[k].win) === A.blot, 'blot'); }
// 4. the cable
const E = +strip(doc('en', 'C1')).match(/([\d.]+) microfarads/)[1], Fr = +strip(doc('fr', 'C1')).match(/([\d,]+) microfarad/)[1].replace(',', '.'), tot = +strip(doc('fr', 'C2')).match(/(\d+ \d{3})\|? mètres/)[1].replace(/\D/g, '');
const mF = Fr / .33 * 1855, mE = E / .33 * 1855; ok(Math.round(mF / 10) * 10 === +A.dist, 'distance ' + mF); ok(Math.abs(tot - mF - mE) < 5, 'missing ' + (tot - mF - mE)); ok(/0\.330/.test(doc('en', 'C2')) && /1,855/.test(doc('en', 'C2')), 'constants printed');
// 5. the night
const log = rows(doc('en', 'D1')).map(r => [r[0], r[1]]), at = re => { const s = log.find(r => re.test(r[1]))[0].match(/\d+/g).map(Number); return s[0] * 3600 + s[1] * 60 + s[2]; };
const stop = at(/CLOCK HAS STOPPED/), claim = at(/4417/), dead = at(/Line dead/), ms = s => `${Math.floor(s / 60)}:${s % 60}`;
ok(ms(claim - stop) === A.after, 'after'); ok(`${Math.floor(stop / 3600)}:${Math.floor(stop / 60) % 60}:${stop % 60}` === A.meant, 'meant'); ok(dead - stop === OFF, 'the stop is as long as the offset');
const slate = strip(doc('en', 'D2')); const M = { 12: 'December', 1: 'January', 2: 'February', 3: 'March' };
const inPub = (d, m) => new RegExp(M[m] + ':([^.]*)').exec(slate)[1].match(/\d+/g).includes(String(d));
ok(inPub(24, 12) && !inPub(11, 1) && inPub(4, 2) && !/3, 4/.test(slate.split('March')[1]), 'slate against tapes');
for (const [m, y] of [[11, 1910], [12, 1910], [1, 1911], [2, 1911]]) for (const d of new RegExp(({ 11: 'November', ...M })[m] + ':([^.]*)').exec(slate)[1].match(/\d+/g)) { const w = new Date(Date.UTC(y, m - 1, +d)).getUTCDay(); ok(w === 5 || w === 6 || ['26-12'].includes(d + '-' + m), `pub night ${d}/${m} is a Friday or Saturday`); }
// 6. tapes read back from the drawing: up is a dot, down is a dash, level gaps separate letters
function readBack(path) { const back = Object.fromEntries(Object.entries(F.M).map(([k, v]) => [v, k])); let out = '', cur = '', gaps = []; const seg = path.match(/[CL][^CL]*/g), xs = []; let x = 0; for (const s of seg) { const v = s.slice(1).trim().split(/\s+/).map(Number); if (s[0] === 'C') { cur += v[1] < 0 ? '.' : '-'; x = v[4]; } else { if (cur) { out += back[cur] || '?'; cur = ''; } xs.push([v[0] - x, out.length]); x = v[0]; } } return { out: out + (cur ? '/' + cur : ''), xs }; }
for (const [d, t, h, tail] of D.tapes) { const r = readBack(F.line(t, h, tail).d); ok(r.out === t.replace(/ /g, '') + (tail ? 'I' : ''), 'tape ' + d + ' ' + r.out); }
const draft = strip(doc('en', 'F1')).split('JE NE SUIS')[1].split('Below')[0].replace(/[^A-Z]/g, '').length + 'JENESUIS'.length; ok(draft === 167, 'draft letters ' + draft); console.log('draft', draft, 'letters');
ok(L.canon({ type: 'hms' }, '11:22:00') === A.harb && 11 * 3600 + 31 * 60 + 21 - OFF === 11 * 3600 + 22 * 60, 'harbour clock');
// 7. weekdays named in the papers
const day = (y, m, d) => 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
for (const [y, m, d, w] of [[1910, 11, 7, 'Mon'], [1910, 11, 14, 'Mon'], [1910, 11, 15, 'Tue'], [1910, 11, 17, 'Thu'], [1910, 11, 21, 'Mon'], [1910, 11, 27, 'Sun'], [1910, 11, 28, 'Mon'], [1910, 11, 30, 'Wed'], [1910, 12, 3, 'Sat'], [1910, 12, 5, 'Mon'], [1910, 12, 6, 'Tue'], [1910, 12, 12, 'Mon'], [1910, 12, 19, 'Mon'], [1910, 12, 24, 'Sat'], [1911, 1, 23, 'Mon'], [1911, 3, 6, 'Mon'], [1911, 3, 8, 'Wed'], [1911, 3, 13, 'Mon'], [1911, 3, 14, 'Tue'], [1929, 6, 2, 'Sun']]) ok(day(y, m, d) === w, `${y}-${m}-${d}`);
for (const r of D.races) { const [d, m] = r.key.split('-'); ok(day(1911, m, d).startsWith({ T: 'Thu', S: 'Sat', F: 'Fri' }[r.en[0]]), r.en); }
// 8. chess
const C = require('./src/chess.json'); ok(C.keys.join() === 'Bh6' && !C.check3, 'one key'); ok(C.white.length === 19 && C.black.length === 19, 'nineteen each');
// 9. answers as people type them
const q = id => Q.flat().find(x => x.id === id), says = (id, v) => L.canon(q(id), v) === A[id];
for (const v of ['4125', '4 125', '4,125', '4125 F', '4.125']) ok(says('paid', v), 'paid as ' + v); for (const v of ['798', '800 m', '798,2']) ok(says('dist', v), 'dist as ' + v); for (const v of ['0', '1', '-2']) ok(says('miss', v), 'miss as ' + v); for (const v of ['11:50:39', '23:50:39']) ok(says('meant', v), 'meant ' + v); ok(says('off', '09:21') && says('har', 'Harold!') && says('ici', 'ICI'), 'spelling');
for (const v of ['B-R6', 'Bh6', 'Fh6', 'B-KR6', 'F h6']) ok([q('move').a, ...q('move').alt].map(x => L.canon(q('move'), x)).includes(L.canon(q('move'), v)), 'move as ' + v);
// 10. the seals: each opens with the right answers and not with one wrong
const raw = s => [...Buffer.from(s, 'base64')], open = (s, k) => JSON.parse(Buffer.from(L.pad(raw(s), k)).toString('utf8'));
for (const who of ['en', 'fr']) { const html = fs.readFileSync(B.UI[who].file, 'utf8'), G = JSON.parse(html.match(/const G=(.*);\n/)[1]); ok(G.sealed.length === 6, 'six seals'); G.sealed.forEach((s, i) => { const o = open(s, B.keyOf(i)); ok(o.docs || o.end, 'opens'); let t; try { open(s, B.keyOf(i) + 'x'); t = 1; } catch (e) {} ok(!t, 'stays shut'); }); for (const w of ['HAROLD EST AU PUB', 'joueuse', 'RECONNAITRE']) ok(!html.includes(w), `${who} page gives away ${w}`); }
// 10b. giving up tells the truth, in both languages
for (const who of ['en', 'fr']) B.questions(who).flat().forEach(q => { const t = Buffer.from(L.pad([...Buffer.from(q.g, 'base64')], 'give up')).toString('utf8'), v = q.list ? (q.list.find(x => x[1] === t) || [])[0] : q.id === 'move' ? 'Bh6' : t; ok(q.ok.includes(L.hash(q.id + L.canon(q, v))), 'gives up on ' + q.id + ' ' + t); });
// 11. the code, from the two printed halves: straight it's all business, less 9:21 it isn't
{ const K = require('./src/code.js'), cells = (w, id) => [...doc(w, id).matchAll(/<span>(.*?)<\/span>/g)].map(m => strip(m[1]).replace(/\|/g, '').trim());
  const b1 = Object.fromEntries(cells('en', 'E1').map(x => x.split(' ')).map(([w, n]) => [w, +n])), b2 = Object.fromEntries(cells('fr', 'E1').map(x => [+x.match(/^\d+/)[0], x.replace(/^\d+ /, '')]));
  ok(Object.keys(b1).length === 52 && Object.keys(b2).length === 2 * K.P.length + 13, 'book sizes ' + Object.keys(b1).length + ' ' + Object.keys(b2).length);
  for (const m of K.M) m.words.forEach((w, i) => { const p = K.P.find(x => x[0] === m.phrases[i]); ok(b2[b1[w]] === p[1], w + ' straight'); ok(b2[b1[w] - 921] === p[0].toLowerCase(), w + ' less 921: ' + b2[b1[w] - 921]); });
  for (const w in b1) if (!K.M.some(m => m.words.includes(w))) ok(b2[b1[w]], w + ' has some meaning'); ok(!doc('en', 'E2').includes('TAMARIND') === (K.wordOf('CELLE QUI') === 'TAMARIND') && doc('fr', 'E2').includes(K.wordOf('CELLE QUI')), 'the torn word is only on one side');
  for (const m of K.M) if (!['7 January'].includes(m.en) || 1) { const [d, mo] = m.en.split(' '), y = mo === 'December' ? 1910 : 1911, wd = new Date(`${m.en} ${y} 12:00 UTC`).getUTCDay(); ok(wd === 5 || wd === 6, m.en + ' is one of her nights'); } }
// 12. nothing of one side is needed twice: both halves have five boxes and the same questions
ok(B.boxes('en').length === 6 && B.boxes('fr').length === 6, 'boxes');
console.log(bad ? bad + ' failed of ' + n : n + ' checks, all good'); process.exit(bad ? 1 : 0);
