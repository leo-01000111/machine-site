// node test.js: every state draws, nothing in the story contradicts itself, and the piece can be followed all the way.
const { at, say, n } = require('./story.js'), { room, NX, NY, LOST, order } = require('./room.js'); let k = 0, bad = 0; const ok = (c, m) => { k++; if (!c) { bad++; console.log('FAIL', m); } };
ok(new Set(order).size === NX * NY && order[order.length - 1] === LOST, 'the lost piece goes in last');
let prev = 0, seen = [];
for (let i = 0; i < n; i++) { const s = at(i), svg = room(s); ok(!/undefined|NaN/.test(svg), 'draws ' + i); ok(!/undefined/.test(say(s)), 'says ' + i);
  if (s.jig) { ok(s.jig >= prev, 'the jigsaw only grows ' + i); prev = s.jig; ok(s.jig < NX * NY || s.patch, 'it is never finished with the real piece ' + i); ok(s.table, 'needs a table'); }
  if (s.piece) seen.push([i, s.piece]); if (['half', 'corner'].includes(s.piece)) ok(s.side, 'under a sideboard that is there ' + i); if (['top'].includes(s.cat)) ok(s.side, 'cat on the sideboard ' + i); if (s.cat === 'chair') ok(s.chair2 === 'in', 'cat on a standing chair ' + i); if (s.cat === 'rug') ok(s.rug === 'flat' || s.rug === 'corner', 'cat on a rug ' + i);
  if (i) ok(svg !== room(at(i - 1)), 'something changes ' + i); }
ok(seen[0][1] === 'leg' && seen[seen.length - 1][1] === 'bare', 'the piece falls and is found'); ok(at(n).cycle === 1 && at(n).boxes === 5, 'then somebody else moves in');
console.log(bad ? bad + ' failed' : k + ' checks, all good', '| piece visible at', seen.map(x => x[0]).join(' ')); process.exit(bad ? 1 : 0);
