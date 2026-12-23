// The dissonance model (Plomp & Levelt, Sethares' fit), the same as dissonance.py, for the page.
(function (root) {
  const D = 0.24, S1 = 0.0207, S2 = 18.96, B1 = 3.51, B2 = 5.75;
  function pair(f1, f2, a1, a2) {
    const lo = Math.min(f1, f2), hi = Math.max(f1, f2);
    const x = D / (S1 * lo + S2) * (hi - lo);
    return Math.min(a1, a2) * (Math.exp(-B1 * x) - Math.exp(-B2 * x));
  }
  function total(fs, as) {
    let s = 0;
    for (let i = 0; i < fs.length; i++) for (let j = i + 1; j < fs.length; j++) s += pair(fs[i], fs[j], as[i], as[j]);
    return s;
  }
  // a timbre against itself transposed by r
  function at(ratios, amps, base, r) {
    const fs = [], as = [];
    ratios.forEach((q, k) => { fs.push(base * q, base * q * r); as.push(amps[k], amps[k]); });
    return total(fs, as);
  }
  const api = { pair, total, at };
  if (typeof module !== 'undefined') module.exports = api; else root.Model = api;
})(this);
