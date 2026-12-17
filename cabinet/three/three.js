// Exhibit 15: the period-3 window of the logistic map x -> R x (1 - x), and the intermittency just before it.
// Browser + Node. R here is the usual logistic parameter in [0, 4] (exhibit 11 used r = R/4).
// The period-3 orbit is born in a saddle-node (tangent) bifurcation at R_c = 1 + sqrt(8) (a known closed form;
// test.js finds it numerically instead of assuming it). Just below R_c the orbit spends long "laminar" stretches
// near the ghost of the 3-cycle, broken by chaotic bursts (Pomeau-Manneville type I intermittency); the mean laminar
// length should grow like (R_c - R)^(-1/2).
(function (root) {
  'use strict';
  const f = (R, x) => R * x * (1 - x);
  function f3(R, x) { return f(R, f(R, f(R, x))); }
  // Smallest |f3(x) - x| over x in [0,1] where f3 has a local extremum of g = f3(x) - x near tangency:
  // the 3-cycle exists iff g has 6 extra roots (besides the 2 fixed points). Count sign changes on a fine grid.
  function rootsOfG(R, N = 20000) {
    let cnt = 0, prev = f3(R, 0) - 0;
    for (let k = 1; k <= N; k++) {
      const x = k / N, v = f3(R, x) - x;
      if (v === 0 || (prev < 0) !== (v < 0)) cnt++;
      prev = v;
    }
    return cnt;
  }
  // Bisect the tangent bifurcation: the first R in [lo, hi] where g has more than 2 roots.
  function tangentR(lo = 3.8, hi = 3.86) {
    for (let it = 0; it < 60; it++) { const m = (lo + hi) / 2; if (rootsOfG(m) > 3) hi = m; else lo = m; }
    return (lo + hi) / 2;
  }
  function lyapunov(R, transient = 2000, n = 100000) {
    let x = 0.3, s = 0;
    for (let k = 0; k < transient; k++) x = f(R, x);
    for (let k = 0; k < n; k++) { s += Math.log(Math.abs(R * (1 - 2 * x)) + 1e-300); x = f(R, x); }
    return s / n;
  }
  // The stable 3-cycle inside the window (iterate, then read off 3 points).
  function cycle3(R) {
    let x = 0.5;
    for (let k = 0; k < 20000; k++) x = f(R, x);
    const a = x, b = f(R, a), c = f(R, b);
    return { pts: [a, b, c].sort((p, q) => p - q), closes: Math.abs(f(R, c) - a) < 1e-9 };
  }
  // Laminar phases: stretches where the orbit stays within eps of being 3-periodic (|f3(x) - x| < eps).
  // Returns mean laminar length (in steps of f3) over `steps` iterations.
  function laminar(R, steps = 2e6, eps = 1e-3, seed = 0.31) {
    let x = seed, run = 0, total = 0, count = 0;
    for (let k = 0; k < 1000; k++) x = f(R, x);
    for (let k = 0; k < steps; k++) {
      const y = f3(R, x);
      if (Math.abs(y - x) < eps) run++;
      else if (run > 0) { total += run; count++; run = 0; }
      x = f(R, x);
    }
    return count ? total / count : NaN;
  }
  function attractor(R, transient = 800, keep = 300) {
    let x = 0.3;
    for (let k = 0; k < transient; k++) x = f(R, x);
    const out = new Float64Array(keep);
    for (let k = 0; k < keep; k++) { x = f(R, x); out[k] = x; }
    return out;
  }
  // A time series (for the page's trace).
  function series(R, n, x0 = 0.31) { const out = new Float64Array(n); let x = x0; for (let k = 0; k < 500; k++) x = f(R, x); for (let k = 0; k < n; k++) { x = f(R, x); out[k] = x; } return out; }

  const RC = 1 + Math.sqrt(8);
  const api = { f, f3, rootsOfG, tangentR, lyapunov, cycle3, laminar, attractor, series, RC };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Three = api;
})(typeof window !== 'undefined' ? window : globalThis);
