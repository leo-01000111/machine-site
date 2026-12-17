// Exhibit 16: exact samples of the 2D Ising model by coupling from the past (Propp & Wilson 1996). Browser + Node.
// L x L torus, spins +-1, energy E = -sum over the 2N nearest-neighbour bonds of s_i s_j, weight exp(-beta E).
// Heat-bath update of site i with local field h (sum of 4 neighbours): s_i = +1 iff u < 1 / (1 + exp(-2 beta h)).
// Monotone: more + neighbours never makes + less likely. CFTP runs the all-+ and all-- states from sweep -T to 0 with
// the same u's; if they agree at time 0, that state is an exact sample. Randomness is a hash of (seed, sweep, site),
// so going further back in time needs no storage.
(function (root) {
  'use strict';
  function hash(a, b, c) {   // 32-bit mix of three integers -> uniform in [0, 1)
    let h = (a * 0x9E3779B1) ^ (b * 0x85EBCA77) ^ (c * 0xC2B2AE3D);
    h = Math.imul(h ^ (h >>> 16), 0x7FEB352D); h = Math.imul(h ^ (h >>> 15), 0x846CA68B); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function sweep(s, L, beta, seed, t) {
    const N = L * L;
    for (let i = 0; i < N; i++) {
      const r = (i / L) | 0, c = i - r * L;
      const h = s[((r + 1) % L) * L + c] + s[((r + L - 1) % L) * L + c] + s[r * L + (c + 1) % L] + s[r * L + (c + L - 1) % L];
      s[i] = hash(seed, t, i) < 1 / (1 + Math.exp(-2 * beta * h)) ? 1 : -1;
    }
  }
  // Exact sample; returns {s, T} with T the number of sweeps it had to start back.
  function cftp(L, beta, seed, maxT = 1 << 16) {
    const N = L * L;
    for (let T = 1; T <= maxT; T *= 2) {
      const top = new Int8Array(N).fill(1), bot = new Int8Array(N).fill(-1);
      for (let t = T; t >= 1; t--) { sweep(top, L, beta, seed, t); sweep(bot, L, beta, seed, t); }   // sweep t = time -t
      let same = true; for (let i = 0; i < N; i++) if (top[i] !== bot[i]) { same = false; break; }
      if (same) return { s: top, T };
    }
    return null;
  }
  function energy(s, L) {   // per site
    let e = 0;
    for (let r = 0; r < L; r++) for (let c = 0; c < L; c++) { const v = s[r * L + c]; e -= v * (s[((r + 1) % L) * L + c] + s[r * L + (c + 1) % L]); }
    return e / (L * L);
  }
  const magnetisation = s => s.reduce((a, b) => a + b, 0) / s.length;
  // Onsager's internal energy per site on the infinite lattice (J = 1).
  function agm(a, b) { for (let k = 0; k < 60; k++) { const a1 = (a + b) / 2, b1 = Math.sqrt(a * b); a = a1; b = b1; if (Math.abs(a - b) < 1e-16) break; } return a; }
  function onsagerEnergy(beta) {
    const k = 2 * Math.sinh(2 * beta) / Math.cosh(2 * beta) ** 2;
    const K = Math.PI / (2 * agm(1, Math.sqrt(Math.max(0, 1 - k * k))));
    const t = Math.tanh(2 * beta);
    return -(1 / Math.tanh(2 * beta)) * (1 + (2 / Math.PI) * (2 * t * t - 1) * K);
  }
  const BETA_C = Math.log(1 + Math.SQRT2) / 2;
  const api = { hash, sweep, cftp, energy, magnetisation, onsagerEnergy, BETA_C };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Ising = api;
})(typeof window !== 'undefined' ? window : globalThis);
