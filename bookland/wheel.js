// The geometry of the customs wheel, shared by the page (drawing) and test.js (checking).
//
// Base disc: a fixed ring of totals 0-9, total k centred at angle 36k degrees (clockwise from top).
// Top disc: an arrow at 0 degrees and two rings of digits:
//   ring "one"   (1st, 3rd, 5th ... 13th digit, weight 1): digit d at 36 d degrees
//   ring "three" (2nd, 4th ... 12th digit,      weight 3): digit d at 36 (3d mod 10) degrees
// A step: turn the top disc so its arrow points at the current total t (rotation 36 t),
// find the digit on the right ring, read the total printed beside it on the base.
// After all 13 digits of a valid EAN-13 the total is 0.
(function (root) {
  const STEP = 36;
  const angleOne = d => STEP * d;
  const angleThree = d => STEP * ((3 * d) % 10);
  const ringFor = i => (i % 2 === 0 ? 'one' : 'three');      // i = 0-based position
  const angleOn = (ring, d) => (ring === 'one' ? angleOne(d) : angleThree(d));
  // which base total sits at an absolute angle (degrees)
  const baseAt = a => Math.round((((a % 360) + 360) % 360) / STEP) % 10;

  // walk the wheel through a string of digits; returns every step
  function walk(digits) {
    const ds = String(digits).replace(/\D/g, '').split('').map(Number);
    let t = 0;
    const steps = [];
    ds.forEach((d, i) => {
      const ring = ringFor(i);
      const rotation = STEP * t;
      const next = baseAt(rotation + angleOn(ring, d));
      steps.push({ i, d, ring, from: t, rotation, to: next });
      t = next;
    });
    return { steps, total: t };
  }

  // the usual arithmetic, for comparison
  function checkDigit(first12) {
    const ds = String(first12).replace(/\D/g, '').split('').map(Number);
    const s = ds.reduce((acc, d, i) => acc + d * (i % 2 ? 3 : 1), 0);
    return (10 - (s % 10)) % 10;
  }
  const valid = code => {
    const ds = String(code).replace(/\D/g, '');
    return ds.length === 13 && checkDigit(ds.slice(0, 12)) === Number(ds[12]);
  };

  const api = { STEP, angleOne, angleThree, angleOn, ringFor, baseAt, walk, checkDigit, valid };
  if (typeof module !== 'undefined') module.exports = api; else root.Wheel = api;
})(this);
