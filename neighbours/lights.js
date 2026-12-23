// Copied from ../characteristics/lights.js; this copy squeezes over-long groups and reads Mo(AB).
// Light characteristics (the chart abbreviations for how a navigation light flashes)
// turned into a timeline of light-on intervals over one period.
// parse("Fl(2) R 5s") -> { text, period, colours, phases: [{t, d, colour}] }  (t, d in seconds)
// Timings are conventions chosen here, inside the IALA definitions:
//   Fl: flash 0.5 s (shorter than the dark), group flashes 1.5 s apart
//   LFl: flash 2 s;  Q: 60/min;  VQ: 120/min;  UQ: 240/min
//   Oc: eclipse 1 s (light longer than dark);  Iso: equal light and dark
//   Mo: dot 0.5 s, dash 1.5 s, gaps 0.5 s
(function (root) {
  const MORSE = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
    I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-',
    R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
  const QUICK = { Q: 1, VQ: 0.5, UQ: 0.25 };          // cycle length of one quick flash
  const COLOURS = ['Bu', 'W', 'R', 'G', 'Y'];

  function err(m) { throw new Error(m); }

  // one part, e.g. Fl, Fl(3), Fl(2+1), LFl, Q(6), Oc(2), Iso, Mo(U), F
  // returns { kind, groups:[n,...], continuous }
  function part(tok) {
    const m = /^(Fl|LFl|Q|VQ|UQ|Oc|Iso|Mo|F)(?:\(([^)]+)\))?$/.exec(tok);
    if (!m) err('unknown light "' + tok + '"');
    const kind = m[1], arg = m[2];
    if (kind === 'Mo') {
      if (!arg || !/^[A-Z]{1,3}$/.test(arg)) err('Mo needs letters, like Mo(A)');
      return { kind, letter: arg };
    }
    if (arg === undefined) return { kind, groups: [1], plain: true };
    if (!/^\d+(\+\d+)*$/.test(arg)) err('group "' + arg + '" should look like 2 or 2+1');
    const groups = arg.split('+').map(Number);
    if (groups.some(n => n < 1 || n > 12)) err('groups go from 1 to 12');
    return { kind, groups, plain: false };
  }

  function parse(text) {
    const src = String(text).trim().replace(/\s+/g, ' ');
    if (!src) err('empty');
    let rest = src, alt = false;
    if (/^Al\.?\s*/.test(rest)) { alt = true; rest = rest.replace(/^Al\.?\s*/, ''); }
    const toks = rest.split(' ');
    const kinds = toks.shift().split('+').reduce((acc, s) => {
      // "Q(6)+LFl" splits fine; "Fl(2+1)" must not be split inside the brackets
      if (acc.length && (acc[acc.length - 1].match(/\(/g) || []).length > (acc[acc.length - 1].match(/\)/g) || []).length) {
        acc[acc.length - 1] += '+' + s;
      } else acc.push(s);
      return acc;
    }, []).map(part);

    let colours = ['W'], period = null;
    for (const t of toks) {
      if (/^\d+(\.\d+)?s$/.test(t)) { period = parseFloat(t); continue; }
      const cs = t.match(/Bu|W|R|G|Y/g);
      if (cs && cs.join('') === t) { colours = cs; continue; }
      err('cannot read "' + t + '"');
    }
    if (alt && colours.length < 2) err('Al. needs two colours, like Al.WR');

    // build the light-on intervals of one period
    const on = [];                      // {d, gapAfter}
    const add = (d, g) => on.push({ d, g });
    let continuous = false;
    for (const p of kinds) {
      if (p.kind === 'F') { continuous = true; continue; }
      if (p.kind === 'Mo') {
        for (const letter of p.letter) {
          for (const c of MORSE[letter]) add(c === '.' ? 0.5 : 1.5, 0.5);
          on[on.length - 1].g = 1.5;
        }
        continue;
      }
      if (p.kind in QUICK) {
        const c = QUICK[p.kind];
        if (p.plain) { add(c * 0.4, c * 0.6); continue; }   // continuous quick: one flash per cycle
        p.groups.forEach((n, i) => {
          for (let k = 0; k < n; k++) add(c * 0.4, c * 0.6);
          if (i < p.groups.length - 1) on[on.length - 1].g = 2 * c;
        });
        on[on.length - 1].g = Math.max(on[on.length - 1].g, c);
        continue;
      }
      if (p.kind === 'Oc') {          // light, then short eclipses
        p.groups.forEach((n, i) => { for (let k = 0; k < n; k++) add(k === 0 && i === 0 ? null : 1, 1); });
        continue;
      }
      if (p.kind === 'Iso') { add(null, null); continue; }
      const fd = p.kind === 'LFl' ? 2 : 0.5;
      p.groups.forEach((n, i) => {
        for (let k = 0; k < n; k++) add(fd, 1);
        if (i < p.groups.length - 1) on[on.length - 1].g = 2.5;
      });
      on[on.length - 1].g = 1.5;
    }

    if (continuous && !on.length) {
      return { text: src, period: period || 4, colours, phases: [{ t: 0, d: period || 4, colour: colours[0] }], fixed: true };
    }
    const only = kinds.filter(k => k.kind !== 'F');
    const quickOnly = only.length === 1 && only[0].kind in QUICK && only[0].plain;
    if (period === null) {
      if (quickOnly) period = QUICK[only[0].kind];
      else err('needs a period, like 10s');
    }

    const k0 = only[0].kind;
    if (k0 === 'Iso') {
      on[0] = { d: period / 2, g: period / 2 };
    } else if (k0 === 'Oc') {
      // the eclipses (1 s each, 1 s of light between) sit at the end of the period
      const n = on.length;
      const eclipses = 2 * n - 1;
      if (eclipses >= period) err('period too short for Oc(' + n + ')');
      const lead = period - eclipses;
      const res = [{ t: 0, d: lead, colour: colours[0] }];
      let t = lead + 1;
      for (let i = 1; i < n; i++) { res.push({ t, d: 1, colour: colours[0] }); t += 2; }
      return finish(src, period, colours, res, alt);
    }

    // flashes from t = 0, the dark fills the rest of the period
    // (neighbours copy) real lights sometimes pack their flashes tighter than these
    // conventions; squeeze the whole group into 70% of the period instead of failing.
    let need = 0;
    on.forEach((x, i) => { need += x.d + (i < on.length - 1 ? x.g : 0); });
    const squeeze = need > 0.7 * period ? 0.7 * period / need : 1;
    let t = 0; const res = [];
    on.forEach((x, i) => {
      res.push({ t, d: x.d * squeeze, colour: colours[0] });
      t += (x.d + (i < on.length - 1 ? x.g : 0)) * squeeze;
    });
    if (k0 === 'Fl' || k0 === 'LFl') {
      const lit = res.reduce((s, x) => s + x.d, 0);
      if (lit >= period - lit) err('a flashing light is dark longer than it is lit');
    }
    return finish(src, period, colours, res, alt);
  }

  function finish(text, period, colours, phases, alt) {
    phases.forEach((p, i) => { p.colour = alt ? colours[i % colours.length] : colours[0]; });
    return { text, period, colours, phases, fixed: false };
  }
  function round(x) { return Math.round(x * 100) / 100; }

  // fraction of the period that is lit
  function duty(L) { return L.phases.reduce((s, p) => s + p.d, 0) / L.period; }
  // is the light on at time t (seconds, any t >= 0)?
  function lit(L, t) {
    if (L.fixed) return L.phases[0].colour;
    const u = ((t % L.period) + L.period) % L.period;
    for (const p of L.phases) if (u >= p.t && u < p.t + p.d) return p.colour;
    return null;
  }

  const api = { parse, duty, lit, MORSE, COLOURS };
  if (typeof module !== 'undefined') module.exports = api; else root.Lights = api;
})(this);
