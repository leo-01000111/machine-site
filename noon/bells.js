/* The churches and the geometry. Coordinates as printed on their Wikipedia pages, December 2026. */
(function (root) {
  'use strict';
  const C = 340;                       // speed of sound, m/s
  const LAT0 = 51.515, LON0 = -0.09;   // the map's origin, near Moorgate
  const xy = (lat, lon) => [(lon - LON0) * 111320 * Math.cos(LAT0 * Math.PI / 180) * 1.0015, (lat - LAT0) * 111250];
  const PLACE = {
    danes: { short: "St Clement's", full: 'St Clement Danes', at: xy(51.513107, -0.113898) },
    eastcheap: { short: "St Clement's", full: 'St Clement Eastcheap', at: xy(51.511325, -0.0868917) },
    fields: { short: "St Martin's", full: 'St Martin-in-the-Fields', at: xy(51.50889, -0.12694) },
    orgar: { short: "St Martin's", full: 'St Martin Orgar', at: xy(51.5108278, -0.0875278) },
    bailey: { short: 'Old Bailey', full: 'St Sepulchre, Old Bailey', at: xy(51.5166861, -0.1023528) },
    shoreditch: { short: 'Shoreditch', full: "St Leonard's, Shoreditch", at: xy(51.52675, -0.0772) },
    stepney: { short: 'Stepney', full: "St Dunstan's, Stepney", at: xy(51.51694, -0.04167) },
    bow: { short: 'Bow', full: 'St Mary-le-Bow', at: xy(51.51389, -0.09361) },
  };
  const MAP = { x0: -3350, x1: 4150, y0: -2050, y1: 2150 };
  const six = (clement, martin) => [clement, martin, 'bailey', 'shoreditch', 'stepney', 'bow'].map(k => PLACE[k]);
  const dist = (p, b) => Math.hypot(p[0] - b.at[0], p[1] - b.at[1]);
  /* seconds after noon at which each bell reaches p; off = how late each clock is */
  const arrive = (p, bells, off) => bells.map((b, i) => dist(p, b) / C + (off ? off[i] : 0));
  const order = t => t.map((_, i) => i).sort((a, b) => t[a] - t[b]);
  /* how many neighbouring swaps separate an order from the rhyme */
  const swaps = o => { let n = 0; for (let i = 0; i < o.length; i++) for (let j = i + 1; j < o.length; j++) if (o[i] > o[j]) n++; return n; };
  const grid = (step, f) => { for (let x = MAP.x0; x <= MAP.x1; x += step) for (let y = MAP.y0; y <= MAP.y1; y += step) f([x, y]); };
  const ordersOnMap = (bells, step = 25) => { const s = new Set(); grid(step, p => s.add(order(arrive(p, bells)).join(''))); return s; };
  /* the place on the map with the fewest swaps; among those, the one where the bells are best separated */
  const nearest = (bells, step = 25) => {
    let best = null;
    grid(step, p => {
      const t = arrive(p, bells), o = order(t), n = swaps(o); let gap = 9; for (let k = 1; k < o.length; k++) gap = Math.min(gap, t[o[k]] - t[o[k - 1]]);
      if (!best || n < best.n || (n === best.n && gap > best.gap)) best = { p, n, gap, o };
    });
    return best;
  };
  /* How wrong must the clocks be? The smallest e such that, with every clock within e seconds of true, the rhyme can be heard
     somewhere on the map with `gap` seconds between bells. For a fixed place, e = max over pairs of (t_i - t_j + (j-i) gap) / 2. */
  const need = (t, gap) => { let e = 0; for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) e = Math.max(e, (t[i] - t[j] + (j - i) * gap) / 2); return e; };
  const cheat = (bells, gap, step = 25) => {
    let best = null;
    grid(step, p => { const e = need(arrive(p, bells), gap); if (!best || e < best.e) best = { p, e }; });
    const t = arrive(best.p, bells); let last = -1e9;
    best.off = t.map(ti => { const a = Math.max(ti - best.e, last + gap); last = a; return a - ti; });
    return best;
  };
  /* a straight walk from a to b: one row each time the order changes */
  const walk = (bells, a, b, step = 2) => {
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step), rows = []; let last = '';
    for (let k = 0; k <= n; k++) { const p = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n], o = order(arrive(p, bells)); if (o.join('') !== last) { rows.push({ p, o }); last = o.join(''); } }
    return rows;
  };
  const WALK = [[-3250, 620], [4050, 380]];
  /* The proof: three demands made by the last four lines. */
  const DEMANDS = [['bailey', 'shoreditch'], ['shoreditch', 'stepney'], ['stepney', 'bow']];
  const meets = p => DEMANDS.filter(([a, b]) => dist(p, PLACE[a]) < dist(p, PLACE[b])).length;
  const api = { C, xy, PLACE, MAP, six, dist, arrive, order, swaps, ordersOnMap, nearest, need, cheat, walk, WALK, DEMANDS, meets };
  if (typeof module !== 'undefined') module.exports = api; else root.BELLS = api;
})(this);
