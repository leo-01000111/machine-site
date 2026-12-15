// node bench.js — compare toppling orders (stack vs full sweeps). Dev only.
const S=require('./sandpile.js');
function sweep(h,n){let any=true,t=0;while(any){any=false;for(let i=0;i<n*n;i++){const q=h[i]>>2;if(!q)continue;any=true;h[i]-=q<<2;t+=q;const x=i%n;if(x>0)h[i-1]+=q;if(x<n-1)h[i+1]+=q;if(i>=n)h[i-n]+=q;if(i<n*n-n)h[i+n]+=q;}}return t}
for (const n of [100,200]){
 let h=S.filled(n,6);let t0=Date.now();const a=S.stabilize(h,n);const ta=Date.now()-t0;
 let g=S.filled(n,6);t0=Date.now();const b=sweep(g,n);const tb=Date.now()-t0;
 console.log(n,'stack',ta,'ms',a,'topples | sweep',tb,'ms',b,'same',h.every((v,i)=>v===g[i]));
}
