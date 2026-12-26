// One object, two shadows. Letter A is seen from the front (x, z), letter B from the side (y, z). The object is made of flat slats in two directions, slotted together.
(function (root) {
const FONT = { A: 'xxx x.x xxx x.x x.x', B: 'xxx. x.xx xxx. x.xx xxx.', C: 'xxx x.. x.. x.. xxx', D: 'xxx. x.xx x..x x.xx xxx.', E: 'xxx x.. xx. x.. xxx', F: 'xxx x.. xx. x.. x..', G: 'xxx x.. x.x x.x xxx', H: 'x.x x.x xxx x.x x.x', I: 'xxx .x. .x. .x. xxx', J: '..x ..x ..x x.x xxx', K: 'x..x x.xx xxx. x.xx x..x', L: 'x.. x.. x.. x.. xxx', M: 'xx.xx xxxxx x.x.x x...x x...x', N: 'x..x xx.x xxxx x.xx x..x', O: 'xxx x.x x.x x.x xxx', P: 'xxx x.x xxx x.. x..', Q: 'xxx x.x x.x xxx ..x', R: 'xxx. x.xx xxx. x.xx x..x', S: 'xxx x.. xxx ..x xxx', T: 'xxx .x. .x. .x. .x.', U: 'x.x x.x x.x x.x xxx', V: 'x...x x...x xx.xx .xxx. ..x..', W: 'x...x x...x x.x.x xxxxx xx.xx', X: 'x...x xx.xx .xxx. xx.xx x...x', Y: 'x.x x.x xxx .x. .x.', Z: 'xxxx ..xx .xx. xx.. xxxx' };
const U = 18, H = 6, BASE = 7, mm = z => z <= 1 ? z * BASE : BASE + (z - 1) * U; // a square is 18 mm; five squares high, on a plinth of 7 mm (row 0) that sticks out on each side, so that nobody takes it for part of the letter
const grid = c => { const r = FONT[c].split(' '); const w = r[0].length; return { w, ux: u => u < 0 ? u * .9 : u > w ? w + (u - w) * .9 : u, on: (x, z) => z === 0 ? x >= -1 && x <= w : z > 0 && z < H && x >= 0 && x < w && r[H - 1 - z][x] === 'x' }; }; // z = 0 is the plinth, 1 the bottom row of the letter
const samples = w => { const s = []; for (let i = 0; i < w; i++) s.push({ c: i, at: i + .27 }, { c: i, at: i + .73 }); return s; };
// pieces of one slat: face letter P, sliced where the other letter Q is at column q
function pieces(P, Q, q) {
  const on = (x, z) => P.on(x, z) && Q.on(q, z), seen = {}, out = [];
  for (let z = 0; z < H; z++) for (let x = -1; x <= P.w; x++) if (on(x, z) && !seen[x + ',' + z]) { const st = [[x, z]], cells = []; seen[x + ',' + z] = 1; while (st.length) { const [a, b] = st.pop(); cells.push([a, b]); for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (on(c, d) && !seen[c + ',' + d]) { seen[c + ',' + d] = 1; st.push([c, d]); } } out.push(cells); }
  return out;
}
function outline(cells) { // corners of the shape, walking round it (outer edge first, then any hole)
  const has = new Set(cells.map(String)), E = new Map(), add = (a, b) => { const k = String(a); if (!E.has(k)) E.set(k, []); E.get(k).push(b); };
  for (const [x, z] of cells) { if (!has.has([x, z - 1] + '')) add([x, z], [x + 1, z]); if (!has.has([x + 1, z] + '')) add([x + 1, z], [x + 1, z + 1]); if (!has.has([x, z + 1] + '')) add([x + 1, z + 1], [x, z + 1]); if (!has.has([x - 1, z] + '')) add([x, z + 1], [x, z]); }
  const loops = []; while (E.size) { const k0 = [...E.keys()][0]; let p = k0.split(',').map(Number), loop = [], d = null; for (;;) { const l = E.get(String(p)); if (!l) break; let i = 0; if (l.length > 1 && d) i = l.findIndex(q => (q[0] - p[0]) * -d[1] + (q[1] - p[1]) * d[0] < 0); if (i < 0) i = 0; const q = l.splice(i, 1)[0]; if (!l.length) E.delete(String(p)); d = [q[0] - p[0], q[1] - p[1]]; loop.push(p); p = q; if (String(p) === k0) break; } loops.push(loop.filter((v, i) => { const a = loop[(i + loop.length - 1) % loop.length], b = loop[(i + 1) % loop.length]; return (v[0] - a[0]) * (b[1] - v[1]) !== (v[1] - a[1]) * (b[0] - v[0]); })); }
  return loops;
}
function make(a, b) {
  const A = grid(a), B = grid(b), P = [];
  const run = (F, G, set) => samples(G.w).forEach((s, i) => pieces(F, G, s.c).forEach(cells => { const cuts = []; for (const t of samples(F.w)) { let z = 0; while (z < H) { if (cells.some(c => c[0] === t.c && c[1] === z)) { let e = z; while (cells.some(c => c[0] === t.c && c[1] === e)) e++; cuts.push({ at: t.at, lo: z, hi: e, mid: (mm(z) + mm(e)) / 2, from: set === 'A' ? 'bottom' : 'top' }); z = e; } else z++; } } P.push({ set, slat: i, at: s.at, cells, cuts, loops: outline(cells) }); }));
  run(A, B, 'A'); run(B, A, 'B'); // A slats show letter A and stand at depth y; B slats show letter B and stand at x
  // which pieces hold which: same crossing line, same stretch of height
  const J = []; P.forEach((p, i) => p.set === 'A' && P.forEach((q, j) => q.set === 'B' && p.cuts.forEach(c => { if (Math.abs(c.at - q.at) < 1e-9 && q.cuts.some(d => Math.abs(d.at - p.at) < 1e-9 && d.lo === c.lo && d.hi === c.hi)) J.push([i, j, c]); })));
  const see = new Set([0]), st = [0]; while (st.length) { const i = st.pop(); for (const [x, y] of J) for (const [u, v] of [[x, y], [y, x]]) if (u === i && !see.has(v)) { see.add(v); st.push(v); } }
  // Can it be put together? Slats that reach the plinth: the A ones are lowered onto the B ones, which works only if no A part has to pass a B part on the way down.
  // Loose pieces are slid in edgeways through the gap over (or under) their place, which must be at least as high as the piece, and then dropped (or lifted) home.
  P.forEach(p => { p.loose = !p.cells.some(c => c[1] === 0); }); let blocked = 0;
  const others = (set, at, line) => P.filter(q => q.set !== set && Math.abs(q.at - at) < 1e-9).flatMap(q => q.cuts.filter(d => Math.abs(d.at - line) < 1e-9));
  P.forEach(p => { p.up = p.down = p.top = true; for (const c of p.cuts) { const h = mm(c.hi) - mm(c.lo), o = others(p.set, c.at, p.at), over = Math.min(1e3, ...o.filter(d => d.lo >= c.hi).map(d => mm(d.lo) - mm(c.hi))), under = Math.min(...o.filter(d => d.hi <= c.lo).map(d => mm(c.lo) - mm(d.hi)), 1e3); if (over < h) p.up = false; if (over < 1e3) p.top = false; if (under < h) p.down = false; } });
  for (const [i, j, c] of J) { const p = P[i], q = P[j], cq = q.cuts.find(d => Math.abs(d.at - p.at) < 1e-9 && d.lo === c.lo); let aFrom = 'bottom', bad = false; // 'bottom': the slot in A is open below
    if (p.loose) { if (!p.up) { if (p.down) aFrom = 'top'; else bad = true; } } else if (q.loose) { if (q.top) aFrom = 'top'; else if (!q.down) { if (q.up) aFrom = 'top'; else bad = true; } } else if (others('A', c.at, p.at).some(d => d.lo >= c.hi && P.some(r => r.set === 'B' && !r.loose && Math.abs(r.at - c.at) < 1e-9 && r.cuts.includes(d)))) bad = true;
    c.from = aFrom; cq.from = aFrom === 'bottom' ? 'top' : 'bottom'; if (bad) { blocked++; p.bad = q.bad = 1; } }
  const thread = P.filter(p => p.loose).length, per = {}; P.forEach(p => { const k = p.set + p.slat; p.tag = p.slat + 1 + (p.loose ? 'abcdef'[per[k] = (per[k] ?? -1) + 1] : ''); });
  let M = 0, mx = 0, my = 0; for (const p of P) for (const [u, z] of p.cells) { const w = mm(z + 1) - mm(z); M += w; mx += w * (p.set === 'A' ? u + .5 : p.at); my += w * (p.set === 'A' ? p.at : u + .5); } mx /= M; my /= M;
  const foot = F => [0, F.w], fx = foot(A), fy = foot(B);
  const margin = Math.min(mx - fx[0], fx[1] - mx, my - fy[0], fy[1] - my) * U; // mm between the centre of weight and the edge it would tip over
  return { a, b, A, B, P, joints: J, whole: see.size === P.length, weak: P.filter((p, i) => J.filter(j => j[0] === i || j[1] === i).length < 2).length, thread, blocked: blocked + (see.size < P.length ? 1 : 0), margin, slats: new Set(P.map(p => p.set + p.slat)).size };
}
// shadow of the object when the lamp has gone round by angle t (0: letter A, 90 degrees: letter B): polygons in mm
function project(o, t) { const c = Math.cos(t), s = Math.sin(t), cx = o.A.w / 2, cy = o.B.w / 2; return o.P.map(p => p.loops.map(l => l.map(([u, z]) => { const x = p.set === 'A' ? o.A.ux(u) - cx : p.at - cx, y = p.set === 'A' ? p.at - cy : o.B.ux(u) - cy; return [(x * c + y * s) * U, mm(z)]; }))); }
root.TWO = { FONT, U, H, mm, make, project, grid }; if (typeof module !== 'undefined') module.exports = root.TWO;
})(typeof window === 'undefined' ? globalThis : window);
