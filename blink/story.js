// What changes at each blink. Each line is laid over the one before; undefined things stay as they are.
(function (root) {
const T = [
  { table: 1, side: 1, chair1: 'in', boxes: 5, tbox: 1, mark: 1, tod: 'morning', sky: 'morning', tree: 'bare', sun: .9, door: 'closed', cups: [] },
  { coatA: 1, shoesA: 1, boxes: 4 },
  { radio: 1, cups: [[214, 576]], boxes: 3, door: 'ajar', tod: 'noon', sky: 'noon', sun: .2 },
  { door: 'closed', shade: 1, curtain: 'open', tbox: 0, boxes: 2 },
  { boxes: 0, obox: 1, rug: 'flat', plant: 1, lid: 1, tod: 'night', sky: 'night', lamp: 1, curtain: 'half' },
  { catbox: 'in', tod: 'morning', sky: 'morning', lamp: 0, curtain: 'open', sun: .8, clock: 9, cups: [[214, 576]] },
  { jig: 9, loose: 46, tod: 'night', sky: 'night', lamp: 1, clock: 9.5, catbox: 0, cat: 'chair0', cups: [[520, 590]] },
  { obox: 0, cat: 'sill', jig: 13, loose: 42, tod: 'noon', sky: 'noon', lamp: 0, sun: .1, tree: 'bud', clock: 12.2, cups: [] },
  { sky: 'rain', tod: 'noon', sun: undefined, umb: 1, letter: 'floor', clock: 3, jig: 16 },
  { cat: 'jig', letter: 'table', loose: 34, clock: 4, lamp: 1 },
  { cat: 'rug', piece: 'leg', letter: 0, tod: 'morning', sky: 'morning', sun: .8, clock: 8, umb: 0, lamp: 0 },
  { cat: 0, tod: 'night', sky: 'night', lamp: 1, cups: [[206, 580], [528, 584, 1]], jig: 19, clock: 10, chair2: 'in', coatB: 1, shoesB: 1 },
  { coatB: 0, shoesB: 0, tod: 'morning', sky: 'morning', lamp: 0, sun: .9, cups: [[528, 584, 1]], piece: 'mid', cat: 'floor', clock: 7.5 },
  { cat: 'side', piece: 'half', cups: [] },
  { cat: 'look', piece: 'corner', clock: 8 },
  { cat: 'rug', coatB: 1, shoesB: 1, vase: 'fresh', jig: 27, tree: 'leaf', plant: 2, loose: 26, tod: 'evening', sky: 'evening', sun: -.8, clock: 6, cups: [[206, 580], [528, 584, 1]] },
  { cat: 'sill', books: 1, clock: 7, jig: 31, loose: 20, cups: [], umb: 1, hat: 1 },
  { broom: 1, cat: 'top', piece: 0, vase: 'dry', clock: 11, rug: 'corner', tod: 'noon', sky: 'noon', sun: .2 },
  { broom: 0, rug: 'flat', vase: 0, cat: 'chair', tod: 'night', sky: 'night', lamp: 1, curtain: 'closed', jig: 35, loose: 14, clock: 9.2, cups: [[206, 580, 1], [528, 584]] },
  { frame: 'crooked', cat: 'rug', curtain: 'open', tod: 'morning', sky: 'morning', lamp: 0, sun: .7, tree: 'full', clock: 9, jig: 38, loose: 10, cups: [] },
  { frame: 'straight', plant: 3, cat: 'sill', jig: 42, loose: 5, clock: 10, cups: [[206, 580], [528, 584, 1]], vase: 'fresh' },
  { jig: 44, loose: 0, cat: 'chair', tod: 'night', sky: 'night', lamp: 1, clock: 11.5 },
  { cat: 'top', rug: 'corner', lid: 0, chair2: 'down', drawers: 1, clock: 11.9 },
  { rug: 'rolled', chair1: 'down', cat: 'sillsit', curtain: 'half', vase: 0, clock: 12.4, cups: [] },
  { rug: 'flat', chair1: 'in', chair2: 'in', drawers: 0, lid: 1, cat: 'rug', coatA: 0, coatB: 0, shoesA: 0, shoesB: 0, hat: 0, tod: 'morning', sky: 'morning', lamp: 0, sun: .8, curtain: 'open', clock: 8.3 },
  { coatA: 1, coatB: 1, shoesA: 1, shoesB: 1, jig: 45, patch: 1, tod: 'evening', sky: 'evening', sun: -.8, cat: 'floor', clock: 6.4, cups: [[206, 580], [528, 584, 1]] },
  { jig: 0, hung: 1, coatA: 0, coatB: 0, lid: 0, flowers: 1, hat: 0, umb: 0, tree: 'autumn', tod: 'noon', sky: 'noon', sun: .2, plant: 4, cat: 'sill', clock: 12, cups: [], coatC: 1 },
  { chair1: 'win', cups: [[206, 580], [250, 588, 1]], cat: 'chair', clock: 1.5, letter: 'table' },
  { sky: 'rain', tod: 'noon', sun: undefined, boxes: 2, books: 0, clock: 10, cat: 'rug', flowers: 0, cups: [[528, 584, 1]] },
  { boxes: 4, radio: 0, hung: 0, mark2: 1, frame: 0, rug: 0, cat: 'boxtop', clock: 4, letter: 0, cups: [] },
  { boxes: 5, tbox: 1, curtain: 0, shade: 0, clock: 0, cat: 0, plant: 0, shoesA: 0, shoesB: 0, tod: 'evening', sky: 'evening', sun: -.6, tree: 'bare', chair2: 0 },
  { boxes: 0, tbox: 0, table: 0, side: 0, chair1: 0, ghost: 1, piece: 'bare', sky: 'snow', tod: 'noon', sun: undefined, door: 'closed' },
  { sky: 'snow', tod: 'noon', door: 'ajar', piece: 0, steps: 1 },
  { door: 'closed', steps: 0, sky: 'morning', tod: 'morning', sun: .9 },
];
function at(n) { const s = { cycle: Math.floor(n / T.length) }; for (const p of T.slice(0, n % T.length + 1)) for (const k in p) s[k] = p[k]; if (s.cat === 'chair0') { s.cat = 0; } return s; }
// For somebody who can't see the picture: the same evidence in words, without comment.
function say(s) {
  const o = [], a = (c, t) => { if (c) o.push(t); };
  a(1, { morning: 'Morning', noon: 'Daytime', evening: 'Evening', night: 'Night' }[s.tod] + ({ rain: ', raining', snow: ', snow outside' }[s.sky] || '')); a(1, 'the tree outside is ' + { bare: 'bare', bud: 'in bud', leaf: 'coming into leaf', full: 'full', autumn: 'orange' }[s.tree]);
  a(s.boxes, `${s.boxes} cardboard boxes`); a(s.obox, 'one open box' + (s.catbox ? ' with a cat in it' : '')); a(!s.table && !s.side && !s.boxes, 'the room is empty'); a(s.chair1 && !s.chair2, 'one chair'); a(s.chair1 && s.chair2, 'two chairs' + (s.chair2 === 'down' ? s.chair1 === 'down' ? ', both on their backs' : ', one on its back' : ''));
  a(s.coatA && s.coatB, 'two coats on the hooks'); a(s.coatA && !s.coatB, 'one coat on the hooks'); a((s.cups || []).length, `${(s.cups || []).length === 2 ? 'two cups' : 'one cup'}`); a(s.plant, ['', 'a small plant', 'a plant', 'a large plant', 'a very large plant'][s.plant || 0]);
  a(s.jig, 'on the table a jigsaw of a boat with a red sail, ' + (s.jig === 45 ? 'finished, with one piece the wrong red' : s.jig === 44 ? 'finished except for one piece' : s.jig > 33 ? 'nearly done' : s.jig > 21 ? 'half done' : 'just begun')); a(s.hung, 'the jigsaw framed on the wall');
  a(s.cat, 'the cat is ' + { sill: 'on the window sill', sillsit: 'on the window sill, watching', jig: 'sitting on the jigsaw', chair: 'asleep on a chair', floor: 'on the floor beside something red', side: 'lying by the sideboard', look: 'looking under the sideboard', rug: 'asleep on the rug', top: 'on the sideboard', boxtop: 'on a box' }[s.cat] || 'about');
  a(s.piece, 'a red jigsaw piece ' + { leg: 'on the floor by the table', mid: 'on the floor', half: 'half under the sideboard', corner: 'almost out of sight under the sideboard', bare: 'on the bare floor, where the sideboard was' }[s.piece]); a(s.rug === 'rolled', 'the rug is rolled up'); a(s.drawers, 'the drawers are open'); a(s.broom, 'a broom'); a(s.letter === 'floor', 'a letter under the door'); a(s.door === 'ajar', 'the door is open'); a(s.steps, 'snowy footprints, in and out');
  return o.join('; ') + '.';
}
root.STORY = { n: T.length, at, say }; if (typeof module !== 'undefined') module.exports = root.STORY;
})(typeof window === 'undefined' ? globalThis : window);
