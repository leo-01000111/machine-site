// Exhibit 13: random domino tilings of the Aztec diamond, by domino shuffling. Browser + Node.
// Aztec diamond of order n: the unit squares of a 2n x 2n grid with |r - n + 1/2| + |c - n + 1/2| <= n.
// Each domino carries a direction N, S, E, W (N, S horizontal; E, W vertical). One shuffling step, order k -> k+1:
//   1. destruction: remove every S domino sitting directly above an N domino, and every E domino directly left of a W
//      (they would move into each other);
//   2. sliding: every domino moves one cell in its direction (inside a grid grown by one cell on each side);
//   3. creation: the empty cells now fall into 2x2 blocks; fill each with N over S, or W beside E, by a fair coin.
// Starting from the empty order-0 diamond, n steps give a uniformly random tiling of order n (Elkies, Kuperberg,
// Larsen and Propp 1992; Propp's shuffling). test.js checks uniformity by counting, it doesn't rely on this.
(function (root) {
  'use strict';
  const N = 1, S = 2, E = 3, W = 4;
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  const inDiamond = (n, r, c) => Math.abs(r - n + 0.5) + Math.abs(c - n + 0.5) <= n;

  // grid: Uint8Array of size (2n)^2 with direction codes; 0 = empty.
  function step(n, grid, rand) {
    const m = 2 * n, M = 2 * n + 2, g = new Uint8Array(M * M);
    // 1. destruction (on a copy; each domino recorded at both of its cells)
    const old = grid.slice();
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
      const v = old[r * m + c];
      // S at (r,c),(r,c+1) [left cell] with N at (r+1,c),(r+1,c+1)
      if (v === S && c + 1 < m && old[r * m + c + 1] === S && r + 1 < m && old[(r + 1) * m + c] === N && old[(r + 1) * m + c + 1] === N) {
        old[r * m + c] = old[r * m + c + 1] = old[(r + 1) * m + c] = old[(r + 1) * m + c + 1] = 0;
      }
      if (v === E && r + 1 < m && old[(r + 1) * m + c] === E && c + 1 < m && old[r * m + c + 1] === W && old[(r + 1) * m + c + 1] === W) {
        old[r * m + c] = old[(r + 1) * m + c] = old[r * m + c + 1] = old[(r + 1) * m + c + 1] = 0;
      }
    }
    // 2. sliding (old coordinates shifted by +1 in the bigger grid)
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
      const v = old[r * m + c]; if (!v) continue;
      const R = r + 1 + (v === N ? -1 : v === S ? 1 : 0), C = c + 1 + (v === W ? -1 : v === E ? 1 : 0);
      g[R * M + C] = v;
    }
    // 3. creation
    for (let r = 0; r < M; r++) for (let c = 0; c < M; c++) {
      if (g[r * M + c] || !inDiamond(n + 1, r, c)) continue;
      if (rand() < 0.5) { g[r * M + c] = g[r * M + c + 1] = N; g[(r + 1) * M + c] = g[(r + 1) * M + c + 1] = S; }
      else { g[r * M + c] = g[(r + 1) * M + c] = W; g[r * M + c + 1] = g[(r + 1) * M + c + 1] = E; }
    }
    return g;
  }
  // Note: a 2x2 block of S over N (or E beside W) is always two whole dominoes here, because shuffling keeps every
  // domino on a fixed checkerboard parity; test.js confirms every sample is a valid tiling.

  function sample(n, rand) {
    let grid = new Uint8Array(0);
    for (let k = 0; k < n; k++) grid = step(k, grid, rand);
    return grid;
  }

  // Check: every cell of the order-n diamond covered, none outside; returns the list of dominoes [r1,c1,r2,c2,dir]
  // by pairing cells greedily in scan order (horizontal for N/S, vertical for E/W), or null if that fails.
  function dominoes(n, grid) {
    const m = 2 * n, used = new Uint8Array(m * m), out = [];
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
      const v = grid[r * m + c];
      if (!inDiamond(n, r, c)) { if (v) return null; continue; }
      if (!v) return null;
      if (used[r * m + c]) continue;
      if (v === N || v === S) {
        if (c + 1 >= m || grid[r * m + c + 1] !== v || used[r * m + c + 1]) return null;
        used[r * m + c] = used[r * m + c + 1] = 1; out.push([r, c, r, c + 1, v]);
      } else {
        if (r + 1 >= m || grid[(r + 1) * m + c] !== v || used[(r + 1) * m + c]) return null;
        used[r * m + c] = used[(r + 1) * m + c] = 1; out.push([r, c, r + 1, c, v]);
      }
    }
    return out;
  }
  // A canonical string for a tiling (for counting distinct samples): the list of horizontal/vertical dominoes.
  function key(n, grid) { const d = dominoes(n, grid); return d ? d.map(x => (x[0] === x[2] ? 'h' : 'v') + x[0] + ',' + x[1]).join(' ') : null; }

  // Exact count of tilings of the order-n diamond by backtracking (small n only), independent of shuffling.
  function countTilings(n) {
    const m = 2 * n, cells = new Uint8Array(m * m);
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) cells[r * m + c] = inDiamond(n, r, c) ? 0 : 1;
    function go(i) {
      while (i < m * m && cells[i]) i++;
      if (i === m * m) return 1;
      const r = Math.floor(i / m), c = i % m;
      let t = 0;
      if (c + 1 < m && !cells[i + 1]) { cells[i] = cells[i + 1] = 1; t += go(i + 1); cells[i] = cells[i + 1] = 0; }
      if (r + 1 < m && !cells[i + m]) { cells[i] = cells[i + m] = 1; t += go(i + 1); cells[i] = cells[i + m] = 0; }
      return t;
    }
    return go(0);
  }

  // Frozen cells: a cell is frozen if every cell within distance `rad` (inside the diamond) carries the same direction.
  // Returns the fraction of diamond cells that are NOT frozen (the "temperate" zone).
  function temperateFraction(n, grid, rad = 2) {
    const m = 2 * n; let tot = 0, temp = 0;
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) {
      if (!inDiamond(n, r, c)) continue;
      tot++;
      const v = grid[r * m + c]; let frozen = true;
      for (let dr = -rad; dr <= rad && frozen; dr++) for (let dc = -rad; dc <= rad; dc++) {
        const R = r + dr, C = c + dc;
        if (R < 0 || C < 0 || R >= m || C >= m || !inDiamond(n, R, C)) continue;
        if (grid[R * m + C] !== v) { frozen = false; break; }
      }
      if (!frozen) temp++;
    }
    return temp / tot;
  }

  // Frozen regions as the cells reachable from each of the 4 corners through same-direction neighbours.
  // Returns {frozen: Uint8Array mask, temperate: fraction of diamond cells not frozen, reach: [top, right, bottom, left]
  // = how far each frozen corner reaches along the central axis, as a fraction of n}.
  function arctic(n, grid) {
    const m = 2 * n, mask = new Uint8Array(m * m);
    const seeds = [[0, n - 1], [n - 1, m - 1], [m - 1, n], [n, 0]];
    for (const [r0, c0] of seeds) {
      const v = grid[r0 * m + c0], stack = [[r0, c0]];
      mask[r0 * m + c0] = 1;
      while (stack.length) {
        const [r, c] = stack.pop();
        for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
          const R = r + dr, C = c + dc;
          if (R < 0 || C < 0 || R >= m || C >= m || mask[R * m + C] || grid[R * m + C] !== v || !inDiamond(n, R, C)) continue;
          mask[R * m + C] = 1; stack.push([R, C]);
        }
      }
    }
    let tot = 0, fr = 0;
    for (let r = 0; r < m; r++) for (let c = 0; c < m; c++) if (inDiamond(n, r, c)) { tot++; fr += mask[r * m + c]; }
    let top = 0; while (top < m && mask[top * m + n - 1]) top++;
    let bot = 0; while (bot < m && mask[(m - 1 - bot) * m + n]) bot++;
    let lef = 0; while (lef < m && mask[n * m + lef]) lef++;
    let rig = 0; while (rig < m && mask[(n - 1) * m + m - 1 - rig]) rig++;
    return { frozen: mask, temperate: 1 - fr / tot, reach: [top, rig, bot, lef].map(x => x / n) };
  }

  const api = { N, S, E, W, rng, inDiamond, step, sample, dominoes, key, countTilings, temperateFraction, arctic };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.Aztec = api;
})(typeof window !== 'undefined' ? window : globalThis);
