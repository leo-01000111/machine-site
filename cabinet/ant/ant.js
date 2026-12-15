// Langton's ant and its many-colour generalisations ("turmites" with one state).
// rule: a string like "RL" (classic) or "LLRR": cell colour c -> turn rule[c], then
// recolour c -> (c+1) % rule.length, then step forward. Unbounded plane via a hash map
// of touched cells, so nothing falls off an edge.
(function (root) {
  'use strict';
  const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // up, right, down, left (y grows down)

  function create(rule) {
    const turns = [...rule.toUpperCase()].map(ch => ({ L: -1, R: 1, N: 0, U: 2 })[ch]);
    if (turns.some(t => t === undefined) || turns.length < 2) throw new Error('bad rule ' + rule);
    return { rule, turns, k: turns.length, x: 0, y: 0, d: 0, steps: 0,
      grid: new Map(), minX: 0, maxX: 0, minY: 0, maxY: 0 };
  }
  const key = (x, y) => (x + 32768) * 65536 + (y + 32768);

  function step(a, n) {
    const { turns, k, grid } = a;
    for (let s = 0; s < n; s++) {
      const kk = key(a.x, a.y);
      const c = grid.get(kk) || 0;
      a.d = (a.d + turns[c] + 4) & 3;
      const nc = (c + 1) % k;
      if (nc) grid.set(kk, nc); else grid.delete(kk);
      a.x += DX[a.d]; a.y += DY[a.d];
      if (a.x < a.minX) a.minX = a.x; else if (a.x > a.maxX) a.maxX = a.x;
      if (a.y < a.minY) a.minY = a.y; else if (a.y > a.maxY) a.maxY = a.y;
    }
    a.steps += n;
  }

  function colour(a, x, y) { return a.grid.get(key(x, y)) || 0; }

  // Highway detector: the ant is on a highway of period p if, over the last few periods,
  // each period moves the ant by the same displacement (≠ 0) and repeats the same
  // sequence of headings. Returns {start, period, dx, dy} or null. Runs a fresh ant.
  function findHighway(rule, maxSteps, periods) {
    const a = create(rule);
    const xs = new Int32Array(maxSteps + 1), ys = new Int32Array(maxSteps + 1), ds = new Uint8Array(maxSteps + 1);
    for (let i = 1; i <= maxSteps; i++) { step(a, 1); xs[i] = a.x; ys[i] = a.y; ds[i] = a.d; }
    const P = periods || 6;
    for (let p = 2; p <= 400; p++) {
      // scan forward for the first t where the next P periods repeat exactly
      let t = 0;
      for (t = 0; t + P * p <= maxSteps; t++) {
        const dx = xs[t + p] - xs[t], dy = ys[t + p] - ys[t];
        if (dx === 0 && dy === 0) continue;
        let ok = true;
        for (let i = t; i + p <= t + P * p && ok; i++) {
          if (ds[i + p] !== ds[i] || xs[i + p] - xs[i] !== dx || ys[i + p] - ys[i] !== dy) ok = false;
        }
        if (ok) {
          // extend: highway must hold all the way to maxSteps
          let hold = true;
          for (let i = t; i + p <= maxSteps && hold; i++) {
            if (ds[i + p] !== ds[i] || xs[i + p] - xs[i] !== dx || ys[i + p] - ys[i] !== dy) hold = false;
          }
          if (hold && maxSteps - t >= Math.max(30 * p, 2000)) return { start: t, period: p, dx, dy };
        }
      }
    }
    return null;
  }

  const api = { create, step, colour, findHighway, DX, DY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Ant = api;
})(typeof window !== 'undefined' ? window : globalThis);
