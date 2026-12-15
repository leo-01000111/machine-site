// Elementary cellular automata: a row of cells, each 0 or 1; the next value of a cell is
// rule bit number (4·left + 2·self + right). 256 rules (Wolfram numbering).
(function (root) {
  'use strict';

  // Evolve from a single 1 in the middle (or a given row) for `steps` rows. Width grows
  // with the light cone so nothing touches an edge: width = 2·steps + 1.
  function run(rule, steps, initial) {
    const w = initial ? initial.length : 2 * steps + 1;
    let row = initial ? Uint8Array.from(initial) : new Uint8Array(w);
    if (!initial) row[steps] = 1;
    const rows = [row];
    for (let t = 0; t < steps; t++) {
      const next = new Uint8Array(w);
      for (let i = 0; i < w; i++) {
        const l = i > 0 ? row[i - 1] : 0, c = row[i], r = i < w - 1 ? row[i + 1] : 0;
        next[i] = (rule >> (4 * l + 2 * c + r)) & 1;
      }
      rows.push(next); row = next;
    }
    return rows;
  }

  // Symmetries: mirror (swap left/right) and complement (swap 0/1).
  function mirror(rule) {
    let m = 0;
    for (let k = 0; k < 8; k++) { const l = k >> 2 & 1, c = k >> 1 & 1, r = k & 1; if (rule >> k & 1) m |= 1 << (4 * r + 2 * c + l); }
    return m;
  }
  function complement(rule) {
    let m = 0;
    for (let k = 0; k < 8; k++) if (!((rule >> (7 - k)) & 1)) m |= 1 << k;
    return m;
  }
  function classOf(rule) {
    const all = [rule, mirror(rule), complement(rule), mirror(complement(rule))];
    return Math.min(...all);
  }

  const api = { run, mirror, complement, classOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ECA = api;
})(typeof window !== 'undefined' ? window : globalThis);
