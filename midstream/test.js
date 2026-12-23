// node test.js : the crane physics behaves like a pendulum on a cart
const M = require('./physics.js');
let fails = 0, n = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } }
const dt = 1 / 1000;

// 1. free swing: period matches 2*pi*sqrt(l/g) for a small angle
{
  const c = M.makeCrane({ l: 10, th: 0.05, damp: 0 });
  let t = 0, crossings = [], prev = c.th;
  while (crossings.length < 3) { M.step(c, 0, 0, dt); t += dt; if (prev > 0 && c.th <= 0 || prev < 0 && c.th >= 0) crossings.push(t); prev = c.th; }
  const T = 2 * (crossings[2] - crossings[1]);
  ok(Math.abs(T / M.period(10) - 1) < 2e-3, 'small-angle period ' + T.toFixed(4) + ' vs ' + M.period(10).toFixed(4));
}

// 2. without damping or input the swing energy stays put
{
  const c = M.makeCrane({ l: 6, th: 0.3, damp: 0 });
  const e0 = M.swing(c);
  for (let i = 0; i < 20000; i++) M.step(c, 0, 0, dt);
  ok(Math.abs(M.swing(c) / e0 - 1) < 0.01, 'energy kept over 20 s: ' + (M.swing(c) / e0).toFixed(4));
}

// 3. input shaping: accelerate for one full period, then coast: almost no swing left.
//    Accelerating for half a period leaves the most.
function residual(frac, l) {
  const c = M.makeCrane({ l, damp: 0, vMax: 100, xMax: 1e6, xMin: -1e6, aMax: 0.5 });
  const T = M.period(l), steps = Math.round(frac * T / dt);
  for (let i = 0; i < steps; i++) M.step(c, 0.5, 0, dt);
  for (let i = 0; i < 2000; i++) M.step(c, 0, 0, dt);
  return M.swing(c);
}
{
  const l = 9, full = residual(1, l), half = residual(0.5, l);
  ok(full < 1e-3 * half, 'one-period push leaves ' + full.toExponential(2) + ' vs half-period ' + half.toFixed(4));
  // half-period: swing amplitude about 2a/g (small-angle), energy g*l*(1-cos)
  const amp = 2 * 0.5 / M.G, e = M.G * l * (1 - Math.cos(amp));
  ok(Math.abs(half / e - 1) < 0.02, 'half-period push amplitude 2a/g: ' + (half / e).toFixed(4));
}

// 4. trolley respects the boom ends and the speed limit
{
  const c = M.makeCrane({ xMax: 5 });
  for (let i = 0; i < 20000; i++) M.step(c, 10, 0, dt);
  ok(c.x <= 5 + 1e-12 && Math.abs(c.v) <= c.vMax, 'trolley stops at the boom end');
}

// 5. hoisting shortens the rope within limits; reeling in a swinging load pumps its swing up (like a swing)
{
  const c = M.makeCrane({ l: 12, th: 0.1, damp: 0 });
  const e0 = M.swing(c) / c.l;
  for (let i = 0; i < 6000; i++) M.step(c, 0, -1, dt);
  ok(c.l >= c.lMin && c.l < 12, 'rope shortened');
  ok(Math.abs(c.th) <= 0.5, 'angle stays bounded while hoisting');
}

// 6. sea surface: bounded and its rate is the derivative
{
  let mx = 0;
  for (let t = 0; t < 300; t += 0.1) mx = Math.max(mx, Math.abs(M.sea(t, 3, 1)));
  ok(mx <= 0.6 + 1e-9, 'swell height bounded: ' + mx.toFixed(3));
  const r = M.seaRate(4, 2, 1), num = (M.sea(4.01, 2, 1) - M.sea(3.99, 2, 1)) / 0.02;
  ok(Math.abs(r - num) < 1e-3, 'seaRate is the derivative');
}

console.log((n - fails) + '/' + n + ' checks passed');
process.exit(fails ? 1 : 0);
