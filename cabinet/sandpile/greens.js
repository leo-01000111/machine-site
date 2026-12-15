// node greens.js — exact mean avalanche size via Dhar's result: the expected number of
// topplings at j caused by a grain added at i is G(i, j), the inverse of the reduced
// Laplacian (4 on the diagonal, −1 per grid neighbour; border edges go to the sink).
// Mean size for a grain dropped at a uniform random site = (1/N) Σ_i Σ_j G(i,j)
// = mean of u, where Δu = 1 (all ones). Solved by conjugate gradient.
function meanSize(n) {
  const N = n * n;
  const apply = (v, out) => {
    for (let i = 0; i < N; i++) {
      const x = i % n;
      let s = 4 * v[i];
      if (x > 0) s -= v[i - 1];
      if (x < n - 1) s -= v[i + 1];
      if (i >= n) s -= v[i - n];
      if (i < N - n) s -= v[i + n];
      out[i] = s;
    }
  };
  const u = new Float64Array(N), r = new Float64Array(N).fill(1), p = Float64Array.from(r), Ap = new Float64Array(N);
  let rr = N;
  for (let it = 0; it < 10 * n && rr > 1e-20 * N; it++) {
    apply(p, Ap);
    let pAp = 0; for (let i = 0; i < N; i++) pAp += p[i] * Ap[i];
    const al = rr / pAp;
    let rr2 = 0;
    for (let i = 0; i < N; i++) { u[i] += al * p[i]; r[i] -= al * Ap[i]; rr2 += r[i] * r[i]; }
    const be = rr2 / rr; rr = rr2;
    for (let i = 0; i < N; i++) p[i] = r[i] + be * p[i];
  }
  return u.reduce((a, b) => a + b, 0) / N;
}
if (require.main === module) {
  for (const n of [64, 128, 256]) {
    const m = meanSize(n);
    console.log(`n=${n}: exact mean avalanche size ${m.toFixed(2)}  (${(m / (n * n)).toFixed(5)} n²)`);
  }
}
module.exports = { meanSize };
