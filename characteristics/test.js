// node test.js : checks the light-characteristic parser against the IALA definitions
const L = require('./lights.js');
let fails = 0, n = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } }
function near(a, b, m) { ok(Math.abs(a - b) < 1e-9, m + ' (' + a + ' vs ' + b + ')'); }
const P = s => L.parse(s);

if (process.argv[2] === '--show') {
  for (const s of process.argv.slice(3)) {
    try { const x = P(s); console.log(s.padEnd(16), x.period, x.phases.map(p => p.t.toFixed(2) + '+' + p.d + p.colour).join(' ')); }
    catch (e) { console.log(s, 'ERR', e.message); }
  }
  process.exit(0);
}

// Fl: one flash, dark longer than light
let x = P('Fl R 4s');
ok(x.phases.length === 1 && x.phases[0].colour === 'R', 'Fl R 4s one red flash');
near(x.period, 4, 'Fl R 4s period');
ok(L.duty(x) < 0.5, 'Fl dark longer than light');

// groups
x = P('Fl(3) W 15s'); ok(x.phases.length === 3, 'Fl(3) three flashes');
x = P('Fl(2+1) R 10s'); ok(x.phases.length === 3, 'Fl(2+1) three flashes');
ok(x.phases[2].t - x.phases[1].t > x.phases[1].t - x.phases[0].t, 'Fl(2+1): wider gap before the single flash');

// LFl: flash of at least 2 s
x = P('LFl W 10s'); ok(x.phases[0].d >= 2, 'LFl at least 2 s');

// quick lights: 60/min, 120/min, without a period
x = P('Q G'); near(x.period, 1, 'Q continuous: 1 s cycle');
x = P('VQ W'); near(x.period, 0.5, 'VQ continuous: 0.5 s cycle');
x = P('Q(9) 15s'); ok(x.phases.length === 9, 'west cardinal Q(9)');
x = P('VQ(3) 5s'); ok(x.phases.length === 3, 'east cardinal VQ(3)');
x = P('Q(6)+LFl 15s'); ok(x.phases.length === 7, 'south cardinal: 6 quick + 1 long');
ok(x.phases[6].d >= 2, 'south cardinal ends on a long flash');
// a quick group over a period fits: the flashes are 1 s apart
x = P('Q(3) 10s'); near(x.phases[1].t - x.phases[0].t, 1, 'Q flashes 1 s apart');

// Oc: light longer than dark
x = P('Oc R 6s'); ok(L.duty(x) > 0.5, 'Oc lit longer than dark');
x = P('Oc(2) G 8s'); ok(x.phases.length === 2, 'Oc(2): two eclipses split the light in two');
near(L.duty(x), (8 - 2) / 8, 'Oc(2) 8s: 2 s of eclipse');

// Iso: equal
x = P('Iso W 4s'); near(L.duty(x), 0.5, 'Iso half lit');

// Mo(A): dot then dash
x = P('Mo(A) W 6s'); ok(x.phases.length === 2 && x.phases[0].d < x.phases[1].d, 'Mo(A) dot then dash');
x = P('Mo(U) 10s'); ok(x.phases.map(p => p.d > 1 ? '-' : '.').join('') === '..-', 'Mo(U) is ..-');

// alternating colours
x = P('Al.Fl WR 6s'); ok(x.phases.length === 1, 'Al.Fl one flash per period');
x = P('Al.Fl(2) WR 6s'); ok(x.phases[0].colour === 'W' && x.phases[1].colour === 'R', 'Al.Fl(2) WR alternates');

// fixed
x = P('F R'); ok(x.fixed && L.lit(x, 123.4) === 'R', 'F is always on');

// lit() follows the timeline and wraps the period
x = P('Fl G 5s');
ok(L.lit(x, 0.1) === 'G' && L.lit(x, 2) === null && L.lit(x, 5.1) === 'G', 'lit() wraps');

// errors that should be caught
for (const bad of ['Fl R', 'Xx 4s', 'Fl(12) 4s', 'Oc(4) 5s', 'Al.Fl W 4s', 'Fl(2) R 2s', 'Mo(AB) 6s', 'Fl Q 4s'])
  ok((() => { try { P(bad); return false; } catch (e) { return true; } })(), 'rejects "' + bad + '"');

// every flash fits inside its period, for a spread of real characteristics
const real = ['Fl R 4s', 'Fl G 4s', 'Fl(3) W 15s', 'Fl(4) W 20s', 'Q(6)+LFl 15s', 'VQ(6)+LFl 10s', 'Q(3) 10s',
  'VQ(9) 10s', 'Oc WRG 6s', 'Iso W 2s', 'LFl 10s', 'Mo(A) 8s', 'Fl(2) 5s', 'Fl(2+1) G 10s', 'Fl Y 2.5s'];
for (const s of real) {
  x = P(s);
  const end = Math.max(...x.phases.map(p => p.t + p.d));
  ok(end <= x.period + 1e-9, s + ' fits in its period');
  ok(x.phases.every((p, i) => i === 0 || p.t >= x.phases[i - 1].t + x.phases[i - 1].d), s + ' flashes do not overlap');
}

console.log((n - fails) + '/' + n + ' checks passed');
process.exit(fails ? 1 : 0);
