// Mandelbrot bulbs on the main cardioid. Complex numbers as [re, im].
// Main cardioid boundary: c(θ) = e^{iθ}/2 − e^{2iθ}/4. At θ = 2πp/q (p/q in lowest terms)
// a bulb of period q is attached. Its centre is the root of f_c^q(0) = 0 near there.
(function (root) {
  'use strict';
  const mul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const div = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const abs = a => Math.hypot(a[0], a[1]);
  const gcd = (a, b) => b ? gcd(b, a % b) : a;

  function cardioid(t) {
    return [Math.cos(t) / 2 - Math.cos(2 * t) / 4, Math.sin(t) / 2 - Math.sin(2 * t) / 4];
  }

  // Newton on g(c) = f_c^q(0), with g' from the recurrence z' ← 2 z z' + 1.
  function centre(q, c0, iters) {
    let c = c0.slice();
    for (let k = 0; k < (iters || 60); k++) {
      let z = [0, 0], dz = [0, 0];
      for (let j = 0; j < q; j++) { dz = add(mul([2 * z[0], 2 * z[1]], dz), [1, 0]); z = add(mul(z, z), c); }
      const step = div(z, dz);
      c = sub(c, step);
      if (abs(step) < 1e-15) break;
    }
    return c;
  }

  // Exact period of the attracting cycle at c: smallest p with f^p(0) = 0 (centre) or,
  // generally, the period the orbit settles into.
  function period(c, maxP) {
    let z = [0, 0];
    for (let k = 0; k < 20000; k++) z = add(mul(z, z), c);           // settle on the cycle
    const z0 = z.slice();
    for (let p = 1; p <= (maxP || 200); p++) { z = add(mul(z, z), c); if (abs(sub(z, z0)) < 1e-9) return p; }
    return Infinity;
  }

  // The p/q bulb: centre near the attachment point pushed slightly outward.
  function bulb(p, q) {
    const t = 2 * Math.PI * p / q, a = cardioid(t);
    // outward normal ~ direction from the cardioid's cusp-free interior point (−0.0, 0) region:
    // nudge along (a − centre-of-cardioid-ish) by an estimate of the radius sin(πp/q)/q².
    const r = Math.sin(Math.PI * p / q) / (q * q);
    const n = [a[0] - 0.0, a[1]], m = abs(n) || 1;
    const guess = [a[0] + n[0] / m * r, a[1] + n[1] / m * r];
    return { p, q, attach: a, centre: centre(q, guess), approxRadius: r };
  }

  // Radius of a bulb (it's close to a disc): distance from centre to the attachment point.
  function radius(b) { return abs(sub(b.centre, b.attach)); }

  function escape(c, maxIt) {
    let x = 0, y = 0, k = 0;
    for (; k < maxIt && x * x + y * y <= 4; k++) { const t = x * x - y * y + c[0]; y = 2 * x * y + c[1]; x = t; }
    return k;
  }

  const api = { cardioid, centre, period, bulb, radius, escape, gcd };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Bulbs = api;
})(typeof window !== 'undefined' ? window : globalThis);
