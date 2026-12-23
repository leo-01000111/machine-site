// Is each half really half? Counts what each sister could conclude alone, and checks that together there is one answer.
const fs=require('fs'),A=require('assert');const B=require('./src/build.js'),non=require('./src/nonogram.js'),D=require('./src/draughts.js'),cel=require('./src/cellar.js'),T=require('./src/tunes.js'),people=require('./src/photo.js'),letter=require('./src/letter.js'),game=require('./src/game.json'),text=require('./src/text.js');
let n=0;const ok=(c,m)=>{A(c,m);n++};const out={};
// sampler
const R=non.PIC.map(non.runs),C=non.cols(non.PIC).map(non.runs);const s=non.solve(R,C,5);
ok(s.length===1&&JSON.stringify(s[0])===JSON.stringify(non.PIC),'sampler unique');
const prod=(cl,w)=>cl.map(c=>non.lines(c,w).length).reduce((a,b)=>a*b,1);out.sampler=[prod(R,12),prod(C,10)];
// can it be done by reasoning one line at a time, with no guessing?
{const H=10,W=12,g=Array.from({length:H},()=>Array(W).fill(null));let ch=true,passes=0;const RL=R.map(c=>non.lines(c,W)),CL=C.map(c=>non.lines(c,H));
 while(ch){ch=false;passes++;if(g.flat().some(v=>v===null))out.turns=passes;for(let y=0;y<H;y++){const f=RL[y].filter(l=>l.every((v,x)=>g[y][x]===null||g[y][x]===v));for(let x=0;x<W;x++)if(g[y][x]===null&&f.every(l=>l[x]===f[0][x])){g[y][x]=f[0][x];ch=true}}
  for(let x=0;x<W;x++){const f=CL[x].filter(l=>l.every((v,y)=>g[y][x]===null||g[y][x]===v));for(let y=0;y<H;y++)if(g[y][x]===null&&f.every(l=>l[y]===f[0][y])){g[y][x]=f[0][y];ch=true}}}
 ok(g.flat().every(v=>v!==null),'sampler solvable line by line');out.passes=passes}
// tune
const m=(f)=>T.book.filter(f).length;out.tune=[m(t=>t.p===T.target.p),m(t=>t.r===T.target.r)];
const tt=T.book.filter(t=>t.p===T.target.p&&t.r===T.target.r);ok(tt.length===1&&tt[0].title===B.ANS.tune[0],'tune unique');
ok(new Set(T.book.map(t=>t.p+','+t.r)).size===16,'16 different tunes');T.R.forEach(r=>ok(r.reduce((a,b)=>a+b)===16&&r.length===8,'16 beats'));
// photograph
ok(people.filter(p=>p.dog).length===1&&people.find(p=>p.dog).n==='Enoch','Enoch has the dog');ok(people.findIndex(p=>p.dog)!==3,'not the middle, so the mirror matters');
// draughts, exhaustively: every way seven men of the other colour could stand
{const b=D.best(game.light,game.dark);ok(b.length===1&&D.name(b[0].at(-1))==='E7','one best move, to E7');out.move=b[0].map(D.name).join('-');
 const sq=[];for(let c=1;c<=8;c++)for(let r=1;r<=8;r++)if((c+r)%2===0)sq.push(c*10+r);
 const count=(mine,isLight)=>{const free=sq.filter(k=>!mine.includes(k)&&(isLight?k%10>1||true:k%10<8)),ends=new Set();
  (function go(i,ch){if(ch.length===7){const b=isLight?D.best(mine,ch):D.best(ch,mine);if(b.length===1)ends.add(D.name(b[0].at(-1)));return}
   for(let j=i;j<=free.length-(7-ch.length);j++)go(j+1,[...ch,free[j]])})(0,[]);return ends.size};
 out.draughts=[count(game.light,true),count(game.dark,false)]}
// cellar: walk it using only the drawn plans
const M=cel.read(cel.maud,3),G=cel.read(cel.gwen,15);
const walk=(M,G)=>{let c=M.find(x=>x.out),w=c.letters.join(''),h=c.holes[0],side=1;const holes=[h];if(h===undefined)return null;for(let i=0;i<20;i++){const c=(side?G:M).find(x=>x.holes.includes(h));w+=c.letters.join('');if(c.out&&side)return{w,holes};const o=c.holes.filter(x=>x!==h);if(o.length!==1)return null;h=o[0];holes.push(h);side^=1}return null};
const w=walk(M,G);ok(w.w==='HEARTH','cellar spells '+w.w);out.route=w.holes.join('-');
{// every plan the other side could have: holes paired without crossing, dead ends, one leading out
 const plans=[];(function go(h,open,pairs,outH){if(h>9){if(!open.length&&outH)plans.push({pairs,outH});return}
  go(h+1,open,pairs,outH);                                    // dead end
  go(h+1,[...open,h],pairs,outH);                             // opens a pair
  if(open.length)go(h+1,open.slice(0,-1),[...pairs,[open.at(-1),h]],outH); // closes the innermost
  if(!outH&&!open.length)go(h+1,open,pairs,h)})(1,[],[],0);
 const comp=p=>{const used=new Set([p.outH,...p.pairs.flat()]);return[{out:true,holes:[p.outH],letters:[]},...p.pairs.map(q=>({out:false,holes:q,letters:[]})),...[1,2,3,4,5,6,7,8,9].filter(h=>!used.has(h)).map(h=>({out:false,holes:[h],letters:[]}))]};
 const routes=f=>new Set(plans.map(p=>f(comp(p))).filter(Boolean).map(r=>r.holes.join())).size;
 out.cellar=[routes(p=>walk(M,p)),routes(p=>walk(p,G))]}
// letter
ok(letter.whole.every((l,i)=>letter[i][0]+letter[i][1]===l),'two halves make the letter');
ok(letter.find(l=>l[0].trim()==='I re')[1]==='main,','the saw went through remain');
// answers spell the last one
ok(text.items.map(i=>B.CANON[i.id][0]).join('')==='NEITHER','NEITHER');for(const k in B.CANON)ok(B.ANS[k].some(a=>B.norm(a)===B.norm(B.CANON[k])),'the tidy form of '+k+' is accepted too');
// each page holds only its own half
for(const who of['maud','gwen']){const h=fs.readFileSync(__dirname+'/'+who+'.html','utf8');ok(h===B.page(who),'built page is current: '+who);
 const alien=who==='maud'?['longed to go','Major</','>Cyril','Marmalade','Tuppence','half a clock']:['untrue to say','cross as we','squinting. That','a jar.','under a minute','Billy Go Easy'];
 alien.forEach(a=>ok(!h.includes(a),who+' page leaks: '+a));ok(!/neither/i.test(h),'last answer not in the page');ok(!h.includes('rather late')&&!h.includes('good neighbour'),'ending is locked')}
for(const k in B.WORDS){const p=B.pad(k);ok(p.map(([c,n])=>String.fromCharCode((c.charCodeAt(0)-65-n+26)%26+65)).join('')===B.WORDS[k],'the two-part hint opens '+k)}
console.log(JSON.stringify(out,null,1));console.log(n+' passed, 0 failed');module.exports=out;
{const h=fs.readFileSync(__dirname+'/notes.html','utf8');for(const v of [...out.sampler.map(n=>n.toLocaleString('en-GB')+' pictures'),out.cellar[0]+' routes',out.cellar[1]+' routes',out.draughts[0]+' squares',out.draughts[1]+' squares'])A(h.includes(v),'notes page is out of date: '+v)}
