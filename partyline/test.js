// node test.js: a hundred evenings at each level. One answer with both halves, no answer with one, and quick enough for a telephone.
const { make, starts, solve, mark, codes, solvePic } = require('./engine.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 15) console.log('FAIL', m); } };
const E = +process.argv[2] || 60, st = {}; let worst = 0;
for (let L = 0; L < 3; L++) for (let e = 1; e <= E; e++) for (let i = 0; i < 4; i++) {
  const t = Date.now(), p = make('Gooseberry', e, i, L), d = Date.now() - t, k = p.kind + L, s = st[k] = st[k] || { ms: 0, alone: [], size: [] }; worst = Math.max(worst, d); s.ms = Math.max(s.ms, d); ok(JSON.stringify(make(' gooseberry! ', e, i, L)) === JSON.stringify(p) || i === 1, 'same word, same puzzle ' + k); const w = k + ' evening ' + e;
  if (p.kind === 'lock') { const all = codes(p.len), fit = cs => all.filter(x => cs.every(c => { const m = mark(c.t, x); return m[0] === c.m[0] && m[1] === c.m[1]; })); const j = fit([...p.halves[0], ...p.halves[1]]); ok(j.length === 1 && j[0].join('') === p.answer, w + ' one code'); ok(Math.min(...p.alone) > 1, w + ' not alone ' + p.alone); s.alone.push(Math.min(...p.alone)); s.size.push(p.halves[0].length + p.halves[1].length); }
  if (p.kind === 'bench') { const j = solve([...p.halves[0], ...p.halves[1]], p.n, p.k, 3); ok(j.length === 1 && j[0].map(x => x.join('')).join('-') === p.answer, w + ' one seating'); ok(Math.min(...p.alone) > 1, w + ' not alone ' + p.alone); s.alone.push(Math.min(...p.alone)); s.size.push(p.halves[0].length + p.halves[1].length); }
  if (p.kind === 'lost') { const m = p.halves.find(h => h.map).map, told = p.halves.find(h => h.told).told, f = starts(m, told); ok(f.length === 1 && 'ABCDEFGHI'[f[0][3]] + (f[0][4] + 1) === p.answer, w + ' one place to be'); ok(told.list.length === [4, 6, 8][L], w + ' legs'); s.alone.push(p.blind); s.size.push(p.kept); }
  if (p.kind === 'picture') { const r = solvePic(p.halves[0], p.halves[1]); ok(r.full && r.g.flat().join('') === p.answer, w + ' can be drawn by reasoning'); s.size.push(r.rounds); }
}
const mean = l => l.length ? (l.reduce((a, b) => a + b, 0) / l.length).toFixed(1) : '', min = l => l.length ? Math.min(...l) : '';
for (const k in st) console.log(k.padEnd(9), 'slowest', st[k].ms + ' ms', ' alone: min', min(st[k].alone), 'mean', mean(st[k].alone), ' size', min(st[k].size), '-', Math.max(...st[k].size));
console.log(bad ? bad + ' failed of ' + n : n + ' checks, all good'); process.exit(bad ? 1 : 0);
