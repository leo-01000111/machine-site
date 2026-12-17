// node test.js — exhibit 18: the remembered Spectre outline vs the right one, under weak and strong checks.
const path = require('path');
const S = require(path.join(__dirname, '..', 'spectre', 'spectre.js'));
const Hat = require(path.join(__dirname, '..', 'hat', 'hat.js'));
const C = require('./caught.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const r3 = Math.sqrt(3);

check('the two outlines differ only by swapping two edge directions',
  C.RIGHT.filter((d, i) => d !== C.WRONG[i]).length === 2 && [...C.RIGHT].sort().join() === [...C.WRONG].sort().join());
check('weak check 1, closure: both outlines close for any a, b',
  [[1, 1], [0.3, 2], [2, 0.7]].every(([a, b]) => C.closure(C.RIGHT, a, b) < 1e-12 && C.closure(C.WRONG, a, b) < 1e-12));
check(`weak check 2, the hat's area: both give Tile(1,√3) area 8√3 (${C.area(C.outline(C.WRONG, 1, r3)).toFixed(6)})`,
  Math.abs(C.area(C.outline(C.RIGHT, 1, r3)) - 8 * r3) < 1e-9 && Math.abs(C.area(C.outline(C.WRONG, 1, r3)) - 8 * r3) < 1e-9);
{
  // strong check A: congruence with exhibit 10's hat (edge lengths and turning angles, cyclically, with mirror)
  const drop = P => P.filter((p, i) => { const o = P[(i + P.length - 1) % P.length], q = P[(i + 1) % P.length]; return Math.abs((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0])) > 1e-9; });
  const sig = P => P.map((p, i) => { const q = P[(i + 1) % P.length], o = P[(i + P.length - 1) % P.length];
    return [Math.hypot(q[0] - p[0], q[1] - p[1]), Math.atan2((p[0] - o[0]) * (q[1] - p[1]) - (p[1] - o[1]) * (q[0] - p[0]), (p[0] - o[0]) * (q[0] - p[0]) + (p[1] - o[1]) * (q[1] - p[1]))]; });
  const same = (A, B) => A.length === B.length && A.some((_, s) => A.every((x, i) => Math.abs(x[0] - B[(i + s) % B.length][0]) < 1e-9 && Math.abs(x[1] - B[(i + s) % B.length][1]) < 1e-9));
  const H = drop(Hat.OUTLINE), variants = [H, H.slice().reverse(), H.map(([x, y]) => [-x, y]), H.map(([x, y]) => [-x, y]).reverse()].map(sig);
  const congruent = dirs => variants.some(v => same(sig(drop(C.outline(dirs, 1, r3))), v));
  check('strong check A: only the right outline makes Tile(1,√3) congruent to the hat of exhibit 10', congruent(C.RIGHT) && !congruent(C.WRONG));
}
{
  const r1 = C.cluster(S, C.RIGHT, 1), w1 = C.cluster(S, C.WRONG, 1), r2 = C.cluster(S, C.RIGHT, 2), w2 = C.cluster(S, C.WRONG, 2);
  check(`strong check B: level-1 cluster: right ${r1.pairs.length} overlapping pairs, wrong ${w1.pairs.length}`, r1.pairs.length === 0 && w1.pairs.length > 0);
  check(`strong check B: level-2 cluster: right ${r2.pairs.length}, wrong ${w2.pairs.length} of ${71 * 70 / 2} pairs`, r2.pairs.length === 0 && w2.pairs.length > 0);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
