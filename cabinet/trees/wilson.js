// Uniform spanning trees by Wilson's algorithm (loop-erased random walks).
// Graph: n×n grid. Root: a chosen cell (or the "sink" = everything outside the grid,
// in which case walks stop when they step off the edge, as in the sandpile exhibit).
(function (root) {
  'use strict';
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  // rng: function returning [0,1). Returns parent array: parent[i] = next cell toward
  // the root, -1 for the root, -10-d for "exits to the sink in direction d" (a corner has
  // two distinct sink edges, like in the sandpile graph). order: cells in the order
  // they joined the tree (for animation).
  function wilson(n, opts) {
    const o = opts || {};
    const rng = o.rng || Math.random;
    const N = n * n;
    const inTree = new Uint8Array(N), next = new Int32Array(N), parent = new Int32Array(N).fill(-3);
    const order = [];
    const sink = o.sink !== false && o.root === undefined;
    if (!sink) { const r = o.root === undefined ? (N >> 1) : o.root; inTree[r] = 1; parent[r] = -1; order.push(r); }
    const starts = o.starts || [...Array(N).keys()];
    for (const s of starts) {
      if (inTree[s]) continue;
      // random walk from s until hitting the tree (or the sink), remembering the last exit
      let u = s;
      while (!inTree[u]) {
        const d = (rng() * 4) | 0;
        const x = u % n + DX[d], y = ((u / n) | 0) + DY[d];
        if (x < 0 || y < 0 || x >= n || y >= n) {
          if (sink) { next[u] = -10 - d; break; }   // which of its sink edges it used
          continue;                               // no sink: walls, try again
        }
        next[u] = y * n + x;
        u = next[u];
      }
      // retrace from s following `next`: that path is the loop-erased walk
      u = s;
      while (!inTree[u]) {
        inTree[u] = 1; parent[u] = next[u]; order.push(u);
        if (next[u] <= -10) break;
        u = next[u];
      }
    }
    return { parent, order };
  }

  // Loop-erased random walk from the centre to the boundary (sink), as a path.
  function lerwLength(n, rng) {
    rng = rng || Math.random;
    const c = (n >> 1) * n + (n >> 1);
    const { parent } = wilson(n, { rng, starts: [c] });
    let len = 0, u = c;
    while (u >= 0) { len++; u = parent[u]; }
    return len;
  }

  // Canonical string for a tree (set of undirected edges), for counting distinct trees.
  function treeKey(parent) {
    const e = [];
    for (let i = 0; i < parent.length; i++) if (parent[i] >= 0) e.push(i < parent[i] ? i + '-' + parent[i] : parent[i] + '-' + i);
    return e.sort().join(',');
  }

  // Depth: number of tree edges from each cell to the root (or out to the sink).
  function depths(parent) {
    const N = parent.length, d = new Int32Array(N).fill(-1);
    for (let i = 0; i < N; i++) {
      if (d[i] >= 0) continue;
      const path = [];
      let u = i;
      while (u >= 0 && d[u] < 0) { path.push(u); u = parent[u]; }
      // u < 0: we walked off the root (-1, depth of root is 0) or into the sink (depth 1 for the exit cell)
      let base = u >= 0 ? d[u] : (u === -1 ? -1 : 0);
      for (let k = path.length - 1; k >= 0; k--) d[path[k]] = ++base;
    }
    return d;
  }

  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const api = { wilson, lerwLength, treeKey, depths, mulberry32 };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Wilson = api;
})(typeof window !== 'undefined' ? window : globalThis);
