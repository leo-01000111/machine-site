/* Two identical pieces that make a cube.

   The cube is N x N x N little cubes. A half turn pairs every little cube with another one; the piece takes one of each
   pair, so the second piece is the first one turned round, and together they fill the cube. Cells marked 0 are left empty (1 = this piece, 2 = its twin).
   Pieces move by sliding along the axes. A "move" is one straight slide, however long.

   parting(P) finds the fewest moves that take the pieces apart (0 = they never come apart by sliding).       */
(function (root) {
  'use strict';
  function space(N, turn) {
    const V = N ** 3, id = (x, y, z) => x + N * (y + N * z), xyz = i => [i % N, Math.floor(i / N) % N, Math.floor(i / N / N)], M = N - 1;
    const R = { face: ([x, y, z]) => [M - x, M - y, z], edge: ([x, y, z]) => [y, x, M - z] }[turn], twin = Array.from({ length: V }, (_, i) => id(...R(xyz(i))));
    const pairs = []; for (let i = 0; i < V; i++) if (twin[i] > i) pairs.push([i, twin[i]]);
    if (pairs.length * 2 !== V) throw new Error('this half turn leaves a little cube in place');
    const nb = Array.from({ length: V }, (_, i) => { const [x, y, z] = xyz(i), o = []; for (const [a, b, c] of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const X = x + a, Y = y + b, Z = z + c; if (X >= 0 && X < N && Y >= 0 && Y < N && Z >= 0 && Z < N) o.push(id(X, Y, Z)); } return o; });
    const W = 2 * N + 1, off = (a, b, c) => (a + N) + W * ((b + N) + W * (c + N)), C = Array.from({ length: V }, (_, i) => xyz(i));
    const STEP = [1, -1, W, -W, W * W, -W * W], ORIGIN = off(0, 0, 0), hit = new Uint8Array(W ** 3), out = new Uint8Array(W ** 3);
    for (let c = -N; c <= N; c++) for (let b = -N; b <= N; b++) for (let a = -N; a <= N; a++) if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c)) === N) out[off(a, b, c)] = 1;
    const seen = new Int32Array(W ** 3), from = new Int32Array(W ** 3);
    const cells = inA => { const A = [], B = []; for (let i = 0; i < V; i++) if (inA[i]) (inA[i] === 1 ? A : B).push(i); return [A, B]; };
    function whole(A, inA) { const s = [A[0]], got = new Set(s); while (s.length) for (const j of nb[s.pop()]) if (inA[j] === 1 && !got.has(j)) { got.add(j); s.push(j); } return got.size === A.length; }
    // fewest straight slides that free A; path = list of offsets after each slide
    function parting(inA, wantPath) {
      const [A, B] = cells(inA); hit.fill(0); seen.fill(-1);
      for (const a of A) { const p = C[a]; for (const b of B) { const q = C[b]; hit[off(q[0] - p[0], q[1] - p[1], q[2] - p[2])] = 1; } }
      let front = [ORIGIN], level = 0, reach = 1; seen[ORIGIN] = 0;
      while (front.length) {
        level++; const next = [];
        for (const o of front) for (const s of STEP) for (let q = o + s; !hit[q]; q += s) {
          if (out[q]) { if (!wantPath) return { moves: level, reach }; const path = [q]; let k = o; while (k !== ORIGIN) { path.unshift(k); k = from[k]; } return { moves: level, reach, path: path.map(v => [v % W - N, Math.floor(v / W) % W - N, Math.floor(v / W / W) - N]) }; }
          if (seen[q] === -1) { seen[q] = level; from[q] = o; next.push(q); reach++; }
        }
        front = next;
      }
      return { moves: 0, reach };
    }
    const inside = pairs.filter(([i]) => C[i].every(v => v > 0 && v < N - 1));
    return { N, V, inside, pairs, twin, whole, parting, cells, xyz, id, nb };
  }
  const read = (S, text) => { const a = new Uint8Array(S.V); [...text].forEach((c, i) => a[i] = +c); return a; };
  const api = { space, read }; if (typeof module !== 'undefined') module.exports = api; else root.Twins = api;
})(typeof window !== 'undefined' ? window : globalThis);
