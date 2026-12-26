// Four kinds of puzzle in two halves. Everything follows from (word, number, level), so two telephones that agree on those have the same puzzle.
(function (root) {
function rng(seed) { let h = 1779033703 ^ seed.length; for (const c of seed) { h = Math.imul(h ^ c.charCodeAt(0), 3432918353); h = h << 13 | h >>> 19; } let a = h >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; for (let i = 0; i < 7; i++) f(); return { f, n: k => Math.floor(f() * k), pick: l => l[Math.floor(f() * l.length)], mix: l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; } }; }
const perms = n => { const o = []; (function go(a, r) { if (!r.length) return o.push(a); r.forEach((x, i) => go([...a, x], [...r.slice(0, i), ...r.slice(i + 1)])); })([], [...Array(n).keys()]); return o; };
const PERM = {}; const perm = n => PERM[n] || (PERM[n] = perms(n));

// ---- 1. the lock: some codes were tried; each half has some of the tries
function codes(len) { const o = []; (function go(a) { if (a.length === len) return o.push(a); for (let d = 0; d < 10; d++) if (!a.includes(d)) go([...a, d]); })([]); return o; }
const CODES = {}; const mark = (a, b) => { let p = 0, c = 0; a.forEach((d, i) => { if (b[i] === d) p++; else if (b.includes(d)) c++; }); return [p, c]; };
function lock(R, level) {
  const len = [3, 4, 5][level], all = CODES[len] || (CODES[len] = codes(len)), code = R.pick(all), fits = (cs, set) => set.filter(x => cs.every(c => { const m = mark(c.t, x); return m[0] === c.m[0] && m[1] === c.m[1]; }));
  for (;;) { let tries = [], left = all; while (left.length > 1 && tries.length < 14) { const t = R.pick(all); if (t === code) continue; const c = { t, m: mark(t, code) }; if (c.m[0] + c.m[1] === len && level < 2) continue; const l = fits([c], left); if (l.length < left.length) { tries.push(c); left = l; } }
    if (left.length !== 1) continue; for (const c of R.mix(tries)) { const r = tries.filter(x => x !== c); if (fits(r, all).length === 1) tries = r; }
    if (tries.length < [4, 4, 5][level]) continue; tries = R.mix(tries); const a = tries.filter((_, i) => i % 2 === 0), b = tries.filter((_, i) => i % 2); return { kind: 'lock', len, halves: [a, b], answer: code.join(''), alone: [fits(a, all).length, fits(b, all).length] }; } }

// ---- 2. the bench: who sits where with what. Clues are about seats; each half has some of them.
function holds(c, P) { const at = ([k, v]) => P[k][v], a = at(c.a), b = c.b ? at(c.b) : 0; switch (c.r) { case 'same': return a === b; case 'not': return a !== b; case 'left': return a + 1 === b; case 'next': return Math.abs(a - b) === 1; case 'before': return a < b; case 'apart': return Math.abs(a - b) === 2; case 'end': return a === 0 || a === P[c.a[0]].length - 1; case 'seat': return a === c.n; case 'noend': return a > 0 && a < P[c.a[0]].length - 1; } }
function solve(cs, n, k, max) { const found = [], P = [], inv = p => { const o = []; p.forEach((s, v) => o[s] = v); return o; }, own = [], pair = []; for (let i = 0; i < k; i++) { const T = []; own.push(perm(n).filter(p => { T[i] = p; return cs.every(c => c.a[0] !== i || (c.b && c.b[0] !== i) || holds(c, T)); })); pair.push(cs.filter(c => c.b && c.a[0] !== c.b[0] && Math.max(c.a[0], c.b[0]) === i)); }
  (function go(i) { if (i === k) { found.push(P.map(inv)); return found.length >= max; } next: for (const p of own[i]) { P[i] = p; for (const c of pair[i]) if (!holds(c, P)) continue next; if (go(i + 1)) return true; } P.length = i; return false; })(0); return found; } // P[k][v]: the seat of thing v
function bench(R, level) {
  const [n, k] = [[4, 3], [5, 3], [5, 4]][level], T = Array.from({ length: k }, () => R.pick(perm(n))), Tp = T.map(p => { const o = []; p.forEach((v, s) => o[v] = s); return o; });
  for (;;) { let cs = []; const want = [14, 22, 34][level], kinds = [['same', 'left', 'next', 'before', 'end'], ['same', 'left', 'next', 'before', 'not', 'end', 'apart'], ['next', 'before', 'not', 'apart', 'left', 'noend', 'same']][level], seen = new Set();
    for (let g = 0; g < 900 && cs.length < want; g++) { const r = R.pick(kinds), a = [R.n(k), R.n(n)], b = [R.n(k), R.n(n)], c = r === 'end' || r === 'noend' ? { r, a } : { r, a, b }; if (c.b && (a[0] === b[0] && (a[1] === b[1] || r === 'same' || r === 'not'))) continue; const key = r + a + (c.b || ''); if (seen.has(key) || (r === 'same' && cs.filter(x => x.r === 'same').length > [2, 2, 1][level]) || !holds(c, Tp)) continue; seen.add(key); cs.push(c); }
    if (solve(cs, n, k, 2).length !== 1) continue; for (const c of R.mix(cs)) { const r = cs.filter(x => x !== c); if (solve(r, n, k, 2).length === 1) cs = r; }
    if (cs.length < [4, 6, 8][level]) continue; cs = R.mix(cs); const h = [cs.filter((_, i) => i % 2 === 0), cs.filter((_, i) => i % 2)]; return { kind: 'bench', n, k, halves: h, answer: T.map(p => p.join('')).join('-'), truth: T, alone: h.map(x => solve(x, n, k, 60).length) }; } }

// ---- 3. lost: one half has the map, the other has only what somebody saw on the way
const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // north, east, south, west
function walk(m, x, y, h, legs) { // where such a walk ends if it began here, or null if it can't have
  const fits = (sees, x, y) => sees === null || sees === (m.marks[y * m.N + x] ?? -1); if (!fits(legs.first, x, y)) return null;
  for (const l of legs.list) { h = (h + l.turn + 4) % 4; for (let i = 0; i < l.n; i++) { const u = x + DX[h], v = y + DY[h]; if (u < 0 || v < 0 || u >= m.N || v >= m.N || m.shut[[Math.min(x, u), Math.min(y, v), h % 2] + '']) return null; x = u; y = v; } if (!fits(l.sees, x, y)) return null; } return [x, y]; }
function starts(m, legs) { const o = []; for (let y = 0; y < m.N; y++) for (let x = 0; x < m.N; x++) for (let h = 0; h < 4; h++) { const e = walk(m, x, y, h, legs); if (e) o.push([x, y, h, ...e]); } return o; }
function lost(R, level) {
  const N = [5, 7, 9][level], kinds = [5, 5, 4][level], L = [4, 6, 8][level];
  for (;;) { const m = { N, marks: {}, shut: {} }; for (let i = 0; i < N * N; i++) if (R.f() < [.5, .45, .5][level]) m.marks[i] = R.n(kinds); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (const d of [0, 1]) if ((d ? x : y) < N - 1 && R.f() < .14) m.shut[[x, y, d] + ''] = 1;
    let x = R.n(N), y = R.n(N), h = R.n(4); const legs = { first: m.marks[y * N + x] ?? -1, list: [] }; let ok = true;
    for (let i = 0; i < L && ok; i++) { const o = []; for (const turn of i ? [-1, 1] : [0]) for (const n of [1, 2, 3]) { const e = walk(m, x, y, h, { first: null, list: [{ turn, n, sees: null }] }); if (e) o.push([turn, n, e]); } if (!o.length) { ok = false; break; } const [turn, n, e] = R.pick(o); h = (h + turn + 4) % 4; [x, y] = e; legs.list.push({ turn, n, sees: m.marks[y * N + x] ?? -1 }); }
    if (!ok || starts(m, legs).length !== 1) continue; if (level && legs.first < 0) continue; const drop = R.mix([...legs.list.keys()]); // the start is always told, and in the longer ones there's something to see there
     let gone = 0; for (const i of drop) { if (gone >= [1, 3, 9][level]) break; const o = i < 0 ? legs : legs.list[i], k = i < 0 ? 'first' : 'sees', was = o[k]; o[k] = null; if (starts(m, legs).length === 1) gone++; else o[k] = was; }
    const blind = starts(m, { first: null, list: legs.list.map(l => ({ ...l, sees: null })) }).length; if (blind < [6, 8, 12][level]) continue; const flip = R.f() < .5, map = { map: m }, told = { told: legs }; return { kind: 'lost', N, halves: flip ? [told, map] : [map, told], answer: 'ABCDEFGHI'[x] + (y + 1), blind, kept: [legs.first, ...legs.list.map(l => l.sees)].filter(v => v !== null).length }; } }

// ---- 4. the picture: one half has the rows, the other the columns
const runs = l => { const o = []; let c = 0; for (const v of [...l, 0]) if (v) c++; else if (c) { o.push(c); c = 0; } return o.length ? o : [0]; };
function lineSolve(cl, cur) { const n = cur.length, can1 = Array(n).fill(false), can0 = Array(n).fill(false), memo = {}; const need = cl[0] === 0 ? [] : cl; function go(i, k) { const m = i + ',' + k; if (m in memo) return memo[m]; if (i >= n) return memo[m] = k === need.length; let ok = false; if (cur[i] !== 1 && go(i + 1, k)) { can0[i] = true; ok = true; } if (k < need.length && i + need[k] <= n) { let fit = true; for (let j = i; j < i + need[k]; j++) if (cur[j] === 0) fit = false; const e = i + need[k]; if (fit && (e === n || cur[e] !== 1) && go(e + 1, k + 1)) { for (let j = i; j < e; j++) can1[j] = true; if (e < n) can0[e] = true; ok = true; } } return memo[m] = ok; } go(0, 0); return cur.map((c, i) => c !== null ? c : can1[i] && can0[i] ? null : can1[i] ? 1 : 0); }
function solvePic(rows, cols) { const N = rows.length, g = rows.map(() => cols.map(() => null)); let ch = true, rounds = 0; while (ch) { ch = false; rounds++; for (let y = 0; y < N; y++) { const l = lineSolve(rows[y], g[y]); l.forEach((v, x) => { if (v !== g[y][x]) { g[y][x] = v; ch = true; } }); } for (let x = 0; x < N; x++) { const l = lineSolve(cols[x], g.map(r => r[x])); l.forEach((v, y) => { if (v !== g[y][x]) { g[y][x] = v; ch = true; } }); } } return { g, rounds, full: g.every(r => r.every(v => v !== null)) }; }
function picture(R, level) {
  const N = [7, 10, 13][level]; for (;;) { const half = Math.ceil(N / 2); let g = Array.from({ length: N }, () => Array.from({ length: half }, () => R.f() < .52 ? 1 : 0)); // something with two sides, like a face or a beetle
    const full = () => g.map(r => Array.from({ length: N }, (_, x) => r[x < half ? x : N - 1 - x])); let F = full(); g = F.map((r, y) => r.slice(0, half).map((v, x) => { let s = v * 1.4, w = 1.4; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (F[y + b] && F[y + b][x + a] !== undefined) { s += F[y + b][x + a]; w++; } return s / w > .5 ? 1 : 0; })); F = full();
    if (level === 2) for (let i = 0; i < 6; i++) { const y = R.n(N), x = R.n(N); F[y][x] = 1 - F[y][x]; } const rows = F.map(runs), cols = F[0].map((_, x) => runs(F.map(r => r[x]))), s = solvePic(rows, cols), black = F.flat().reduce((a, b) => a + b, 0) / N / N; if (!s.full || s.rounds < 3 + level || black < .35 || black > .68 || rows.some(r => r[0] === N) || F.filter(r => !r.some(Boolean)).length > 1) continue; return { kind: 'picture', N, halves: [rows, cols], answer: F.map(r => r.join('')).join(''), rounds: s.rounds, alone: [1e9, 1e9] }; } }

const KINDS = [lock, bench, lost, picture];
const clean = w => w.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
function make(word, evening, i, level) { return KINDS[i](rng([clean(word), evening, i, level].join('/')), level); }
root.PARTY = { make, clean, starts, solve, solvePic, runs, holds, mark, codes, rng }; if (typeof module !== 'undefined') module.exports = root.PARTY;
})(typeof window === 'undefined' ? globalThis : window);
