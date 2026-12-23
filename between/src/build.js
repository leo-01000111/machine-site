const fs=require('fs'),path=require('path');const {rng}=require('./draughts.js'),T=require('./text.js'),{PIC,runs,cols}=require('./nonogram.js'),tunes=require('./tunes.js'),people=require('./photo.js'),cel=require('./cellar.js'),letter=require('./letter.js'),game=require('./game.json');
const ROOT=path.join(__dirname,'..');const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(const c of 'purslow'+s){const k=c.charCodeAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
const ANS={clock:['Nine-twenty','twenty past nine','20 past nine','20 past 9','9 20','nine 20','21 20','twenty minutes past nine','nine twenty pm','920pm'],photo:['Enoch','Enoch Oakes','Mr Oakes'],sampler:['Iron','an iron','flat iron','flatiron','a flat iron','clothes iron','smoothing iron','an old iron'],tune:['Tuppence for the Ferry'],cellar:['Hearth'],draughts:['E7'],desk:['Remain','I remain'],box:['Neither']};
const CANON={clock:'Nine-twenty',photo:'Enoch',sampler:'Iron',tune:'Tuppence for the Ferry',cellar:'Hearth',draughts:'E7',desk:'Remain',box:'Neither'};
const lock=(s,key)=>Buffer.from([...Buffer.from(s,'utf8')].map((b,i)=>b^key.charCodeAt(i%key.length)^(i*7&255))).toString('base64');
const svg=(w,h,body,label,cls='')=>`<svg class="${cls}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg>`;
// ---------- figures
function clock(who){const c=150,r=128,p=(a,q)=>[c+q*Math.sin(a*Math.PI/180),c-q*Math.cos(a*Math.PI/180)].map(v=>v.toFixed(1));let s=`<circle class="l2" cx="${c}" cy="${c}" r="140"/><circle class="l" cx="${c}" cy="${c}" r="${r}"/>`;
 for(let i=0;i<60;i++){const[a,b]=p(i*6,r),[d,e]=p(i*6,i%5?r-5:r-12);s+=`<path class="l" d="M${a} ${b}L${d} ${e}"/>`}
 for(let i=1;i<=12;i++){const[a,b]=p(i*30,r-28);s+=`<text x="${a}" y="${+b+7}" text-anchor="middle" font-size="20">${i}</text>`}
 const a=who==='maud'?270:120,L=who==='maud'?66:104,w=who==='maud'?7:4;const[x,y]=p(a,L),[q,t]=p(a,-18),[m1,n1]=p(a+90,w),[m2,n2]=p(a-90,w);
 s+=`<path class="f" d="M${q} ${t}L${m1} ${n1}L${x} ${y}L${m2} ${n2}Z"/><circle class="f" cx="${c}" cy="${c}" r="8"/>`;
 return svg(300,300,s,who==='maud'?'A clock dial with only an hour hand, pointing at 9.':'A clock dial with only a minute hand, pointing at 4.','fig-clock')}
const X=i=>62+i*98,GY=262;
function person(p,i){const x=X(i),top=GY-p.h,hr=13,hy=top+hr+(p.hat?10:4),sh=hy+hr+5,w=p.wideBody?25:p.big?17:20;let s='';
 const hip=sh+(GY-sh)*.42;
 if(p.skirt)s+=`<path class="f" d="M${x-w} ${sh+8}Q${x} ${sh-7} ${x+w} ${sh+8}L${x+w-6} ${hip}L${x+w+8} ${GY-18}H${x-w-8}L${x-w+6} ${hip}Z"/><path class="t" d="M${x-7} ${GY-18}V${GY}M${x+7} ${GY-18}V${GY}"/>`;
 else{const k=p.shorts?GY-26:GY;s+=`<path class="f" d="M${x-w} ${sh+9}Q${x} ${sh-7} ${x+w} ${sh+9}L${x+w-3} ${hip+6}L${x+w-5} ${k}H${x+3}L${x} ${hip+16}L${x-3} ${k}H${x-w+5}L${x-w+3} ${hip+6}Z"/>`;if(p.shorts)s+=`<path class="t" d="M${x-10} ${k}V${GY}M${x+10} ${k}V${GY}"/>`}
 s+=`<path class="t" d="M${x-9} ${GY}h-7M${x+9} ${GY}h7"/>`;
 if(p.dog)s+=`<path class="t w9" d="M${x-w+2} ${sh+12}L${x-w-4} ${sh+44}L${x+12} ${sh+50}M${x+w-2} ${sh+12}L${x+w+3} ${sh+42}"/>`;else s+=`<path class="t w9" d="M${x-w+2} ${sh+12}L${x-w-5} ${hip+4}M${x+w-2} ${sh+12}L${x+w+5} ${hip+4}"/>`;
 s+=`<rect class="skin" x="${x-5}" y="${hy+8}" width="10" height="13"/><ellipse class="skin" cx="${x}" cy="${hy}" rx="11" ry="${hr+1}"/>`;
 if(p.hair==='bun')s+=`<path class="f" d="M${x-12} ${hy+2}Q${x-12} ${hy-17} ${x} ${hy-16}Q${x+12} ${hy-17} ${x+12} ${hy+2}Q${x+8} ${hy-8} ${x} ${hy-8}Q${x-8} ${hy-8} ${x-12} ${hy+2}Z"/><circle class="f" cx="${x}" cy="${hy-19}" r="6"/>`;
 if(p.hair==='bob')s+=`<path class="f" d="M${x-14} ${hy+11}Q${x-17} ${hy-17} ${x} ${hy-17}Q${x+17} ${hy-17} ${x+14} ${hy+11}H${x+9}V${hy-6}H${x-9}V${hy+11}Z"/>`;
 if(p.hat==='bowler')s+=`<path class="f" d="M${x-19} ${hy-7}H${x+19}V${hy-11}H${x+12}Q${x+12} ${hy-27} ${x} ${hy-27}Q${x-12} ${hy-27} ${x-12} ${hy-11}H${x-19}Z"/>`;
 if(p.hat==='cap')s+=`<path class="f" d="M${x-13} ${hy-6}Q${x-14} ${hy-19} ${x} ${hy-19}Q${x+14} ${hy-19} ${x+13} ${hy-8}L${x+20} ${hy-4}Z"/>`;
 if(p.hat==='wide')s+=`<ellipse class="f" cx="${x}" cy="${hy-9}" rx="29" ry="5"/><path class="f" d="M${x-12} ${hy-9}Q${x-12} ${hy-23} ${x} ${hy-23}Q${x+12} ${hy-23} ${x+12} ${hy-9}Z"/>`;
 if(p.beard)s+=`<path class="f" d="M${x-10} ${hy+3}Q${x} ${hy+6} ${x+10} ${hy+3}Q${x+8} ${hy+20} ${x} ${hy+20}Q${x-8} ${hy+20} ${x-10} ${hy+3}Z"/>`;
 if(p.tash)s+=`<path class="t" d="M${x-7} ${hy+6}Q${x} ${hy+2} ${x+7} ${hy+6}"/>`;
 if(p.chain)s+=`<path class="chain" d="M${x-11} ${sh+34}Q${x} ${sh+46} ${x+11} ${sh+34}"/>`;
 if(!p.beard)s+=`<path class="face" d="M${x-5} ${hy-1}h${p.n==='Maud'?4:1.5}M${x+(p.n==='Maud'?2:4)} ${hy-1}h${p.n==='Maud'?4:1.5}"/>`;
 if(p.dog){const dx=x+6,dy=sh+36;s+=`<path class="dog" d="M${dx-22} ${dy+4}Q${dx-24} ${dy-10} ${dx-6} ${dy-9}L${dx+12} ${dy-10}Q${dx+13} ${dy-24} ${dx+22} ${dy-24}L${dx+25} ${dy-19}L${dx+37} ${dy-15}Q${dx+37} ${dy-9} ${dx+26} ${dy-9}L${dx+22} ${dy+9}L${dx+20} ${dy+25}H${dx+14}L${dx+13} ${dy+11}H${dx-10}L${dx-12} ${dy+25}H${dx-18}Z"/><path class="t" d="M${dx-22} ${dy}Q${dx-34} ${dy-6} ${dx-31} ${dy-17}"/><circle cx="${dx+24}" cy="${dy-16}" r="1.6" class="f"/><path class="f" d="M${dx+17} ${dy-24}l-7 12l8 -1z"/>`}
 return s}
function photo(who){const W=712,H=300;let s=`<rect class="card" x="1" y="1" width="${W-2}" height="${H-2}" rx="3"/>`;
 if(who==='maud'){s+=`<rect class="sky" x="14" y="14" width="${W-28}" height="${H-28}"/><path class="yard" d="M14 238H${W-14}V${H-14}H14Z"/>`;for(let y=40;y<238;y+=22)for(let x=(y/22%2|0)?14:36;x<W-14;x+=44)s+=`<path class="brick" d="M${x} ${y}V${y+22}"/>`;for(let y=40;y<238;y+=22)s+=`<path class="brick" d="M14 ${y}H${W-14}"/>`;
  people.forEach((p,i)=>s+=person(p,i));return svg(W,H,s,'Seven people in a row in a yard. From the left: a young woman with her hair up, squinting; a bearded man in a bowler hat; a very tall man in a cap; a girl with bobbed hair; a man with a moustache, bareheaded, holding a dog; a stout woman in a wide hat; a boy in a cap and shorts.')}
 const rev=[...people].reverse();rev.forEach((p,i)=>{const x=W-X(people.length-1-i);s+=`<text class="pencil" x="${x}" y="${120+(i%2)*44}" text-anchor="middle" transform="rotate(${[-4,3,-2,4,-3,2,-4][i]} ${x} 130)">${esc(p.n)}</text>`});
 s+=`<text class="pencil small" x="${W/2}" y="262" text-anchor="middle">shop outing, June 1924. and Major</text>`;
 return svg(W,H,s,'The back of a photograph. Pencilled names, from the left as you look at the back: '+rev.map(p=>p.n).join(', ')+'.')}
function sampler(who){const R=PIC.map(runs),C=cols(PIC).map(runs),c=(a,s)=>a.map(n=>`<span>${n}</span>`).join('');const m=who==='maud';
 let h=`<div class="scroll"><table class="sampler ${who}" aria-label="Pattern grid, 10 rows by 12 columns">`;
 if(!m)h+='<tr><td></td>'+C.map(a=>`<th scope="col">${c(a)}</th>`).join('')+'</tr>';
 h+='<tr class="no"><td></td>'+C.map((_,i)=>`<td>${i+1}</td>`).join('')+'</tr>';
 R.forEach((a,y)=>{h+=`<tr><th scope="row">${m?c(a):''}<i>${y+1}</i></th>`+C.map((_,x)=>`<td class="st"><button type="button" data-c="${y},${x}" aria-label="row ${y+1}, column ${x+1}"></button></td>`).join('')+'</tr>'});
 return h+'</table></div>'+`<p class="how">${m?'The numbers beside a row':'The numbers above a column'} say how many stitches run together, in order, with at least one gap between runs. “2 2” is two stitches, a gap, two stitches${m?', and 0 is an empty row':''}. To mark your own grid, press a square once for a stitch and twice for a dot meaning “none here”.</p><p class="how">Take turns, ${m?'beginning with you':'beginning with her'}. Say only which squares are certain, full or empty, from your own counts and what you’ve been told so far. The other player does the same, and each of you can then be certain of a few more.</p>`}
const TW=16;
function roll(ps,rs,mode){let x=4,s='';const y=p=>74-p*11;ps.forEach((p,i)=>{const w=mode==='notes'?28:rs[i]*TW-4,yy=mode==='time'?46:y(p);s+=`<rect class="f" x="${x}" y="${yy-4}" width="${w}" height="8" rx="${mode==='book'||mode==='time'?1:4}"/>`;x+=mode==='notes'?32:rs[i]*TW});return svg(264,84,(mode==='time'?'':[0,2,4,5].map(p=>`<path class="faint" d="M0 ${y(p)}H264"/>`).join(''))+s,'')}
function tune(who){const P=tunes.P[tunes.target.p],R=tunes.R[tunes.target.r],m=who==='maud';
 const words=n=>['','short','middling','long','very long'][n];
 const pg=tunes.book.slice(m?0:8,m?8:16);
 const main=(m?roll(P,R,'notes'):roll(P,R,'time')).replace('aria-label=""',`aria-label="${m?'Eight notes. Heights: '+P.join(', '):'Eight notes. Lengths: '+R.join(', ')}"`);
 return `<div class="tune"><figure>${main}<figcaption>${m?'The notes. Higher is higher.':'The time. Longer is longer. A last knock marks the end.'}</figcaption></figure><button type="button" class="play" data-t='${JSON.stringify(m?{p:P}:{r:R})}'>${m?'Play the notes':'Knock the time'}</button></div>
 <h3>Your half of the book, tunes ${pg[0].no} to ${pg[7].no}</h3><ol class="book" start="${pg[0].no}">${pg.map(t=>{const P=tunes.P[t.p],R=tunes.R[t.r];return `<li><figure>${roll(P,R,'book').replace('aria-label=""',`aria-label="Heights ${P.join(', ')}; lengths ${R.join(', ')}"`)}<figcaption>${esc(t.title)}</figcaption></figure><button type="button" class="play" data-t='${JSON.stringify({p:P,r:R})}' aria-label="Play ${esc(t.title)}">Play</button></li>`}).join('')}</ol>`}
function cellar(who){const g=cel[who],m=who==='maud',S=30,W=cel.W*S,H=cel.H*S,pad=46;const fx=x=>m?pad+x*S:pad+W-x*S-S,op=new Set(g.open);const isO=(a,b)=>op.has([a.join(),b.join()].sort().join('|'));let d='';
 const outY=g.spec?.outRow??cel.SPEC[who].outRow;
 for(let y=0;y<cel.H;y++)for(let x=0;x<cel.W;x++){const L=fx(x),t=8+y*S;
  if(y===0)d+=`M${L} ${t}h${S}`;if(y===cel.H-1)d+=`M${L} ${t+S}h${S}`;
  if(y<cel.H-1&&!isO([x,y],[x,y+1]))d+=`M${L} ${t+S}h${S}`;
  if(x<cel.W-1&&!isO([x,y],[x+1,y]))d+=`M${m?L+S:L} ${t}v${S}`;
  if(x===0&&y!==outY)d+=`M${m?L:L+S} ${t}v${S}`;
  if(x===cel.W-1){const wx=m?L+S:L;if(y%2)d+=`M${wx} ${t}v${S}`}}
 let s=`<path class="wall" d="${d}"/>`;const px=m?pad+W+10:pad-10;
 for(let h=1;h<=9;h++){const y=8+cel.row(h)*S+S/2+7;s+=`<text x="${px+(m?8:-8)}" y="${y}" text-anchor="middle" font-size="20">${h}</text>`}
 g.letters.forEach(([c,[x,y]])=>s+=`<text class="chalk" x="${fx(x)+S/2}" y="${8+y*S+S/2+8}" text-anchor="middle">${c}</text>`);
 const oy=8+outY*S+S/2;s+=m?`<path class="f" d="M6 ${oy-7}L34 ${oy}L6 ${oy+7}Z"/>`:`<path class="f" d="M${pad+W+12} ${oy-7}L${pad+W+40} ${oy}L${pad+W+12} ${oy+7}Z"/>`;
 return svg(W+pad*2,H+16,s,`Plan of ${m?'the left':'the right'} half of the cellar. `+cel.read(g,outY).map(c=>[c.out?'coal hole':'',...c.holes.sort().map(h=>'hole '+h)].filter(Boolean).join(' leads to ')+(c.holes.length+c.out<2?' is a dead end':'')+', chalked '+c.letters.join('')).join('; ')+'.','fig-cellar')+`<p class="how">${m?'You start at the coal hole, marked by the arrow on the left. The numbered gaps on the right are the holes through to your sister’s side.':'The numbered gaps on the left are the holes through from your sister’s side. The way out is your coal hole, marked by the arrow on the right.'}</p>`}
function board(who){const S=44,o=26;let s='';for(let c=1;c<=8;c++)for(let r=1;r<=8;r++)if((c+r)%2===0)s+=`<rect class="sq" x="${o+(c-1)*S}" y="${(8-r)*S+4}" width="${S}" height="${S}"/>`;
 s+=`<rect class="l2" x="${o}" y="4" width="${8*S}" height="${8*S}"/>`;for(let i=1;i<=8;i++)s+=`<text x="${o+(i-.5)*S}" y="${8*S+26}" text-anchor="middle" font-size="17">${'ABCDEFGH'[i-1]}</text><text x="12" y="${(8-i+.5)*S+10}" text-anchor="middle" font-size="17">${i}</text>`;
 const men=who==='maud'?game.light:game.dark;const nm=men.map(k=>'ABCDEFGH'[(k/10|0)-1]+k%10).sort();
 men.forEach(k=>{const x=o+((k/10|0)-.5)*S,y=(8-k%10+.5)*S+4;s+=`<circle class="man ${who}" cx="${x}" cy="${y}" r="16"/><circle class="ring ${who}" cx="${x}" cy="${y}" r="11"/>`});
 return svg(o+8*S+6,8*S+34,s,`Draughts board with ${who==='maud'?'white':'black'} men on ${nm.join(', ')}.`,'fig-board')+`<p class="how">White moves up the board, on the dark squares, one square slantwise. A man takes by jumping over a black man next to it, slantwise and forwards, on to an empty square just beyond, and goes on jumping in the same turn for as long as it can.</p>`}
function desk(who){const i=who==='maud'?0:1;return `<div class="scroll"><pre class="cut ${who}" aria-label="Half of a typed letter, ${letter.length} lines">${letter.map(l=>`<span><i aria-hidden="true">${letter.indexOf(l)+1}</i>${esc(i?l[1]:l[0].padEnd(41))||' '}</span>`).join('')}</pre></div><p class="how">Read it out together, one line at a time: ${who==='maud'?'your half, then hers':'her half, then yours'}.</p>`}
const FIG={clock,photo,sampler,tune,cellar,draughts:board,desk};
// every other letter of the answer: Maud gets the 1st, 3rd, ... and Gwen the rest
const WORDS={clock:'NINETWENTY',photo:'ENOCH',sampler:'IRON',tune:'TUPPENCE',cellar:'HEARTH',draughts:'ESEVEN',desk:'REMAIN'};
// Maud has letters, Gwen has how far to count back in the alphabet. Any word of that length fits either half on its own.
const pad=(id)=>{const w=WORDS[id],r=rng([...id].reduce((a,c)=>a*31+c.charCodeAt(0)|0,1936));return[...w].map(c=>{const k=Math.floor(r()*26);return[String.fromCharCode((c.charCodeAt(0)-65+k)%26+65),k]})};
const half=(id,who)=>pad(id).map(p=>p[who==='maud'?0:1]).join(' ');
function page(who){const m=who==='maud',Miss=m?'Miss M. Purslow':'Miss G. Purslow',addr=m?'9 Cope Street':'9A Cope Street',sis=m?'Gwen':'Maud';
 const ans={};for(const k in ANS)ans[k]=ANS[k].map(a=>[hash(norm(a)),lock(CANON[k],norm(a))]);
 const after=`<p class="typed">${esc(T.after.box)}</p><div class="hand">${T.after[who].map(p=>`<p>${esc(p)}</p>`).join('')}<p class="sig">${T.after[who+'s']}</p></div>`;
 const sec=(it,n)=>`<section id="${it.id}" aria-labelledby="h${n}"><h2 id="h${n}"><span>${n}.</span> ${esc(it.title)}</h2><p class="typed entry">${esc(it.entry)}</p>${FIG[it.id]?`<div class="fig">${FIG[it.id](who)}</div>`:''}<p class="hand">${esc(it[who])}</p>
 <div class="blank"><label for="a${n}">${esc(it.blank)}</label>${n===8?'<p class="how">'+esc(it.note)+'</p><div class="initials" aria-live="polite">'+T.items.map((_,i)=>`<b data-i="${i}"></b>`).join('')+'</div>':''}<form data-id="${it.id}"><input id="a${n}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${esc(it.form)}" aria-describedby="m${n}"><button>Enter</button></form><p class="msg" id="m${n}" role="status"></p></div>
 ${it.hint?`<details><summary>Stuck on this one</summary><p>${esc(it.hint[who])}</p><details><summary>Give me my half of the answer</summary><p class="typed half">${half(it.id,who)}</p><p>${m?'Gwen has a number for each letter. Count back that many places in the alphabet. Before A comes Z.':'Maud has a letter for each number. From hers, count back that many places in the alphabet. Before A comes Z.'}</p></details></details>`:''}</section>`;
 return `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${m?'Maud’s':'Gwen’s'} copy, Equally between them</title><link rel="stylesheet" href="style.css"></head><body class="${who}"><main class="sheet">
 <header><p class="firm">Ellery &amp; Strand<br><small>Solicitors, 2 Corn Hill</small></p><p class="typed">${Miss},<br>${addr}.</p><p class="typed">14th March 1977</p><p class="typed">Dear Miss Purslow,</p>
 <p class="typed">Our insurers ask us to check the list drawn up in November 1936, when your late father’s house and its contents were divided equally between yourself and your sister. I enclose your copy. Would you kindly look over each item against what you hold, and write any remarks beside it.</p>
 <p class="typed">I am afraid that some entries were left blank at the time. We should be glad to have them filled in. We have written in the same terms to your sister${m?' at 9A':' at number 9'}.</p><p class="typed">Yours sincerely,<br>D. Ellery</p>
 <p class="rule">You are holding ${m?'Maud’s':'Gwen’s'} half. The person on the telephone has ${sis}’s. Say anything you like to each other, but don’t show the page. Read the handwriting out too.</p></header>
 ${T.items.map((it,i)=>sec(it,i+1)).join('\n')}${sec({id:'box',...T.box},8)}
 <section id="after" hidden tabindex="-1" aria-label="What was written at the end"></section>
 <footer><p><a href="index.html">Back to the start</a></p><button type="button" id="wipe">Rub out my answers</button></footer></main>
 <script>window.B={who:'${who}',ans:${JSON.stringify(ans)},first:${JSON.stringify(ANS&&T.items.map(it=>it.id))},end:'${lock(after,'neither')}'}</script><script src="play.js"></script></body></html>`}
module.exports={pad,WORDS,ANS,CANON,norm,hash,page,lock,half,after:T.after};
if(require.main===module){fs.writeFileSync(path.join(ROOT,'maud.html'),page('maud'));fs.writeFileSync(path.join(ROOT,'gwen.html'),page('gwen'));console.log('built')}
