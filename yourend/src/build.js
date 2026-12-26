// node src/build.js  writes trewhella.html (English), pors-helou.html (French) and index.html. Every page is one file.
const fs = require('fs'), path = require('path');
const D = require('./data.js'), C = require('./chess.json'), Q = require('./questions.js'), F = require('./figs.js'), L = require('./lock.js'), END = require('./end.js');
const OUT = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const nb = s => s.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0').replace(/(\d) (h|min|s|F|francs|mètres)\b/g, '$1\u00a0$2').replace(/ h (\d\d)/g, '\u00a0h\u00a0$1');
const chessList = (who, i) => { const [a, b] = D.sheets[i], L = who === 'en' ? C.white : C.black; let s = '<ol class="moves" start="' + a + '">'; for (let n = a; n <= b; n++) s += `<li>${L[n - 1]}</li>`; return s + '</ol>'; };
const fig = d => ({ map: F.map, code: F.code, tapes: () => F.tapes(D), black: () => F.black(C.end) }[d.fig] || (() => ''))();
const boxes = who => require(who === 'en' ? './en.js' : './fr.js')(D).map(b => {
  const f = who === 'fr' ? nb : s => s;
  return { intro: f(b.intro), docs: b.docs.map(d => ({ id: d.id, t: f(d.t), k: d.k, h: f(d.h).replace('%CHESS%', d.chess ? chessList(who, d.chess[0]) : '').replace('%FIG%', fig(d)) })) };
});
const shown = (q, c, list, who) => list ? list.find(x => x[0] === c)[1] : q.type === 'ms' || q.type === 'hms' ? c.split(':').map((n, i) => n + ' ' + (q.type === 'ms' ? ['min', 's'] : ['h', 'min', 's'])[i]).join(' ') : q.id === 'move' ? 'B-R6 (Bh6, Fh6)' : String(q.a);
const questions = who => Q.map(b => b.map(q => {
  const list = q.type === 'name' ? D.people.map(p => [L.canon(q, p), p]) : q.type === 'pick' ? q.list.map(([k, e, f]) => [L.canon(q, k), who === 'en' ? e : f]) : undefined;
  const c = L.canon(q, q.a), all = [q.a, ...(q.alt || [])].map(x => L.canon(q, x));
  return { id: q.id, type: q.type, tol: q.tol, list, q: who === 'fr' ? nb(q.fr) : q.en, hint: who === 'fr' ? nb(q.hfr) : q.hen, ok: [...new Set(all)].map(x => L.hash(q.id + x)), g: Buffer.from(L.pad([...Buffer.from(shown(q, c, list, who), 'utf8')], 'give up')).toString('base64'), as: q.alt ? c.length && Buffer.from(L.pad([...Buffer.from(c)], 'x')).toString('base64') : undefined };
}));
const keyOf = i => Q[i].map(q => L.canon(q, q.a)).join('|');
const seal = (o, key) => Buffer.from(L.pad([...Buffer.from(JSON.stringify(o), 'utf8')], key)).toString('base64');
const font = (n, f, w = 400, s = 'normal') => `@font-face{font-family:"${n}";font-weight:${w};font-style:${s};font-display:swap;src:url(data:font/woff2;base64,${fs.readFileSync(path.join(OUT, 'fonts', f)).toString('base64')}) format("woff2")}`;
const fonts = who => [font('Std', 'old-standard-tt-latin-400-normal.woff2'), font('Std', 'old-standard-tt-latin-400-italic.woff2', 400, 'italic'), font('Std', 'old-standard-tt-latin-700-normal.woff2', 700), font('Type', 'cutive-mono-latin-400-normal.woff2'), who === 'en' ? font('Pen', 'playwrite-gb-s-latin-400-normal.woff2') : font('Pen', 'playwrite-fr-moderne-latin-400-normal.woff2')].join('\n');
const UI = {
  en: { lang: 'en-GB', file: 'trewhella.html', title: 'The fault is at your end', end: 'Trewhella end', tape: 'THE FAULT IS AT YOUR END', papers: 'Papers', unknown: 'Unknowns', pencil: 'Pencil', box: 'Box', sealed: 'sealed', left: n => `${n} still open`, hint: 'Where do I look?', give: 'Give up on this one', compare: 'Compare with the file', pick: 'nobody knows', fill: 'Fill in every line of this box first.', r0: 'All of it stands. The next box is open.', r1: 'One or two of these are wrong.', r2: 'More than two of these are wrong.', done: 'Settled', last: 'All of it stands. The file is closed.', note: 'Your notes. They stay on this device, in this browser. This is for weeks, so write things down.', ms: ['min', 's'], hms: ['h', 'min', 's'], rule: 'Read things out. Describe them, spell them, draw them for yourself. Don’t send each other pictures of the page.', top: 'Back to the unknowns', save: 'Move to another device', saveText: 'Copy this line and paste it on the other device:', load: 'Paste a line here', start: 'Letter from the Cable Room', fin: 'The last sheet' },
  fr: { lang: 'fr', file: 'pors-helou.html', title: 'Le défaut est de votre côté', end: 'côté Pors-Hélou', tape: 'LE DEFAUT EST DE VOTRE COTE', papers: 'Papiers', unknown: 'Inconnues', pencil: 'Crayon', box: 'Carton', sealed: 'scellé', left: n => `encore ${n}`, hint: 'Où chercher ?', give: 'Je donne ma langue au chat', compare: 'Comparer avec le dossier', pick: 'on ne sait pas', fill: 'Remplissez d’abord toutes les lignes de ce carton.', r0: 'Tout est exact. Le carton suivant est ouvert.', r1: 'Une ou deux réponses sont fausses.', r2: 'Plus de deux réponses sont fausses.', done: 'Établi', last: 'Tout est exact. Le dossier est clos.', note: 'Vos notes. Elles restent sur cet appareil, dans ce navigateur. L’affaire durera des semaines, alors notez.', ms: ['min', 's'], hms: ['h', 'min', 's'], rule: 'Lisez à voix haute. Décrivez, épelez, dessinez pour vous. Ne vous envoyez pas de photos de la page.', top: 'Retour aux inconnues', save: 'Changer d’appareil', saveText: 'Copiez cette ligne et collez-la sur l’autre appareil :', load: 'Collez une ligne ici', start: 'Lettre de l’Association', fin: 'La dernière feuille' },
};
function page(who) {
  const u = UI[who], B = boxes(who), T = F.line(u.tape, 'card'), f = who === 'fr' ? nb : s => s;
  const ui = Object.fromEntries(Object.entries(u).filter(([k]) => k !== 'left').map(([k, v]) => [k, typeof v === 'string' ? f(v) : v]));
  const data = { who, ui, first: B[0], sealed: [...B.slice(1), END[who](f)].map((b, i) => seal(b, keyOf(i))), qs: questions(who) };
  return `<!DOCTYPE html><html lang="${u.lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${u.title}</title><style>${fonts(who)}
${read('style.css')}</style></head><body class="${who}">
<header><svg class="run" viewBox="0 -20 ${T.w.toFixed(0)} 40" aria-hidden="true"><path pathLength="1" d="${T.d}"/></svg><h1>${u.title}</h1><p>${u.end}</p></header>
<nav aria-label="${u.papers}"></nav><main></main><aside aria-label="${u.unknown}"></aside>
<div class="tabs" role="tablist"><button data-v="papers">${u.papers}</button><button data-v="unknown">${u.unknown}</button><button data-v="pencil">${u.pencil}</button></div>
<script>const G=${JSON.stringify(data).replace(/</g, '\\u003c')};
${read('lock.js').replace(/if \(typeof module.*\n/, '')}
${read('app.js')}</script></body></html>`;
}
module.exports = { boxes, questions, keyOf, page, UI, seal, END, nb };
if (require.main === module) {
  for (const who of ['en', 'fr']) fs.writeFileSync(path.join(OUT, UI[who].file), page(who));
  const T = F.line('THE FAULT IS AT YOUR END', 'card'), T2 = F.line('LE DEFAUT EST DE VOTRE COTE', 'card');
  fs.writeFileSync(path.join(OUT, 'index.html'), `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>The fault is at your end</title><meta name="description" content="A long puzzle for two people on the telephone, one reading English and one reading French."><style>${fonts('en')}
${read('front.css')}</style></head><body>
<section class="a"><svg viewBox="0 -20 ${T.w.toFixed(0)} 40" aria-hidden="true"><path pathLength="1" d="${T.d}"/></svg><h1>The fault is at your end</h1><p>In 1911 a telegraph cable between Cornwall and Brittany went dead in the middle of a letter. Each side held an inquiry, and each side found that it was the other’s fault. You have the English papers.</p><a href="trewhella.html">Open the Trewhella papers</a></section>
<section class="b" lang="fr"><svg viewBox="0 -20 ${T2.w.toFixed(0)} 40" aria-hidden="true"><path pathLength="1" d="${T2.d}"/></svg><h1>Le défaut est de votre côté</h1><p>${nb('En 1911, un câble télégraphique entre la Bretagne et la Cornouailles est mort au milieu d’une lettre. Chaque côté a fait son enquête, et chaque côté a conclu que c’était la faute de l’autre. Vous avez les papiers français.')}</p><a href="pors-helou.html">Ouvrir les papiers de Pors-Hélou</a></section>
<footer><p>For two people on the telephone. One of you reads English, the other reads French. There are six boxes and ${Q.flat().length} things nobody knows. It takes several long evenings. You’ll want a chessboard, a pencil, and somebody patient.</p><p lang="fr">Pour deux personnes au téléphone. L’une lit l’anglais, l’autre le français. Six cartons, ${Q.flat().length} inconnues, plusieurs longues soirées. Prévoyez un échiquier, un crayon, et quelqu’un de patient.</p></footer></body></html>`);
  console.log('built', Q.flat().length, 'unknowns');
}
