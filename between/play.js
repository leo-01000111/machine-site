(function(){
const B=window.B,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],KEY='between-'+B.who;
let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
function hash(s){let a=0xdeadbeef,b=0x41c6ce57;for(const c of 'purslow'+s){const k=c.charCodeAt(0);a=Math.imul(a^k,2654435761);b=Math.imul(b^k,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(b>>>0).toString(36)+(a>>>0).toString(36)}
function open_(key,box){const raw=Uint8Array.from(atob(box),c=>c.charCodeAt(0));return new TextDecoder().decode(raw.map((b,i)=>b^key.charCodeAt(i%key.length)^(i*7&255)))}
function check(form,quiet){const id=form.dataset.id,inp=form.querySelector('input'),msg=form.parentNode.querySelector('.msg'),v=norm(inp.value);
  if(!v){if(!quiet)msg.textContent='Nothing written yet.';return}
  const hit=B.ans[id].find(a=>a[0]===hash(v)),ok=!!hit;form.classList.toggle('ok',ok);
  if(ok){const c=open_(v,hit[1]);inp.value=c;st[id]=c;save();inp.readOnly=true;msg.textContent=id==='box'?'':'Entered on the list.';
    const i=B.first.indexOf(id);if(i>=0){const b=$('.initials b[data-i="'+i+'"]');b.textContent=c[0]}
    if(id==='box'){const a=$('#after');a.innerHTML=open_('neither',B.end);a.hidden=false;if(!quiet){a.focus({preventScroll:true});a.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'})}}}
  else msg.textContent=id==='box'?'That isn’t who has it. It should be seven letters, one from each entry above.':'That isn’t it. Go over the two halves again together.'}
$$('.blank form').forEach(f=>{f.addEventListener('submit',e=>{e.preventDefault();check(f)});if(st[f.dataset.id]){f.querySelector('input').value=st[f.dataset.id];check(f,true)}});
// the sampler
st.grid=st.grid||{};const btns=$$('.sampler button');
const paint=b=>{const v=st.grid[b.dataset.c]||0;b.className=['','on','no'][v];b.setAttribute('aria-pressed',v===1);b.setAttribute('aria-label',b.getAttribute('aria-label').split(':')[0]+[':',': stitch',': none'][v])};
btns.forEach(b=>{paint(b);b.addEventListener('click',()=>{st.grid[b.dataset.c]=((st.grid[b.dataset.c]||0)+1)%3;paint(b);save()});
  b.addEventListener('keydown',e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(!d)return;e.preventDefault();const[y,x]=b.dataset.c.split(',').map(Number);const n=$('.sampler button[data-c="'+(y+d[0])+','+(x+d[1])+'"]');if(n)n.focus()})});
// sound: a whistle, and a knuckle on a party wall
let ac,nodes=[];
function tone(f,t,len){const o=ac.createOscillator(),g=ac.createGain(),v=ac.createOscillator(),vg=ac.createGain();o.type='sine';o.frequency.value=f;v.frequency.value=5.5;vg.gain.value=f*.006;v.connect(vg).connect(o.frequency);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2,t+.03);g.gain.setValueAtTime(.2,t+Math.max(.04,len-.08));g.gain.linearRampToValueAtTime(0,t+len-.01);o.connect(g).connect(ac.destination);[o,v].forEach(n=>{n.start(t);n.stop(t+len);nodes.push(n)})}
function knock(t){[[150,.4,.1],[310,.26,.06],[740,.13,.03],[1650,.05,.014]].forEach(([f,a,d])=>{const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(f*1.25,t);o.frequency.exponentialRampToValueAtTime(f,t+.02);g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0008,t+d*2.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d*2.4);nodes.push(o)})}
const step=[0,2,4,5,7,9];
$$('.play').forEach(b=>b.addEventListener('click',()=>{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();nodes.forEach(n=>{try{n.stop()}catch(e){}});nodes=[];
  const d=JSON.parse(b.dataset.t),u=.2;let t=ac.currentTime+.08;const n=(d.p||d.r).length;for(let i=0;i<n;i++){const l=d.r?d.r[i]*u:.42;if(d.p)tone(784*Math.pow(2,step[d.p[i]]/12),t,l);else knock(t);t+=l}if(!d.p)knock(t)}));
$('#wipe').addEventListener('click',()=>{if(confirm('Rub out everything you have filled in on this copy?')){try{localStorage.removeItem(KEY)}catch(e){}location.reload()}});
})();
