// room(s) draws one state of the room as SVG. Everything is one flat gouache-like layer of shapes; the light goes on last.
(function (root) {
const C = { wall: '#6d9a94', wall2: '#648f8a', skirt: '#d9dfd0', floor: '#6b4433', board: '#5c3829', wood: '#d9a45f', wood2: '#b57f41', wood3: '#8d5e2f', dark: '#22242e', white: '#eef0e6', red: '#e0342b', card: '#c79a63', card2: '#a97d49', green: '#2f5b46', yellow: '#efc23c', blue: '#2d5f93' };
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, R = (x, y, w, h, f, e = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${e}/>`, L = (d, c, w = 3, e = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${e}/>`, O = (x, y, r, f, ry = r, e = '') => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${ry}" fill="${f}" ${e}/>`, G = (t, s) => `<g transform="${t}">${s}</g>`;
const shade = (x, y, w) => O(x, y, w, '#1c0e0a', w * .13, 'opacity=".28"');

// ---- the jigsaw: a boat with a red sail. NX x NY pieces, one of which goes missing.
const NX = 9, NY = 5, LOST = 2 * NX + 5;
function pic(u, v) { // colour of the picture at (u, v)
  const sail = u > .47 && v > .12 && v < .66 && u - .47 < (v - .12) * .62, jib = u < .455 && v > .24 && v < .66 && .455 - u < (v - .24) * .4;
  if (sail) return C.red; if (jib) return '#f3e9d2'; if (Math.abs(u - .462) < .012 && v > .08 && v < .7) return '#4b2d1d';
  if (v > .67 && v < .8 && Math.abs(u - .5) < .27 - (v - .67) * .5) return '#25333f';
  if (v > .74) return (Math.floor(v * 30) + Math.floor(u * 9)) % 3 ? '#2f7fa6' : '#3f93b5';
  if (O2(u, v, .82, .2, .075)) return '#ffe08a'; return v > .5 ? '#bfe0dd' : (O2(u, v, .2, .22, .1) || O2(u, v, .28, .25, .08) ? '#f7f5ea' : '#9fd0d6');
}
function O2(u, v, a, b, r) { return ((u - a) / r) ** 2 + ((v - b) / (r * 1.5)) ** 2 < 1; }
const order = (() => { const e = [], m = []; for (let i = 0; i < NX * NY; i++) { const x = i % NX, y = i / NX | 0; (x === 0 || y === 0 || x === NX - 1 || y === NY - 1 ? e : m).push(i); } let s = 11; const sh = a => { for (let i = a.length - 1; i > 0; i--) { s = s * 16807 % 2147483647; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }; return [...sh(e), ...sh(m).filter(i => i !== LOST), LOST]; })();
function jig(map, have, patch) { // map(u, v) -> [x, y]
  let s = '';
  for (const i of order.slice(0, have)) {
    const x = i % NX, y = i / NX | 0, fake = i === LOST && patch, q = (a, b) => map((x + a) / NX, (y + b) / NY).map(n => n.toFixed(1)).join(' ');
    for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) s += `<path d="M${q(a / 4, b / 4)}L${q((a + 1.06) / 4, b / 4)}L${q((a + 1.06) / 4, (b + 1.06) / 4)}L${q(a / 4, (b + 1.06) / 4)}Z" fill="${fake ? '#f3a77c' : pic((x + (a + .5) / 4) / NX, (y + (b + .5) / 4) / NY)}"/>`;
    const kx = (x * 7 + y * 3) % 2 ? .09 : -.09, ky = (x + y * 5) % 2 ? .1 : -.1;
    s += `<path d="M${q(0, 0)}L${q(0, .38)}L${q(kx, .5)}L${q(0, .62)}L${q(0, 1)}M${q(0, 0)}L${q(.38, 0)}L${q(.5, ky)}L${q(.62, 0)}L${q(1, 0)}" fill="none" stroke="#1d2a33" stroke-opacity=".38" stroke-width=".9"/>`;
  }
  return s;
}
const piece = (x, y, k = 1, r = 0, half) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${k} ${k * .62})"${half ? ' clip-path="url(#under)"' : ''}><path d="M-12-10H-4C-6-17 6-17 4-10H12V-3C19-5 19 7 12 4V10H4C6 4-6 4-4 10H-12V4C-6 6-6-6-12-3Z" fill="${C.red}" stroke="#7d140f" stroke-width="1.3"/></g>`;

// ---- things
const SKY = { morning: ['#f6d9b0', '#bfe0e0'], noon: ['#a9dbe6', '#dff1ee'], evening: ['#f0a25d', '#f7d9a0'], night: ['#141b3a', '#26305a'], rain: ['#8d9ca4', '#b9c3c4'], snow: ['#cdd6dc', '#eef1f2'] };
function win(s) {
  const [a, b] = SKY[s.sky], n = s.tod === 'night', leaf = { bare: null, bud: '#b9c96a', leaf: '#4d8a4a', full: '#2f6f3c', autumn: '#d98b2b' }[s.tree];
  let t = `<clipPath id="pane"><rect x="112" y="128" width="256" height="250"/></clipPath><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
  let o = R(112, 128, 256, 250, 'url(#sky)') + (n ? O(320, 165, 15, '#f4ecd0') + O(313, 161, 13, a) : '');
  o += P('M100 345C150 318 210 338 260 326S350 318 380 330V390H100Z', n ? '#1b2a35' : s.sky === 'snow' ? '#f7f8f8' : '#7fa07a') + P('M100 362C170 346 240 366 380 350V390H100Z', n ? '#14212b' : s.sky === 'snow' ? '#e6ebee' : '#5f8a62');
  if (n) o += R(305, 335, 7, 8, '#ffd36b') + R(318, 337, 7, 8, '#ffd36b');
  const bark = n ? '#0d1420' : '#4d3a33'; o += L('M196 390C200 330 190 300 200 262C204 235 196 210 204 178M200 290C222 268 236 262 252 232M199 312C178 290 168 284 152 258M203 240C216 222 220 210 224 190M200 262C186 246 180 232 178 214', bark, 7);
  if (leaf) for (const [x, y, r] of (s.tree === 'bud' ? [[204, 178, 9], [252, 232, 9], [152, 258, 9], [224, 190, 8], [178, 214, 8], [230, 256, 7]] : [[204, 178, 32], [246, 226, 32], [156, 250, 30], [224, 198, 28], [178, 212, 30], [204, 232, 30]])) o += O(x, y, r, n ? '#16302a' : leaf);
  if (s.tree === 'autumn') o += O(150, 366, 5, leaf) + O(232, 370, 5, leaf) + O(262, 362, 4, leaf);
  if (s.sky === 'rain') for (let i = 0; i < 26; i++) o += L(`M${118 + i * 37 % 250} ${132 + i * 61 % 230}l-5 17`, '#e6eef0', 1.6, 'opacity=".75"');
  if (s.sky === 'snow') { for (let i = 0; i < 30; i++) o += O(116 + i * 53 % 250, 132 + i * 71 % 240, 2.6, '#fff'); o += L('M200 290C222 268 236 262 252 232M199 312C178 290 168 284 152 258', '#fff', 2.5); }
  t += `<g clip-path="url(#pane)">${o}</g>` + `<path d="M104 120H376V386H104ZM112 128V378H368V128Z" fill-rule="evenodd" fill="${C.white}"/>` + R(235, 128, 10, 250, C.white) + R(112, 244, 256, 9, C.white) + R(88, 386, 304, 14, C.white) + R(94, 400, 292, 5, '#3d5f5b', 'opacity=".5"');
  if (s.curtain) { const w = s.curtain === 'closed' ? 138 : s.curtain === 'half' ? 96 : 44, c = '#c8553d', d = '#a8402c', k = (x, m) => { let q = `M${x} 100H${x + m * w}`; q += `C${x + m * (w - 4)} 220 ${x + m * (w + 5)} 330 ${x + m * (w - 2)} 428H${x}Z`; let f = P(q, c); for (let i = 1; i < w / 15; i++) f += L(`M${x + m * i * 15} 108C${x + m * (i * 15 - 3)} 220 ${x + m * (i * 15 + 3)} 330 ${x + m * i * 15} 424`, d, 2.4); return f; }; t += k(100, 1) + k(380, -1) + L('M82 99H398', C.wood3, 7) + O(80, 99, 7, C.wood3) + O(400, 99, 7, C.wood3); }
  return t;
}
function chair(x, m, fall) { const c = C.blue, d = '#1f466f'; return (fall ? '' : shade(x, 716, 62)) + G(`translate(${x} 715) scale(${m} 1)` + (fall ? ' rotate(-88) translate(20 34)' : ''), L('M-30-94L-40 0M22-94L30-4', d, 9) + R(-46, -104, 92, 13, c, 'rx="4"') + L('M-40-94L-48 0M38-94L46 0M-42-40H42', c, 9) + P('M-58-206Q-50-212-42-206L-33-94H-46Z', c) + L('M-49-186L-41-130', d, 3)); }
function table() { return shade(370, 736, 220) + L('M232 560V690M508 560V690', C.wood3, 13) + L('M184 610V738M556 610V738', C.wood2, 17) + P('M205 498H535L578 606H162Z', C.wood) + P('M162 606H578V624H162Z', C.wood2) + L('M196 526H544M183 556H557M173 584H567', C.wood2, 1.4, 'opacity=".5"'); }
const tmap = (u, v) => { const y = 508 + v * 88, h = 132 + v * 30; return [370 + (u - .5) * 2 * h, y]; };
const loose = n => { let s = '', q = 5; for (let i = 0; i < n; i++) { q = q * 16807 % 2147483647; const side = i % 2 ? 1 : -1, v = (q % 100) / 100, x = 370 + side * (148 + v * 36 + (q >> 8) % 22), y = 512 + v * 80, c = pic(((q >> 4) % 100) / 100, ((q >> 12) % 100) / 100); s += `<path d="M-7-4H-2C-3-7 3-7 2-4H7V4H-7Z" transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${q % 360})" fill="${c}" stroke="#1d2a33" stroke-opacity=".5"/>`; } return s; };
const cup = (x, y, c) => O(x, y + 15, 15, '#1c0e0a', 4, 'opacity=".25"') + L(`M${x + 11} ${y}C${x + 24} ${y - 2} ${x + 22} ${y + 12} ${x + 9} ${y + 10}`, c, 4) + P(`M${x - 13} ${y - 8}H${x + 13}L${x + 9} ${y + 15}H${x - 9}Z`, c) + O(x, y - 8, 13, '#4b2d1d', 3.6) + L(`M${x - 13} ${y - 8}C${x - 13} ${y - 3} ${x + 13} ${y - 3} ${x + 13} ${y - 8}`, c, 2.4);
function box(x, y, w, h, open, up) { return (up ? '' : shade(x + w / 2, y + 2, w * .6)) + R(x, y - h, w, h, C.card) + R(x + w * .42, y - h, w * .16, h, C.card2, 'opacity=".55"') + (open ? P(`M${x} ${y - h}L${x - 24} ${y - h - 20}L${x + w * .4} ${y - h - 22}L${x + w * .5} ${y - h}Z`, '#d9b07b') + P(`M${x + w} ${y - h}L${x + w + 26} ${y - h - 16}L${x + w * .66} ${y - h - 24}L${x + w * .5} ${y - h}Z`, '#b98b54') : L(`M${x} ${y - h + 1}H${x + w}`, C.card2, 3)); }
function door(s) { const a = s.door === 'ajar'; return R(642, 158, 172, 344, C.skirt) + R(656, 172, 144, 330, a ? '#1f2430' : '#b9c7a6') + (a ? P('M656 172H700V520L656 502Z', '#0000') + P('M800 172L716 190V530L800 502Z', '#b9c7a6') + P('M788 200L730 212V320L788 316ZM788 340L730 346V480L788 466Z', '#a3b28f') + O(729, 352, 5, C.wood3) : R(674, 192, 108, 124, '#a3b28f') + R(674, 340, 108, 138, '#a3b28f') + O(670, 345, 6, C.wood3)); }
const COATS = [[C.green, C.yellow], ['#7a3b52', '#e8e2cf'], ['#34466e', '#d9722e']];
function hooks(s) { const [a, b] = COATS[(s.cycle || 0) % 3]; let t = R(430, 208, 176, 14, C.wood2, 'rx="3"'); for (const x of [452, 496, 540, 584]) t += L(`M${x} 218v10q0 7 8 5`, C.dark, 4);
  if (s.coatA) t += P('M452 226C436 236 428 262 426 300L420 424C440 432 466 432 486 424L480 300C478 262 470 236 452 226Z', a) + L('M453 244L455 428', '#00000055', 2.5) + L('M434 292L430 380M472 292L476 380', '#00000033', 3);
  if (s.hat) t += O(498, 236, 30, '#3b3a45', 8) + P('M480 234C480 208 516 208 516 234Z', '#4a4956');
  if (s.coatB) t += P('M540 226C522 236 516 258 514 290L508 392C526 400 556 400 574 392L566 290C564 258 558 236 540 226Z', b) + L('M541 242L542 396', '#00000044', 2.5) + O(548, 280, 3, C.dark) + O(548, 310, 3, C.dark) + O(548, 340, 3, C.dark);
  if (s.scarf) t += L('M584 230C576 270 592 300 582 350', '#b8433a', 13) + L('M580 338l-6 22M588 338l2 22', '#b8433a', 4);
  if (s.umb) t += G('translate(616 510) rotate(6)', P('M-7-8L0-150L7-8Z', '#343a56') + L('M0-150V-178q0-14 13-12', C.wood3, 5) + L('M0-8V4', C.dark, 3));
  const boot = (x, y, c, d) => P(`M${x} ${y}V${y - 40}Q${x + 10} ${y - 45} ${x + 20} ${y - 40}L${x + 21} ${y - 17}C${x + 34} ${y - 16} ${x + 43} ${y - 10} ${x + 42} ${y}Z`, c) + R(x - 1, y - 3, 44, 5, d) + R(x, y - 36, 20, 5, d, 'opacity=".5"');
  if (s.shoesA) t += boot(578, 530, '#34333f', '#15151c') + boot(588, 538, '#454452', '#15151c'); if (s.shoesB) t += boot(822, 530, '#c9a21f', '#6e5510') + boot(832, 538, '#e2ba35', '#6e5510'); return t; }
function sideboard(s) { let t = O(1012, 552, 160, '#1c0e0a', 11, 'opacity=".4"') + L('M888 520L880 552M1136 520L1144 552', C.wood3, 10) + R(872, 372, 280, 152, C.wood) + R(866, 362, 292, 14, C.wood2) + R(884, 388, 124, 40, '#e3b26f') + R(1016, 388, 124, 40, '#e3b26f') + R(884, 436, 124, 78, '#e3b26f') + R(1016, 436, 124, 78, '#e3b26f');
  if (s.drawers) t += R(876, 392, 140, 46, C.wood2) + P('M884 388H1008L1016 392H876Z', '#3b2415') + R(876, 398, 140, 42, '#eabf83') + O(946, 419, 5, C.wood3) + P('M1140 436L1172 448V530L1140 514Z', '#eabf83') + R(1016, 436, 124, 78, '#3b2415') + R(1032, 474, 60, 40, '#5b7f95') + O(1112, 500, 13, '#c9ccc0') + O(1078, 408, 5, C.wood3); else t += O(946, 408, 5, C.wood3) + O(1078, 408, 5, C.wood3) + O(998, 474, 5, C.wood3) + O(1026, 474, 5, C.wood3);
  if (s.radio) t += R(888, 312, 92, 50, '#7d3f2a', 'rx="8"') + R(896, 320, 46, 34, '#d8b98a', 'rx="3"') + L('M902 326V348M910 326V348M918 326V348M926 326V348M934 326V348', '#7d3f2a', 2) + O(961, 330, 7, '#eee3c4') + O(961, 348, 4, '#eee3c4') + L('M972 312L1000 262', '#c9ccc0', 2);
  if (s.lid) t += G('translate(1010 288) rotate(-4)', R(0, 0, 112, 74, '#24435a') + jig((u, v) => [5 + u * 102, 5 + v * 64], 99));
  if (s.vase) t += P('M1126 362C1112 340 1122 330 1124 316H1142C1144 330 1154 340 1140 362Z', '#3a6ea0') + L('M1130 318C1126 290 1112 280 1106 268M1134 318V262M1138 318C1142 296 1154 288 1158 276', '#4d8a4a', 3) + (s.vase === 'dry' ? O(1104, 274, 8, '#a98a55') + O(1134, 262, 8, '#a98a55') + O(1160, 284, 8, '#a98a55') : O(1106, 264, 13, C.yellow) + O(1134, 252, 14, C.yellow) + O(1159, 270, 13, C.yellow) + O(1106, 264, 5, C.wood3) + O(1134, 252, 5, C.wood3) + O(1159, 270, 5, C.wood3));
  if (s.books) t += R(986, 316, 12, 46, '#364b7a') + R(998, 322, 10, 40, '#b9b04a'); return t; }
function plant(n) { if (!n) return ''; const h = [0, 60, 105, 165, 230][n]; let t = shade(1216, 640, 44), y0 = 572; const f = '#2f6f3c', g = '#4d8a4a';
  for (let i = 0; i < n * 3 + 1; i++) { const m = i % 2 ? 1 : -1, k = i / (n * 3), y = y0 - h * (.35 + .65 * k), x = 1216 + m * (18 + 36 * Math.sin(k * 3 + .4)) * (.5 + n / 6); t += L(`M1216 ${y0}C${1216 + m * 4} ${y0 - h * k * .6} ${x - m * 14} ${y + 16} ${x} ${y}`, g, 3.4) + G(`translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${m * (38 + i * 5)})`, P('M0 14C-20 2-15-24 0-36C15-24 20 2 0 14Z', i % 3 ? f : g) + L('M0 10V-26', '#1f4d2b', 1.6)); }
  return t + P('M1180 572H1252L1244 640H1188Z', '#c9ccc0') + R(1176, 564, 80, 14, '#dfe2d6'); }
function cat(p) { const k = C.dark, w = '#e8e4d6', eye = (x, y) => O(x, y, 3.2, '#d9d25a') + O(x, y, 1.3, '#000'); if (!p) return '';
  const sit = m => P('M-34 0C-42-40-22-62-12-78C-20-96-18-112-14-124L-4-112H12L22-124C26-108 26-92 16-80C30-60 36-30 32 0Z', k) + eye(-2, -98) + eye(12, -98) + P('M3-92h5l-2.500 4Z', '#c98a7a') + P('M-4-76C2-68 10-68 14-76C16-60 8-50 4-50S-6-60-4-76Z', w) + O(-12, -3, 9, w, 5) + O(12, -3, 9, w, 5) + L('M30-8C54-6 60-24 50-38', k, 10);
  const loaf = P('M-56 0C-64-34-30-46 6-44C14-44 20-48 22-52L24-70L34-62H48L58-70C64-50 60-34 52-30C62-16 58 0 50 0Z', k) + eye(36, -47) + eye(49, -47) + P('M40-41h5l-2.500 4Z', '#c98a7a') + O(30, -3, 12, w, 5) + L('M-52-6C-74-6-76-20-64-26', k, 9);
  const sleep = O(0, -16, 52, k, 20) + P('M26-26L32-42L42-34L54-40C60-24 54-10 40-8Z', k) + L('M36-22q4 3 8 0M47-23q3 3 7 0', '#8a8c99', 1.8) + L('M-40-6C-10 6 24 4 40-4', '#3a3d4b', 8);
  const look = P('M-62-66C-84-76-90-40-70-26L-66 0H-48L-46-24C-20-22 4-14 24-4C40 4 60 2 62-8C66-24 46-34 26-34C0-52-34-74-62-66Z', k) + P('M48-26L54-38L62-22Z', k) + L('M-74-60C-104-78-96-116-82-124', k, 10) + O(34, -1, 11, w, 4) + O(-57, -2, 11, w, 4);
  const at = { sill: ['translate(300 388) scale(.86)', loaf], box: ['translate(1010 640) scale(.9)', P('M-30 0C-34-30-30-56-22-68L-12-58H10L20-68C28-52 28-30 26 0Z', k) + eye(-8, -42) + eye(7, -42) + P('M-3-36h5l-2.500 4Z', '#c98a7a')], jig: ['translate(372 560)', sit()], chair: ['translate(668 612) scale(.8)', sleep], floor: ['translate(742 676)', loaf], side: ['translate(842 622) scale(1 1)', loaf], look: ['translate(840 588) scale(1.05)', look], rug: ['translate(850 660)', sleep], top: ['translate(1062 362) scale(.86)', loaf], sillsit: ['translate(286 388) scale(.86)', sit()], boxtop: ['translate(960 560)', sit()] }[p]; return G(at[0], at[1]); }
function rug(s) { if (!s.rug) return ''; if (s.rug === 'rolled') return G('translate(690 660) rotate(-3)', shade(130, 30, 160) + R(0, -16, 270, 40, '#c98b2f', 'rx="20"') + L('M40-16V24M80-16V24M190-16V24M230-16V24', C.white, 5) + O(270, 4, 9, '#8d5e2f', 20));
  let t = P('M690 590H1090L1150 706H640Z', '#c98b2f') + L('M680 612H1100M668 640H1116M656 668H1130M646 692H1142', C.white, 5, 'opacity=".85"') + L('M690 590H1090M640 706H1150', '#8d5e2f', 4); return t + (s.rug === 'corner' ? P('M640 706L668 640L742 706Z', C.floor) + P('M668 640L742 706L744 652Z', '#9b6a22') : ''); }
function lamp(s) { const on = s.lamp; return L('M430-500V152', C.dark, 3) + (s.shade ? P('M430 146C396 152 378 180 370 204H490C482 180 464 152 430 146Z', C.green) + P('M370 204H490L486 210H374Z', '#eef0e6') : '') + O(430, s.shade ? 208 : 172, s.shade ? 10 : 14, on ? '#fff3c0' : '#cfd6d2', s.shade ? 9 : 17) + (s.shade ? '' : R(424, 148, 12, 12, C.dark)); }

function room(s) {
  const X = -700, W = 2700, n = s.tod === 'night'; let t = '';
  t += `<defs><clipPath id="under"><rect x="-30" y="-3" width="60" height="40"/></clipPath><radialGradient id="halo"><stop offset="0" stop-color="#ffe9ae" stop-opacity=".5"/><stop offset=".25" stop-color="#ffdf97" stop-opacity=".2"/><stop offset="1" stop-color="#ffdf97" stop-opacity="0"/></radialGradient><radialGradient id="lit" gradientUnits="userSpaceOnUse" cx="430" cy="330" r="900"><stop offset="0" stop-color="#ffd98a" stop-opacity=".12"/><stop offset=".3" stop-color="#2a2140" stop-opacity=".28"/><stop offset="1" stop-color="#0b0f2c" stop-opacity=".78"/></radialGradient></defs>`;
  t += R(X, -500, W, 1002, C.wall); for (let x = X; x < X + W; x += 58) t += R(x, -500, 26, 1002, C.wall2);
  const mark = (x, y, w, h) => R(x, y, w, h, '#8db7b0');
  if (s.mark) t += mark(938, 176, 136, 100); if (s.mark2) t += mark(484, 250, 140, 100) + O(554, 244, 2.5, C.dark);
  if (s.ghost) t += mark(866, 362, 292, 140);
  t += R(X, 478, W, 24, C.skirt) + R(X, 500, W, 700, C.floor); for (let i = -14; i < 26; i++) t += L(`M${560 + (i - 5) * 74} 502L${560 + (i - 5) * 190} 1200`, C.board, 2.6);
  if (s.ghost) t += P('M876 504H1148L1166 556H866Z', '#8a5c45') + L('M868 552C900 548 930 556 990 551S1100 556 1164 551', '#b7a99b', 3, 'opacity=".6"');
  t += win(s) + door(s);
  if (s.sun !== undefined && !n) { const d = s.sun * 170; t += P(`M${130 + d * .4} 502H${240 + d * .4}L${225 + d * 3.4} 1300H${-180 + d * 3.4}ZM${252 + d * .4} 502H${362 + d * .4}L${640 + d * 3.4} 1300H${262 + d * 3.4}Z`, '#ffd27a', 'opacity=".34"'); }
  t += hooks(s); if (s.frame) t += G(`translate(1006 176) rotate(${s.frame === 'crooked' ? 5 : 0})`, R(-68, 0, 136, 100, C.wood3) + R(-58, 10, 116, 80, '#e9e3cc') + P('M-46 80C-20 40-4 66 10 50S38 34 50 44V80Z', '#8fae6a') + O(26, 32, 9, '#e58f4e') + L('M-20 80C-20 62-24 58-20 48', '#4b2d1d', 3) + O(-20, 44, 11, '#2f6f3c'));
  if (s.hung) t += R(484, 250, 140, 100, C.wood3) + G('translate(492 258)', jig((u, v) => [u * 124, v * 84], 99, true));
  if (s.clock) t += O(856, 226, 27, C.white) + L('M856 226L856 208', C.dark, 3.4, `transform="rotate(${s.clock * 30} 856 226)"`) + L('M856 226V204', C.dark, 2, `transform="rotate(${s.clock * 360} 856 226)"`) + `<circle cx="856" cy="226" r="27" fill="none" stroke="${C.red === 0 ? '' : '#3b3a45'}" stroke-width="4"/>`;
  const pc = s.piece; if (s.side) { if (pc === 'half') t += '' ; t += sideboard(s); }
  if (pc === 'half') t += piece(908, 562, 1.9, 14); if (pc === 'corner') t += piece(938, 552, 1.9, 8, true);
  if (s.letter === 'floor') t += P('M700 520L748 516L758 532L708 537Z', C.white) + L('M700 520L730 529L748 516', '#8b8f86', 1.6);
  if (s.broom) t += G('translate(838 520) rotate(-7)', L('M0 0V-230', C.wood2, 7) + P('M-22 26L-12-10H12L22 26Z', '#d9b45a') + L('M-10 22L-5-4M2 24V-4M14 22L7-4', C.wood3, 2));
  if (s.cat === 'sill' || s.cat === 'sillsit' || s.cat === 'top') t += cat(s.cat);
  t += rug(s) + plant(s.plant);
  if (s.steps) for (const [x, y, r] of [[770, 540, 70], [806, 552, 100], [846, 566, 78], [884, 584, 102], [926, 590, 84], [900, 610, 250], [858, 600, 285], [820, 584, 255], [784, 570, 280]]) t += G(`translate(${x} ${y}) rotate(${r}) scale(1 .7)`, O(0, -7, 8, '#dfe8ea', 13, 'opacity=".8"') + O(0, 13, 6, '#dfe8ea', 6, 'opacity=".8"'));
  if (s.chair1) t += s.chair1 === 'down' ? chair(96, 1, 1) : chair(s.chair1 === 'win' ? 60 : 118, 1);
  const B = s.boxes || 0; if (B > 3) t += box(1030, 566, 120, 86); if (B > 1) t += box(900, 610, 150, 104); if (B > 2) t += box(924, 506, 110, 70, 0, 1);
  if (s.table) { t += table(); if (s.jig) t += loose(s.loose || 0) + jig(tmap, s.jig, s.patch); }
  if (B > 0 && s.tbox && s.table) t += box(300, 562, 130, 84, 1, 1);
  if (s.letter === 'table') t += P('M470 520L514 517L522 532L478 536Z', C.white) + L('M470 520L500 529L514 517', '#8b8f86', 1.6);
  for (const [x, y, c] of s.cups || []) t += cup(x, y, c ? '#e0a33a' : '#eef0e6');
  if (s.flowers) t += G('translate(-764 188)', '<g>' + P('M1126 362C1112 340 1122 330 1124 316H1142C1144 330 1154 340 1140 362Z', '#3a6ea0') + L('M1130 318C1126 290 1112 280 1106 268M1134 318V262M1138 318C1142 296 1154 288 1158 276', '#4d8a4a', 3) + O(1106, 264, 12, '#d98b2b') + O(1134, 252, 13, '#d98b2b') + O(1159, 270, 12, '#d98b2b') + '</g>');
  if (s.chair2) t += s.chair2 === 'down' ? chair(700, -1, 1) : chair(s.chair2 === 'win' ? 640 : 632, -1);
  if (pc === 'leg') t += piece(600, 752, 2, -20); if (pc === 'mid') t += piece(812, 716, 2, 30); if (pc === 'bare') t += piece(950, 536, 2.1, 10);
  if (s.catbox) t += (s.catbox === 'in' ? cat('box') : ''); if (s.obox) t += box(944, 700, 136, 84, 1);
  if (s.cat && !['sill', 'sillsit', 'top'].includes(s.cat)) t += cat(s.cat);
  if (B > 4) t += box(1100, 690, 150, 100);
  t += lamp(s);
  const tint = { morning: '#fff0d8', noon: '#ffffff', evening: '#ffc999', night: '#ffffff', rain: '#c3ccd6', snow: '#dfe6ee' }[n ? 'night' : s.sky === 'rain' || s.sky === 'snow' ? s.sky : s.tod];
  if (!n) t += `<rect x="${X}" y="-500" width="${W}" height="1800" fill="${tint}" style="mix-blend-mode:multiply"/>`; if (n) t += R(X, -500, W, 1800, s.lamp ? 'url(#lit)' : '#0d1236', s.lamp ? '' : 'opacity=".68"') ; if (s.lamp) t += O(430, 225, 330, 'url(#halo)', 300);
  return t;
}
root.room = room; root.PIECES = NX * NY;
if (typeof module !== 'undefined') module.exports = { room, NX, NY, LOST, order };
})(typeof window === 'undefined' ? globalThis : window);
