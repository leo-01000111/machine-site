// node probe.js — what do the rules actually do? Facts for the exhibit text come from here.
const A = require('./ant.js');
let t = Date.now();
console.log('RL', JSON.stringify(A.findHighway('RL', 14000)), (Date.now()-t)+'ms');
for (const r of ['LLRR','RLR','LRRRRRLLR','RRLLLRLLLRRR','LRRRRLLLRRR','RRLL','RLLR','LLRRRLRLRLLR','RRLRR']) {
  t=Date.now();
  const a=A.create(r); A.step(a, 200000);
  const h=A.findHighway(r, 60000, 4);
  console.log(r.padEnd(14), 'bbox', a.maxX-a.minX+1, 'x', a.maxY-a.minY+1, 'cells', a.grid.size, 'highway', JSON.stringify(h), (Date.now()-t)+'ms');
}

// symmetry of LLRR: is the pattern mirror-symmetric (about some vertical/horizontal/diagonal axis) at step s?
function symmetric(a) {
  const cells=[...a.grid.keys()].map(k=>[Math.floor(k/65536)-32768,(k%65536)-32768,a.grid.get(k)]);
  const set=new Map(cells.map(([x,y,c])=>[x+','+y,c]));
  const sx=a.minX+a.maxX, sy=a.minY+a.maxY;
  const tests={vert:([x,y])=>[sx-x,y], horiz:([x,y])=>[x,sy-y]};
  const out=[];
  for (const [nm,f] of Object.entries(tests)) if (cells.every(p=>{const [u,v]=f(p);return set.get(u+','+v)===p[2];})) out.push(nm);
  return out.join('+')||'-';
}
for (const r of ['LLRR','RL']) {
  const a=A.create(r); const hits=[];
  for (let s=1;s<=60000;s++){A.step(a,1); if (s>=50 && symmetric(a)!=='-') hits.push(s);}
  console.log(r,'symmetric at',hits.length,'steps; first',hits.slice(0,8).join(','),'last',hits.slice(-3).join(','));
}
const sq=A.create('LRRRRRLLR'); A.step(sq,400000);
console.log('LRRRRRLLR after 400k: bbox',sq.maxX-sq.minX+1,'x',sq.maxY-sq.minY+1,'fill', (sq.grid.size/((sq.maxX-sq.minX+1)*(sq.maxY-sq.minY+1))).toFixed(3));
console.log('LLRRRLRLRLLR', JSON.stringify(A.findHighway('LLRRRLRLRLLR', 200000, 4)));
