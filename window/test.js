// node test.js : together the message, apart nothing at all
const { PAT, split, stack } = require('./share.js'); const { randomInt } = require('crypto'); let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
const H = 40, W = 60, msg = Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_, x) => +(x > 10 && x < 30 && y > 8 && y < 30)));
const [a, b] = split(msg, randomInt), s = stack(a, b), cell = (g, x, y) => [g[2 * y][2 * x], g[2 * y][2 * x + 1], g[2 * y + 1][2 * x], g[2 * y + 1][2 * x + 1]];
let good = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) good += cell(s, x, y).reduce((p, q) => p + q) === (msg[y][x] ? 4 : 2);
ok(good === H * W, 'stacked: letters black, paper half black');
// apart: for each sheet, every one of the 6 patterns is exactly as likely under a letter as under paper
for (const which of [0, 1]) for (const bit of [0, 1]) { const c = {}; for (let r = 0; r < 6; r++) { const k = cell(split([[bit]], () => r)[which], 0, 0).join(''); c[k] = (c[k] || 0) + 1; } ok(PAT.every(p => c[p.join('')] === 1), `sheet ${which + 1}, bit ${bit}: uniform`); }
for (const g of [a, b]) for (let y = 0; y < H; y += 7) for (let x = 0; x < W; x += 5) ok(cell(g, x, y).reduce((p, q) => p + q) === 2, 'every cell half black');
console.log(`${n - bad} passed, ${bad} failed`); process.exit(bad ? 1 : 0);
