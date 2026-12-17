// Exhibit 12: the Spectre and the Tile(a,b) family. Browser + Node.
// Tile(a,b) (Smith, Myers, Kaplan, Goodman-Strauss 2023): a 14-gon walked as a turtle. Edge directions are fixed
// multiples of 30 degrees; edges pointing along a multiple of 60 degrees have length a, the others length b.
// The direction list below is my reconstruction; test.js checks it (closes for every a, b; Tile(1,sqrt3) is the hat
// of exhibit 10; Tile(1,1) has 14 unit edges with two collinear).
// Tiling: Kaplan's construction of Spectre clusters (as I remember his spectre.js; same data as the reversi-fun port):
// 9 cluster types, each supertile = 8 children placed by 7 quad-matching steps, mirrored at every level.
(function (root) {
  'use strict';
  const DIRS = [0, -60, 30, 90, 0, 60, 150, 210, 120, 180, 180, 240, -30, 270];
  function tile(a, b) {
    const pts = [[0, 0]];
    let x = 0, y = 0;
    for (let i = 0; i < DIRS.length - 1; i++) {
      const d = DIRS[i], len = ((d % 60) + 60) % 60 === 0 ? a : b, t = d * Math.PI / 180;
      x += len * Math.cos(t); y += len * Math.sin(t);
      pts.push([x, y]);
    }
    return pts;   // the 14th edge returns to the start
  }
  function area(poly) {
    let s = 0;
    for (let i = 0; i < poly.length; i++) { const [x1, y1] = poly[i], [x2, y2] = poly[(i + 1) % poly.length]; s += x1 * y2 - x2 * y1; }
    return s / 2;
  }
  function closure(a, b) {
    let x = 0, y = 0;
    for (const d of DIRS) { const len = ((d % 60) + 60) % 60 === 0 ? a : b, t = d * Math.PI / 180; x += len * Math.cos(t); y += len * Math.sin(t); }
    return Math.hypot(x, y);
  }

  // 2x3 affine matrices [a, b, c, d, e, f]: x' = a x + b y + c, y' = d x + e y + f
  const IDENT = [1, 0, 0, 0, 1, 0];
  const mul = (A, B) => [A[0] * B[0] + A[1] * B[3], A[0] * B[1] + A[1] * B[4], A[0] * B[2] + A[1] * B[5] + A[2],
                         A[3] * B[0] + A[4] * B[3], A[3] * B[1] + A[4] * B[4], A[3] * B[2] + A[4] * B[5] + A[5]];
  const rot = deg => { const t = deg * Math.PI / 180, c = Math.cos(t), s = Math.sin(t); return [c, -s, 0, s, c, 0]; };
  const trans = (x, y) => [1, 0, x, 0, 1, y];
  const apply = (M, [x, y]) => [M[0] * x + M[1] * y + M[2], M[3] * x + M[4] * y + M[5]];
  const det = M => M[0] * M[4] - M[1] * M[3];

  const SPECTRE = tile(1, 1);
  const LABELS = ['Gamma', 'Delta', 'Theta', 'Lambda', 'Xi', 'Pi', 'Sigma', 'Phi', 'Psi'];
  const RULES = {
    Gamma: ['Pi', 'Delta', null, 'Theta', 'Sigma', 'Xi', 'Phi', 'Gamma'],
    Delta: ['Xi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
    Theta: ['Psi', 'Delta', 'Pi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
    Lambda: ['Psi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
    Xi: ['Psi', 'Delta', 'Pi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma'],
    Pi: ['Psi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma'],
    Sigma: ['Xi', 'Delta', 'Xi', 'Phi', 'Sigma', 'Pi', 'Lambda', 'Gamma'],
    Phi: ['Psi', 'Delta', 'Psi', 'Phi', 'Sigma', 'Pi', 'Phi', 'Gamma'],
    Psi: ['Psi', 'Delta', 'Psi', 'Phi', 'Sigma', 'Psi', 'Phi', 'Gamma'],
  };

  // A system: label -> {quad, children: [{node, T}] or leaf: true}. Level 0: single spectres, Gamma = 2 spectres.
  function base() {
    const quad = [3, 5, 7, 11].map(i => SPECTRE[i]);
    const leaf = { leaf: true };
    const sys = {};
    for (const lab of LABELS) sys[lab] = { quad, children: [{ node: leaf, T: IDENT }] };
    sys.Gamma = { quad, children: [{ node: leaf, T: IDENT },
      { node: leaf, T: mul(trans(SPECTRE[8][0], SPECTRE[8][1]), rot(30)), mystic: true }] };
    return sys;
  }
  function supertiles(sys) {
    const quad = sys.Delta.quad;
    const steps = [[60, 3, 1], [0, 2, 0], [60, 3, 1], [60, 3, 1], [0, 2, 0], [60, 3, 1], [-120, 3, 3]];
    const Ts = [IDENT];
    let total = 0, R = IDENT, tq = quad.slice();
    for (const [ang, from, to] of steps) {
      total += ang;
      if (ang !== 0) { R = rot(total); tq = quad.map(p => apply(R, p)); }
      const p = apply(Ts[Ts.length - 1], quad[from]);
      Ts.push(mul(trans(p[0] - tq[to][0], p[1] - tq[to][1]), R));
    }
    const MIRROR = [-1, 0, 0, 0, 1, 0];
    const T = Ts.map(t => mul(MIRROR, t));
    const squad = [apply(T[6], quad[2]), apply(T[5], quad[1]), apply(T[3], quad[2]), apply(T[0], quad[1])];
    const out = {};
    for (const lab of LABELS) {
      out[lab] = { quad: squad, children: [] };
      RULES[lab].forEach((c, i) => { if (c) out[lab].children.push({ node: sys[c], T: T[i], label: c }); });
    }
    return out;
  }
  function build(levels) { let s = base(); for (let k = 0; k < levels; k++) s = supertiles(s); return s; }

  // All leaf spectres of a node as {T, mystic}, by walking the tree.
  function leaves(node, T = IDENT, out = [], mystic = false) {
    if (node.leaf) { out.push({ T, mystic }); return out; }
    for (const ch of node.children) leaves(ch.node, mul(T, ch.T), out, ch.mystic || false);
    return out;
  }
  // Number of spectres per cluster type at each level, by counting (no geometry).
  function counts(levels) {
    let c = {}; for (const l of LABELS) c[l] = l === 'Gamma' ? 2 : 1;
    const hist = [c];
    for (let k = 0; k < levels; k++) {
      const n = {}; for (const l of LABELS) n[l] = RULES[l].reduce((s, ch) => s + (ch ? c[ch] : 0), 0);
      c = n; hist.push(c);
    }
    return hist;
  }
  function polyOf(T) { return SPECTRE.map(p => apply(T, p)); }
  function angleOf(T) { return Math.round(Math.atan2(T[3], T[0]) * 180 / Math.PI); }

  const api = { DIRS, tile, area, closure, SPECTRE, LABELS, RULES, IDENT, mul, rot, trans, apply, det,
    base, supertiles, build, leaves, counts, polyOf, angleOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Spectre = api;
})(typeof window !== 'undefined' ? window : globalThis);
