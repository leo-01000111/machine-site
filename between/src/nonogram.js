const PIC=`
.....######.
....##....##
....#.....##
.........##.
...########.
..##########
.###########
############
............
############`.trim().split('\n').map(r=>[...r].map(c=>c==='#'?1:0));
const runs=l=>{const o=[];let n=0;for(const v of[...l,0]){if(v)n++;else if(n){o.push(n);n=0}}return o.length?o:[0]};
const cols=p=>p[0].map((_,i)=>p.map(r=>r[i]));
function lines(clue,n){if(clue[0]===0)return[Array(n).fill(0)];const out=[];
  (function go(i,pos,acc){if(i===clue.length){out.push([...acc,...Array(n-acc.length).fill(0)]);return}
    const rest=clue.slice(i).reduce((a,b)=>a+b,0)+clue.length-i-1;
    for(let s=pos;s+rest<=n;s++){const a=[...acc,...Array(s-acc.length).fill(0),...Array(clue[i]).fill(1)];if(i<clue.length-1)a.push(0);go(i+1,a.length,a)}})(0,0,[]);return out;}
function solve(rc,cc,limit=3){const H=rc.length,W=cc.length,R=rc.map(c=>lines(c,W)),C=cc.map(c=>lines(c,H));const sols=[];
  (function go(y,cand,acc){if(sols.length>=limit)return;if(y===H){sols.push(acc);return}
    for(const row of R[y]){const nc=cand.map((cs,x)=>cs.filter(c=>c[y]===row[x]));if(nc.every(c=>c.length))go(y+1,nc,[...acc,row])}})(0,C,[]);return sols;}
module.exports={PIC,runs,cols,lines,solve};
if(require.main===module){const r=PIC.map(runs),c=cols(PIC).map(runs);const s=solve(r,c,5);console.log(r,c,s.length);s.slice(0,3).forEach(p=>console.log(p.map(l=>l.map(v=>v?'#':'.').join('')).join('\n')+'\n'));
 console.log(r.map(x=>lines(x,c.length).length).reduce((a,b)=>a*b,1),c.map(x=>lines(x,r.length).length).reduce((a,b)=>a*b,1))}
