// The truth. Times are computed, never typed twice. Seconds since midnight; F = French station clock before the change = GMT + 9 min 21 s.
const OFF = 561;
const p2 = n => String(n).padStart(2, '0');
const g = (h, m, s = 0) => h * 3600 + m * 60 + s;               // GMT
const en = t => `${Math.floor(t / 3600) % 12 || 12}.${p2(Math.floor(t / 60) % 60)}`;
const ens = t => en(t) + '.' + (t % 60);
const fr = t => `${Math.floor(t / 3600)} h ${p2(Math.floor(t / 60) % 60)}`;
const DAY = { t: ['Thurs.', 'jeu.'], s: ['Sat.', 'sam.'], f: ['Fri.', 'ven.'] }, MON = { 1: ['Jan.', 'janv.'], 2: ['Feb.', 'févr.'], 3: ['March', 'mars'] };
const dt = (w, d, m) => ({ en: `${DAY[w][0]} ${d} ${MON[m][0]}`, fr: `${DAY[w][1]} ${d} ${MON[m][1]}`, key: `${d}-${m}` });
// date, off (French time), winner, odds, tape test (GMT, count), bets [who, GMT, horse, pounds]
const R = [
  ['t', 12, 1, [15, 10], 4, 3, [15, 5, 4], [['Mr A. Bird', 15, 7, 4, 5]]],
  ['s', 14, 1, [15, 20], 2, 5, null, [['Captain Wren', 14, 31, 6, 5]]],
  ['t', 19, 1, [15, 10], 7, 4, [15, 5, 7], [['Rev. P. Nance', 14, 15, 7, 2], ['Mrs Lark', 15, 8, 7, 5]]],
  ['s', 28, 1, [14, 50], 3, 2, null, [['Rev. P. Nance', 14, 20, 3, 1], ['Captain Wren', 14, 38, 5, 2]]],
  ['t', 2, 2, [15, 10], 5, 6, [15, 6, 5], [['Captain Wren', 14, 40, 1, 5], ['Mr J. Finch', 15, 8, 5, 5]]],
  ['t', 9, 2, [15, 30], 8, 4, [15, 25, 8], []],
  ['t', 16, 2, [15, 10], 1, 5, [15, 5, 7], [['Mr A. Bird', 15, 7, 7, 10]], 1],
  ['s', 18, 2, [14, 50], 6, 3, null, [['Captain Wren', 14, 44, 6, 2]]],
  ['t', 23, 2, [15, 10], 2, 7, [15, 5, 2], [['Rev. P. Nance', 14, 55, 3, 1], ['Mrs Lark', 15, 7, 2, 10]]],
  ['s', 25, 2, [15, 20], 9, 6, null, [['Rev. P. Nance', 14, 50, 4, 1]]],
  ['t', 2, 3, [15, 10], 6, 3, [15, 5, 6], [['Captain Wren', 15, 1, 2, 5], ['Mr J. Finch', 15, 8, 6, 10]]],
  ['f', 10, 3, [15, 40], 3, 8, [15, 35, 3], [['Mr A. Bird', 15, 38, 3, 50]]],
];
const WORD = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' };
const races = [], bets = [], vees = [], pays = [];
for (const [w, d, m, off, win, odds, v, bs, star] of R) {
  const D = dt(w, d, m), o = g(...off), fin = o + 240;
  races.push({ ...D, off: fr(o), fin: fr(fin), win, odds, star });
  if (v) vees.push({ ...D, t: g(v[0], v[1]), time: en(g(v[0], v[1])), n: v[2], note: d === 9 ? 'V, sent <span class="blot">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</span> times. (ink, sorry)' : `V, sent ${WORD[v[2]]} times.${{ '19-1': ' Asked if anything was wrong. NO.', '2-2': ' Then nothing.', '16-2': ' And a quarter of an hour later, all in a rush: ONE ONE ONE. We replied one what.', '10-3': ' On a Friday now.' }[D.key] || ''}` });
  for (const [who, h, mi, horse, st] of bs) {
    const t = g(h, mi), late = t + OFF > fin, afterOff = t + OFF > o && !late, won = horse === win;
    const spell = late ? 'PLEASE CONFIRM RECIEVED' : who[0] === 'R' ? 'GOD WILLING' : 'WREN';
    bets.push({ ...D, who, t, time: en(t), horse, st, late, afterOff, won, text: `HORSE ${WORD[horse].toUpperCase()} ${st} POUND${st > 1 ? 'S' : ''} ${spell}` });
    if (won && d !== 10) pays.push({ ...D, f: st * odds * 25, late });
  }
  if (d === 19) pays.reverse(), pays.sort((a, b) => 0);
}
pays.sort((a, b) => races.findIndex(r => r.key === a.key) - races.findIndex(r => r.key === b.key) || a.f - b.f);
vees.push({ en: 'Mon. 6 March', time: '10.15', n: 0, note: 'X, first Monday of the month. V, V, V until I stopped counting. That is at least a proper test.' });
vees.sort((a, b) => 0);
const stop = g(23, 50, 39), claim = g(23, 55, 10), cut = g(24, 0, 0);
module.exports = {
  OFF, races, bets, vees, pays, stop, claim, cut, en, ens, fr,
  claimE: ens(claim), capE: '38.94', capF: '0,142', perNaut: 0.33, naut: 1855, total: '219 688',
  people: ['Bihan', 'Hosking', 'Le Goffic', 'Madec', 'Morvan', 'Ollivier', 'Opie', 'Pascoe', 'Quick', 'Rosewarne', 'Rowe', 'Tripp', 'Vasseur'],
  tapes: [['24 déc.', 'DID YOU RECIEVE MY KNIGHT', 'e'], ['11 janv.', 'DID NOT RECEIVE YOURS', 'q'], ['4 févr.', 'NEVER RECIEVED BISHOP', 'e'], ['3 mars', 'WILL RECIEVE IT GLADLY', 'e'], ['10 mars', 'JE NE SUIS PAS', 'e', '..']],
  game: 'e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 d3 b5 Bb3 Bc5 Na3 Bd6 Qe2 O-O g3 Ne8 Nh4 Nb4 Nf5 g5 Qe3 g4 Nh6+ Kg7 c3 Nc6 Nxg4 Nf6 Qh6+ Kg8 Nxf6+ Qxf6 Qxf6 Bb7'.split(' '),
  sheets: [[1, 7], [8, 13], [14, 19]],
};
