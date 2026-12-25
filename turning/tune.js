/* Turning over. Fifteen tines, two octaves of C major, 0 (low C) to 14 (high C). Turned over, tine i is tine 14 - i:
   C E G becomes C A F, so C and F change places, A minor stays what it is, and a G seventh without its G stays one too. The last bar is only Cs. */
'use strict';
(function (root) {
  // each bar: the upper hand | the lower hand; "0:11" is tine 11 on the first of three beats
  const T = `0:11 1:9|0:0 1:4 / 0:9 2:8|0:5 1:7 / 0:10 1:12 2:10|0:3 1:5 / 0:8|0:6 1:4
   0:11 1:9 2:11|0:2 2:4 / 0:14 2:12|0:5 1:7 / 0:11 1:10 2:8|0:4 2:6 / 0:9|0:0 1:4
   0:12 1:10 2:12|0:3 1:7 / 0:11 2:9|0:2 1:4 / 0:10 1:12|0:1 1:5 / 0:9 1:7|0:5
   0:12 1:13 2:14|0:3 2:5 / 0:13 2:11|0:4 1:6 / 0:10 1:8|0:4 / 0:7|0:0`;
  const BARS = T.replace(/\n\s*/g, ' / ').split(' / ').map(b => b.split('|').map(h => h.trim().split(' ').map(n => n.split(':').map(Number))));
  const notes = BARS.flatMap((b, i) => b.flatMap((h, k) => h.map(([t, n]) => ({ t: 3 * i + t, n, hand: k })))).sort((a, b) => a.t - b.t);
  const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'], SEMI = [0, 2, 4, 5, 7, 9, 11], midi = n => 60 + 12 * Math.floor(n / 7) + SEMI[n % 7], over = n => 14 - n;
  const api = { BARS, notes, BEATS: BARS.length * 3, midi, over, name: n => NAMES[n % 7], hz: n => 440 * 2 ** ((midi(n) - 69) / 12) };
  if (typeof module !== 'undefined') module.exports = api; else root.TUNE = api;
})(typeof window !== 'undefined' ? window : globalThis);
