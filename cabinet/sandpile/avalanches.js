// node avalanches.js — avalanche sizes in the driven sandpile (one grain at a time).
// Size s = number of topplings caused by one added grain. Prints a log-binned histogram
// and the slope of log P(s) vs log s over the middle decades. Self-contained (own toppler,
// which counts topplings per avalanche without bulk toppling).
function run(n, grains, seed) {
  let a = seed >>> 0;
  const rnd = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const N = n * n, h = new Int32Array(N), stack = new Int32Array(N * 4 + 8);
  for (let i = 0; i < N; i++) h[i] = 3 - ((rnd() * 2) | 0);    // start dense, reach recurrence fast
  const sizes = [];
  const warm = 20 * N;
  for (let g = 0; g < warm + grains; g++) {
    const i0 = (rnd() * N) | 0;
    h[i0]++;
    let sp = 0, s = 0;
    if (h[i0] >= 4) stack[sp++] = i0;
    while (sp) {
      const i = stack[--sp];
      if (h[i] < 4) continue;
      h[i] -= 4; s++;
      if (h[i] >= 4) stack[sp++] = i;
      const x = i % n;
      if (x > 0 && ++h[i - 1] === 4) stack[sp++] = i - 1;
      if (x < n - 1 && ++h[i + 1] === 4) stack[sp++] = i + 1;
      if (i >= n && ++h[i - n] === 4) stack[sp++] = i - n;
      if (i < N - n && ++h[i + n] === 4) stack[sp++] = i + n;
    }
    if (g >= warm) sizes.push(s);
  }
  return sizes;
}

function histogram(sizes) {
  const bins = new Map();   // bin k covers [2^k, 2^(k+1))
  let zero = 0;
  for (const s of sizes) { if (!s) { zero++; continue; } const k = Math.floor(Math.log2(s)); bins.set(k, (bins.get(k) || 0) + 1); }
  const rows = [...bins.keys()].sort((x, y) => x - y).map(k => {
    const width = 2 ** k, p = bins.get(k) / sizes.length / width;   // density per unit size
    return { k, lo: 2 ** k, count: bins.get(k), p };
  });
  return { zero, rows };
}

function slope(rows, kmin, kmax) {
  const pts = rows.filter(r => r.k >= kmin && r.k <= kmax).map(r => [Math.log(r.lo * Math.SQRT2), Math.log(r.p)]);
  const n = pts.length, mx = pts.reduce((a, p) => a + p[0], 0) / n, my = pts.reduce((a, p) => a + p[1], 0) / n;
  let sxy = 0, sxx = 0; for (const [x, y] of pts) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; }
  return sxy / sxx;
}

for (const n of [64, 128, 256]) {
  const t0 = Date.now();
  const sizes = run(n, 300000, 7 + n);
  const { zero, rows } = histogram(sizes);
  const mean = sizes.reduce((a, b) => a + b, 0) / sizes.length;
  console.log(`\nn=${n}: ${sizes.length} grains, ${(zero / sizes.length * 100).toFixed(1)}% caused no toppling, mean size ${mean.toFixed(1)} (${Date.now() - t0} ms)`);
  console.log(rows.map(r => `  s≥${String(r.lo).padStart(6)}  ${String(r.count).padStart(7)}  ${r.p.toExponential(2)}`).join('\n'));
  // fit over 2^2 .. 2^(log2(n²)-4): away from s=1 effects and the finite-size cutoff
  const kmax = Math.floor(Math.log2(n * n)) - 4;
  console.log(`  slope of log P(s) for 4 ≤ s < 2^${kmax + 1}: ${slope(rows, 2, kmax).toFixed(3)}`);
}
