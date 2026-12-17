// node test.js — exhibit 14: lozenge tilings / plane partitions, exact sampling by coupling from the past.
const L = require('./lozenge.js');
let pass = 0, fail = 0;
function check(name, ok) { ok ? pass++ : fail++; console.log((ok ? 'ok   ' : 'FAIL ') + name); }
const r = L.rng(14);

// 1. MacMahon's formula against brute force
{
  const boxes = [[1, 1, 1], [2, 2, 2], [2, 3, 2], [3, 3, 3], [3, 4, 2], [4, 4, 3]];
  const ok = boxes.every(([a, b, c]) => BigInt(L.countBrute(a, b, c)) === L.macmahon(a, b, c));
  check(`MacMahon's product = brute-force count for ${boxes.length} boxes (e.g. 3x3x3: ${L.countBrute(3, 3, 3)})`, ok);
  check(`a 30x30x30 box has a ${Math.floor(L.log10MacMahon(30, 30, 30)) + 1}-digit number of tilings`, L.log10MacMahon(30, 30, 30) > 100);
}

// 2. Coupling from the past: valid and uniform
{
  let ok = true;
  for (let k = 0; k < 50; k++) { const a = 1 + (k % 5), b = 1 + ((k * 3) % 6), c = 1 + ((k * 7) % 4); ok = ok && L.isPlanePartition(L.cftp(a, b, c, r).h, a, b, c); }
  check('50 CFTP samples in assorted boxes are all plane partitions', ok);
  for (const [a, b, c, N, lim] of [[2, 2, 2, 40000, 43.8], [2, 3, 2, 50000, 85.4]]) {   // chi-square 0.999 quantiles, 19 and 49 dof
    const h = {}; for (let k = 0; k < N; k++) { const s = L.cftp(a, b, c, r).h.join(''); h[s] = (h[s] || 0) + 1; }
    const tot = Number(L.macmahon(a, b, c)), v = Object.values(h), e = N / tot, chi = v.reduce((s, x) => s + (x - e) ** 2 / e, 0);
    check(`${a}x${b}x${c}: all ${tot} tilings appear, chi-square ${chi.toFixed(1)} < ${lim}`, v.length === tot && chi < lim);
  }
}

// 3. The picture: face counts and areas
{
  const [a, b, c] = [5, 7, 4], s = L.cftp(a, b, c, r).h, F = L.faces(s, a, b, c);
  const cnt = [0, 1, 2].map(t => F.filter(f => f[0] === t).length);
  check(`faces: ${cnt.join(' + ')} = ab + bc + ca lozenges of three kinds`, cnt[0] === a * b && cnt[1] === b * c && cnt[2] === a * c);
  const area = F.reduce((sum, [, q]) => { const p = q.map(L.project); let A = 0; for (let i = 0; i < 4; i++) { const [x1, y1] = p[i], [x2, y2] = p[(i + 1) % 4]; A += x1 * y2 - x2 * y1; } return sum + Math.abs(A) / 2; }, 0);
  const hex = (a * b + b * c + c * a) * Math.sqrt(3) / 2;
  check(`projected lozenges cover the hexagon's area exactly (${area.toFixed(6)} = ${hex.toFixed(6)})`, Math.abs(area - hex) < 1e-9);
}

// 4. Toward the inscribed circle (weak, fast version; the page's table was measured separately)
{
  const mean = (n, K) => { let t = 0; for (let k = 0; k < K; k++) t += L.topTemperate(L.cftp(n, n, n, r).h, n, n, n) / K; return t; };
  const m10 = mean(10, 30), m20 = mean(20, 8), lim = Math.PI / (2 * Math.sqrt(3));
  check(`random share of top lozenges grows toward π/(2√3) = ${lim.toFixed(4)}: n=10 ${m10.toFixed(3)}, n=20 ${m20.toFixed(3)}`, m10 < m20 && m20 < lim);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
