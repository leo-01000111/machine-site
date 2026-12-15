// Buffon's needle: needles of length l dropped on lines spaced d apart (l ≤ d).
// P(cross) = 2l / (π d), so π ≈ 2 l n / (d h) after n drops with h crossings.
(function (root) {
  'use strict';

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  // One drop: centre distance to nearest line y ∈ [0, d/2], angle θ ∈ [0, π/2] (uniform).
  // Uses a rejection-sampled direction so that π is not used to simulate π.
  function drop(r, l, d) {
    let x, y;
    do { x = r(); y = r(); } while (x * x + y * y > 1 || x * x + y * y === 0);
    const sinT = y / Math.hypot(x, y);
    return r() * d / 2 <= (l / 2) * sinT;
  }

  function estimate(l, d, n, h) { return 2 * l * n / (d * h); }

  // Standard deviation of the estimate (delta method): π √((1−p)/(p n)), p = 2l/(πd).
  function sdTheory(l, d, n) { const p = 2 * l / (Math.PI * d); return Math.PI * Math.sqrt((1 - p) / (p * n)); }

  // log of the binomial pmf, exactly via log-gamma sums (n up to ~1e6)
  function logBinom(n, k, p) {
    let s = 0;
    for (let i = 1; i <= k; i++) s += Math.log((n - k + i) / i);
    return s + k * Math.log(p) + (n - k) * Math.log(1 - p);
  }

  const api = { rng, drop, estimate, sdTheory, logBinom };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Needle = api;
})(typeof window !== 'undefined' ? window : globalThis);
