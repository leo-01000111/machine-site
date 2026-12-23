// node test.js : checks the data the page uses.
global.window = {};
require('./data.js');
const P = require('./lights.js');
let n = 0, fails = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } }

const rows = window.LIGHTS;
ok(rows.length > 6000, 'at least 6000 lights (' + rows.length + ')');

// known lights, from memory of the chart, must be in the list with these rhythms
const known = [
  ['Creac\'h, Ouessant', 48.46, -5.13, 'Fl(2) W 10s'],
  ['Ar Men', 48.05, -5.00, 'Fl(3) W 20s'],
  ['Penmarc\'h', 47.80, -4.37, 'Fl W 5s'],
  ['Les Baleines', 46.245, -1.56, 'Fl(4) W 15s'],
  ['Cordouan', 45.59, -1.17, 'Oc(2+1) WRG 12s'],
  ['Finisterre', 42.88, -9.27, 'Fl W 5s'],
];
for (const [name, la, lo, code] of known) {
  const hit = rows.find(r => Math.abs(r[0] - la) < 0.02 && Math.abs(r[1] - lo) < 0.03 && r[2] === code);
  ok(hit, name + ' found as ' + code);
}

// every white/lateral/cardinal light must parse with the chart parser
let parsed = 0, bad = {};
for (const r of rows) {
  if (!r[2]) { if (r[3] !== 'other' && r[3] !== 'leading') bad['(null) ' + r[4]] = 1; continue; }
  try { const L = P.parse(r[2]); parsed++; if (r[3] === 'white') ok(L.period > 0, 'period ' + r[2]); }
  catch (e) { if (r[3] !== 'other' && r[3] !== 'leading') bad[r[2]] = e.message; }
}
const badList = Object.keys(bad);
const classified = rows.filter(r => r[3] === 'white' || r[3] === 'lateral' || r[3] === 'cardinal');
const badRows = classified.filter(r => !r[2] || bad[r[2]] || bad['(null) ' + r[4]]).length;
console.log('unplayable classified lights:', badRows, 'of', classified.length, '(', badList.join(' | '), ')');
ok(badRows / classified.length < 0.005, 'under 0.5% of classified lights fail to parse');
ok(parsed / rows.length > 0.95, 'over 95% parse (' + (parsed / rows.length).toFixed(3) + ')');

// summary is consistent
const W = window.TWINS['white'];
ok(W && W.bins.length === W.pairs_obs.length + 1, 'white summary has bins');
ok(W.pairs_obs[0] < W.pairs_null[0], 'white: fewer close twins than chance');
ok(window.TWINS['cardinal (Q/VQ white)'].pairs_obs[0] > window.TWINS['cardinal (Q/VQ white)'].pairs_null[0],
   'cardinals: more close twins than chance');

console.log(n - fails + ' passed, ' + fails + ' failed');
process.exit(fails ? 1 : 0);
