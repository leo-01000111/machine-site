// node test.js : the two solvers agree, the definition is right, and the page's claims hold
'use strict';
const { hangs, solve } = require('./solve.js'), { make } = require('./deep.js');
let n = 0, bad = 0;
const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };

// hangs() against the definition: no proper set of threads lies over everything it crosses outside the set
for (const [R, C] of [[2, 3], [3, 3]]) {
  let miss = 0;
  for (let o = 0; o < 2 ** (R * C); o++) {
    let falls = false;
    for (let S = 1; S < 2 ** (R + C) - 1 && !falls; S++) {
      let free = true;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const w = o >> (r * C + c) & 1, inR = S >> r & 1, inC = S >> (R + c) & 1;
        if (inR !== inC && (inC ? !w : w)) free = false;
      }
      falls = free;
    }
    if (falls === hangs(o, R, C)) miss++;
  }
  ok(miss === 0, `${R}x${C} definition: ${miss} mismatches`);
}
// full table and search agree on who wins
for (const [R, C] of [[2, 2], [2, 3], [2, 4], [3, 3], [3, 4]]) {
  const T = solve(R, C), g = make(R, C, 60);
  ok(!!(T[0] & 1) === g.wins(Array(C).fill(0), true), `${R}x${C} weaver starts`);
  ok(!!(T[0] & 2) === g.wins(Array(C).fill(0), false), `${R}x${C} moth starts`);
  // and on random positions in the middle
  for (let k = 0; k < 150; k++) {
    const cols = Array(C).fill(0); let s = 0;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (Math.random() < 0.45) { const v = Math.random() < .5 ? 1 : 2; cols[c] += v * 3 ** r; s += v * 3 ** (r * C + c); }
    for (const w of [true, false]) ok(!!(T[s] & (w ? 1 : 2)) === g.wins(cols, w), `${R}x${C} ${cols} ${w}`);
  }
}
// the table printed on the page
const PAGE = { '2x2': 'MM', '2x3': 'MM', '2x4': 'MM', '3x3': 'MM', '3x4': 'MM', '3x5': 'MW', '4x4': 'MW', '3x6': 'WW', '4x5': 'WW' };
for (const [k, v] of Object.entries(PAGE)) {
  const [R, C] = k.split('x').map(Number), g = make(R, C, 60), e = Array(C).fill(0);
  ok((g.wins(e, true) ? 'W' : 'M') + (g.wins(e, false) ? 'W' : 'M') === v, `${k} should be ${v}`);
}
// every 4x4 opening loses for the one who makes it, whichever part they play
{ const g = make(4, 4, 60); let good = 0;
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (const v of [1, 2]) { const k = [0, 0, 0, 0]; k[c] = v * 3 ** r; if (!g.wins(k, false) && g.wins(k, true)) good++; }
  ok(good === 32, `4x4 openings that lose for either starter: ${good}/32`); }
// freeSet finds a set exactly when freeNow says so
{ const g = make(4, 4, 60); let miss = 0;
  for (let k = 0; k < 4000; k++) { const cols = Array.from({ length: 4 }, () => Math.floor(Math.random() * 81)); if (!!g.freeSet(cols) !== g.freeNow(cols)) miss++; }
  ok(!miss, `freeSet vs freeNow: ${miss}`); }
// the theorem's finite part: 3x6 and 4x5 are the weaver's whoever starts, also with one spare move; 3x5 and 4x4 are not
{ const { base } = require('./theorem.js');
  ok(base(3, 6, 60).every(Boolean), '3x6 base'); ok(base(4, 5, 60).every(Boolean), '4x5 base');
  ok(base(4, 4, 60).join() === 'false,true,true,false' && base(3, 5, 60).join() === 'false,true,true,false', '4x4 and 3x5 flip with a spare move'); }
// growing: a holding cloth plus a thread with both kinds of mark holds (all 3x3 cloths, all fourth threads)
{ let miss = 0; for (let o = 0; o < 512; o++) if (hangs(o, 3, 3)) for (let w = 1; w < 7; w++) if (!hangs(o | w << 9, 4, 3)) miss++; ok(!miss, 'growth step'); }
// two threads wide: the moth wins, whoever starts, as far as 2x7
for (let C = 2; C <= 7; C++) { const g = make(2, C, 60), e = Array(C).fill(0); ok(!g.wins(e, true) && !g.wins(e, false), '2x' + C); }
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
