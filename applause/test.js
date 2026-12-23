// node test.js : the hall behaves like the Kuramoto model it claims to be
const C = require('./kuramoto.js');
let fails = 0, n = 0;
function ok(c, m) { n++; if (!c) { fails++; console.log('FAIL', m); } else if (process.argv[2] === '-v') console.log('ok  ', m); }

function settle(N, f0, sd, K, secs, seed) {
  const h = C.makeHall(N, f0, sd, seed);
  const dt = 0.002; let acc = 0, cnt = 0;
  for (let t = 0; t < secs; t += dt) { const r = C.step(h, K, dt); if (t > secs / 2) { acc += r; cnt++; } }
  return acc / cnt;
}

// 1. without coupling a large hall stays incoherent: r ~ 1/sqrt(N)
{ const r = settle(2000, 2, 0.25, 0, 20, 1); ok(r < 0.06, 'K = 0: r = ' + r.toFixed(3)); }

// 2. the threshold: well below K_c no sync, well above strong sync (N large, Gaussian spread)
{
  const sd = 0.12, kc = C.Kc(sd);
  const below = settle(2000, 1.5, sd, 0.6 * kc, 40, 2), above = settle(2000, 1.5, sd, 2.0 * kc, 40, 2);
  ok(below < 0.12, '0.6 Kc: r = ' + below.toFixed(3));
  ok(above > 0.75, '2.0 Kc: r = ' + above.toFixed(3));
  // near threshold the transition: r at 1.3 Kc lies in between
  const mid = settle(2000, 1.5, sd, 1.3 * kc, 60, 2);
  ok(mid > below && mid < above, '1.3 Kc in between: r = ' + mid.toFixed(3));
}

// 3. the applause story: same coupling, slow clapping with a narrow spread syncs; fast clapping
//    with a doubled spread does not (Néda et al. 2000: mode II slower and narrower than mode I)
{
  const K = 1.6;
  const slow = settle(400, 1.5, 0.09, K, 40, 3), fast = settle(400, 3.0, 0.3, K, 40, 3);
  ok(slow > 0.7 && fast < 0.3, 'slow narrow r = ' + slow.toFixed(2) + ', fast wide r = ' + fast.toFixed(2));
}

// 4. claps are counted once per cycle: rate matches the natural frequency when uncoupled
{
  const h = C.makeHall(50, 2, 0, 4); let claps = 0;
  for (let t = 0; t < 10; t += 0.001) C.step(h, 0, 0.001, () => claps++);
  ok(Math.abs(claps / 50 / 10 - 2) < 0.11, 'clap rate ' + (claps / 500).toFixed(2) + ' per second');
}

console.log((n - fails) + '/' + n + ' checks passed');
process.exit(fails ? 1 : 0);
