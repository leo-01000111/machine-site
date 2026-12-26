// node test.js: walks every possible séance.
const { N, act, morning, fresh } = require('./story.js'); let n = 0, bad = 0, ends = new Set(), used = new Set(), runs = 0, len = [], bits = {}; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 15) console.log('FAIL', m); } };
const lines = l => l.every(x => Array.isArray(x) && x.length === 2 && typeof x[1] === 'string' && x[1] && !/undefined/.test(x[1]));
(function go(id, v, d, path) {
  if (id === 'end') { runs++; len.push(d); const m = morning(v); ok(m.length >= 5 && !m.some(x => /undefined/.test(x)), 'morning ' + path); ends.add(m.join('|')); const all = m.join(' '); if (v.caught) ok(!/dust it|dust that|coals|second shawl|kitchen window/.test(all), 'sacked, and still working ' + path); if (v.will === 'none') ok(!/early train/.test(all), 'inherits, and leaves ' + path); if (v.silent) ok(!/the bell\./.test(all), 'never rang ' + path); m.forEach(x => bits[x] = (bits[x] || 0) + 1);
    if (v.will === 'found') ok(!m.some(x => /still in the atlas/.test(x)) && !m.some(x => /Tully leaves/.test(x)), 'found will ' + path); if (v.percy === 'caught') ok(!m.some(x => /two eggs/.test(x)), 'percy ' + path); return; }
  ok(N[id], 'exists ' + id); used.add(id); ok(lines(N[id].say(v)), 'say ' + id); ok(d < 40, 'ends');
  for (const a of N[id].auto ? [1] : [0, 1, 2]) { const w = { ...v }, r = act(id, w, a); ok(Array.isArray(r) && r.length === 2 && lines(r[0]) && (r[1] === 'end' || N[r[1]]), `answer ${id} ${a}`); go(r[1], w, d + 1, path + id + a + ' '); }
})('start', fresh(), 0, '');
for (const k in N) ok(used.has(k), 'reached ' + k);
console.log(runs, 'ways through,', ends.size, 'different mornings,', Object.keys(bits).length, 'things that can have happened; answers per evening', len.reduce((a, b) => Math.min(a, b)), '-', len.reduce((a, b) => Math.max(a, b)));
console.log(bad ? bad + ' failed of ' + n : n + ' checks, all good'); process.exit(bad ? 1 : 0);
