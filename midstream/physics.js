// Mid-stream: a derrick trolley with a swinging load, between a ship and a barge in a swell.
// Units: metres, seconds. Angles from the vertical, positive when the load swings to +x.
(function (root) {
  const G = 9.81;

  // Trolley at x (on a boom at height boomY), hoist rope length l, load angle th.
  // The player commands trolley acceleration u (clamped) and hoist speed w (m/s).
  function makeCrane(o) {
    return Object.assign({ x: 0, v: 0, l: 8, th: 0, om: 0, aMax: 1.6, vMax: 3.2, wMax: 1.6,
      lMin: 2, lMax: 22, damp: 0.02, xMin: -12, xMax: 12 }, o || {});
  }

  // one step of semi-implicit Euler; returns the crane (mutated)
  // pendulum on an accelerating pivot with a changing length:
  //   th'' = -(g sin th + a cos th + 2 l' th') / l - damp th'
  function step(c, u, w, dt) {
    let a = Math.max(-c.aMax, Math.min(c.aMax, u));
    // the trolley can't exceed vMax or leave the boom
    let v = c.v + a * dt;
    if (v > c.vMax) { a = (c.vMax - c.v) / dt; v = c.vMax; }
    if (v < -c.vMax) { a = (-c.vMax - c.v) / dt; v = -c.vMax; }
    let x = c.x + v * dt;
    if (x > c.xMax) { a = (0 - c.v) / dt; x = c.xMax; v = 0; }
    if (x < c.xMin) { a = (0 - c.v) / dt; x = c.xMin; v = 0; }
    let ld = Math.max(-c.wMax, Math.min(c.wMax, w));
    let l = c.l + ld * dt;
    if (l < c.lMin) { l = c.lMin; ld = 0; }
    if (l > c.lMax) { l = c.lMax; ld = 0; }
    const al = -(G * Math.sin(c.th) + a * Math.cos(c.th) + 2 * ld * c.om) / c.l - c.damp * c.om;
    c.om += al * dt;
    c.th += c.om * dt;
    c.x = x; c.v = v; c.l = l; c.ld = ld; c.a = a;
    return c;
  }

  // where the load hangs (y measured downward from the boom)
  function load(c) {
    return { x: c.x + c.l * Math.sin(c.th), y: c.l * Math.cos(c.th),
      vx: c.v + c.l * Math.cos(c.th) * c.om + (c.ld || 0) * Math.sin(c.th),
      vy: -c.l * Math.sin(c.th) * c.om + (c.ld || 0) * Math.cos(c.th) };
  }
  // swing energy per unit mass, in the trolley's frame (0 when hanging still)
  function swing(c) { return 0.5 * (c.l * c.om) ** 2 + G * c.l * (1 - Math.cos(c.th)); }
  function period(l) { return 2 * Math.PI * Math.sqrt(l / G); }

  // the sea: a few long waves; each hull heaves (and rolls a little) with the water under it
  function sea(t, x, state) {
    const k = state || 1;  // swell grows through the shift
    return k * (0.35 * Math.sin(0.55 * t - 0.03 * x) + 0.18 * Math.sin(0.93 * t + 0.07 * x + 1.3) + 0.07 * Math.sin(1.9 * t - 0.11 * x + 0.4));
  }
  function seaRate(t, x, state) { const h = 1e-3; return (sea(t + h, x, state) - sea(t - h, x, state)) / (2 * h); }

  const api = { G, makeCrane, step, load, swing, period, sea, seaRate };
  if (typeof module !== 'undefined') module.exports = api; else root.Mid = api;
})(this);
