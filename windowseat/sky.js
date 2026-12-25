/* The flight and the sky. Great circle, even speed; sun, moon and four planets to about half a degree (Standish's elements for the planets, the
   Astronomical Almanac's short formulas for the sun and the moon). Times are JavaScript milliseconds, UTC. */
'use strict';
(function (root) {
  const R = Math.PI / 180, KM = 6371, cos = Math.cos, sin = Math.sin, norm = a => ((a % 360) + 360) % 360;
  const vec = (la, lo) => [cos(la * R) * cos(lo * R), cos(la * R) * sin(lo * R), sin(la * R)], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const m = Math.hypot(...a); return a.map(v => v / m); };
  function route(a, b) {                   // a, b: [lat, lon]; at(km): where; to(lat, lon): km along and km to the left
    const A = vec(...a), B = vec(...b), N = unit(cross(A, B)), T = cross(N, A), len = Math.acos(Math.max(-1, Math.min(1, dot(A, B)))) * KM;
    const pt = (s, l = 0) => { const u = s / KM, v = l / KM, c = cos(v), p = [0, 1, 2].map(i => c * (cos(u) * A[i] + sin(u) * T[i]) + sin(v) * N[i]); return [Math.asin(p[2]) / R, Math.atan2(p[1], p[0]) / R]; };
    const head = s => { const [la, lo] = pt(s), [l2, o2] = pt(s + 5); return norm(Math.atan2(sin((o2 - lo) * R) * cos(l2 * R), cos(la * R) * sin(l2 * R) - sin(la * R) * cos(l2 * R) * cos((o2 - lo) * R)) / R); };
    const to = (la, lo) => { const p = vec(la, lo); return [Math.atan2(dot(p, T), dot(p, A)) * KM, Math.asin(Math.max(-1, Math.min(1, dot(p, N)))) * KM]; };
    return { A, T, N, len, at: pt, head, to };
  }
  const EL = {                             // a, e, I, L, perihelion, node, and what they change in a century
    venus: [.72333566, .00677672, 3.39467605, 181.9790995, 131.60246718, 76.67984255, .0000039, -.00004107, -.0007889, 58517.81538729, .00268329, -.27769418],
    earth: [1.00000261, .01671123, -.00001531, 100.46457166, 102.93768193, 0, .00000562, -.00004392, -.01294668, 35999.37244981, .32327364, 0],
    mars: [1.52371034, .0933941, 1.84969142, -4.55343205, -23.94362959, 49.55953891, .00001847, .00007882, -.00813131, 19140.30268499, .44441088, -.29257343],
    jupiter: [5.202887, .04838624, 1.30439695, 34.39644051, 14.72847983, 100.47390909, -.00011607, -.00013253, -.00183714, 3034.74612775, .21252668, .20469106],
    saturn: [9.53667594, .05386179, 2.48599187, 49.95424423, 92.59887831, 113.66242448, -.0012506, -.00050991, .00193609, 1222.49362201, -.41897216, -.28867794] };
  function helio(n, T) { const e = EL[n], v = i => e[i] + e[i + 6] * T, a = v(0), ec = v(1), M = norm(v(3) - v(4)) * R; let E = M; for (let i = 0; i < 9; i++) E -= (E - ec * sin(E) - M) / (1 - ec * cos(E)); const x = a * (cos(E) - ec), y = a * Math.sqrt(1 - ec * ec) * sin(E), w = (v(4) - v(5)) * R, O = v(5) * R, I = v(2) * R; return [(cos(w) * cos(O) - sin(w) * sin(O) * cos(I)) * x + (-sin(w) * cos(O) - cos(w) * sin(O) * cos(I)) * y, (cos(w) * sin(O) + sin(w) * cos(O) * cos(I)) * x + (-sin(w) * sin(O) + cos(w) * cos(O) * cos(I)) * y, sin(w) * sin(I) * x + cos(w) * sin(I) * y]; }
  function ecl(body, ms) {                 // ecliptic direction, a unit vector
    const d = ms / 864e5 - 10957.5, T = d / 36525, s = a => sin(a * R);
    if (body === 'sun') { const g = 357.528 + .9856003 * d; return vec(0, 280.46 + .9856474 * d + 1.915 * s(g) + .02 * s(2 * g)); }
    if (body === 'moon') return vec(5.13 * s(93.3 + 483202.02 * T) + .28 * s(228.2 + 960400.89 * T) - .28 * s(318.3 + 6003.15 * T) - .17 * s(217.6 - 407332.21 * T), 218.32 + 481267.881 * T + 6.29 * s(135 + 477198.87 * T) - 1.27 * s(259.3 - 413335.36 * T) + .66 * s(235.7 + 890534.22 * T) + .21 * s(269.9 + 954397.74 * T) - .19 * s(357.5 + 35999.05 * T) - .11 * s(186.5 + 966404.03 * T));
    const p = helio(body, T), e = helio('earth', T), q = unit([p[0] - e[0], p[1] - e[1], p[2] - e[2]]), pr = 1.397 * T * R; return [q[0] * cos(pr) - q[1] * sin(pr), q[0] * sin(pr) + q[1] * cos(pr), q[2]];      // to the equinox of the day
  }
  function look(body, ms, la, lo) {        // altitude and azimuth
    const d = ms / 864e5 - 10957.5, q = ecl(body, ms), e = (23.439 - 4e-7 * d) * R, x = q[0], y = cos(e) * q[1] - sin(e) * q[2], z = sin(e) * q[1] + cos(e) * q[2], ra = Math.atan2(y, x), de = Math.asin(z), h = (280.46062 + 360.98564737 * d + lo) * R - ra;
    let al = Math.asin(sin(la * R) * sin(de) + cos(la * R) * cos(de) * cos(h)) / R; const az = norm(Math.atan2(-sin(h) * cos(de), cos(la * R) * sin(de) - sin(la * R) * cos(de) * cos(h)) / R); if (body === 'moon') al -= .95 * cos(al * R); return [al, az];
  }
  const apart = (body, ms) => Math.acos(Math.max(-1, Math.min(1, dot(ecl('sun', ms), ecl(body, ms))))) / R;      // degrees from the sun
  const lit = ms => (1 - dot(ecl('sun', ms), ecl('moon', ms))) / 2;
  const DIP = 3.4;                         // from 11 km the horizon lies this much lower
  function flight(a, b, start, speed = 830) {
    const r = route(a, b), air = r.len / speed * 60 + 22, n = Math.ceil(air), S = []; for (let m = 0; m <= n; m++) { const s = r.len * Math.min(1, m / air), [la, lo] = r.at(s), hd = r.head(Math.min(s, r.len - 6)), ms = start + m * 6e4, f = {}; for (const c of ['sun', 'moon', 'venus', 'mars', 'jupiter', 'saturn']) { const [al, az] = look(c, ms, la, lo); f[c] = [al, ((az - hd + 540) % 360) - 180]; } S.push({ m, s, la, lo, hd, ms, ...f }); }
    return { route: r, air, steps: S };
  }
  // the offset of a time zone at a moment, in minutes, and the moment at which clocks there show a given time
  const zone = (tz, ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' }).formatToParts(new Date(ms)).map(x => [x.type, +x.value])); return Math.round((Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute) - Math.floor(ms / 6e4) * 6e4) / 6e4); };
  const local = (tz, y, mo, d, h, mi) => { const u = Date.UTC(y, mo - 1, d, h, mi); let t = u - zone(tz, u) * 6e4; return u - zone(tz, t) * 6e4; };
  const api = { route, look, lit, apart, flight, zone, local, DIP, vec, R, KM };
  if (typeof module !== 'undefined') module.exports = api; else root.SKY = api;
})(typeof window !== 'undefined' ? window : globalThis);
