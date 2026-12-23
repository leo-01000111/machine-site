/* How the harp answers. A phrase is a list of {s: string 0..11, t: seconds from the start}.
   The strings are a major pentatonic scale, so string 0, 5 and 10 are home.

   One rule holds always: if you finished away from home the answer goes home, and if you finished at home
   it ends away, so that somebody has to say something. The rest of the answer is your phrase, changed. */
(function (root) {
  'use strict';
  const N = 12, HOME = [0, 5, 10], AWAY = [1, 3, 6, 8, 11], LONGEST = 14;
  const isHome = s => s % 5 === 0;
  const fold = s => { while (s < 0 || s >= N) s = s < 0 ? -s : 2 * (N - 1) - s; return s; };          // bounce off the ends of the harp
  const near = (s, set) => set.reduce((a, b) => Math.abs(b - s) < Math.abs(a - s) ? b : a);
  const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  const WAYS = {
    copy: { say: 'your phrase with another ending', f: p => p.slice() },
    mirror: { say: 'your phrase upside down', f: p => p.map(s => fold(2 * p[0] - s)) },
    back: { say: 'your phrase backwards', f: p => p.slice().reverse() },
    lower: { say: 'your phrase two strings lower', f: p => p.map(s => fold(s - 2)) },
    higher: { say: 'your phrase two strings higher', f: p => p.map(s => fold(s + 2)) },
    tail: { say: 'the end of your phrase, going down in steps', f: p => { const k = p.slice(-Math.min(3, p.length)); return [...k, ...k.map(s => fold(s - 1)), ...k.map(s => fold(s - 2))]; }, need: 3 },
    fill: { say: 'your phrase with the gaps filled in', f: p => p.flatMap((s, i) => i + 1 < p.length && Math.abs(p[i + 1] - s) > 1 ? [s, Math.round((s + p[i + 1]) / 2)] : [s]), need: 2 },
  };

  /* phrase, the way used last time, random() -> { notes, way, say, home } */
  function answer(phrase, last, random) {
    const cut = phrase.slice(-LONGEST), p = cut.map(n => n.s), t0 = cut[0].t, on = cut.map(n => n.t - t0);
    const step = cut.length > 1 ? on[on.length - 1] / (cut.length - 1) : .4;
    let ways = Object.keys(WAYS).filter(w => w !== last && (WAYS[w].need || 1) <= p.length);
    if (last === undefined && p.length > 1) ways = ['copy'];                    // first show that you were listening
    // a change you can't hear is no change
    if (ways[0] !== 'copy' || ways.length > 1) ways = ways.filter(w => w === 'copy' || !same(WAYS[w].f(p), p));
    const way = ways[Math.floor(random() * ways.length)] || 'copy';
    let q = WAYS[way].f(p).slice(0, LONGEST + 4), t;
    if (q.length === p.length) t = on.slice();                                   // keep your rhythm
    else if (way === 'fill') { t = []; p.forEach((s, i) => { t.push(on[i]); if (i + 1 < p.length && Math.abs(p[i + 1] - s) > 1) t.push((on[i] + on[i + 1]) / 2); }); t = t.slice(0, q.length); }
    else { const k = Math.min(3, p.length), tail = on.slice(-k).map(x => x - on[on.length - k]), len = tail[k - 1] + Math.max(.18, Math.min(step, .7)); t = q.map((_, i) => Math.floor(i / k) * len + tail[i % k]); }
    const home = !isHome(p[p.length - 1]), target = near(q[q.length - 1], home ? HOME : AWAY);
    if (q.length === 1) { q.push(target); t.push(.5); if (q[0] === target) q[0] = target >= 2 ? target - 2 : target + 2; }     // one note gets two back
    else { q[q.length - 1] = target; if (q[q.length - 2] === target) q[q.length - 2] = target >= 1 ? target - 1 : target + 1; }
    return { notes: q.map((s, i) => ({ s, t: t[i] })), way, say: WAYS[way].say, home };
  }
  const api = { answer, isHome, N, WAYS, LONGEST };
  if (typeof module !== 'undefined') module.exports = api; else root.Duet = api;
})(typeof window !== 'undefined' ? window : globalThis);
