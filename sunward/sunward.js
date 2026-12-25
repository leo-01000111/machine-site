/* Toward the sun: the walk itself. The same rules as walk.py, for the page and for Node.
   5 km/h while the sun is up, rest while it isn't. The sea stops you until the sun has moved. */
'use strict';
(function (root) {
  const R = Math.PI / 180, D0 = 9861.5, YEAR = 365.2425, PER = 96, KMH = 5, KM = 6371;
  const ANG = KMH * 24 / PER / KM, H0 = Math.sin(-0.833 * R);
  const W = 14400, H = 7200;

  function unpack(b64) {                 // alternating sea and land run lengths, 7 bits a byte, starting with sea
    const s = atob(b64), land = new Uint8Array(W * H / 8); let at = 0, v = 0, sh = 0, on = 0;
    const fill = (p, q) => {             // set the bits p..q-1
      while (p < q && p & 7) { land[p >> 3] |= 1 << (p & 7); p++; }
      const e = q & ~7; if (e > p) { land.fill(255, p >> 3, e >> 3); p = e; }
      while (p < q) { land[p >> 3] |= 1 << (p & 7); p++; }
    };
    for (let i = 0; i < s.length; i++) {
      const b = s.charCodeAt(i); v += (b & 127) * 2 ** sh;
      if (b & 128) { sh += 7; continue; }
      if (on) fill(at, at + v);
      at += v; on ^= 1; v = 0; sh = 0;
    }
    if (on) fill(at, W * H);
    return land;
  }

  const S = new Float64Array(3);
  function sun(d) {                      // days since 2027-01-01 00:00 UTC; unit vector in earth-fixed axes, in S
    const n = d + D0, g = ((357.528 + 0.9856003 * n) % 360) * R, L = (280.460 + 0.9856474 * n) % 360;
    const lam = (L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) * R, e = (23.439 - 0.0000004 * n) * R;
    const x = Math.cos(lam), y = Math.cos(e) * Math.sin(lam), z = Math.sin(e) * Math.sin(lam);
    const th = ((280.46062 + 360.98564737 * n) % 360) * R, c = Math.cos(th), s = Math.sin(th);
    S[0] = c * x + s * y; S[1] = -s * x + c * y; S[2] = z; return S;
  }
  const decl = d => Math.asin(sun(d)[2]) / R;

  function isLand(land, x, y, z) {
    if (!land) return true;              // no map: a planet without a sea
    const la = Math.asin(Math.max(-1, Math.min(1, z))) / R, lo = Math.atan2(y, x) / R;
    const r = Math.floor((90 - la) / 180 * H), c = Math.floor((lo + 180) / 360 * W);
    const j = Math.min(r, H - 1) * W + (c % W); return (land[j >> 3] >> (j & 7) & 1) === 1;
  }
  const landAt = (land, la, lo) => { const p = vec(la, lo); return isLand(land, p[0], p[1], p[2]); };
  const vec = (la, lo) => [Math.cos(la * R) * Math.cos(lo * R), Math.cos(la * R) * Math.sin(lo * R), Math.sin(la * R)];

  function step(land, P, i, s) {         // P: Float64Array of xyz. 0 night, 1 walked, 2 waiting at the sea
    const a = P[i], b = P[i + 1], c = P[i + 2], d = a * s[0] + b * s[1] + c * s[2];
    if (d < H0) return 0;
    const tx = s[0] - d * a, ty = s[1] - d * b, tz = s[2] - d * c, m = Math.sqrt(tx * tx + ty * ty + tz * tz);
    if (m === 0) return 1;
    const k = m < ANG ? 1 : ANG / m;     // the sun is overhead: stand under it
    let x = a + k * tx, y = b + k * ty, z = c + k * tz; const q = 1 / Math.sqrt(x * x + y * y + z * z); x *= q; y *= q; z *= q;
    if (!isLand(land, x, y, z)) return 2;
    P[i] = x; P[i + 1] = y; P[i + 2] = z; return 1;
  }
  function crowd(las, los) { const P = new Float64Array(las.length * 3); for (let i = 0; i < las.length; i++) P.set(vec(las[i], los[i]), 3 * i); return P; }
  function day(land, P, d, each) {       // everybody through day number d
    for (let k = 0; k < PER; k++) { const s = sun(d + (k + 0.5) / PER); for (let i = 0; i < P.length; i += 3) { const r = step(land, P, i, s); if (each) each(i / 3, r); } }
  }
  const lat = (P, i) => Math.asin(P[3 * i + 2]) / R, lon = (P, i) => Math.atan2(P[3 * i + 1], P[3 * i]) / R;
  const dist = (a, b, c, d) => { const p = vec(a, b), q = vec(c, d); return KM * 2 * Math.asin(Math.min(1, Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) / 2)); };

  const api = { unpack, sun, decl, step, crowd, day, lat, lon, landAt, dist, vec, YEAR, PER, KMH, W, H, R, STEPKM: ANG * KM };
  if (typeof module !== 'undefined') module.exports = api; else root.SUNWARD = api;
})(typeof window !== 'undefined' ? window : globalThis);
