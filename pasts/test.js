// node test.js : what the page says is what the copies said
const {NEWA,NEWRATE,LIST}=require('./data.js'),{DAYS}=require('./days.js');let n=0,bad=0;const ok=(c,m)=>{n++;if(!c){bad++;console.log('FAIL',m)}};
const at=t=>LIST.findIndex(x=>x.toLowerCase().includes(t)),col=(g,t)=>NEWA[g].map(r=>r[at(t)]),all=(g,t,v)=>col(g,t).every(x=>x===v),pct=g=>Math.round(NEWRATE[g].reduce((a,b)=>a+b)/2.4);
for(const g in NEWA)ok(NEWA[g].length===5&&NEWA[g].every(r=>r.length===24),g+' complete');ok(LIST.length===24,'24 items');
ok(pct('past')===40&&pct('number')===38&&pct('use')===23,'rates');
ok(all('past','country','Bhutan')&&all('past','colour','ochre'),'Bhutan, ochre');ok(all('number','paris','Parc de Belleville'),'Belleville');
ok(all('use','heads','tails')&&all('use','fruit','quince'),'five tails, five quinces');ok(new Set(col('use','flower')).size===5,'five flowers');
ok(col('use','animal')[1]==='moth'&&col('use','animal')[4]==='marmot'&&col('use','flower')[4]==='saxifrage'&&col('use','flower')[2]==='water lily'&&col('use','tool')[0]==='lame','whose is whose');
ok(pct('same')===29,'same day 29');const cnt=(g,t,v)=>col(g,t).filter(x=>x===v).length;ok(cnt('same','five-letter','crust')===3&&cnt('same','animal','hedgehog')===3&&cnt('same','verb','sweep')===4,'crusts, hedgehogs, sweeps');
ok(new Set(col('same','city')).size===5&&new Set(col('same','paris')).size===5,'five cities, five meeting places');
const ag=(x,y)=>x.reduce((n,v,i)=>n+(v===y[i]),0),B=[...NEWA.same,NEWA.use[0]],O=NEWA.use.slice(1);let p=0,q=0;B.forEach((b,i)=>B.slice(i+1).forEach(c=>{p+=ag(b,c);q++}));ok(q===15&&Math.round(p/q/.24)===30,'six bakers 30');p=q=0;B.forEach(b=>O.forEach(c=>{p+=ag(b,c);q++}));ok(q===24&&Math.round(p/q/.24)===18,'baker and other 18');
ok(pct('bare')===33&&cnt('bare','instrument','theremin')===3,'no day: 33, three theremins');
ok(!col('use','instrument').includes('theremin'),'no theremins');
const w=DAYS.map(d=>d.split(/\s+/).length);ok(w.every(x=>x>100&&x<140),'lengths '+w);
ok(!/\blame\b|quince|\bfruit\b|flower|lily|tails|marmot/i.test(DAYS.join(' ')),'no fruit or flowers in the days');
console.log(`${n-bad} passed, ${bad} failed`);process.exit(bad?1:0);
