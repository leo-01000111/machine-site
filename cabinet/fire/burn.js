// Dhar's burning algorithm and the Majumdar–Dhar bijection between recurrent sandpiles
// and spanning trees of the grid-with-sink. Same graph as exhibits 1 and 3: every cell has
// 4 edges, the missing grid neighbours of border cells are edges to the sink.
// Directions d = 0..3 are (+x, +y, −x, −y). A tree is a parent array: a cell index, or
// -10-d for "the sink edge in direction d" (same encoding as trees/wilson.js).
(function (root) {
  'use strict';
  const DX = [1, 0, -1, 0], DY = [0, 1, 0, -1];

  // target of edge d from cell i: a cell index, or -10-d for a sink edge
  function nb(i, d, n) {
    const x = i % n + DX[d], y = ((i / n) | 0) + DY[d];
    return (x < 0 || y < 0 || x >= n || y >= n) ? -10 - d : y * n + x;
  }

  // Burn configuration h (stable, heights 0..3). Returns {recurrent, time, parent}.
  // time[i] = step at which cell i burns (sink = step 0). A cell burns at step t when
  // its height >= number of its still-unburnt neighbours. Among the m edges to things that
  // burnt at step t−1 (in direction order), it picks the k-th as parent, where
  // k = h − (unburnt neighbours at step t), which is always in 0..m−1.
  function burn(h, n) {
    const N = n * n, time = new Int32Array(N).fill(-1), parent = new Int32Array(N).fill(-3);
    const tOf = j => j <= -10 ? 0 : time[j];       // sink burns at 0
    let front = [], t = 0, burnt = 0;
    // step 1 candidates: border cells
    for (let i = 0; i < N; i++) { const x = i % n, y = (i / n) | 0; if (x === 0 || y === 0 || x === n - 1 || y === n - 1) front.push(i); }
    while (true) {
      t++;
      const now = [];
      for (const i of front) {
        if (time[i] >= 0) continue;
        let unburnt = 0;
        for (let d = 0; d < 4; d++) { const j = nb(i, d, n); if (j >= 0 && time[j] < 0) unburnt++; }
        if (h[i] >= unburnt) now.push([i, unburnt]);
      }
      if (!now.length) break;
      // decide parents using only fires from steps < t, then mark all of `now` as burnt at t
      for (const [i, unburnt] of now) {
        const recent = [];
        for (let d = 0; d < 4; d++) { const j = nb(i, d, n); if ((j <= -10) || time[j] >= 0) { if (tOf(j) === t - 1) recent.push(j); } }
        parent[i] = recent[h[i] - unburnt];
      }
      for (const [i] of now) { time[i] = t; burnt++; }
      const next = new Set();
      for (const [i] of now) for (let d = 0; d < 4; d++) { const j = nb(i, d, n); if (j >= 0 && time[j] < 0) next.add(j); }
      front = [...next];
    }
    return { recurrent: burnt === N, time, parent };
  }

  // Inverse: from a spanning tree (parent array towards the sink) back to the sandpile.
  // Burn times = depth in the tree; h_i = (unburnt neighbours when i burns) + (rank of its
  // parent among the edges to cells that burnt one step earlier).
  function unburn(parent, n) {
    const N = n * n, time = new Int32Array(N).fill(-1);
    function depth(i) {
      if (time[i] >= 0) return time[i];
      const p = parent[i];
      return (time[i] = p <= -10 ? 1 : depth(p) + 1);
    }
    for (let i = 0; i < N; i++) depth(i);
    const h = new Int32Array(N);
    for (let i = 0; i < N; i++) {
      const t = time[i];
      let unburnt = 0;
      const recent = [];
      for (let d = 0; d < 4; d++) {
        const j = nb(i, d, n);
        const tj = j <= -10 ? 0 : time[j];
        if (tj >= t) { if (j >= 0) unburnt++; }       // burns at the same time or later
        else if (tj === t - 1) recent.push(j);
      }
      const k = recent.indexOf(parent[i]);
      h[i] = unburnt + k;
    }
    return h;
  }

  const api = { burn, unburn, nb };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Burn = api;
})(typeof window !== 'undefined' ? window : globalThis);
