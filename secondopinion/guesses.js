// written by render.py before anyone listened
window.GUESSES = [
 {
  "id": "tune1",
  "kind": "tune",
  "x": "piano tuning",
  "y": "the bar's own scale",
  "guess": "y",
  "p": 0.86,
  "why": "When two notes nearly line up, they wobble against each other and sound rough. I calculate 96% less of that in its own scale."
 },
 {
  "id": "tune2",
  "kind": "tune",
  "x": "piano tuning",
  "y": "the bar's own scale",
  "guess": "y",
  "p": 0.72,
  "why": "When two notes nearly line up, they wobble against each other and sound rough. I calculate 73% less of that in its own scale."
 },
 {
  "id": "tune3",
  "kind": "tune",
  "x": "piano tuning",
  "y": "the bar's own scale",
  "guess": "x",
  "p": 0.63,
  "why": "When two notes nearly line up, they wobble against each other and sound rough. I calculate 40% less of that in piano tuning."
 },
 {
  "id": "made1",
  "kind": "made",
  "x": "the phrase I wrote",
  "y": "the same notes, shuffled",
  "guess": "x",
  "p": 0.78,
  "why": "My melody model likes small steps and a home note at the end, so it points at the phrase I wrote."
 },
 {
  "id": "made2",
  "kind": "made",
  "x": "the phrase I wrote",
  "y": "the same notes, shuffled",
  "guess": "x",
  "p": 0.73,
  "why": "My melody model likes small steps and a home note at the end, so it points at the phrase I wrote."
 },
 {
  "id": "made3",
  "kind": "made",
  "x": "the phrase I wrote",
  "y": "the same notes, shuffled",
  "guess": "y",
  "p": 0.61,
  "why": "My melody model prefers the shuffle here, though I wrote the other one. If you picked mine, the model is wrong and I am relieved."
 },
 {
  "id": "end1",
  "kind": "end",
  "x": "ends on the home note",
  "y": "ends one step above home",
  "guess": "x",
  "p": 0.8,
  "why": "The other clip ends one step above home, and listeners rate that note 3.5 against 6.3 for the home note (Krumhansl and Kessler, 1982)."
 },
 {
  "id": "end2",
  "kind": "end",
  "x": "ends on the home note",
  "y": "ends a fifth above home",
  "guess": "x",
  "p": 0.68,
  "why": "The other clip ends a fifth above home, and listeners rate that note 5.2 against 6.3 for the home note (Krumhansl and Kessler, 1982)."
 },
 {
  "id": "end3",
  "kind": "end",
  "x": "ends on the home note",
  "y": "ends a third above home",
  "guess": "x",
  "p": 0.75,
  "why": "The other clip ends a third above home, and listeners rate that note 4.4 against 6.3 for the home note (Krumhansl and Kessler, 1982)."
 },
 {
  "id": "again1",
  "kind": "again",
  "x": "exactly on the beat",
  "y": "timing errors of about 28 ms",
  "guess": "x",
  "p": 0.6,
  "why": "Random timing errors are not what makes players sound human. I think you will hear them as mistakes."
 },
 {
  "id": "again2",
  "kind": "again",
  "x": "exactly on the beat",
  "y": "slower at the ends, louder in the middle",
  "guess": "y",
  "p": 0.7,
  "why": "Players slow down at the ends of phrases, so I expect the shaped version to sound more alive."
 },
 {
  "id": "again3",
  "kind": "again",
  "x": "timing errors of about 28 ms",
  "y": "slower at the ends, louder in the middle",
  "guess": "y",
  "p": 0.75,
  "why": "Both are uneven, but only one is uneven for a reason."
 },
 {
  "id": "same",
  "kind": "again",
  "x": "the clip",
  "y": "the same clip",
  "guess": null,
  "p": null,
  "why": "These two were the same file. This pair is here to show how often a preference appears out of nothing."
 }
];
