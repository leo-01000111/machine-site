// Discrete parking: cars of k cells on a street of n cells, each new car on a uniformly random free run of k
// cells, until none is left. Browser + Node.
// Dimers (k = 2, Flory 1939): jammed coverage → 1 − e^{−2}.
// General k (as I understand the classical result): θ_k = k ∫_0^1 exp(−2 Σ_{j=1}^{k−1} (1 − y^j)/j) dy.
// test_kmers.js checks the k = 2 case against 1 − e^{−2} and the formula against simulation, and that θ_k → Rényi's c.
(function (root) {
  'use strict';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  // Recursive split again: a free run of m cells gets its car at a uniform start among the m − k + 1 positions.
  function park(n, k, rand) {
    let cars = 0; const stack = [n];
    while (stack.length) {
      const m = stack.pop(); if (m < k) continue;
      const s = Math.floor(rand() * (m - k + 1)); cars++;
      stack.push(s, m - k - s);
    }
    return cars * k / n;
  }
  function theta(k, n = 200000) {   // Simpson on [0, 1]
    const f = y => { let s = 0, p = 1; for (let j = 1; j < k; j++) { p *= y; s += (1 - p) / j; } return Math.exp(-2 * s); };
    let acc = 0; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n; acc += (b - a) / 6 * (f(a) + 4 * f((a + b) / 2) + f(b)); }
    return k * acc;
  }
  const api = { rng, park, theta };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Kmers = api;
})(typeof window !== 'undefined' ? window : globalThis);
