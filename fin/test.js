// node test.js : at the moments that matter, the letters spell the word and nobody overlaps
'use strict';
const F = require('./film.js'), L = require('./letters.js');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const onStage = t => { const w = F.scene(t).who; return Object.keys(w).filter(c => Math.abs(w[c].x) < 1700 && w[c].y < 900).sort((a, b) => w[a].x - w[b].x); };
for (const [t, word] of [[1, 'i'], [7.5, 'in'], [12.5, 'fin'], [18.8, 'find'], [21.5, 'fiend'], [27.4, 'friend'], [33, 'friends']]) {
  const s = onStage(t).join(''); ok(s === word, `${t}s spells ${word} (got ${s})`);
  const S = F.scene(t);
  for (let i = 0; i + 1 < word.length; i++) {
    const h = S.holds.find(h => h.a === word[i] && h.b === word[i + 1]); ok(h && h.k > .99, `${word}: ${word[i]} holds ${word[i + 1]}`);
    const gap = S.who[word[i + 1]].x - L[word[i + 1]].w / 2 - S.who[word[i]].x - L[word[i]].w / 2; ok(Math.abs(gap - 190) < 1, `${word}: gap ${word[i]}-${word[i + 1]} ${gap.toFixed(0)}`);
  }
  ok(S.holds.filter(h => h.k > .01).length === word.length - 1, `${word}: no stray hands`);
  const xs = [...word].map(c => S.who[c].x), wide = (Math.max(...xs) - Math.min(...xs) + 500) * S.zoom; ok(wide < 3250, `${word} fits the stage`);
}
// only r passes anyone (it walks behind f); nobody else overlaps at any time
let hit = new Set();
for (let t = 0; t < F.END; t += .05) { const w = F.scene(t).who; const c = Object.keys(w).filter(k => k !== 'r' && w[k].y < 500 && Math.abs(w[k].x) < 2000);
  for (const a of c) for (const b of c) if (a < b && Math.abs(w[a].x - w[b].x) < (L[a].w + L[b].w) / 2 - 5) hit.add(a + b + '@' + t.toFixed(1)); }
ok(!hit.size, 'overlaps ' + [...hit].slice(0, 6));
const ev = F.sounds(); ok(ev.filter(e => e.kind === 'step').length > 25, 'footsteps'); console.log(ev.filter(e => e.kind === 'step').length, 'steps,', ev.filter(e => e.kind === 'note').length, 'notes');
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
