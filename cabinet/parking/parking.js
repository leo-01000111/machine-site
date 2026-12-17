// Exhibit 17: Rényi's parking problem. Browser + Node.
// Cars of length 1 arrive one by one and park at a uniformly random position among those where they fit, until no
// gap of length >= 1 is left. What fraction of a long street is covered?
// Route 1, simulation: a gap of length g >= 1 receives its car at a uniform position, splitting into gaps u and
//   g - 1 - u. Each gap fills independently, so a recursive split is an exact simulation (no rejection needed).
// Route 2, Rényi (1958): with M(x) the expected number of cars in a gap of length x,
//   M(x) = 0 for x < 1,  M(x) = 1 + (2/(x-1)) * integral_0^{x-1} M(t) dt  for x >= 1,
//   and the coverage M(x)/x tends to c = integral_0^inf exp(-2 * integral_0^t (1 - e^-u)/u du) dt.
(function (root) {
  'use strict';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  // Park cars in [0, x]; returns the list of car start positions (sorted), using an explicit stack.
  function park(x, rand) {
    const cars = [], stack = [[0, x]];
    while (stack.length) {
      const [a, g] = stack.pop();
      if (g < 1) continue;
      const u = rand() * (g - 1);
      cars.push(a + u);
      stack.push([a, u], [a + u + 1, g - 1 - u]);
    }
    return cars.sort((p, q) => p - q);
  }
  function count(x, rand) {   // number of cars only, no positions (faster)
    let n = 0; const stack = [x];
    while (stack.length) { const g = stack.pop(); if (g < 1) continue; const u = rand() * (g - 1); n++; stack.push(u, g - 1 - u); }
    return n;
  }
  // Rényi's constant by quadrature. Inner: E1-like integral I(t) = integral_0^t (1 - e^-u)/u du, done in closed form
  // via the series for small t and the exponential integral for large t (I(t) = gamma + ln t + E1(t)).
  const GAMMA = 0.5772156649015329;
  function E1(t) {   // exponential integral E1(t), t > 0
    if (t < 1) { let s = 0, term = 1; for (let k = 1; k < 60; k++) { term *= -t / k; s += -term / k; } return -GAMMA - Math.log(t) + s; }
    // continued fraction (Lentz)
    let b = t + 1, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 300; i++) { const an = -i * i; b += 2; d = 1 / (an * d + b); c = b + an / c; const del = c * d; h *= del; if (Math.abs(del - 1) < 1e-16) break; }
    return h * Math.exp(-t);
  }
  function inner(t) { return t < 1e-8 ? t : GAMMA + Math.log(t) + E1(t); }
  function renyi() {
    // integrand exp(-2 I(t)) ~ e^{-2 gamma} / t^2 for large t: integrate to T numerically, add the tail analytically.
    const f = t => Math.exp(-2 * inner(t));
    const T = 400, n = 400000; let s = 0;
    for (let k = 0; k < n; k++) {   // Simpson on [0, T] with a substitution that crowds points near 0
      const a = T * (k / n) ** 2, b = T * ((k + 1) / n) ** 2, m = (a + b) / 2;
      s += (b - a) / 6 * (f(a) + 4 * f(m) + f(b));
    }
    // tail: exp(-2(gamma + ln t + E1)) ≈ e^{-2 gamma} / t^2 (E1(t) is negligible past 400)
    return s + Math.exp(-2 * GAMMA) / T;
  }
  // M(x) by discretising Rényi's equation (trapezoid on a grid of step h) — a third route, independent of the integral.
  function expectedCars(X, h = 1e-3) {
    const n = Math.round(X / h), M = new Float64Array(n + 1), cum = new Float64Array(n + 1);   // cum[k] = ∫_0^{kh} M
    const one = Math.round(1 / h);
    for (let k = 1; k <= n; k++) {
      if (k >= one) { const j = k - one, x = k * h; M[k] = j === 0 ? 1 : 1 + (2 / (x - 1)) * cum[j]; }
      cum[k] = cum[k - 1] + h * (M[k - 1] + M[k]) / 2;
    }
    return M;
  }
  const api = { rng, park, count, E1, inner, renyi, expectedCars };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Parking = api;
})(typeof window !== 'undefined' ? window : globalThis);
