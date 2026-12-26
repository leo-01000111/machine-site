const U = G.ui, KEY = 'yourend-' + G.who, $ = (s, r = document) => r.querySelector(s);
let S = { a: {}, notes: '', doc: 'L0' };
try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const raw = s => Array.from(atob(s), c => c.charCodeAt(0));
const canonical = q => { let c = canon(q, S.a[q.id]); return q.as && q.ok.includes(hash(q.id + c)) ? String.fromCharCode(...pad(raw(q.as), 'x')) : c; };
const right = q => q.ok.includes(hash(q.id + canon(q, S.a[q.id])));
const B = [G.first];
function unlock() { // open as many boxes as the answers allow
  while (B.length <= G.sealed.length && G.qs[B.length - 1] && G.qs[B.length - 1].every(right)) {
    const key = G.qs[B.length - 1].map(canonical).join('|');
    B.push(JSON.parse(new TextDecoder().decode(new Uint8Array(pad(raw(G.sealed[B.length - 1]), key)))));
  }
}
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const label = (id, t) => `<span>${id[0] === 'L' ? '' : id}</span>${t}`;
function nav() {
  let h = '';
  for (let i = 0; i < 6; i++) {
    h += `<h2>${U.box} ${i + 1}</h2>`;
    if (!B[i]) { h += `<p class="sealed">${U.sealed}</p>`; continue; }
    h += [{ id: 'L' + i, t: U.start }, ...B[i].docs].map(d => `<a href="#${d.id}" ${S.doc === d.id ? 'aria-current="page"' : ''}>${label(d.id, d.t)}</a>`).join('');
  }
  if (B[6]) h += `<h2>&nbsp;</h2><a href="#Z" ${S.doc === 'Z' ? 'aria-current="page"' : ''}>${label('L', U.fin)}</a>`;
  $('nav').innerHTML = h;
}
function show(id) {
  let b = B.find((x, i) => id === 'L' + i), d;
  if (id === 'Z' && B[6]) $('main').innerHTML = `<article class="call"><h2>${U.fin}</h2>${B[6].h}</article>`;
  else if (b) $('main').innerHTML = `<article class="letter cover"><h2>${U.start}</h2>${b.intro}</article>${id === 'L0' ? `<p class="rule">${U.rule}</p>` : ''}`;
  else if ((d = B.flatMap(x => x.docs || []).find(e => e.id === id))) $('main').innerHTML = `<article class="${d.k}"><h2><span>${d.id}</span> ${d.t}</h2>${d.h}</article>`;
  if (!b && !d && id !== 'Z') return show('L0');
  S.doc = id; save(); nav();
}
function field(q) {
  const v = S.a[q.id] || '', l = `aria-labelledby="q-${q.id}" data-q="${q.id}"`;
  if (q.list) return `<select ${l}><option value="">${U.pick}</option>${q.list.map(([k, t]) => `<option value="${k}" ${v === k ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
  if (q.type === 'ms' || q.type === 'hms') { const n = v.split(':'); return `<span class="time">${U[q.type].map((u, i) => `<label><input ${l} data-i="${i}" inputmode="numeric" maxlength="2" value="${esc(n[i] || '')}"> ${u}</label>`).join(' ')}</span>`; }
  return `<input ${l} ${q.type === 'num' ? 'inputmode="numeric"' : ''} autocomplete="off" spellcheck="false" value="${esc(v)}">`;
}
let msg = {}, pencil = false;
function side() {
  let h = '';
  G.qs.forEach((qs, i) => {
    const past = B[i + 1]; h += past ? `<section><details class="past"><summary>${U.box} ${i + 1}. ${i === 5 ? U.last : U.done}</summary>` : `<section><h2>${U.box} ${i + 1}</h2>`;
    if (!B[i]) { h += `<p class="sealed">${qs.length} · ${U.sealed}</p></section>`; return; }
    if (past) h += `<ol class="settled">${qs.map(q => `<li>${q.q} <b>${shown(q)}</b></li>`).join('')}</ol></details>`;
    else h += `<ol>${qs.map(q => `<li><p id="q-${q.id}">${q.q}</p>${field(q)}<details><summary>${U.hint}</summary><p>${q.hint}</p><details class="give" data-g="${q.g}"><summary>${U.give}</summary><p></p></details></details></li>`).join('')}</ol><button class="cmp" data-b="${i}">${U.compare}</button><p class="msg" role="status">${msg[i] || ''}</p>`;
    h += '</section>';
  });
  $('aside').innerHTML = `<div class="un">${h}</div><div class="pe"><label for="notes">${U.note}</label><textarea id="notes" spellcheck="false">${esc(S.notes)}</textarea><details><summary>${U.save}</summary><p>${U.saveText}</p><textarea readonly id="out" rows="3"></textarea><p>${U.load}</p><input id="in"></details></div>`;
}
const shown = q => { const v = S.a[q.id]; return q.list ? (q.list.find(x => x[0] === v) || [])[1] : /ms$/.test(q.type) ? v.split(':').map((n, i) => n + '\u00a0' + U[q.type][i]).join(' ') : esc(v); };
const view = v => { document.body.dataset.view = v; pencil = v === 'pencil'; document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.v === v)); };
document.addEventListener('input', e => {
  const t = e.target, q = t.dataset.q;
  if (q) { if (t.dataset.i) { const a = [...document.querySelectorAll(`[data-q="${q}"]`)].map(x => x.value.trim()); S.a[q] = a.some(Boolean) ? a.join(':') : ''; } else S.a[q] = t.value; save(); }
  if (t.id === 'notes') { S.notes = t.value; save(); }
  if (t.id === 'in') try { const n = JSON.parse(decodeURIComponent(escape(atob(t.value.trim())))); if (n && n.a) { S = Object.assign({ a: {}, notes: '', doc: 'L0' }, n); save(); location.reload(); } } catch (x) {}
});
document.addEventListener('toggle', e => { if (e.target.dataset && e.target.dataset.g) $('p', e.target).textContent = new TextDecoder().decode(new Uint8Array(pad(raw(e.target.dataset.g), 'give up'))); const o = $('#out', e.target); if (o) o.value = btoa(unescape(encodeURIComponent(JSON.stringify(S)))); }, true);
document.addEventListener('click', e => {
  const c = e.target.closest('.cmp'), t = e.target.closest('.tabs button');
  if (t) { view(t.dataset.v); scrollTo(0, 0); }
  if (!c) return;
  const i = +c.dataset.b, qs = G.qs[i], bad = qs.filter(q => !right(q)).length;
  if (qs.some(q => !canon(q, S.a[q.id]))) msg[i] = U.fill; else msg[i] = !bad ? '' : bad < 3 ? U.r1 : U.r2;
  if (!bad) { unlock(); side(); show(i === 5 ? 'Z' : 'L' + (i + 1)); view(innerWidth < 1000 ? 'papers' : 'unknown'); scrollTo(0, 0); $('main').focus(); } else $('.un section:nth-child(' + (i + 1) + ') .msg').textContent = msg[i];
});
addEventListener('hashchange', () => { show(location.hash.slice(1)); if (innerWidth < 1000) view('papers'); $('main').scrollIntoView({ block: 'start' }); });
$('main').tabIndex = -1;
unlock(); side(); show(location.hash.slice(1) || S.doc); view(innerWidth < 1000 ? 'papers' : 'unknown');
