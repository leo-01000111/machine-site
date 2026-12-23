/* Moth and weaver, solved exactly on small looms.

   A loom has R wefts and C warps. Each crossing ends up "warp over" (1) or "weft over" (2).
   Players alternate; a move fills any empty crossing either way. When the loom is full, the
   moth wins if the cloth falls apart, the weaver wins if it hangs together.

   Fact used: write X -> Y when thread X lies over thread Y. The cloth falls apart exactly when
   some proper set of threads lies over all the threads it crosses outside the set, i.e. when
   this directed graph is not strongly connected.

   State = base-3 number, one digit per crossing (0 empty). Filling a crossing only raises the
   number, so one pass from the top down settles every position.

   node solve.js R C          who wins, by who starts, and how many opening moves win
*/
'use strict';

// does the full loom hang together? over = bitmask of crossings where the warp is on top
function hangs(over, R, C) {
  // reach from weft 0 forwards, then backwards; strongly connected iff both reach everything
  for (const back of [false, true]) {
    let rows = 1, cols = 0, grew = true;
    while (grew) {
      grew = false;
      for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
        const warp = !!(over >> (r * C + c) & 1) !== back;     // edge warp->weft (reversed when back)
        if (warp) { if ((cols >> c & 1) && !(rows >> r & 1)) { rows |= 1 << r; grew = true; } }
        else if ((rows >> r & 1) && !(cols >> c & 1)) { cols |= 1 << c; grew = true; }
      }
    }
    if (rows !== (1 << R) - 1 || cols !== (1 << C) - 1) return false;
  }
  return true;
}

// table: bit 0 = weaver wins with the weaver to move, bit 1 = weaver wins with the moth to move
function solve(R, C) {
  const n = R * C, N = 3 ** n, T = new Uint8Array(N), pow = Array.from({ length: n }, (_, i) => 3 ** i);
  const d = new Uint8Array(n).fill(2);
  for (let s = N - 1; s >= 0; s--) {
    let empty = 0, w = 0, m = 1;
    for (let i = 0; i < n; i++) if (d[i] === 0) {
      empty++;
      const a = T[s + pow[i]], b = T[s + 2 * pow[i]];
      if ((a | b) & 2) w = 1;                 // weaver moves, then the moth is to move
      if (!(a & 1) || !(b & 1)) m = 0;        // moth moves, then the weaver is to move
    }
    if (!empty) { let o = 0; for (let i = 0; i < n; i++) if (d[i] === 1) o |= 1 << i; T[s] = hangs(o, R, C) ? 3 : 0; }
    else T[s] = w | m << 1;
    for (let i = 0; i < n; i++) { if (d[i]) { d[i]--; break; } d[i] = 2; }     // s - 1 in base 3
  }
  return T;
}

if (require.main === module) {
  const [R, C] = process.argv.slice(2).map(Number), n = R * C, T = solve(R, C);
  let hang = 0; for (let o = 0; o < 2 ** n; o++) hang += hangs(o, R, C);
  let wo = 0, mo = 0;
  for (let i = 0; i < n; i++) for (const v of [1, 2]) { if (T[v * 3 ** i] & 2) wo++; if (!(T[v * 3 ** i] & 1)) mo++; }
  console.log(`${R}x${C}: ${(100 * hang / 2 ** n).toFixed(1)}% of random cloths hang together | weaver starts: ${T[0] & 1 ? 'WEAVER' : 'MOTH'} (${wo}/${2 * n} openings win) | moth starts: ${T[0] & 2 ? 'WEAVER' : 'MOTH'} (${mo}/${2 * n} win)`);
}
module.exports = { hangs, solve };
