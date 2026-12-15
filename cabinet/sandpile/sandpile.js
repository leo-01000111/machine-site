// Abelian sandpile on an n×n grid; grains that fall off the edge are lost (the "sink").
// Works in the browser (window.Sandpile) and in Node (module.exports).
(function (root) {
  'use strict';

  // Topple every cell with >= 4 grains until none is left. In place.
  // A cell with h grains topples floor(h/4) times at once: the order of topplings
  // doesn't change the result (that's the "Abelian" part), so bulk toppling is allowed.
  // Returns the total number of single topplings.
  function stabilize(h, n) {
    // Full sweeps, toppling every unstable cell as we pass it. Benchmarked against a
    // stack of unstable cells (bench.js): same toppling count, as the Abelian property
    // says it must be, and sweeps are ~1.7x faster because they're cache-friendly.
    const N = n * n;
    let topples = 0, any = true;
    let lo = 0, hi = N - 1;           // only scan the band of rows that can be unstable
    for (let i = 0; i < N; i++) if (h[i] >= 4) { lo = i; break; }
    for (let i = N - 1; i >= 0; i--) if (h[i] >= 4) { hi = i; break; }
    while (any) {
      any = false;
      const a = Math.max(0, lo - n), b = Math.min(N - 1, hi + n);
      let nlo = N, nhi = -1;
      for (let i = a; i <= b; i++) {
        const q = h[i] >> 2;
        if (q === 0) continue;
        any = true;
        if (i < nlo) nlo = i;
        if (i > nhi) nhi = i;
        h[i] -= q << 2;
        topples += q;
        const x = i % n;
        if (x > 0) h[i - 1] += q;
        if (x < n - 1) h[i + 1] += q;
        if (i >= n) h[i - n] += q;
        if (i < N - n) h[i + n] += q;
      }
      lo = nlo; hi = nhi;
    }
    return topples;
  }

  // One full sweep (for animating): returns topplings done in this sweep.
  function sweepOnce(h, n) {
    const N = n * n;
    let t = 0;
    for (let i = 0; i < N; i++) {
      const q = h[i] >> 2;
      if (q === 0) continue;
      h[i] -= q << 2;
      t += q;
      const x = i % n;
      if (x > 0) h[i - 1] += q;
      if (x < n - 1) h[i + 1] += q;
      if (i >= n) h[i - n] += q;
      if (i < N - n) h[i + n] += q;
    }
    return t;
  }

  // One synchronous wave: every cell unstable *now* topples once (q times), the rest wait.
  // Marks toppled cells in `mark` (Uint8Array). Used for the avalanche view.
  function wave(h, n, mark) {
    const N = n * n, q = new Int32Array(N);
    let any = 0;
    for (let i = 0; i < N; i++) { q[i] = h[i] >> 2; if (q[i]) { any++; mark[i] = 1; } }
    for (let i = 0; i < N; i++) {
      const k = q[i];
      if (!k) continue;
      h[i] -= k << 2;
      const x = i % n;
      if (x > 0) h[i - 1] += k;
      if (x < n - 1) h[i + 1] += k;
      if (i >= n) h[i - n] += k;
      if (i < N - n) h[i + n] += k;
    }
    return any;
  }

  function filled(n, v) { const h = new Int32Array(n * n); h.fill(v); return h; }

  // a ⊕ b = (a + b)°
  function add(a, b, n) {
    const h = new Int32Array(n * n);
    for (let i = 0; i < n * n; i++) h[i] = a[i] + b[i];
    stabilize(h, n);
    return h;
  }

  // Identity of the sandpile group: e = (2·c_max − (2·c_max)°)°, with c_max = all 3s.
  function identity(n) {
    const s = filled(n, 6);
    stabilize(s, n);
    const e = new Int32Array(n * n);
    for (let i = 0; i < n * n; i++) e[i] = 6 - s[i];
    stabilize(e, n);
    return e;
  }

  // Burning test (Dhar): a stable configuration is recurrent iff, after adding to every
  // cell one grain per edge it has to the sink, stabilizing makes every cell topple once.
  function isRecurrent(c, n) {
    const h = Int32Array.from(c);
    for (let i = 0; i < n * n; i++) {
      const x = i % n, y = (i - x) / n;
      h[i] += (x === 0) + (x === n - 1) + (y === 0) + (y === n - 1);
    }
    const counts = new Int32Array(n * n);
    // toppling count per cell: re-run a counting version
    const stack = [];
    for (let i = 0; i < n * n; i++) if (h[i] >= 4) stack.push(i);
    while (stack.length) {
      const i = stack.pop();
      const q = h[i] >> 2;
      if (!q) continue;
      h[i] -= q << 2; counts[i] += q;
      const x = i % n, y = (i - x) / n;
      const nb = [];
      if (x > 0) nb.push(i - 1);
      if (x < n - 1) nb.push(i + 1);
      if (y > 0) nb.push(i - n);
      if (y < n - 1) nb.push(i + n);
      for (const j of nb) { const b = h[j]; h[j] += q; if (b < 4 && h[j] >= 4) stack.push(j); }
    }
    for (let i = 0; i < n * n; i++) if (counts[i] !== 1) return false;
    for (let i = 0; i < n * n; i++) if (h[i] !== c[i]) return false; // burning returns c itself
    return true;
  }

  // Pile N grains on the centre cell. Grid is sized to hold the result.
  function centrePile(N, n) {
    const h = new Int32Array(n * n);
    const c = (n >> 1) * n + (n >> 1);
    h[c] = N;
    const t = stabilize(h, n);
    return { h, topples: t };
  }

  // Number of spanning trees of the grid graph with the boundary wired to a sink
  // = |sandpile group| = det(reduced Laplacian). Exact for small n via fraction-free
  // Bareiss elimination on BigInt.
  function groupOrder(n) {
    const N = n * n;
    const M = [];
    for (let i = 0; i < N; i++) {
      const row = new Array(N).fill(0n);
      row[i] = 4n;
      const x = i % n, y = (i - x) / n;
      if (x > 0) row[i - 1] = -1n;
      if (x < n - 1) row[i + 1] = -1n;
      if (y > 0) row[i - n] = -1n;
      if (y < n - 1) row[i + n] = -1n;
      M.push(row);
    }
    let prev = 1n, sign = 1n;
    for (let k = 0; k < N - 1; k++) {
      if (M[k][k] === 0n) {
        let r = k + 1; while (r < N && M[r][k] === 0n) r++;
        if (r === N) return 0n;
        [M[k], M[r]] = [M[r], M[k]]; sign = -sign;
      }
      for (let i = k + 1; i < N; i++) {
        for (let j = k + 1; j < N; j++) M[i][j] = (M[i][j] * M[k][k] - M[i][k] * M[k][j]) / prev;
      }
      prev = M[k][k];
    }
    return sign * M[N - 1][N - 1];
  }

  const api = { stabilize, sweepOnce, wave, filled, add, identity, isRecurrent, centrePile, groupOrder };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Sandpile = api;
})(typeof window !== 'undefined' ? window : globalThis);
