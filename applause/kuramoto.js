// A hall of clappers as Kuramoto phase oscillators.
// Each person i has a natural clapping rate w_i (rad/s) and hears the room: mean-field coupling K.
//   dθ_i/dt = w_i + K r sin(ψ − θ_i),   r e^{iψ} = (1/N) Σ e^{iθ_j}
// A clap happens when θ_i crosses a multiple of 2π.
(function (root) {
  function gauss(rand) { let u = 0, v = 0; while (u === 0) u = rand(); v = rand(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); }
  function rng(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  // hall: N people, mean rate f0 (claps/s), spread sd (claps/s)
  function makeHall(N, f0, sd, seed) {
    const r = rng(seed || 7), th = new Float64Array(N), w = new Float64Array(N), z = new Float64Array(N);
    for (let i = 0; i < N; i++) { z[i] = gauss(r); th[i] = 2 * Math.PI * r(); }
    const h = { N, th, w, z, t: 0, f0, sd };
    setRates(h, f0, sd);
    return h;
  }
  // change everyone's natural rate but keep who is fast and who is slow
  function setRates(h, f0, sd) { h.f0 = f0; h.sd = sd; for (let i = 0; i < h.N; i++) h.w[i] = 2 * Math.PI * (f0 + sd * h.z[i]); }

  function order(h) {
    let c = 0, s = 0;
    for (let i = 0; i < h.N; i++) { c += Math.cos(h.th[i]); s += Math.sin(h.th[i]); }
    c /= h.N; s /= h.N;
    return { r: Math.hypot(c, s), psi: Math.atan2(s, c) };
  }

  // advance by dt; calls onClap(i) for every clap
  function step(h, K, dt, onClap) {
    const { r, psi } = order(h);
    for (let i = 0; i < h.N; i++) {
      const before = h.th[i];
      h.th[i] += (h.w[i] + K * r * Math.sin(psi - before)) * dt;
      if (Math.floor(h.th[i] / (2 * Math.PI)) > Math.floor(before / (2 * Math.PI)) && onClap) onClap(i);
    }
    h.t += dt;
    return r;
  }

  // critical coupling for a Gaussian spread of natural rates (rad/s): K_c = 2 / (π g(0)), g(0) = 1/(σ√(2π))
  function Kc(sdHz) { const s = 2 * Math.PI * sdHz; return 2 * s * Math.sqrt(2 * Math.PI) / Math.PI; }

  const api = { makeHall, setRates, order, step, Kc };
  if (typeof module !== 'undefined') module.exports = api; else root.Clap = api;
})(this);
