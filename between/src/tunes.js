const P=[[0,2,4,4,5,4,2,0],[0,2,4,5,4,4,2,0],[0,4,2,4,5,4,2,0],[0,2,4,4,5,2,4,0]];
const R=[[2,2,1,1,2,2,2,4],[3,1,2,2,3,1,2,2],[1,1,2,4,1,1,2,4],[2,1,1,2,2,1,3,4]];
const T=['Billy Go Easy','Coming Home by Water',"Dinah's Gate",'Eleven Miles to Ludlow','Fold Up the Linen','Good Morning, Constable','Half a Loaf',"Jack's Other Boots",
 'Kettle Song','Tuppence for the Ferry','Leave It on the Step','Marching to Tea','Nobody Asked Me',"Old Harry's Waltz",'Pass the Salt, Jane','Weather Permitting'];
// the first half of the book holds the tunes where pitch line + rhythm is even
const all=[];for(let p=0;p<4;p++)for(let r=0;r<4;r++)all.push({p,r});
const orderA=[[0,0],[2,2],[1,3],[3,1],[2,0],[0,2],[3,3],[1,1]],orderB=[[1,2],[2,1],[0,3],[3,2],[1,0],[2,3],[3,0],[0,1]];
const book=[...orderA,...orderB].map(([p,r],i)=>({p,r,title:T[i],no:i+1}));
module.exports={P,R,book,target:{p:2,r:1}};
