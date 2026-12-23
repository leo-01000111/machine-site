/* Out of order: a house in section, drawn from a description of who is where. */
(function (root) {
const FH = 132, TOP = 62, G = 5;                      // floor height; floors are 5 (top) .. 0 (hall)
const FLAT = [64, 398], LAND = [398, 716], SHAFT = [724, 812];
const base = f => TOP + (G - f + 1) * FH - 9;         // y of the floor people stand on
const INK = '#1d2440';
const L = (d, w = 2.4, c = INK, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
const F = (d, c, w = 2.2) => `<path d="${d}" fill="${c}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const R = (x, y, w, h, c, s = 2.2, r = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${s ? `stroke="${INK}" stroke-width="${s}"` : ''}/>`;
const C = (x, y, r, c, s = 2.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${s ? `stroke="${INK}" stroke-width="${s}"` : ''}/>`;

const WHO = {
  ida:  { k: .86, skin: '#f7d3bd', top: '#e4573d', skirt: 1, hem: 11, hair: 'bun', hc: '#fff', w: 11 },
  otto: { k: 1.08, skin: '#f3c9a8', top: '#e8b23a', leg: '#6a6f86', hair: 'bald', hc: '#dfe3ea', tash: 1, w: 8 },
  june: { k: 1, skin: '#a8694a', top: '#5fb2c9', leg: '#5fb2c9', hair: 'bob', hc: '#1d2440', w: 8 },
  maya: { k: 1, skin: '#d99a6c', top: '#3f8f6b', skirt: 1, hem: 5, hair: 'frizz', hc: '#7a3320', w: 8 },
  kid:  { k: .6, skin: '#d99a6c', top: '#fff', leg: '#e4573d', hair: 'cap', hc: '#e4573d', w: 10 },
  bram: { k: 1.02, skin: '#f3c9a8', top: '#8d6bb0', leg: '#1d2440', hair: 'beard', hc: '#a5552c', w: 14 },
  mech: { k: 1, skin: '#f7d3bd', top: '#f08a24', leg: '#f08a24', hair: 'peak', hc: '#1d2440', w: 9 }
};
/* pose: stand walk sit climb lean floor ; arm: down fwd up lap wave hips cup low */
const ARMS = { down: [[-3, 44], [-1, 31]], fwd: [[9, 43], [19, 45]], up: [[10, 62], [17, 77]], lap: [[4, 41], [13, 33]], wave: [[11, 53], [18, 70]], hips: [[-12, 46], [-2, 36]], cup: [[8, 42], [14, 53]], low: [[5, 42], [13, 26]] };
const SC = { ida: '#ffc9bd', otto: '#ffe08a', june: '#b9e6f0', maya: '#b7e0c4', kid: '#fff', bram: '#dcc8ee' };       // the colour of each one's sign
function person(name, x, y, dir = 1, pose = 'stand', o = {}) {
  const p = WHO[name], X = v => x + v * dir * p.k, Y = v => y - v * p.k, P = (a, b) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`;
  let hip = [0, 30], sh = [0, 58], legs = [[[-4, 15], [-4, 0]], [[4, 15], [4, 0]]];
  if (pose === 'walk') legs = [[[-3, 15], [-11, 1]], [[8, 16], [10, 0]]];
  if (pose === 'climb') { hip = [1, 32]; sh = [5, 59]; legs = [[[-2, 16], [-7, 0]], [[13, 26], [11, 11]]]; }
  if (pose === 'lean') { hip = [2, 29]; sh = [-7, 55]; legs = [[[5, 15], [2, 0]], [[10, 15], [11, 0]]]; }
  if (pose === 'sit') { hip = [0, 27]; sh = [-2, 55]; legs = [[[14, 26], [13, 0]], [[17, 27], [18, 0]]]; }
  if (pose === 'floor') { hip = [0, 7]; sh = [-3, 35]; legs = [[[14, 18], [22, 1]], [[17, 16], [27, 1]]]; }
  const lw = 7.5 * p.k, lc = p.skirt ? p.skin : p.leg, w = p.w; let s = '';
  legs.forEach(([k, f]) => { const d = `M${P(...hip)}L${P(...k)}L${P(...f)}`; s += L(d, lw + 4) + L(d, lw, lc) + L(`M${P(f[0] - 1, f[1])}L${P(f[0] + 6, f[1])}`, 5.5); });
  const arm = n => {
    const [e, h] = ARMS[n], d = `M${P(sh[0], sh[1] - 4)}L${P(sh[0] + e[0], sh[1] + e[1] - 58)}L${P(sh[0] + h[0], sh[1] + h[1] - 58)}`;
    return L(d, 6.5 * p.k + 4) + L(d, 6.5 * p.k, p.top) + C(X(sh[0] + h[0]), Y(sh[1] + h[1] - 58), 3.4 * p.k, p.skin, 1.6);
  };
  const a = o.arm || (pose === 'sit' ? 'lap' : 'down');
  if (o.arm2) { s += arm(o.arm2); if (o.has2) { const h2 = ARMS[o.arm2][1]; s += THING[o.has2](X(sh[0] + h2[0]), Y(sh[1] + h2[1] - 58), dir); } }
  if (p.skirt && pose !== 'sit' && pose !== 'floor') s += F(`M${P(sh[0] - w + 2, sh[1])}Q${P(sh[0], sh[1] + 5)} ${P(sh[0] + w - 2, sh[1])}L${P(hip[0] + w + 3, p.hem + 2)}L${P(hip[0] - w - 3, p.hem + 2)}Z`, p.top);
  else if (p.skirt) s += F(`M${P(sh[0] - w + 2, sh[1])}Q${P(sh[0], sh[1] + 5)} ${P(sh[0] + w - 2, sh[1])}L${P(hip[0] + w - 1, hip[1] + 6)}L${P(hip[0] + 21, hip[1] + 4)}L${P(hip[0] + 21, hip[1] - 13)}L${P(hip[0] + 6, hip[1] - 9)}L${P(hip[0] - w, hip[1] - 5)}Z`, p.top);
  else s += F(`M${P(sh[0] - w + 1, sh[1])}Q${P(sh[0], sh[1] + 5)} ${P(sh[0] + w - 1, sh[1])}Q${P(hip[0] + w + (w > 11 ? 5 : 0), hip[1] + 11)} ${P(hip[0] + w - 1, hip[1] - 4)}L${P(hip[0] - w + 1, hip[1] - 4)}Z`, p.top);
  if (name === 'bram') s += L(`M${P(sh[0] - w + 1, sh[1] - 9)}L${P(sh[0] + w + 1, sh[1] - 9)}M${P(sh[0] - w, sh[1] - 18)}L${P(sh[0] + w + 3, sh[1] - 18)}`, 2.4, '#fff');
  if (name === 'mech' || name === 'june') s += L(`M${P(sh[0] + 1, sh[1] - 9)}L${P(sh[0] + 5, sh[1] - 9)}`, 2, '#fff');
  // head
  const hx = sh[0] + (o.down ? 5 : 2), hy = sh[1] + (o.down ? 11 : 14), r = name === 'kid' ? 12.5 : 10.5, hc = p.hc, H = (u, v) => P(hx + u, hy + v);
  if (p.hair === 'frizz') s += [[-9, 3], [-10, -5], [-5, 10], [4, 12], [-8, -11]].map(([u, v]) => C(X(hx + u), Y(hy + v), 6.5 * p.k, hc, 2)).join('');
  s += C(X(hx), Y(hy), r * p.k, p.skin) + L(`M${H(r - 1, 0)}L${H(r + 3, -2)}`, 2.4);
  s += o.shut ? L(`M${H(3, 1)}L${H(7, 1)}`, 2) : C(X(hx + 5), Y(hy + 2), 1.5, INK, 0);
  if (o.smile) s += L(`M${H(2, -4)}Q${H(6, -8.5)} ${H(9, -3)}`, 2);
  if (o.sad) s += L(`M${H(3, -7)}Q${H(6, -3)} ${H(9, -7)}`, 2);
  if (p.hair === 'bun') s += F(`M${H(5, 9)}Q${H(-5, 15)} ${H(-10, 3)}L${H(-9, -5)}Q${H(-5, 4)} ${H(5, 9)}Z`, hc) + C(X(hx - 9), Y(hy + 10), 5 * p.k, hc, 2);
  if (p.hair === 'bald') s += F(`M${H(-6, 5)}Q${H(-11, 2)} ${H(-9, -5)}L${H(-5, -5)}Z`, hc, 1.8);
  if (p.tash) s += L(`M${H(4, -4)}L${H(10, -5)}`, 4, '#8a90a3');
  if (p.hair === 'bob') s += F(`M${H(8, 7)}Q${H(0, 15)} ${H(-9, 7)}Q${H(-14, -4)} ${H(-10, -11)}L${H(-3, -9)}Q${H(-2, 2)} ${H(8, 7)}Z`, hc);
  if (p.hair === 'frizz') s += F(`M${H(8, 8)}Q${H(0, 14)} ${H(-9, 6)}Q${H(-4, 4)} ${H(-3, 1)}Q${H(0, 7)} ${H(8, 8)}Z`, hc, 0);
  if (p.hair === 'cap') s += F(`M${H(-12, 3)}Q${H(-10, 15)} ${H(2, 14)}Q${H(11, 13)} ${H(12, 4)}L${H(19, 3)}L${H(18, 1)}Z`, hc);
  if (p.hair === 'peak') s += F(`M${H(-10, 4)}Q${H(-9, 13)} ${H(1, 13)}Q${H(9, 12)} ${H(10, 5)}L${H(17, 4)}L${H(16, 2)}Z`, hc);
  if (p.hair === 'beard') s += F(`M${H(10, -3)}Q${H(12, -18)} ${H(1, -17)}Q${H(-11, -14)} ${H(-10, 3)}Q${H(-5, -4)} ${H(3, -4)}Z`, hc) + F(`M${H(7, 8)}Q${H(-2, 15)} ${H(-10, 6)}L${H(-10, -1)}Q${H(-4, 7)} ${H(7, 8)}Z`, hc);
  const h = ARMS[a][1], hX = X(sh[0] + h[0]), hY = Y(sh[1] + h[1] - 58);
  const under = o.has === 'chair1' || o.has === 'chair2' || o.has === 'chair3' || o.has === 'chair4' || o.has === 'chair5';
  const thing = o.has ? (under ? chair(+o.has[5], hX + 12 * dir, hY + 26, -dir) : THING[o.has](hX, hY, dir, SC[name], name === 'kid' ? .8 : 0)) : '';
  return s + thing + arm(a);
}
const THING = {
  bag: (x, y) => C(x - 3, y + 6, 4.4, '#f3d64a', 1.8) + C(x + 5, y + 6, 4.4, '#f3d64a', 1.8) + F(`M${x - 9} ${y + 8}H${x + 9}L${x + 11} ${y + 27}H${x - 11}Z`, '#d9c08a') + L(`M${x - 5} ${y + 8}Q${x} ${y - 6} ${x + 5} ${y + 8}`),
  box: (x, y) => R(x - 15, y + 5, 30, 17, '#e4573d') + L(`M${x - 6} ${y + 5}V${y - 1}H${x + 6}V${y + 5}`) + L(`M${x - 15} ${y + 11}H${x + 15}`, 1.6),
  cup: (x, y) => F(`M${x - 5} ${y - 8}H${x + 5}L${x + 4} ${y + 3}H${x - 4}Z`, '#fff', 1.8),
  bowl: (x, y, d) => F(`M${x - 9 + 5 * d} ${y - 5}H${x + 9 + 5 * d}Q${x + 7 + 5 * d} ${y + 5} ${x + 5 * d} ${y + 5}Q${x - 7 + 5 * d} ${y + 5} ${x - 9 + 5 * d} ${y - 5}Z`, '#fff', 1.8) + L(`M${x + 5 * d - 3} ${y - 10}q-2 -4 0 -7M${x + 5 * d + 3} ${y - 10}q2 -4 0 -7`, 1.5),
  pot: (x, y, d) => R(x - 12 + 9 * d, y - 9, 24, 17, '#5fb2c9', 2, 3) + L(`M${x - 13 + 9 * d} ${y - 11}h26`) + L(`M${x + 9 * d - 4} ${y - 17}q-2 -4 0 -7M${x + 9 * d + 4} ${y - 17}q2 -4 0 -7`, 1.5),
  sign: (x, y, d, c, k) => sign(x, y + 4, k || 1.1, c),
  spanner: (x, y, d) => L(`M${x} ${y}L${x + 10 * d} ${y - 12}`, 4.5) + L(`M${x + 8 * d} ${y - 18}L${x + 10 * d} ${y - 12}L${x + 16 * d} ${y - 12}`, 3.5),
  book: (x, y) => F(`M${x} ${y + 3}L${x - 9} ${y - 3}V${y - 12}L${x} ${y - 7}L${x + 9} ${y - 12}V${y - 3}Z`, '#fff', 1.8),
  candle: (x, y) => `<circle cx="${x}" cy="${y - 16}" r="46" fill="#f3d64a" opacity=".22"/>` + R(x - 2.5, y - 12, 5, 12, '#fff', 1.6) + F(`M${x} ${y - 23}Q${x + 5} ${y - 16} ${x} ${y - 13}Q${x - 5} ${y - 16} ${x} ${y - 23}Z`, '#f3d64a', 1.5)
};
/* the sign that hangs on the lift: a lift, crossed out. No words, so it could hang in any country. */
function sign(x, y, k = 1, c = '#fff') { return `<g transform="translate(${x} ${y}) scale(${k})">` + L('M-9 -9L0 -18L9 -9', 1.8) + R(-14, -9, 28, 28, c, 2.2, 1) + R(-6, -4, 12, 18, 'none', 1.8) + L('M0 -4V14', 1.6) + L('M-10 15L10 -5', 3.6, '#e4573d') + '</g>'; }
/* five kitchens, five kinds of chair */
const CH = [0, '#8d6bb0', '#3f8f6b', '#5fb2c9', '#e8b23a', '#e4573d'];
function chair(n, x, y, d = 1) {
  const c = CH[n], X = v => x + v * d, legs = `M${X(-10)} ${y}V${y - 24}M${X(10)} ${y}V${y - 24}`; let s = L(legs, 6.5) + L(legs, 2.6, c);
  if (n === 1) s += F(`M${X(-14)} ${y - 21}H${X(14)}V${y - 28}H${X(-7)}V${y - 54}Q${X(-11)} ${y - 60} ${X(-15)} ${y - 54}Z`, c);
  if (n === 2) s += F(`M${X(-13)} ${y - 22}H${X(13)}V${y - 27}H${X(-13)}Z`, c) + L(`M${X(-11)} ${y - 27}V${y - 60}`, 7) + L(`M${X(-11)} ${y - 27}V${y - 60}`, 3, c);
  if (n === 3) s += F(`M${X(-13)} ${y - 22}H${X(13)}V${y - 28}H${X(-13)}Z`, c) + L(`M${X(-9)} ${y - 13}H${X(9)}`, 2.4);
  if (n === 4) { const b = `M${X(-11)} ${y - 27}Q${X(-17)} ${y - 45} ${X(-12)} ${y - 58}`; s += F(`M${X(-13)} ${y - 22}H${X(13)}V${y - 27}H${X(-13)}Z`, c) + L(b, 7) + L(b, 3, c); }
  if (n === 5) { const b = `M${X(-8)} ${y - 41}H${X(9)}V${y - 31}`; s += F(`M${X(-14)} ${y - 21}H${X(14)}V${y - 31}H${X(-6)}L${X(-8)} ${y - 56}Q${X(-16)} ${y - 60} ${X(-17)} ${y - 50}Z`, c) + L(b, 5) + L(b, 1.8, c); }
  return s;
}
const ITEM = {
  chair: (o, y) => chair(o.n, o.x, y, o.d || 1),
  table: (o, y) => L(`M${o.x - 17} ${y}V${y - 34}M${o.x + 17} ${y}V${y - 34}`, 4) + R(o.x - 25, y - 38, 50, 5, '#fff', 2.2),
  crate: (o, y) => R(o.x - 14, y - 24, 28, 24, '#d9c08a') + L(`M${o.x - 14} ${y - 16}h28M${o.x - 14} ${y - 8}h28`, 1.6),
  board: (o, y) => R(o.x - 13, y - 28, 26, 4, '#fff', 1.8) + C(o.x - 6, y - 31, 2.6, '#e4573d', 1.3) + C(o.x + 5, y - 31, 2.6, INK, 1.3),
  bowl: (o, y) => THING.bowl(o.x, y - (o.y || 43), 0), cup: (o, y) => THING.cup(o.x, y - (o.y || 41)),
  plant: (o, y) => F(`M${o.x} ${y - 13}Q${o.x - 20} ${y - 26} ${o.x - 15} ${y - 42}Q${o.x - 3} ${y - 34} ${o.x} ${y - 15}Q${o.x + 2} ${y - 40} ${o.x + 14} ${y - 47}Q${o.x + 20} ${y - 26} ${o.x} ${y - 13}Z`, '#3f8f6b') + F(`M${o.x - 9} ${y - 15}H${o.x + 9}L${o.x + 6} ${y}H${o.x - 6}Z`, '#e4573d'),
  pram: (o, y) => F(`M${o.x - 22} ${y - 34}H${o.x + 18}Q${o.x + 17} ${y - 13} ${o.x} ${y - 13}Q${o.x - 20} ${y - 13} ${o.x - 22} ${y - 34}Z`, '#5fb2c9') + F(`M${o.x - 22} ${y - 34}Q${o.x - 22} ${y - 53} ${o.x - 3} ${y - 53}V${y - 34}Z`, '#5fb2c9') + C(o.x - 12, y - 6, 6, '#fff') + C(o.x + 10, y - 6, 6, '#fff') + L(`M${o.x + 18} ${y - 34}L${o.x + 27} ${y - 45}`, 3),
  dog: (o, y) => { const d = o.d || 1, X = v => o.x + v * d; return L(`M${X(-13)} ${y - 15}Q${X(-22)} ${y - 20} ${X(-19)} ${y - 28}`, 4) + F(`M${X(-15)} ${y - 18}Q${X(-4)} ${y - 23} ${X(8)} ${y - 19}L${X(10)} ${y - 29}L${X(15)} ${y - 33}L${X(19)} ${y - 28}L${X(27)} ${y - 25}Q${X(27)} ${y - 19} ${X(19)} ${y - 18}L${X(14)} ${y - 8}L${X(13)} ${y}H${X(8)}L${X(7)} ${y - 8}H${X(-9)}L${X(-10)} ${y}H${X(-15)}Z`, '#fff') + C(X(18), y - 25, 1.4, INK, 0) + F(`M${X(12)} ${y - 32}L${X(8)} ${y - 21}L${X(14)} ${y - 24}Z`, INK, 1); },
  quince: (o, y) => C(o.x, y - (o.y || 0) - 5.5, 6, '#f3d64a', 1.8) + L(`M${o.x} ${y - (o.y || 0) - 11}l2 -4`, 1.8),
  sign: (o, y) => sign(o.x, y - o.y, o.k || 1, SC[o.w]), brush: (o, y) => L(`M${o.x} ${y - 40}l12 -5`, 2.6),
  bag: (o, y) => THING.bag(o.x, y - 28), toolbox: (o, y) => THING.box(o.x, y - 22),
  lamp: (o, y) => `<circle cx="${o.x}" cy="${y - 66}" r="54" fill="#f3d64a" opacity=".28"/>` + L(`M${o.x} ${y}V${y - 62}M${o.x - 9} ${y}h18`, 3) + F(`M${o.x - 14} ${y - 60}H${o.x + 14}L${o.x + 8} ${y - 80}H${o.x - 8}Z`, '#f3d64a'),
  cat: (o, y) => F(`M${o.x - 12} ${y}Q${o.x - 14} ${y - 17} ${o.x} ${y - 17}L${o.x + 2} ${y - 26}L${o.x + 6} ${y - 21}L${o.x + 11} ${y - 26}L${o.x + 12} ${y - 14}Q${o.x + 11} ${y - 8} ${o.x + 8} ${y}Z`, INK, 1) + L(`M${o.x - 12} ${y - 1}Q${o.x - 24} ${y - 1} ${o.x - 21} ${y - 11}`, 4) + C(o.x + 6, y - 17, 1.2, '#f3d64a', 0) + C(o.x + 10, y - 17, 1.2, '#f3d64a', 0)
};
const SKY = { morning: ['#bfe3ee', '#fff3d6'], day: ['#a9dcee', '#d9f0f2'], evening: ['#f4a98a', '#f8dca4'], dusk: ['#5a6aa6', '#f0a08c'], night: ['#1a2145', '#2f3a6e'] };
const WALLS = [0, '#e7dcf2', '#d8ecdc', '#d7edf2', '#fbebc3', '#fbdcd2'];

function stairs(f) {                                     // the flight from floor f up to f+1, drawn behind the landing
  const y0 = base(f), y1 = base(f + 1), xa = 612, xb = 470, n = 11, dx = (xb - xa) / n, dy = (y1 - y0) / n; let d = `M${xa} ${y0}`;
  for (let i = 0; i < n; i++) d += `V${(y0 + dy * (i + 1)).toFixed(1)}H${(xa + dx * (i + 1)).toFixed(1)}`;
  return `<path d="${d}L${xb} ${y1 + 16}L${xa - 22} ${y0}Z" fill="#c9cfdf" stroke="${INK}" stroke-width="2"/>`;
}
const onStair = (f, t) => { const i = Math.floor(t * 11); return [612 + (470 - 612) * ((i + .5) / 11), base(f) + (base(f + 1) - base(f)) * ((i + 1) / 11)]; };
let uid = 0;
function plate(s) {
  const W = 900, H = TOP + 6 * FH + 44, sk = SKY[s.sky], id = 'g' + (uid++), night = s.sky === 'night' || s.sky === 'dusk', DK = 'rgba(26,33,69,.62)'; let o = '';
  o += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${id})"/>`;
  if (s.sky === 'night') o += [[30, 60], [22, 240], [866, 160], [842, 330], [36, 420], [874, 520], [240, 18], [560, 16]].map(([x, y]) => C(x, y, 1.8, '#fff', 0)).join('') + `<path d="M866 52Q846 68 866 86Q836 88 836 68Q838 50 866 52Z" fill="#fff3d6"/>`;
  if (s.sky === 'morning') o += C(26, 560, 19, '#f3d64a', 0);
  if (s.sky === 'day') o += C(868, 60, 19, '#f3d64a', 0);
  if (s.sky === 'evening') o += C(866, 700, 22, '#e4573d', 0);
  o += R(-5, H - 44, W + 10, 60, night ? '#2b3a4a' : '#7fa77e', 2.4);
  o += R(130, TOP - 56, 34, 34, '#c96f55', 3) + R(728, TOP - 52, 84, 28, '#8e4a3c', 3) + R(52, TOP - 14, 772, 6 * FH + 14, '#c96f55', 3) + R(40, TOP - 26, 796, 15, '#8e4a3c', 3);
  for (let f = 5; f >= 0; f--) {
    const y = base(f), t = y - FH + 18, fl = (s.floors || {})[f] || {}, lit = fl.lit, wide = FLAT[1] - FLAT[0];
    if (f > 0) {                                          // the kitchen
      let r = R(FLAT[0], t, wide, y - t, WALLS[f], 2.4);
      r += R(86, t + 24, 48, 46, sk[night ? 0 : 1], 2.4) + L(`M110 ${t + 24}V${t + 70}M86 ${t + 47}H134`, 2);
      r += R(318, y - 40, 62, 40, '#fff') + L(`M349 ${y - 40}V${y}`, 1.8) + R(326, t + 14, 48, 24, '#fff') + L(`M350 ${t + 14}V${t + 38}`, 1.8);
      r += L(`M208 ${t}V${t + 13}`, 2) + F(`M196 ${t + 22}Q208 ${t + 5} 220 ${t + 22}Z`, lit ? '#f3d64a' : '#fff');
      if (lit && night) r += `<path d="M198 ${t + 23}L118 ${y}H300L218 ${t + 23}Z" fill="#f3d64a" opacity=".3"/>`;
      r += ITEM.table({ x: 214 }, y);
      (fl.home || [[f, 172, 1]]).forEach(([n, x, d]) => { r += chair(n, x, y, d); });
      (fl.flat || []).forEach(i => { r += ITEM[i.t](i, y); });
      (s.people || []).filter(p => p.f === f && p.x < 398).forEach(p => { r += person(p.w, p.x, y, p.d, p.p, p); });
      if (!lit && night) r += R(FLAT[0], t, wide, y - t, DK, 2.4);
      o += r;
    } else {                                              // the hall: street door and letterboxes
      o += R(FLAT[0], t, wide, y - t, '#efe6d8', 2.4) + R(88, y - 88, 54, 88, night ? '#1a2145' : '#d9f0f2', 2.6) + L(`M115 ${y - 88}V${y}M107 ${y - 42}v10M123 ${y - 42}v10`, 2);
      for (let i = 0; i < 5; i++) o += R(196 + i * 26, y - 72, 22, 26, WALLS[i + 1], 2) + L(`M${201 + i * 26} ${y - 64}h12`, 2.6);
      if (s.sky === 'night' && !fl.stair) o += R(FLAT[0], t, wide, y - t, DK, 2.4);
      ((s.land || {})[0] || []).filter(i => i.x < 398).forEach(i => { o += ITEM[i.t](i, y); });
      (s.people || []).filter(p => p.f === 0 && p.x < 398).forEach(p => { o += person(p.w, p.x, y, p.d, p.p, p); });
    }
    o += R(LAND[0], t, LAND[1] - LAND[0], y - t, f === 0 ? '#efe6d8' : '#f2f0ea', 2.4);
    if (f < 5) o += `<clipPath id="${id}c${f}"><rect x="${LAND[0]}" y="${t}" width="${LAND[1] - LAND[0]}" height="${y - t}"/></clipPath><g clip-path="url(#${id}c${f})">${stairs(f)}</g>`;
    if (f > 0) o += fl.door ? R(LAND[0] - 1, y - 84, 8, 84, '#fff3d6') + F(`M${LAND[0] + 7} ${y - 84}L${LAND[0] + 32} ${y - 79}V${y + 5}L${LAND[0] + 7} ${y}Z`, CH[f]) + C(LAND[0] + 27, y - 38, 2, '#fff', 1.4) : R(LAND[0] - 1, y - 84, 9, 84, CH[f]) + C(LAND[0] + 11, y - 40, 2.4, '#fff', 1.6);
    else if (!(s.sky === 'night' && !fl.stair)) o += `<rect x="${LAND[0] - 3}" y="${t + 1.4}" width="6" height="${y - t - 2.8}" fill="#efe6d8"/>`;
    if (s.sky === 'night' && !fl.stair) o += R(LAND[0], t, LAND[1] - LAND[0], y - t, DK, 2.4);
    if (s.sky === 'dusk' && !fl.stair) o += R(LAND[0], t, LAND[1] - LAND[0], y - t, 'rgba(26,33,69,.34)', 2.4);
  }
  // the shaft and the lift
  const lf = s.lift === undefined ? 0 : s.lift, ly = base(lf);
  o += R(SHAFT[0], TOP, SHAFT[1] - SHAFT[0], 6 * FH - 9, '#454d70', 2.6) + L(`M748 ${TOP}V${ly - 92}M788 ${TOP}V${ly - 92}`, 2, '#c9cfdf') + R(732, ly - 92, 72, 92, s.liftDark ? '#6d7490' : '#ffe9a8', 2.6) + L(`M732 ${ly - 80}H804`, 2);
  (s.inLift || []).forEach(p => { o += person(p.w, p.x || 768, ly, p.d, p.p, p); });
  o += L([745, 757, 769, 781, 793].map(x => `M${x} ${ly - 80}V${ly}`).join(''), 1.3, INK, 'opacity=".4"');
  if (s.rope) o += L(`M770 ${TOP}V${s.rope}`, 2.4, '#f3d64a');
  (s.shaft || []).forEach(p => { o += person(p.w, p.x, p.y, p.d, p.p, p); });
  for (let f = 0; f <= 5; f++) { const y = base(f), open = lf === f && s.liftOpen; o += R(SHAFT[0] - 9, y - 84, 9, 84, open ? '#ffe9a8' : '#9aa3bd') + C(SHAFT[0] - 15, y - 44, 2.8, !s.liftDark && lf === f ? '#f3d64a' : '#fff', 1.6); }
  if (s.sign === 1) o += sign(SHAFT[0] - 26, base(0) - 66, 1);
  if (Array.isArray(s.sign)) s.sign.forEach(([w, x, y, k]) => { o += sign(x, base(0) - y, k || 1, SC[w]); });
  // people on the stairs, then everything on the landings, in front
  (s.loose || []).forEach(q => { const [x, y] = onStair(q.f, q.t); o += C(x, y - 6, 6, '#f3d64a', 1.8) + L(`M${x} ${y - 12}l2 -4`, 1.8); });
  for (let f = 5; f >= 0; f--) {
    const y = base(f);
    ((s.land || {})[f] || []).filter(i => i.x > 398).forEach(i => { o += ITEM[i.t](i, y); });
    (s.people || []).filter(p => p.f === f && p.x > 398).forEach(p => { o += person(p.w, p.x, y, p.d, p.p, p); });
    ((s.front || {})[f] || []).forEach(i => { o += ITEM[i.t](i, y); });
  }
  (s.climb || []).forEach(p => { const [x, y] = onStair(p.f, p.t); o += person(p.w, x, y, p.d, p.p || 'climb', p); });
  (s.puff || []).forEach(([x, y]) => { o += L(`M${x} ${y}q-6 -5 -2 -10M${x + 9} ${y - 3}q-6 -5 -2 -10`, 2); });
  return `<svg viewBox="${(s.crop || [0, 0, W, H]).join(' ')}" role="img" aria-label="${s.alt.replace(/"/g, '&quot;')}">${o}</svg>`;
}
root.LIFT = { plate, base };
})(typeof window !== 'undefined' ? window : globalThis);
