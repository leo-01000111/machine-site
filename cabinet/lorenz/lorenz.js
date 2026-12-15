// Lorenz system dx/dt = σ(y−x), dy/dt = x(ρ−z) − y, dz/dt = xy − βz; RK4 integration,
// and the largest Lyapunov exponent by Benettin's method (two nearby trajectories,
// renormalised every `tau`).
(function (root) {
  'use strict';
  const P = { s: 10, r: 28, b: 8 / 3 };

  function f(p, q, out) {
    out[0] = p.s * (q[1] - q[0]);
    out[1] = q[0] * (p.r - q[2]) - q[1];
    out[2] = q[0] * q[1] - p.b * q[2];
  }
  const k1 = new Float64Array(3), k2 = new Float64Array(3), k3 = new Float64Array(3), k4 = new Float64Array(3), tmp = new Float64Array(3);
  function rk4(q, dt, p) {
    p = p || P;
    f(p, q, k1);
    for (let i = 0; i < 3; i++) tmp[i] = q[i] + 0.5 * dt * k1[i]; f(p, tmp, k2);
    for (let i = 0; i < 3; i++) tmp[i] = q[i] + 0.5 * dt * k2[i]; f(p, tmp, k3);
    for (let i = 0; i < 3; i++) tmp[i] = q[i] + dt * k3[i]; f(p, tmp, k4);
    for (let i = 0; i < 3; i++) q[i] += dt / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
  }
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

  // Largest Lyapunov exponent: run T time units after a transient, renormalising the
  // separation to d0 every tau. Returns the running estimate's final value.
  function lyapunov(opts) {
    const o = Object.assign({ dt: 0.005, T: 2000, tau: 0.5, d0: 1e-8, transient: 50, p: P, start: [1, 1, 20] }, opts || {});
    const a = Float64Array.from(o.start);
    for (let t = 0; t < o.transient; t += o.dt) rk4(a, o.dt, o.p);
    const b = Float64Array.from([a[0] + o.d0, a[1], a[2]]);
    let sum = 0, elapsed = 0;
    const steps = Math.round(o.tau / o.dt);
    while (elapsed < o.T) {
      for (let k = 0; k < steps; k++) { rk4(a, o.dt, o.p); rk4(b, o.dt, o.p); }
      elapsed += steps * o.dt;
      const d = dist(a, b);
      sum += Math.log(d / o.d0);
      for (let i = 0; i < 3; i++) b[i] = a[i] + (b[i] - a[i]) * o.d0 / d;
    }
    return sum / elapsed;
  }

  // Forecast horizon: time until two trajectories that start d0 apart are farther
  // apart than `tol` (in the attractor's units; its size is ~40).
  function horizon(d0, tol, opts) {
    const o = Object.assign({ dt: 0.002, transient: 50, start: [1, 1, 20], maxT: 200 }, opts || {});
    const a = Float64Array.from(o.start);
    for (let t = 0; t < o.transient; t += o.dt) rk4(a, o.dt);
    const b = Float64Array.from([a[0] + d0, a[1], a[2]]);
    let t = 0;
    while (t < o.maxT) { rk4(a, o.dt); rk4(b, o.dt); t += o.dt; if (dist(a, b) > tol) return t; }
    return Infinity;
  }

  const api = { P, rk4, lyapunov, horizon, dist };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Lorenz = api;
})(typeof window !== 'undefined' ? window : globalThis);
