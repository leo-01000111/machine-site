// Hat metatile substitution counts (H, T, P, F). Column j = contents of supertile j.
// Status: VERIFIED. Reconstructed first from (a) the area inflation φ⁴ in Smith et al. and
// (b) the frequency vector (1/3, 5/3−φ, 2φ−3, 2−φ) reported from Baake–Gähler–Sadun, then
// checked against Craig Kaplan's reference code (github.com/isohedral/hatviz, hat.js,
// constructMetatiles: new_H, new_T, new_P, new_F child lists), which gives the same counts.
(function (root) {
  'use strict';
  //            H' T' P' F'
  const M = [[3, 1, 2, 2],   // H
             [1, 0, 0, 0],   // T
             [3, 0, 1, 1],   // P
             [3, 0, 2, 3]];  // F
  const HATS = [4, 1, 2, 2];       // hats per metatile (paper Fig 2.5); H holds the 1 reflected hat
  const REFLECTED = [1, 0, 0, 0];

  const apply = (v) => M.map(r => r.reduce((s, x, j) => s + x * v[j], 0));
  function level(k, start) { let v = start || [1, 0, 0, 0]; for (let i = 0; i < k; i++) v = apply(v); return v; }

  const api = { M, HATS, REFLECTED, apply, level };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.HatSubst = api;
})(typeof window !== 'undefined' ? window : globalThis);
