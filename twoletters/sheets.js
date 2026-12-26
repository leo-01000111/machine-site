// Lays the pieces out on A4 and draws them as SVG, in millimetres. Cut lines solid; slots are lines that start at an edge.
(function (root) {
const T = typeof module !== 'undefined' ? require('./model.js') : root.TWO, { U, mm } = T;
function sheets(o) {
  const W = 210, H = 297, M = 10, GAP = 4, items = o.P.map(p => { const us = p.cells.map(c => c[0]), zs = p.cells.map(c => c[1]), F = p.set === 'A' ? o.A : o.B, x0 = F.ux(Math.min(...us)), x1 = F.ux(Math.max(...us) + 1), z0 = Math.min(...zs), z1 = Math.max(...zs) + 1; return { p, x0, z1, w: (x1 - x0) * U, h: mm(z1) - mm(z0) }; }).sort((a, b) => b.h - a.h || b.w - a.w);
  const pages = [[]]; let x = M, y = M, row = 0;
  for (const it of items) { if (x + it.w > W - M) { x = M; y += row + GAP; row = 0; } if (y + it.h > H - M) { pages.push([]); x = M; y = M; row = 0; } pages[pages.length - 1].push({ ...it, x, y }); x += it.w + GAP; row = Math.max(row, it.h); }
  return pages.map((pg, i) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Sheet ${i + 1}">` + pg.map(({ p, x, y, x0, z1 }) => {
    const F = p.set === 'A' ? o.A : o.B, X = u => (x + (F.ux(u) - x0) * U).toFixed(2), Y = v => (y + mm(z1) - v).toFixed(2), [cu, cz] = p.cells.reduce((a, c) => c[1] > a[1] || (c[1] === a[1] && c[0] < a[0] && c[0] >= 0) || a[0] < 0 ? c : a);
    return `<path d="${p.loops.map(l => 'M' + l.map(([u, z]) => X(u) + ' ' + Y(mm(z))).join('L') + 'Z').join('')}" fill="none" stroke="#000" stroke-width=".25"/>` + p.cuts.map(c => `<path d="M${X(c.at)} ${Y(c.from === 'bottom' ? mm(c.lo) : mm(c.hi))}V${Y(c.mid)}" stroke="#c0271a" stroke-width=".35"/>`).join('') + `<text x="${X(cu + .5)}" y="${(+Y((mm(cz) + mm(cz + 1)) / 2) + 1.2).toFixed(2)}" font-size="3.6" text-anchor="middle" font-family="sans-serif" fill="#555">${p.set === 'A' ? o.a : o.b}${o.a === o.b ? (p.set === 'A' ? '′' : '″') : ''}${p.tag}</text>`; }).join('') + `</svg>`);
}
T.sheets = sheets; if (typeof module !== 'undefined') module.exports = T;
})(typeof window === 'undefined' ? globalThis : window);
