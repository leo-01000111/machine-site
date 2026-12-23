// A text telephone, so that two copies can playtest the game, each seeing only its own half.
// node phone.js <maud|gwen> page | say "text" | listen | hint ITEM | enter ITEM "answer"        (node phone.js reset  starts a new call)
const fs = require('fs'), path = require('path'), B = require('./src/build.js'), T = require('./src/text.js');
const DIR = path.join(__dirname, '.call'), LOG = path.join(DIR, 'log.jsonl');
const [, , who, cmd, ...a] = process.argv;
if (who === 'reset') { fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR); console.log('new call'); process.exit(); }
const other = who === 'maud' ? 'gwen' : 'maud', POS = path.join(DIR, who + '.pos');
const read = () => fs.existsSync(LOG) ? fs.readFileSync(LOG, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const add = o => fs.appendFileSync(LOG, JSON.stringify({ who, ...o }) + '\n');
const bare = c => c.replace(/<\/span>/g, ' ').replace(/<[^>]*>/g, '');
const strip = h => h.replace(/<head>[\s\S]*?<\/head>/, '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<details>[\s\S]*?<\/details><\/details>/g, '')
  .replace(/<svg[^>]*aria-label="([^"]*)"[^>]*>[\s\S]*?<\/svg>/g, '[picture: $1]\n').replace(/<i aria-hidden="true">(\d+)<\/i>/g, '$1| ')
  .replace(/<tr><th scope="row">([\s\S]*?)<i>(\d+)<\/i>[\s\S]*?<\/tr>/g, (m, c, n) => c ? `row ${n}: ${bare(c)}\n` : '')
  .replace(/<tr class="no">[\s\S]*?<\/tr>/g, '').replace(/<tr><td><\/td>(<th scope="col">[\s\S]*?)<\/tr>/g, (m, c) => { let n = 0; return c.replace(/<th scope="col">([\s\S]*?)<\/th>/g, (q, t) => `column ${++n}: ${bare(t)}\n`); })
  .replace(/<input[^>]*placeholder="([^"]*)"[^>]*>/g, ' [write here: $1] ').replace(/<button[\s\S]*?<\/button>/g, '').replace(/<\/(p|h2|h3|li|div|span|tr|figcaption|label)>/g, '\n').replace(/<br>/g, '\n').replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/\n\s*\n+/g, '\n');
if (cmd === 'page') console.log(strip(B.page(who)));
if (cmd === 'hint') { const it = T.items.find(i => i.id === a[0]); add({ note: 'asks for a hint on ' + a[0] }); console.log(it ? it.hint[who] : 'No hint for that one.'); }
if (cmd === 'say') { add({ text: a.join(' ') }); console.log('said'); }
if (cmd === 'enter') {
  const [id, ...v] = a, ok = (B.ANS[id] || []).some(x => B.norm(x) === B.norm(v.join(' '))); add({ note: `enters ${id}: ${v.join(' ')} (${ok ? 'right' : 'wrong'})` });
  console.log(ok ? `Entered on the list as: ${B.CANON[id]}` : 'That isn’t it. Go over the two halves again together.');
  if (ok && id === 'box') console.log(strip(`<p>${T.after.box}</p>` + T.after[who].map(p => `<p>${p}</p>`).join('') + `<p>${T.after[who + 's']}</p>`));
}
if (cmd === 'listen') {
  const pos = fs.existsSync(POS) ? +fs.readFileSync(POS, 'utf8') : 0, t0 = Date.now();
  (function f() { const l = read(), n = l.slice(pos).filter(m => m.who === other && m.text); if (n.length) { fs.writeFileSync(POS, String(l.length)); console.log(n.map(m => other + ': ' + m.text).join('\n')); } else if (Date.now() - t0 > 100000) console.log('(silence; if you are both waiting, say something)'); else setTimeout(f, 700); })();
}
