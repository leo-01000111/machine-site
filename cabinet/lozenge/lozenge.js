// Exhibit 14: lozenge tilings of a hexagon = plane partitions in an a x b x c box, sampled exactly by
// coupling from the past (Propp & Wilson 1996). Browser + Node.
// State: heights h[i*b + j] in 0..c, non-increasing in i and in j (a stack of unit cubes in the corner of a box).
// Seen from the (1,1,1) direction the stack's surface is a tiling of a hexagon with sides a, b, c by three kinds of
// lozenge: tops (a*b of them), x-faces (b*c) and y-faces (a*c).
// Move (monotone in the height order): pick a site and a fair bit; bit 1: add a cube there if the result is still a
// plane partition, bit 0: remove one if allowed. Run the top state (all c) and the bottom state (all 0) from time -T
// with the same randomness; if they meet at time 0, the common state is an exact uniform sample. Otherwise double T,
// reusing the randomness already drawn for the later steps.
(function (root) {
  'use strict';
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

  function move(h, a, b, c, site, up) {
    const i = (site / b) | 0, j = site - i * b, v = h[site];
    if (up) {
      if (v < c && (i === 0 || h[site - b] > v) && (j === 0 || h[site - 1] > v)) h[site] = v + 1;
    } else {
      if (v > 0 && (i === a - 1 || h[site + b] < v) && (j === b - 1 || h[site + 1] < v)) h[site] = v - 1;
    }
  }
  // Exact sample. Randomness for step t (t = 1 .. T, counted backwards from time 0) is stored so it can be reused.
  function cftp(a, b, c, rand, maxT = 1 << 28) {
    const n = a * b;
    let T = Math.max(64, n), moves = new Uint32Array(0);   // packed: site * 2 + bit (typed array: 10^8 steps fit)
    while (T <= maxT) {
      if (moves.length < T) {
        const grown = new Uint32Array(T); grown.set(moves);
        for (let t = moves.length; t < T; t++) grown[t] = ((rand() * n) | 0) * 2 + (rand() < 0.5 ? 1 : 0);
        moves = grown;
      }
      const top = new Uint8Array(n).fill(c), bot = new Uint8Array(n);
      for (let t = T - 1; t >= 0; t--) { const s = moves[t] >>> 1, up = moves[t] & 1; move(top, a, b, c, s, up); move(bot, a, b, c, s, up); }
      let same = true; for (let k = 0; k < n; k++) if (top[k] !== bot[k]) { same = false; break; }
      if (same) return { h: top, T };
      T *= 2;
    }
    throw new Error('CFTP did not coalesce');
  }
  function isPlanePartition(h, a, b, c) {
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) {
      const v = h[i * b + j];
      if (v < 0 || v > c) return false;
      if (i > 0 && h[(i - 1) * b + j] < v) return false;
      if (j > 0 && h[i * b + j - 1] < v) return false;
    }
    return true;
  }
  // MacMahon: number of plane partitions in an a x b x c box = prod (i+j+k-1)/(i+j+k-2). Exact via prime powers
  // would be overkill; BigInt rational product is enough for small boxes, float log for large ones.
  function macmahon(a, b, c) {
    let num = 1n, den = 1n;
    for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) for (let k = 1; k <= c; k++) { num *= BigInt(i + j + k - 1); den *= BigInt(i + j + k - 2); }
    return num / den;
  }
  function log10MacMahon(a, b, c) {
    let s = 0;
    for (let i = 1; i <= a; i++) for (let j = 1; j <= b; j++) for (let k = 1; k <= c; k++) s += Math.log10((i + j + k - 1) / (i + j + k - 2));
    return s;
  }
  // Brute-force count (small boxes), independent of the formula.
  function countBrute(a, b, c) {
    const h = new Array(a * b).fill(0);
    function go(k) {
      if (k === a * b) return 1;
      const i = (k / b) | 0, j = k % b;
      const lim = Math.min(i ? h[k - b] : c, j ? h[k - 1] : c);
      let t = 0; for (let v = 0; v <= lim; v++) { h[k] = v; t += go(k + 1); }
      return t;
    }
    return go(0);
  }
  // Visible faces as 3D quads (for drawing). type 0 = top (normal +z), 1 = x-face, 2 = y-face.
  function faces(h, a, b, c) {
    const out = [];
    for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) { const z = h[i * b + j]; out.push([0, [[i, j, z], [i + 1, j, z], [i + 1, j + 1, z], [i, j + 1, z]]]); }
    for (let j = 0; j < b; j++) for (let k = 1; k <= c; k++) {
      let x = 0; while (x < a && h[x * b + j] >= k) x++;
      out.push([1, [[x, j, k - 1], [x, j + 1, k - 1], [x, j + 1, k], [x, j, k]]]);
    }
    for (let i = 0; i < a; i++) for (let k = 1; k <= c; k++) {
      let y = 0; while (y < b && h[i * b + y] >= k) y++;
      out.push([2, [[i, y, k - 1], [i + 1, y, k - 1], [i + 1, y, k], [i, y, k]]]);
    }
    return out;
  }
  const project = ([x, y, z]) => [(y - x) * Math.sqrt(3) / 2, z - (x + y) / 2];

  // Frozen top lozenges: the full region (h = c) connected to the corner (0,0) and the empty region (h = 0)
  // connected to (a-1, b-1). Returns the share of top lozenges that are NOT frozen.
  function topTemperate(h, a, b, c) {
    const seen = new Uint8Array(a * b);
    let frozen = 0;
    for (const [s0, val] of [[0, c], [a * b - 1, 0]]) {
      if (h[s0] !== val || seen[s0]) continue;
      const st = [s0]; seen[s0] = 1;
      while (st.length) {
        const s = st.pop(); frozen++;
        const i = (s / b) | 0, j = s - i * b;
        for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= a || J >= b) continue;
          const t = I * b + J; if (!seen[t] && h[t] === val) { seen[t] = 1; st.push(t); }
        }
      }
    }
    return 1 - frozen / (a * b);
  }

  const api = { rng, move, cftp, isPlanePartition, macmahon, log10MacMahon, countBrute, faces, project, topTemperate };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Lozenge = api;
})(typeof window !== 'undefined' ? window : globalThis);
