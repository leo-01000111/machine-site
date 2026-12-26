// node test.js: for all 676 pairs, are the shadows right, does it hold together, does it stand up?
const { FONT, U, H, mm, make, project, grid } = require('./model.js'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; if (bad < 12) console.log('FAIL', m); } };
const inside = (l, x, y) => { let r = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if ((l[i][1] > y) !== (l[j][1] > y) && x < (l[j][0] - l[i][0]) * (y - l[i][1]) / (l[j][1] - l[i][1]) + l[i][0]) r = !r; return r; };
const shade = (o, t, W, x, z) => project(o, t).some(p => p.filter(l => inside(l, x, z)).length % 2);
const L = Object.keys(FONT), stat = { whole: 0, stands: 0, easy: 0 }, loose = [], falls = [], easy = [], fid = [];
for (const a of L) for (const b of L) {
  const o = make(a, b), G = grid(a), K = grid(b);
  let good = true; for (let z = 0; z < H; z++) { for (let x = 0; x < G.w; x++) if (shade(o, 0, G.w, (x + .5 - G.w / 2) * U + .3, (mm(z) + mm(z + 1)) / 2 + .2) !== G.on(x, z)) good = false; for (let y = 0; y < K.w; y++) if (shade(o, Math.PI / 2, K.w, (y + .5 - K.w / 2) * U + .3, (mm(z) + mm(z + 1)) / 2 + .2) !== K.on(y, z)) good = false; } ok(good, 'shadows of ' + a + b);
  ok(o.joints.length > 0 && o.P.every(p => p.cuts.every(c => c.hi > c.lo)), 'joints ' + a + b);
  if (o.whole) stat.whole++; else loose.push(a + b); if (o.margin > 3) stat.stands++; else falls.push(a + b); ok(o.whole || o.blocked, 'in one piece, or not offered ' + a + b); ok(o.margin > 8, 'stands ' + a + b + ' ' + o.margin); ok(!o.weak, 'no piece hangs by one joint ' + a + b); if (o.blocked) stat.no = (stat.no || 0) + 1; else if (o.thread) stat.thread = (stat.thread || 0) + 1; else { stat.easy++; easy.push(a + b); } if (!o.blocked && o.thread) fid.push(a + b + o.thread);
}
console.log(stat, 'not in one piece:', loose.join(' ') || 'none'); console.log('would tip over (' + falls.length + '):', falls.slice(0, 60).join(' '));
console.log('easy', easy.join(' ')); console.log('thread', fid.join(' ')); const o = make('L', 'F'); console.log('LF', { pieces: o.P.length, slats: o.slats, joints: o.joints.length, margin: o.margin, thread: o.thread, blocked: o.blocked, weak: o.weak });
console.log(bad ? bad + ' failed of ' + n : n + ' checks, all good'); process.exit(bad ? 1 : 0);
