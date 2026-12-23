/* Twelve wrong clocks. Time t is in seconds of local time since midnight on 1 January 2000. A dial has D = 43,200 seconds.
   hands(t): where the hour hand and the minute hand point, each as a fraction of a turn. next(t): seconds until it is right again. */
(function (root) {
const D = 43200, mod = (a, n) => ((a % n) + n) % n;
const at = s => [mod(s, D) / D, mod(s, 3600) / 3600];              // a proper pair of hands showing s
const every = (period, phase = 0) => t => { const r = mod(phase - t, period); return r < 1e-3 ? r + period : r; };
const SOL = 88775.244;                                            // a Martian day, in seconds
const MARS = D / (1 - 86400 / SOL);                               // how long until Mars time and ours agree on a dial
/* the clock that guesses: one guess a minute, out of 720. Which guess comes from the minute itself, so everybody sees the same one. */
const guess = m => { let x = (m * 2654435761) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; x = Math.imul(x, 3266489917) >>> 0; x ^= x >>> 16; return (x >>> 0) % 720; };
const CLOCKS = [
  { id: 'stopped', name: 'Stopped', how: 'Right twice a day.', hands: () => at(36600), next: every(D, 36600), rate: 2 },
  { id: 'back', name: 'Runs backwards', how: 'Right four times a day, so twice as good as a stopped one.', hands: t => at(-t), next: every(D / 2), rate: 4 },
  { id: 'fast', name: 'A minute fast', how: 'Never right. People set their whole lives by these.', hands: t => at(t + 60), next: () => Infinity, rate: 0 },
  { id: 'six', name: 'Six hours out', how: 'Never right. It is as wrong as a clock can be, all day long.', hands: t => at(t + D / 2), next: () => Infinity, rate: 0 },
  { id: 'double', name: 'Goes twice as fast', how: 'Right twice a day, like the stopped one, and much more tired.', hands: t => at(2 * t), next: every(D), rate: 2 },
  { id: 'swap', name: 'Has its hands on the wrong way round', how: 'Right 22 times a day, whenever one hand is on top of the other.', hands: t => { const [h, m] = at(t); return [m, h]; }, next: every(D / 11), rate: 22 },
  { id: 'loose', name: 'Has a loose minute hand', how: 'Right 24 times a day, at half past.', hands: t => [at(t)[0], .5], next: every(3600, 1800), rate: 24 },
  { id: 'guess', name: 'Guesses once a minute', how: 'Right about twice a day, so no better than a stopped one, and it has to try.', hands: t => at(guess(Math.floor(t / 60)) * 60), rate: 2,
    next: t => { const m0 = Math.floor(t / 60); for (let m = m0 + 1; m < m0 + 40000; m++) if (guess(m) === mod(m, 720)) return m * 60 - t; return Infinity; } },
  { id: 'slow', name: 'Loses a second a day', how: 'It was right when the year 2000 began, and it will be right again in April 2118.', hands: t => at(t - t / 86400), next: every(D * 86400), rate: 1 / 43200 },
  { id: 'mars', name: 'Set to a Martian day', how: 'Right every 18 or 19 days. Very good on Mars.', hands: t => at(t * 86400 / SOL), next: every(MARS), rate: 86400 / MARS },
  { id: 'fives', name: 'Can’t be bothered between fives', how: 'Right 288 times a day. It knows the rest and won’t say.', hands: t => at(Math.floor(t / 300) * 300), next: every(300), rate: 288 },
  { id: 'shy', name: 'Shy', how: 'Right whenever nobody can see it.', hands: (t, seen) => at(seen ? t + 9000 : t), next: () => NaN, rate: NaN }
];
const api = { CLOCKS, D, SOL, MARS, at, mod, guess };
if (typeof module !== 'undefined') module.exports = api; else root.WRONG = api;
})(typeof window !== 'undefined' ? window : globalThis);
