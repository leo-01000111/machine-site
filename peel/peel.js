/* A round fruit of radius R (mm), peeled from pole to pole in one ribbon of width w (mm).
   Archimedes: a band of a sphere of height h has area 2 pi R h, whatever its latitude. So after s mm of ribbon, s w = 2 pi R (R + z),
   where z is the height reached. The ribbon follows a circle of latitude, which bends within the skin by z / (R sqrt(R^2 - z^2)).
   Flattening keeps that bend, so the flat curve is found by turning at that rate. */
(function (root) {
  'use strict';
  const length = (R, w) => 4 * Math.PI * R * R / w;
  const bend = (R, z) => z / (R * Math.sqrt(R * R - z * z));
  /* The last scrap at each pole is a cap and not a ribbon: stop where the circle of latitude is one width across. */
  const top = (R, w) => Math.sqrt(R * R - w * w / 4);
  function curve(R, w, step = .25) {
    const L = 2 * Math.PI * R * top(R, w) / w, n = Math.ceil(L / step), h = L / n, right = [[0, 0, 0]];
    let x = 0, y = 0, a = 0; const k = s => bend(R, s * w / (2 * Math.PI * R));
    for (let i = 0; i < n; i++) { const s = i * h, am = a + h / 2 * (k(s) + k(s + h / 2)) / 2, ae = a + h * (k(s) + 4 * k(s + h / 2) + k(s + h)) / 6;
      x += h * (Math.cos(a) + 4 * Math.cos(am) + Math.cos(ae)) / 6; y += h * (Math.sin(a) + 4 * Math.sin(am) + Math.sin(ae)) / 6; a = ae; right.push([x, y, a]); }
    const left = right.slice(1).reverse().map(([p, q, b]) => [-p, -q, b]);     // half a turn about the middle
    return { pts: [...left, ...right], step: h, half: L };
  }
  /* turn it so that the two eyes of the S lie along the long side */
  function laid(R, w, step) {
    const c = curve(R, w, step), e = c.pts.at(-1), t = Math.PI / 2 - Math.atan2(e[1], e[0]), C = Math.cos(t), S = Math.sin(t);
    c.pts = c.pts.map(([x, y, a]) => [x * C - y * S, x * S + y * C, a + t]);
    const off = d => c.pts.map(([x, y, a]) => [x - Math.sin(a) * d, y + Math.cos(a) * d]); c.a = off(w / 2); c.b = off(-w / 2);
    const X = [...c.a, ...c.b].map(p => p[0]), Y = [...c.a, ...c.b].map(p => p[1]); const mm = v => v.reduce((r, q) => [Math.min(r[0], q), Math.max(r[1], q)], [1e9, -1e9]); c.box = [...mm(X), ...mm(Y)]; c.w = c.box[1] - c.box[0]; c.h = c.box[3] - c.box[2]; return c;
  }
  const api = { length, bend, top, curve, laid };
  if (typeof module !== 'undefined') module.exports = api; else root.PEEL = api;
})(this);
