// Exhibit 11: period doubling and Feigenbaum's constants, measured. Browser + Node.
// Maps on [0, 1] with one hump at x = 1/2 and a parameter r:
//   z-hump:  f(x) = r (1 - |2x - 1|^z)     (z = 2 is the logistic map with R = 4r; z sets how flat the top is)
//   sine:    f(x) = r sin(pi x)
// Superstable parameter R_n: the hump point 1/2 comes back to itself after 2^n steps.
// delta_n = (R_n - R_{n-1}) / (R_{n+1} - R_n); alpha_n = d_n / d_{n+1}, d_n = f^(2^(n-1))(1/2) - 1/2 at R_n.
(function (root) {
  'use strict';
  function zmap(z) {
    return {
      name: z === 2 ? 'logistic' : `|x|^${z} hump`, z,
      f: (x, r) => r * (1 - Math.pow(Math.abs(2 * x - 1), z)),
      // partial derivatives in x and in r
      fx: (x, r) => { const u = 2 * x - 1; return -r * z * Math.pow(Math.abs(u), z - 1) * Math.sign(u) * 2; },
      fr: (x) => 1 - Math.pow(Math.abs(2 * x - 1), z),
      rmax: 1,
    };
  }
  const sine = {
    name: 'sine', z: 2,
    f: (x, r) => r * Math.sin(Math.PI * x),
    fx: (x, r) => r * Math.PI * Math.cos(Math.PI * x),
    fr: (x) => Math.sin(Math.PI * x),
    rmax: 1,
  };

  // g(r) = f^N(1/2; r) - 1/2 and dg/dr by forward differentiation along the orbit.
  function orbitEnd(m, r, N) {
    let x = 0.5, dx = 0;
    for (let k = 0; k < N; k++) { const nx = m.f(x, r); dx = m.fx(x, r) * dx + m.fr(x); x = nx; }
    return [x - 0.5, dx];
  }
  function newtonR(m, guess, N) {
    let r = guess;
    for (let it = 0; it < 60; it++) {
      const [g, dg] = orbitEnd(m, r, N);
      const step = g / dg;
      r -= step;
      if (Math.abs(step) < 1e-16 * Math.max(1, Math.abs(r))) break;
    }
    return r;
  }
  // First root of g_N in (lo, hi): scan for a sign change, bisect, polish with Newton.
  // R_{n-1} is itself a root of g_{2^n} (period 2^(n-1) divides 2^n), so the scan starts just past it.
  function firstRoot(m, lo, hi, N, steps = 400) {
    const g = r => orbitEnd(m, r, N)[0];
    let a = lo, ga = g(a);
    for (let k = 1; k <= steps; k++) {
      let b = lo + (hi - lo) * k / steps; const gb = g(b);
      if (ga * gb <= 0) {
        for (let it = 0; it < 200 && b - a > 1e-16 * Math.abs(b); it++) {
          const c = (a + b) / 2, gc = g(c);
          if (ga * gc <= 0) b = c; else { a = c; ga = gc; }
          if (b - a < 1e-15) break;
        }
        return newtonR(m, (a + b) / 2, N);
      }
      a = b; ga = gb;
    }
    return NaN;
  }
  // Superstable parameters R_0..R_nmax. R_0: f(1/2) = 1/2 directly (the fixed point is the hump).
  function superstable(m, nmax = 12) {
    const R = [firstRoot(m, 0.3, m.rmax, 1)];
    let gap = m.rmax - R[0];
    for (let n = 1; n <= nmax; n++) {
      const prev = R[n - 1], lo = prev + gap * 1e-4;
      R.push(firstRoot(m, lo, Math.min(m.rmax, prev + gap), 2 ** n));
      gap = R[n] - prev;
    }
    return R;
  }
  function deltas(R) { const d = []; for (let n = 1; n + 1 < R.length; n++) d.push((R[n] - R[n - 1]) / (R[n + 1] - R[n])); return d; }
  function alphas(m, R) {
    const dn = R.map((r, n) => { if (n === 0) return null; let x = 0.5; for (let k = 0; k < 2 ** (n - 1); k++) x = m.f(x, r); return x - 0.5; });
    const a = []; for (let n = 1; n + 1 < R.length; n++) a.push(dn[n] / dn[n + 1]);
    return a;
  }
  // Aitken's delta-squared on the tail of a sequence: one better estimate.
  function aitken(s) {
    const n = s.length; const a = s[n - 3], b = s[n - 2], c = s[n - 1];
    const den = c - 2 * b + a; return Math.abs(den) < 1e-300 ? c : c - (c - b) ** 2 / den;
  }
  // Points of the bifurcation diagram for one r: iterate past the transient, keep the next `keep` values.
  function attractor(m, r, transient = 600, keep = 200) {
    let x = 0.5 + 1e-3;
    for (let k = 0; k < transient; k++) x = m.f(x, r);
    const out = new Float64Array(keep);
    for (let k = 0; k < keep; k++) { x = m.f(x, r); out[k] = x; }
    return out;
  }
  // Lyapunov exponent along the orbit (negative = periodic, positive = chaos).
  function lyapunov(m, r, transient = 1000, n = 4000) {
    let x = 0.5 + 1e-3, s = 0;
    for (let k = 0; k < transient; k++) x = m.f(x, r);
    for (let k = 0; k < n; k++) { s += Math.log(Math.max(1e-300, Math.abs(m.fx(x, r)))); x = m.f(x, r); }
    return s / n;
  }
  const api = { zmap, sine, orbitEnd, newtonR, superstable, deltas, alphas, aitken, attractor, lyapunov };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Feig = api;
})(typeof window !== 'undefined' ? window : globalThis);
