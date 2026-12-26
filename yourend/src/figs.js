// Drawings: the recorder's line, the code card, the map of the shore, the black half of a chessboard.
const M = { A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....', I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.', Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-', Y: '-.--', Z: '--..' };
const HAND = { q: { up: 15, dn: 9, w: 9, lg: 11, wg: 26, j: 2.2 }, e: { up: 10, dn: 16, w: 12, lg: 17, wg: 34, j: .7 }, card: { up: 12, dn: 12, w: 11, lg: 14, wg: 30, j: 0 } };
function line(text, hand, tail) { // one siphon line: dots up, dashes down, level between letters
  const h = HAND[hand]; let x = 14, seed = 7, d = `M0 0L${x} 0`; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647 - .5;
  const put = s => { const a = (s === '.' ? -h.up : h.dn) * (1 + r() * h.j / 10), w = h.w * (1 + r() * h.j / 12); d += `C${(x + w * .22).toFixed(1)} ${(a * 1.25).toFixed(1)} ${(x + w * .78).toFixed(1)} ${(a * 1.25).toFixed(1)} ${(x + w).toFixed(1)} 0`; x += w; };
  const flat = w => { x += w; d += `L${x.toFixed(1)} ${(r() * h.j / 3).toFixed(1)}`; };
  text.split(' ').forEach((w, i) => { if (i) flat(h.wg - h.lg); for (const c of w) { for (const s of M[c]) put(s); flat(h.lg); } });
  if (tail) { flat(h.wg - h.lg); for (const s of tail) put(s); flat(210); } else flat(10);
  return { d, w: x };
}
const strip = (text, hand, tail, label) => { const l = line(text, hand, tail); return `<div class="strip"><svg style="width:${l.w.toFixed(0)}px" viewBox="0 -26 ${l.w.toFixed(0)} 52" role="img" aria-label="${label}"><path d="${l.d}"/></svg></div>`; };
const tapes = D => D.tapes.map(([d, t, h, tail]) => `<figure class="tape"><figcaption>${d}</figcaption>${strip(t, h, tail, 'Bande du ' + d + ' : une ligne ondulée, points vers le haut, traits vers le bas')}</figure>`).join('');
const code = () => `<div class="codes">${Object.keys(M).map(c => { const l = line(c, 'card'); return `<span><b>${c}</b><svg style="width:${l.w.toFixed(0)}px" viewBox="0 -18 ${l.w.toFixed(0)} 36" role="img" aria-label="${c}: ${M[c].replace(/\./g, 'up ').replace(/-/g, 'down ')}"><path d="${l.d}"/></svg></span>`; }).join('')}</div>`;
function map() {
  const P = [[0, 'station', 74], [310, 'lavoir', 92], [540, 'calvaire', 60], [800, 'guérite', 108], [870, 'laisse de haute mer', 128], [1240, 'laisse de basse mer', 150]], X = m => 40 + m * .4;
  let s = `<path class="land" d="M0 72L40 74C90 77 130 95 164 92S228 57 256 60S324 96 360 108L388 128L536 150L620 178L620 212L0 212Z"/><path class="sea" d="M388 128L620 128"/><path class="low" d="M536 150L620 150"/><path class="cable" d="${'M' + P.map(([m, , y]) => `${X(m)} ${y + 9}`).join('L')}L620 190"/>`;
  P.forEach(([m, n, y], i) => { const up = 20 + (i === 4 ? 48 : 0); s += `<path class="tick" d="M${X(m)} ${y}V${up + 13}"/><text x="${X(m)}" y="${up - 6}" text-anchor="${i === 4 ? 'start' : i === 0 ? 'start' : 'middle'}">${n}</text><text class="m" x="${X(m)}" y="${up + 9}" text-anchor="${i === 4 || i === 0 ? 'start' : 'middle'}">${m}</text>`; });
  s += `<path class="hut" d="M353 108V94L360 88L367 94V108Z"/><path class="hut" d="M30 74V54H60V74Z"/><path class="hut" d="M256 60V44M250 49H262"/>`;
  return `<div class="wide"><svg class="map" viewBox="0 0 620 212" role="img" aria-label="Coupe du rivage : ${P.map(([m, n]) => n + ' ' + m + ' m').join(', ')}">${s}</svg></div>`;
}
const GL = { p: '♟', n: '♞', b: '♝', r: '♜', q: '♛', k: '♚' };
function black(fen) {
  let s = '', y = 0;
  for (const row of fen.split(' ')[0].split('/')) { let x = 0; for (const c of row) { if (/\d/.test(c)) x += +c; else { if (GL[c]) s += `<text x="${x * 40 + 20}" y="${y * 40 + 33}" text-anchor="middle">${GL[c]}\uFE0E</text>`; x++; } } y++; }
  let q = ''; for (let i = 0; i < 64; i++) if ((i + (i >> 3)) % 2) q += `<rect x="${i % 8 * 40}" y="${(i >> 3) * 40}" width="40" height="40"/>`;
  return `<svg class="board" viewBox="-1 -1 322 322" role="img" aria-label="Échiquier où seules les pièces noires sont posées">${q}<path class="edge" d="M0 0H320V320H0Z"/>${s}</svg>`;
}
module.exports = { M, line, tapes, code, map, black };
