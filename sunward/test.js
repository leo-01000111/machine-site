// node test.js : the numbers on the page
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path'), S = require('./sunward.js');
const g = {}; vm.createContext(g); for (const f of ['land.js', 'people.js', 'stripes.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, f), 'utf8'), g);
const rep = JSON.parse(fs.readFileSync(path.join(__dirname, 'report.json'), 'utf8')), html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
let bad = 0, n = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const land = S.unpack(g.LAND), F = new Float32Array(new Uint8Array(Buffer.from(g.PEOPLE, 'base64')).buffer), N = 3000, at = (j, i) => [F[(j * N + i) * 2], F[(j * N + i) * 2 + 1]];

// the map
for (const [la, lo, v, m] of [[48.85, 2.35, 1, 'Paris'], [45.4, -40, 0, 'Atlantic'], [27, 85, 1, 'Nepal'], [-25, 134, 1, 'Australia'], [36, 18, 0, 'Mediterranean'], [44, -87, 1, 'Lake Michigan is crossed'], [36.05, -5.6, 1, 'Tarifa'], [35.95, -5.5, 0, 'Strait of Gibraltar']]) ok(S.landAt(land, la, lo) === !!v, m);
// the sun: solstices, equinox, noon at Greenwich
ok(Math.abs(S.decl(171.6) - 23.44) < .02, 'June solstice'); ok(Math.abs(S.decl(355) + 23.44) < .03, 'December solstice'); ok(Math.abs(S.decl(78.85)) < .05, 'March equinox 2027, 20 March 20:25 UTC');
{ const s = S.sun(105.5); ok(Math.abs(Math.atan2(s[1], s[0]) / S.R) < .3, 'mid-April: sun over Greenwich at noon'); }
// the two programs agree
{ let same = 0, c = 0; for (let i = 7; i < N; i += 100) { const p = at(0, i), Q = S.crowd([p[0]], [p[1]]); for (let k = 0; k < 35063; k++) S.step(land, Q, 0, S.sun((k + .5) / 96)); const q = at(1, i); c++; if (S.dist(q[0], q[1], S.lat(Q, 0), S.lon(Q, 0)) < 30) same++; } ok(same >= c * .9, `walk.py and sunward.js after a year: ${same} of ${c} agree`); }
// headline numbers
ok(rep.half === 31 && /in 31 places/.test(html), 'half of everybody in ' + rep.half);
const co = y => { let b = 0; for (const c of rep.years[y]) if (Math.hypot(c[0] - 8.1, c[1] - 77.3) < .6) b += c[2]; return b; };
ok(Math.round(co(1)) === 4 && Math.round(co(5)) === 8 && Math.round(co(40)) === 9, `India's tip: ${co(1)}, ${co(5)}, ${co(40)} %`);
{ const near = [...Array(N).keys()].filter(i => S.dist(...at(6, i), 8.1, 77.41) < 60), a = near.map(i => at(6, i)), med = [a.map(p => p[0]).sort((x, y) => x - y)[a.length >> 1], a.map(p => p[1]).sort((x, y) => x - y)[a.length >> 1]], d = a.map(p => S.dist(...p, ...med)).sort((x, y) => x - y);
  console.log(`India's tip: ${near.length} of ${N}, 95 % within ${d[Math.floor(d.length * .95)].toFixed(2)} km of the middle, farthest ${d[d.length - 1].toFixed(1)} km`); let far = 0; for (const p of a) for (const q of a) far = Math.max(far, S.dist(...p, ...q)); console.log('widest pair', (far * 1000).toFixed(0), 'm'); ok(far < .1 && /within 100 metres/.test(html), 'within 100 metres'); }
ok(Math.abs(rep.listed / 1e9 - 3.13) < .01 && Math.abs(rep.inTowns / 1e9 - 2.77) < .01 && rep.towns > 24000, 'towns');
ok(Math.round(rep.stopped * 5) === 2, 'two in five have stopped: ' + rep.stopped);
// without a sea
{ const Q = S.crowd([-12], [0]), la = [], lo = []; for (let i = 0; i < 1826; i++) { S.day(null, Q, i); la.push(S.lat(Q, 0)); lo.push(S.lon(Q, 0)); } const a = la.slice(1461), w = (lo[1460] - lo[1825]) * 111.2; console.log(`no sea: ${Math.min(...a).toFixed(1)} to ${Math.max(...a).toFixed(1)}, west ${w.toFixed(0)} km a year, ${(w / 365 * 1000).toFixed(0)} m a day`); ok(w > 60 && w < 75, 'west'); ok(Math.max(...a) > 18.5 && Math.max(...a) < 19.5, 'swing'); }
// a straight shore along 43 north carries you east
{ const L = new Uint8Array(S.W * S.H / 8); L.fill(255, 0, 47 * 40 * S.W / 8); const Q = S.crowd([43.3], [0]); for (let d = 0; d < 365; d++) S.day(L, Q, d); const e = S.lon(Q, 0) * Math.cos(43 * S.R) * 111.2; console.log('straight shore:', e.toFixed(0), 'km east in a year'); ok(e > 1700 && e < 2000, 'every shore has a direction'); ok(rep.why.east_first_year_km === 94 && /94 km in the first year/.test(html), 'numbers of why.py'); }
// stripes
console.log('neighbours that share an end:', JSON.stringify(g.SHARED)); ok(g.SHARED.ns > g.SHARED.ew + .1, 'stripes run north-south');
// from the page: a village in Siberia and one in Tamil Nadu share a beach
{ const sb = Buffer.from(g.STRIPES, 'base64'), id = (la, lo) => sb.readUInt16LE(2 * (Math.floor((90 - la) * 2) * 720 + Math.floor((lo + 180) * 2))); const t = []; for (let lo = 76; lo < 80; lo += .5) t.push([lo, id(64, lo + .1), id(10.6, lo + .1)]); console.log(JSON.stringify(t)); ok(t.some(x => x[1] === x[2] && x[1] !== 65535), 'Siberia and Tamil Nadu'); console.log('64N to 10.6N', S.dist(64, 78, 10.6, 78).toFixed(0), 'km'); }
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
