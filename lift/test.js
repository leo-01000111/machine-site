// node test.js : continuity. Everybody is somewhere once, every chair exists once, nobody sits on air.
require('./draw.js');const S=require('./story.js');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
const TEN=['ida','otto','june','maya','kid','bram'];
S.forEach((s,i)=>{const k='picture '+(i+1)+': ';const everyone=[...(s.people||[]),...(s.climb||[]),...(s.inLift||[]),...(s.shaft||[])];const c={};everyone.forEach(p=>c[p.w]=(c[p.w]||0)+1);
  for(const w in c)ok(c[w]===1,k+w+' is there '+c[w]+' times');
  if(s.sky!=='night'||i===8||i===14||i===15)TEN.forEach(w=>ok(c[w]===1,k+w+' is missing'));
  const chairs=[];for(let f=1;f<=5;f++)((s.floors||{})[f]?.home||[[f,172,1]]).forEach(([a,x])=>chairs.push([a,f,x]));
  for(let f=0;f<=5;f++)((s.land||{})[f]||[]).filter(t=>t.t==='chair').forEach(t=>chairs.push([t.n,f,t.x]));
  everyone.filter(p=>/^chair/.test(p.has||'')).forEach(p=>chairs.push([+p.has[5],p.f,-1]));
  ok(chairs.map(a=>a[0]).sort().join('')==='12345',k+'chairs '+chairs.map(a=>a[0]).sort().join(''));
  (s.people||[]).filter(p=>p.p==='sit').forEach(p=>ok(chairs.some(([a,f,x])=>f===p.f&&Math.abs(x-p.x)<3)||((s.land||{})[p.f]||[]).some(t=>t.t==='toolbox'&&t.x===p.x),k+p.w+' sits on air'));
  const dogs=[...Object.values(s.land||{}).flat(),...Object.values(s.floors||{}).flatMap(f=>f.flat||[])].filter(t=>t.t==='dog').length;ok(dogs<=1,k+dogs+' dogs');
  ok(s.alt.length>60,k+'described');ok(/^<svg/.test(LIFT.plate(s))&&!/NaN|undefined/.test(LIFT.plate(s)),k+'draws cleanly')});
// the booklet: fold five sheets and the pages must run 1 to 20
{const N=20,sides=[];for(let i=0;i<N/4;i++)sides.push([N-2*i,1+2*i],[2+2*i,N-1-2*i]);ok(sides.flat().sort((a,b)=>a-b).every((p,i)=>p===i+1),'every page once');
 for(let i=0;i<5;i++){const [f,b]=[sides[2*i],sides[2*i+1]];ok(b[0]===f[1]+1&&f[0]===b[1]+1,'leaf '+i+': back to back');ok(f[0]+f[1]===N+1&&b[0]+b[1]===N+1,'leaf '+i+': facing across the fold')}ok(S.length===17,'17 pictures fill pages 3 to 19')}
console.log(`${n-bad} passed, ${bad} failed`);process.exit(bad?1:0);
