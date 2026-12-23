/* The same game on looms too big for a full table: depth-first search with memory.
   Two shortcuts, both exact:
   - swapping wefts, swapping warps, or turning the cloth over changes nothing, so positions are
     stored in one canonical form;
   - stop as soon as it is decided (the crossings already made hang together, or some set of
     threads is already free of the rest).
   node deep.js R C [seconds]     */
'use strict';

function perms(n) { if (!n) return [[]]; return perms(n - 1).flatMap(p => Array.from({ length: n }, (_, i) => [...p.slice(0, i), n - 1, ...p.slice(i)])); }

function make(R, C, limit) {
  const B = 3 ** R, maps = [];
  for (const p of perms(R)) for (const flip of [0, 1]) {
    const m = new Uint16Array(B);
    for (let v = 0; v < B; v++) { let o = 0; for (let r = 0; r < R; r++) { let d = Math.floor(v / 3 ** r) % 3; if (flip && d) d = 3 - d; o += d * 3 ** p[r]; } m[v] = o; }
    maps.push(m);
  }
  const dig = Array.from({ length: B }, (_, v) => Array.from({ length: R }, (_, r) => Math.floor(v / 3 ** r) % 3));
  const upMask = dig.map(d => d.reduce((m, x, r) => m | (x === 1) << r, 0)), dnMask = dig.map(d => d.reduce((m, x, r) => m | (x === 2) << r, 0));
  const full = (1 << R) - 1, fullC = (1 << C) - 1, tmp = new Uint16Array(C);
  function canon(cols) {
    let best = Infinity;
    for (const m of maps) {
      for (let i = 0; i < C; i++) { const v = m[cols[i]]; let j = i; while (j && tmp[j - 1] > v) { tmp[j] = tmp[j - 1]; j--; } tmp[j] = v; }
      let k = 0; for (let i = 0; i < C; i++) k = k * B + tmp[i];
      if (k < best) best = k;
    }
    return best;
  }
  // closure from weft 0 along edges that certainly exist (sure) or still could (maybe)
  function reach(cols, back, maybe, r0, c0) {
    let rows = r0, cs = c0, grew = true;
    while (grew) {
      grew = false;
      for (let c = 0; c < C; c++) {
        let out = back ? dnMask[cols[c]] : upMask[cols[c]], inn = back ? upMask[cols[c]] : dnMask[cols[c]];   // warp->weft, weft->warp
        if (maybe) { const e = full & ~(out | inn); out |= e; inn |= e; }
        if (!(cs >> c & 1) && (inn & rows)) { cs |= 1 << c; grew = true; }
        if ((cs >> c & 1) && (out & ~rows)) { rows |= out; grew = true; }
      }
    }
    return rows === full && cs === fullC;
  }
  const hangsNow = cols => reach(cols, false, false, 1, 0) && reach(cols, true, false, 1, 0);
  // the moth has already won when some thread set has only outgoing crossings, all of them made:
  // then even with every open crossing counted both ways, not everything is reachable
  function freeNow(cols) { return !(reach(cols, false, true, 1, 0) && reach(cols, true, true, 1, 0)); }

  const memo = new Map(); let nodes = 0; const t0 = Date.now();
  // true if the weaver wins
  // spare: moves lying about that touch nothing here (used by theorem.js)
  function wins(cols, weaverToMove, spare = 0) {
    if (hangsNow(cols)) return true;
    if (freeNow(cols)) return false;
    const key = (canon(cols) * 2 + (weaverToMove ? 1 : 0)) * 4 + spare, seen = memo.get(key);
    if (seen !== undefined) return seen;
    if ((++nodes & 4095) === 0 && Date.now() - t0 > limit * 1000) throw new Error('time');
    const kids = [], done = new Set();
    for (let c = 0; c < C; c++) for (let r = 0; r < R; r++) if (dig[cols[c]][r] === 0) for (const v of [1, 2]) {
      const k = cols.slice(); k[c] += v * 3 ** r;
      const a = v === 1 ? upMask[cols[c]] : dnMask[cols[c]], b = v === 1 ? dnMask[cols[c]] : upMask[cols[c]];
      // the weaver likes to break a uniform thread, the moth to extend one
      let score = (b ? 0 : 1) * (a ? 1 : 0) - (a ? 0 : 1) * (b ? 1 : 0);
      let same = 0, other = 0; for (let x = 0; x < C; x++) { const d = dig[cols[x]][r]; if (d === v) same++; else if (d) other++; }
      score += (other ? 0 : same) - (same ? 0 : other) + (other ? 0 : 0.3);
      kids.push([weaverToMove ? score : -score, k]);
    }
    kids.sort((p, q) => p[0] - q[0]);
    let res = !weaverToMove;
    for (const [, k] of kids) {
      const id = k.slice().sort().join(); if (done.has(id)) continue; done.add(id);
      if (wins(k, !weaverToMove, spare) === weaverToMove) { res = weaverToMove; break; }
    }
    if (spare && res !== weaverToMove && wins(cols, !weaverToMove, spare - 1) === weaverToMove) res = weaverToMove;
    memo.set(key, res); return res;
  }
  // the smallest set of threads already lying free on top of the rest, or null
  function freeSet(cols) {
    let best = null;
    for (let t = 0; t < R + C; t++) {
      let rows = t < R ? 1 << t : 0, cs = t < R ? 0 : 1 << (t - R), grew = true;
      while (grew) {                       // everything thread t lies over, or still might
        grew = false;
        for (let c = 0; c < C; c++) {
          const e = full & ~(upMask[cols[c]] | dnMask[cols[c]]), out = upMask[cols[c]] | e, inn = dnMask[cols[c]] | e;
          if (!(cs >> c & 1) && (inn & rows)) { cs |= 1 << c; grew = true; }
          if ((cs >> c & 1) && (out & ~rows)) { rows |= out; grew = true; }
        }
      }
      const top = { rows: full & ~rows, cols: fullC & ~cs }, n = bits(top.rows) + bits(top.cols);
      if (n && (!best || Math.min(n, R + C - n) < best.n)) best = { ...top, n: Math.min(n, R + C - n), small: n <= (R + C) / 2 };
    }
    return best;
  }
  const bits = m => { let k = 0; while (m) { k += m & 1; m >>= 1; } return k; };
  return { wins, hangsNow, freeNow, freeSet, digits: v => dig[v], stats: () => ({ nodes, seconds: (Date.now() - t0) / 1000 }) };
}

if (typeof module !== 'undefined' && require.main === module) {
  const [R, C, lim] = process.argv.slice(2).map(Number);
  for (const w of [true, false]) {
    const g = make(R, C, lim || 100); let out;
    try { out = g.wins(Array(C).fill(0), w) ? 'WEAVER' : 'MOTH'; } catch (e) { if (e.message !== 'time') throw e; out = 'unknown'; }
    console.log(`${R}x${C} ${w ? 'weaver' : 'moth'} starts: ${out}  (${g.stats().nodes} positions, ${g.stats().seconds.toFixed(1)} s)`);
  }
}
if (typeof module !== 'undefined') module.exports = { make }; else window.Loom = { make };
