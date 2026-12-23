// The two halves of the cellar. Holes 1..9 in the party wall sit at rows 0,2,..16 of each half.
const {rng}=require('./draughts.js');
const W=7,H=17,row=h=>(h-1)*2;
const SPEC={ // passages: [from hole or 'out', to hole, chalk letter]; single = dead end behind a hole
  maud:{pairs:[['out',2,'H'],[4,5,'A'],[3,8,'T'],[6,7,'O']],dead:[[1,'S'],[9,'N']],outRow:3},
  gwen:{pairs:[[3,4,'R'],[2,5,'E'],[8,'out','H'],[1,6,'L']],dead:[[7,'I'],[9,'C']],outRow:15}};
// x=0 is the outer wall, x=W-1 is beside the party wall (mirrored when drawn for Gwen)
function make(spec,seed){for(let s=seed;s<seed+4000;s++){const g=tryMake(spec,s);if(g)return{...g,seed:s}}}

function tryMake(spec,seed){
  const R=rng(seed),own=Array.from({length:H},()=>Array(W).fill(-1)),open=new Set();
  const E=(a,b)=>[a,b].map(p=>p.join()).sort().join('|');
  const cell=t=>t==='out'?[0,spec.outRow]:[W-1,row(t)];
  const nb=([x,y])=>[[x+1,y],[x-1,y],[x,y+1],[x,y-1]].filter(([a,b])=>a>=0&&a<W&&b>=0&&b<H);
  const reserved=new Map();spec.pairs.forEach(([a,b],i)=>{for(const t of[a,b])reserved.set(cell(t).join(),i)});
  spec.dead.forEach(([h],i)=>reserved.set(cell(h).join(),100+i));
  const regions=[];
  const order=[...spec.pairs.keys()].sort((i,j)=>{const span=([a,b])=>typeof a==='number'&&typeof b==='number'?Math.abs(a-b):99;return span(spec.pairs[i])-span(spec.pairs[j])});
  for(const i of order){const[a,b,ch]=spec.pairs[i];const S=cell(a),T=cell(b);
    const w=new Map(),wt=k=>{if(!w.has(k))w.set(k,1+R()*4);return w.get(k)};
    const dist=new Map([[S.join(),0]]),prev=new Map(),Q=[S],done=new Set();
    while(Q.length){Q.sort((p,q)=>dist.get(p.join())-dist.get(q.join()));const c=Q.shift(),k=c.join();if(done.has(k))continue;done.add(k);
      if(k===T.join())break;
      for(const n of nb(c)){const kn=n.join();if(own[n[1]][n[0]]!==-1)continue;if(reserved.has(kn)&&reserved.get(kn)!==i)continue;
        const d=dist.get(k)+wt(kn);if(d<(dist.get(kn)??1e9)){dist.set(kn,d);prev.set(kn,c);Q.push(n)}}}
    if(!prev.has(T.join())){return null};
    const path=[T];while(path[0].join()!==S.join())path.unshift(prev.get(path[0].join()));
    path.forEach(([x,y])=>own[y][x]=i);for(let j=1;j<path.length;j++)open.add(E(path[j-1],path[j]));
    regions[i]={ch,path,at:path[Math.floor(path.length/2)]};}
  spec.dead.forEach(([h,ch],i)=>{const c=cell(h);own[c[1]][c[0]]=100+i;});
  // fill the rest: grow every region as a tree
  for(;;){const f=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(own[y][x]!==-1)for(const n of nb([x,y]))if(own[n[1]][n[0]]===-1)f.push([[x,y],n]);
    if(!f.length)break;const[a,b]=f[Math.floor(R()*f.length)];own[b[1]][b[0]]=own[a[1]][a[0]];open.add(E(a,b));}
  const deadR=[];
  spec.dead.forEach(([h,ch],i)=>{const cells=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(own[y][x]===100+i)cells.push([x,y]);
    deadR.push({ch,hole:h,cells,at:cells[cells.length-1]})});
  if(deadR.some(d=>d.cells.length<3))return null;
  const len=regions.reduce((a,r)=>a+r.path.length,0);if(len<28){return null};
  return{open:[...open],own,letters:[...regions,...deadR].map(r=>[r.ch,r.at])};}
// walk it from the drawing alone: flood fill, no use of SPEC
function read(g,outRow){const op=new Set(g.open);const seen={};const comp=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(seen[x+','+y])continue;const c={holes:[],out:false,letters:[]},Q=[[x,y]];seen[x+','+y]=1;
    while(Q.length){const[a,b]=Q.pop();if(a===W-1&&b%2===0)c.holes.push(b/2+1);if(a===0&&b===outRow)c.out=true;
      g.letters.forEach(([ch,[lx,ly]])=>{if(lx===a&&ly===b)c.letters.push(ch)});
      for(const[p,q]of[[a+1,b],[a-1,b],[a,b+1],[a,b-1]]){const k=[[a,b].join(),[p,q].join()].sort().join('|');if(op.has(k)&&!seen[p+','+q]){seen[p+','+q]=1;Q.push([p,q])}}}
    comp.push(c)}return comp;}

module.exports={W,H,SPEC,row,read,maud:make(SPEC.maud,1),gwen:make(SPEC.gwen,1)};
if(require.main===module){const m=module.exports;console.log(m.maud.seed,m.gwen.seed);console.log(JSON.stringify(read(m.maud,3)));console.log(JSON.stringify(read(m.gwen,15)))}
