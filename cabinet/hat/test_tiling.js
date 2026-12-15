// node test_tiling.js — does the geometric construction produce a real tiling?
const G = require('./tiling.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const L = G.levels(5);

// 1. Counts match the counting matrix: hats under H = 4, 25, 169, 1156, 7921.
const want = [4, 25, 169, 1156, 7921];
const got = L.map(m => G.hats(m.H).length);
check(`hats under H per level ${got.join(', ')} = ${want.join(', ')}`, got.every((x, i) => x === want[i]));
const refl = L.map(m => G.hats(m.H).filter(t => t.kind === 'H1').length);
check(`reflected hats per level ${refl.join(', ')} = 1, 3, 22, 147, 1009 (H column of the matrix)`, refl.join() === '1,3,22,147,1009');

// 2. Every hat is congruent to the unit hat (similarity with the same scale; reflected iff H1).
const poly = (T) => G.HAT.map(p => G.tp(T, p));
const area = P => { let s = 0; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
{
  const hs = G.hats(L[3].H), A0 = Math.abs(area(poly(hs[0].T)));
  const ok = hs.every(t => Math.abs(Math.abs(area(poly(t.T))) - A0) < 1e-6 * A0 && ((Math.sign(area(poly(t.T))) !== Math.sign(area(poly(hs.find(x => x.kind !== 'H1').T)))) === (t.kind === 'H1')));
  check(`level-4 H: all ${hs.length} hats have equal area; exactly the H1 hats are mirrored`, ok);
}

// 3. No overlaps: sample points; every sample is inside at most one hat.
{
  const hs = G.hats(L[3].H).map(t => poly(t.T));
  const inside = (P, x, y) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  let xs = [], ys = []; hs.forEach(P => P.forEach(([x, y]) => { xs.push(x); ys.push(y); }));
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  // per-hat bounding boxes for speed
  const boxes = hs.map(P => [Math.min(...P.map(p => p[0])), Math.max(...P.map(p => p[0])), Math.min(...P.map(p => p[1])), Math.max(...P.map(p => p[1]))]);
  let multi = 0, covered = 0, N = 40000;
  let s = 12345; const rnd = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let k = 0; k < N; k++) {
    const x = x0 + rnd() * (x1 - x0), y = y0 + rnd() * (y1 - y0);
    let c = 0;
    for (let i = 0; i < hs.length; i++) { const b = boxes[i]; if (x < b[0] || x > b[1] || y < b[2] || y > b[3]) continue; if (inside(hs[i], x, y)) c++; }
    if (c > 1) multi++; if (c) covered++;
  }
  check(`no overlaps: 0 of ${N} random points inside two hats (got ${multi}); ${covered} covered`, multi === 0);
  // total hat area vs area of union estimate (covered fraction × bbox) — consistent when no overlap
  const tot = hs.reduce((a, P) => a + Math.abs(area(P)), 0), est = covered / N * (x1 - x0) * (y1 - y0);
  check(`sum of hat areas ${tot.toFixed(1)} ≈ covered area ${est.toFixed(1)} (within 3%)`, Math.abs(est / tot - 1) < 0.03);
}
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
