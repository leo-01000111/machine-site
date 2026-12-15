// Geometric hat tiling by metatile substitution. My implementation of the construction
// in Craig Kaplan's hatviz (described to me in prose; github.com/isohedral/hatviz).
// A node is a metatile: { outline: [points], children: [{ T, node }] }, or a hat leaf:
// { hat: 'H' | 'H1' | 'T' | 'P' | 'F' } (H1 = the reflected hat).
// Transforms are [a, b, c, d, e, f]: x' = a x + b y + c, y' = d x + e y + f.
(function (root) {
  'use strict';
  const h = Math.sqrt(3) / 2;
  const pt = (x, y) => [x, y];
  const hexPt = (x, y) => [x + 0.5 * y, h * y];
  const ident = [1, 0, 0, 0, 1, 0];
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2],
                         A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]];
  const inv = T => { const det = T[0] * T[4] - T[1] * T[3];
    return [T[4] / det, -T[1] / det, (T[1] * T[5] - T[2] * T[4]) / det, -T[3] / det, T[0] / det, (T[2] * T[3] - T[0] * T[5]) / det]; };
  const trot = a => [Math.cos(a), -Math.sin(a), 0, Math.sin(a), Math.cos(a), 0];
  const ttrans = (x, y) => [1, 0, x, 0, 1, y];
  const rotAbout = (p, a) => mul(ttrans(p[0], p[1]), mul(trot(a), ttrans(-p[0], -p[1])));
  const tp = (M, P) => [M[0] * P[0] + M[1] * P[1] + M[2], M[3] * P[0] + M[4] * P[1] + M[5]];
  const add = (p, q) => [p[0] + q[0], p[1] + q[1]], sub = (p, q) => [p[0] - q[0], p[1] - q[1]];
  const matchSeg = (p, q) => [q[0] - p[0], p[1] - q[1], p[0], q[1] - p[1], q[0] - p[0], p[1]];
  const matchTwo = (p1, q1, p2, q2) => mul(matchSeg(p2, q2), inv(matchSeg(p1, q1)));
  function intersect(p1, q1, p2, q2) {
    const d = (q2[1] - p2[1]) * (q1[0] - p1[0]) - (q2[0] - p2[0]) * (q1[1] - p1[1]);
    const uA = ((q2[0] - p2[0]) * (p1[1] - p2[1]) - (q2[1] - p2[1]) * (p1[0] - p2[0])) / d;
    return [p1[0] + uA * (q1[0] - p1[0]), p1[1] + uA * (q1[1] - p1[1])];
  }

  const HAT = [[0, 0], [-1, -1], [0, -2], [2, -2], [2, -1], [4, -2], [5, -1], [4, 0], [3, 0], [2, 2], [0, 3], [0, 2], [-1, 2]].map(([x, y]) => hexPt(x, y));
  const leaf = k => ({ hat: k });

  function initial() {
    const Ho = [pt(0, 0), pt(4, 0), pt(4.5, h), pt(2.5, 5 * h), pt(1.5, 5 * h), pt(-0.5, h)];
    const To = [pt(0, 0), pt(3, 0), pt(1.5, 3 * h)];
    const Po = [pt(0, 0), pt(4, 0), pt(3, 2 * h), pt(-1, 2 * h)];
    const Fo = [pt(0, 0), pt(3, 0), pt(3.5, h), pt(3, 2 * h), pt(-1, 2 * h)];
    const H = { outline: Ho, children: [
      { T: matchTwo(HAT[5], HAT[7], Ho[5], Ho[0]), node: leaf('H') },
      { T: matchTwo(HAT[9], HAT[11], Ho[1], Ho[2]), node: leaf('H') },
      { T: matchTwo(HAT[5], HAT[7], Ho[3], Ho[4]), node: leaf('H') },
      { T: mul(ttrans(2.5, h), mul([-0.5, -h, 0, h, -0.5, 0], [0.5, 0, 0, 0, -0.5, 0])), node: leaf('H1') }] };
    const T = { outline: To, children: [{ T: [0.5, 0, 0.5, 0, 0.5, h], node: leaf('T') }] };
    const pc = [[0.5, 0, 1.5, 0, 0.5, h], mul(ttrans(0, 2 * h), mul([0.5, h, 0, -h, 0.5, 0], [0.5, 0, 0, 0, 0.5, 0]))];
    const P = { outline: Po, children: pc.map(T => ({ T, node: leaf('P') })) };
    const F = { outline: Fo, children: pc.map(T => ({ T, node: leaf('F') })) };
    return { H, T, P, F };
  }

  const RULES = [['H'], [0, 0, 'P', 2], [1, 0, 'H', 2], [2, 0, 'P', 2], [3, 0, 'H', 2], [4, 4, 'P', 2], [0, 4, 'F', 3], [2, 4, 'F', 3],
    [4, 1, 3, 2, 'F', 0], [8, 3, 'H', 0], [9, 2, 'P', 0], [10, 2, 'H', 0], [11, 4, 'P', 2], [12, 0, 'H', 2], [13, 0, 'F', 3], [14, 2, 'F', 1],
    [15, 3, 'H', 4], [8, 2, 'F', 1], [17, 3, 'H', 0], [18, 2, 'P', 0], [19, 2, 'H', 2], [20, 4, 'F', 3], [20, 0, 'P', 2], [22, 0, 'H', 2],
    [23, 4, 'F', 3], [23, 0, 'F', 3], [16, 0, 'P', 2], [9, 4, 0, 2, 'T', 2], [4, 0, 'F', 3]];

  function patch(m) {
    const kids = [];
    const vert = (i, j) => { const k = kids[i], o = k.node.outline; return tp(k.T, o[((j % o.length) + o.length) % o.length]); };
    for (const r of RULES) {
      if (r.length === 1) { kids.push({ T: ident, node: m[r[0]] }); continue; }
      let P, Q, X, k;
      if (r.length === 4) { P = vert(r[0], r[1] + 1); Q = vert(r[0], r[1]); X = m[r[2]]; k = r[3]; }
      else { P = vert(r[2], r[3]); Q = vert(r[0], r[1]); X = m[r[4]]; k = r[5]; }
      const o = X.outline;
      kids.push({ T: matchTwo(o[k], o[(k + 1) % o.length], P, Q), node: X });
    }
    return kids;
  }

  function supertiles(m) {
    const kids = patch(m);
    const ev = (n, i) => { const o = kids[n].node.outline; return tp(kids[n].T, o[i]); };
    const bps1 = ev(8, 2), bps2 = ev(21, 2);
    const rbps = tp(rotAbout(bps1, -2 * Math.PI / 3), bps2);
    const p72 = ev(7, 2), p252 = ev(25, 2);
    const llc = intersect(bps1, rbps, ev(6, 2), p72);
    let w = sub(ev(6, 2), llc);
    const R = trot(-Math.PI / 3);
    const w1 = tp(R, w), w2 = tp(R, w1);
    const Hout = [llc, bps1, add(bps1, w1), ev(14, 2), sub(ev(14, 2), w2), ev(6, 2)];
    const Pout = [p72, add(p72, sub(bps1, llc)), bps1, llc];
    const Fout = [bps2, ev(24, 2), ev(25, 0), p252, add(p252, sub(llc, bps1))];
    const AAA = Hout[2], BBB = add(Hout[1], sub(Hout[4], Hout[5])), CCC = tp(rotAbout(BBB, -Math.PI / 3), AAA);
    const Tout = [BBB, CCC, AAA];
    const make = (out, idx) => {
      const c = out.reduce((s, p) => add(s, p), [0, 0]).map(v => v / out.length);
      const M = ttrans(-c[0], -c[1]);
      return { outline: out.map(p => sub(p, c)), children: idx.map(i => ({ T: mul(M, kids[i].T), node: kids[i].node })) };
    };
    return { H: make(Hout, [0, 9, 16, 27, 26, 6, 1, 8, 10, 15]), T: make(Tout, [11]), P: make(Pout, [7, 2, 3, 4, 28]), F: make(Fout, [21, 20, 22, 23, 24, 25]) };
  }

  function levels(n) { let m = initial(); const out = [m]; for (let i = 1; i < n; i++) { m = supertiles(m); out.push(m); } return out; }

  // All hats under a node: [{ T, kind }], with transforms composed down the tree.
  function hats(node, T, out) {
    T = T || ident; out = out || [];
    if (node.hat) { out.push({ T, kind: node.hat }); return out; }
    for (const c of node.children) hats(c.node, mul(T, c.T), out);
    return out;
  }

  const api = { HAT, initial, supertiles, levels, hats, tp, mul, ident };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HatTiling = api;
})(typeof window !== 'undefined' ? window : globalThis);
