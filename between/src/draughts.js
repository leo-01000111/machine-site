// Light moves up the board, men only, dark squares have (col+row) even, A1 dark.
function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const name=([c,r])=>'ABCDEFGH'[c-1]+r, key=(c,r)=>c*10+r;
function sequences(light,dark){ // every complete capture: list of squares visited
  const L=new Set(light),D=new Set(dark),out=[];
  function go(c,r,from,taken,path){let more=false;
    for(const d of[-1,1]){const mc=c+d,mr=r+1,tc=c+2*d,tr=r+2;
      if(tc<1||tc>8||tr>8)continue;const m=key(mc,mr),t=key(tc,tr);
      if(!D.has(m)||taken.includes(m))continue;
      if((L.has(t)&&t!==from)||D.has(t))continue;
      more=true;go(tc,tr,from,[...taken,m],[...path,[tc,tr]]);}
    if(!more&&taken.length)out.push(path);}
  for(const k of light)go(Math.floor(k/10),k%10,k,[],[[Math.floor(k/10),k%10]]);
  return out;}
function best(light,dark){const s=sequences(light,dark);const m=Math.max(0,...s.map(p=>p.length));return s.filter(p=>p.length===m);}
module.exports={rng,name,key,sequences,best};
if(require.main===module){
  const R=rng(9101936),sq=[];for(let c=1;c<=8;c++)for(let r=1;r<=8;r++)if((c+r)%2===0)sq.push(key(c,r));
  let found=0;
  for(let i=0;i<4e6&&found<6;i++){
    const s=[...sq];for(let j=s.length-1;j>0;j--){const k=Math.floor(R()*(j+1));[s[j],s[k]]=[s[k],s[j]];}
    const light=s.filter(k=>k%10<=5).slice(0,7),dark=s.filter(k=>k%10>=2&&!light.includes(k)&&k%10<8||k%10===8&&!light.includes(k)).slice(0,7);
    if(light.filter(k=>k%10===1).length<1)continue;
    const b=best(light,dark);if(b.length!==1||b[0].length!==4||name(b[0][3])!=='E7')continue;
    const all=sequences(light,dark);
    if(all.filter(p=>p.length===3).length<1||all.length<3)continue;
    if(dark.filter(k=>k%10<3).length>1)continue;
    found++;console.log(JSON.stringify({light,dark}),all.map(p=>p.map(name).join('-')).join('  '));
  }}
