'use strict';
/* No libraries. Every animation stops when it is off screen, and none run if the visitor prefers reduced motion. */
const root=document.documentElement,mq=matchMedia('(prefers-color-scheme:dark)'),still=matchMedia('(prefers-reduced-motion:reduce)');
const isDark=()=>mq.matches;

/* ---------- Opening: a slow wave of dots, and a second layer that lights only the dots near the pointer ---------- */
{
const fc=document.getElementById('field'),q=fc.getContext('2d'),sc=document.getElementById('shine'),s=sc.getContext('2d'),open=document.getElementById('top'),B=10;
let w=0,h=0,gap=26,ox=0,cols=0,rows=0,fade=[],lit=[],live=new Set(),dirty=null,on=false,slow=false,late=0,ft=0,fl=0,sl=0,mouse=null,moved=-1e4,reach=110;
const X=i=>ox+(i%cols)*gap,Y=i=>gap/2+Math.floor(i/cols)*gap;
function fit(){const d=Math.min(devicePixelRatio||1,1.5),r=open.getBoundingClientRect();w=r.width;h=r.height;
 for(const[c,g]of[[fc,q],[sc,s]]){c.width=w*d;c.height=h*d;g.setTransform(d,0,0,d,0,0)}
 const words=[...open.querySelectorAll('h1,.meet p,.figs li')].map(e=>{const g=document.createRange();g.selectNodeContents(e);const a=g.getBoundingClientRect();return[a.left-r.left-14,a.top-r.top-8,a.right-r.left+14,a.bottom-r.top+10]}),n=document.querySelector('nav').getBoundingClientRect();
 words.push([n.left,n.top,n.right,n.bottom]);
 gap=Math.max(24,Math.sqrt(w*h/1300));ox=(w%gap)/2;cols=Math.floor((w-ox)/gap)+1;rows=Math.floor((h-gap/2)/gap)+1;reach=w<600?84:118;
 /* Dots are quieter behind the text and towards the lower edge */
 fade=Array.from({length:cols*rows},(_,i)=>{const x=X(i),y=Y(i);return(words.some(a=>x>a[0]&&x<a[2]&&y>a[1]&&y<a[3])?.2:1)*Math.min(1,(h-y)/(h*.16))});
 lit=new Float32Array(cols*rows);live.clear();dirty=null;wave()}
function wave(){
 if(!w)return;q.clearRect(0,0,w,h);const bins=Array.from({length:B+1},()=>[]);
 for(let i=0;i<fade.length;i++){const f=fade[i];if(f<.03)continue;const x=X(i),y=Y(i),v=.5+.5*Math.sin(x*.0062+Math.sin(y*.008+ft*.35)*1.7+ft*.55),p=v*v;
  bins[Math.round((.1+.38*p)*f*B*2)]?.push(x,y,(1.5+2.3*p)*(.55+.45*f))}
 q.fillStyle=isDark()?'#f1f1ef':'#161617';
 bins.forEach((l,n)=>{if(!n||!l.length)return;q.globalAlpha=n/B/2;q.beginPath();for(let i=0;i<l.length;i+=3){const z=l[i+2];q.rect(l[i]-z/2,l[i+1]-z/2,z,z)}q.fill()})}
function light(x,y,power,R=reach){
 const c0=Math.max(0,Math.ceil((x-R-ox)/gap)),c1=Math.min(cols-1,Math.floor((x+R-ox)/gap)),r0=Math.max(0,Math.ceil((y-R-gap/2)/gap)),r1=Math.min(rows-1,Math.floor((y+R-gap/2)/gap));
 for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){const i=r*cols+c,d=Math.hypot(X(i)-x,Y(i)-y)/R;if(d>=1)continue;const e=power*(1-d*d);if(e>lit[i]){lit[i]=e;live.add(i)}}}
function glow(d){
 if(dirty){s.clearRect(dirty[0]-9,dirty[1]-9,dirty[2]-dirty[0]+18,dirty[3]-dirty[1]+18);dirty=null}
 const keep=Math.exp(-d*4.2);let ink=isDark()?'#fff':'#0b0b0c';s.fillStyle=ink;
 for(const i of live){const e=lit[i]*=keep;if(e<.03){lit[i]=0;live.delete(i);continue}
  const x=X(i),y=Y(i),z=2+5*e,f=Math.max(.07,fade[i]-.12);s.globalAlpha=Math.min(1,e*1.35)*f;s.fillRect(x-z/2,y-z/2,z,z);
  dirty=dirty?[Math.min(dirty[0],x),Math.min(dirty[1],y),Math.max(dirty[2],x),Math.max(dirty[3],y)]:[x,y,x,y]}}
function beat(n){if(!on)return;requestAnimationFrame(beat);
 /* Full speed while the pointer moves, about 20 frames a second otherwise */
 if(n-moved>900&&n-sl<46)return;const d=Math.min((n-sl)/1000,.06);sl=n;ft+=d;
 /* Follows the pointer every frame; drifts by itself when there is none */
 mouse?light(mouse[0],mouse[1],1):light(w*(.66+.2*Math.sin(ft*.5)),h*(.76+.09*Math.sin(ft*.8)),.5);glow(d);
 /* The wave is slow, so about 14 redraws a second is plenty, and 6 while the pointer moves. A device that keeps falling behind skips it */
 const gapMs=n-moved<250?160:70;if(slow||n-fl<gapMs)return;late=n-fl>gapMs+100?late+1:Math.max(0,late-.5);if(late>12)slow=true;fl=n;wave()}
function move(e){if(still.matches)return;const x=e.pageX,y=e.pageY;
 /* Fill in the path, so a fast flick leaves a full trail */
 if(mouse){const k=Math.min(24,Math.ceil(Math.hypot(x-mouse[0],y-mouse[1])/(reach*.5)));for(let i=1;i<k;i++)light(mouse[0]+(x-mouse[0])*i/k,mouse[1]+(y-mouse[1])*i/k,.85)}
 mouse=[x,y];moved=performance.now()}
fc.classList.add('on');
const roField=new ResizeObserver(fit);roField.observe(open);roField.observe(document.querySelector('.meet'));document.fonts.ready.then(fit);mq.addEventListener('change',wave);
open.addEventListener('pointerdown',move);open.addEventListener('pointermove',move);
for(const n of['pointerleave','pointercancel'])open.addEventListener(n,()=>{mouse=null});
/* Runs only while the opening is on screen */
if(!still.matches){const ioField=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!on){on=true;fl=sl=performance.now();requestAnimationFrame(beat)}else if(!e.isIntersecting){on=false;mouse=null}});ioField.observe(open)}
}

/* ---------- Name: solid letters turn to dots near the pointer ---------- */
{
const h1=document.querySelector('h1'),open=document.getElementById('top');
h1.innerHTML=h1.textContent.split(' ').map(w=>`<span class="w" aria-hidden="true">${[...w].map(c=>`<span class="c" data-c="${c}"><i>${c}</i></span>`).join('')}</span>`).join(' ');
const all=[...h1.querySelectorAll('.c')];let spots=[],reach=0;
const measure=()=>{spots=all.map(e=>{const r=e.getBoundingClientRect();return[r.left+r.width/2+scrollX,r.top+r.height/2+scrollY]});reach=parseFloat(getComputedStyle(h1).fontSize)*1.05};
const now=all.map(()=>false),hold=[];
const near=(x,y)=>{for(let i=0;i<all.length;i++){const v=Math.hypot(spots[i][0]-x,spots[i][1]-y)<reach;if(v!=now[i]){now[i]=v;clearTimeout(hold[i]);v?all[i].classList.add('dots'):hold[i]=setTimeout(()=>all[i].classList.remove('dots'),200)}}};let rest;
measure(); /* straight away: the pointer may already be moving before the first frame */
const roName=new ResizeObserver(measure);roName.observe(h1);document.fonts.ready.then(measure);
for(const n of['pointermove','pointerdown'])open.addEventListener(n,e=>{clearTimeout(rest);near(e.pageX,e.pageY)});
for(const n of['pointerleave','pointercancel'])open.addEventListener(n,e=>{rest=setTimeout(near,e.pointerType=='touch'?900:0,-1e4,0)});
}

/* ---------- Menu: solid bar after the opening, a light under the pointer, and an underline for the current section ---------- */
{
const bar=document.querySelector('.bar'),ioBar=new IntersectionObserver(([e])=>bar.classList.toggle('scrolled',!e.isIntersecting),{rootMargin:'-67px 0px 0px'});
ioBar.observe(document.querySelector('.meet'));
const menu=document.querySelector('nav'),links=[...menu.querySelectorAll('a')];
/* Every project section counts as Work */
const spots=[...document.querySelectorAll('main>section')].map(s=>[links.find(a=>a.hash=='#'+s.id)||links[0],s]);
menu.addEventListener('pointermove',e=>menu.style.setProperty('--x',e.clientX-menu.getBoundingClientRect().left+'px'));
/* Underlines the part of the page being read */
const seen=new Map(),ioMenu=new IntersectionObserver(l=>{l.forEach(e=>seen.set(e.target,e.isIntersecting));let now=null;for(const[a,s]of spots)if(seen.get(s))now=a;for(const a of links)a==now?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')},{rootMargin:'-35% 0px -55%'});
spots.forEach(([,s])=>ioMenu.observe(s));
}

{
/* ---------- Road scene: greys from the page ---------- */
const looks={light:{sky:'#ecece9',sun:'#fafaf8',r1:'#dededb',r2:'#cfcfcb',land:'#c2c2be',road:'#4a4a4d',mark:'#f5f5f2',pole:'#8f8f8c',lamp:'#fafaf8',a:'#fafaf8',b:'#a9a9a8',tyre:'#2a2a2c',glass:'#3a3a3d',box:'#161617',word:'#fff'},
 dark:{sky:'#1d1d1f',sun:'#2c2c2f',r1:'#232325',r2:'#29292b',land:'#252527',road:'#131314',mark:'#b9b9b6',pole:'#4b4b4e',lamp:'#8d8d8a',a:'#d9d9d6',b:'#8b8b8b',tyre:'#060607',glass:'#2a2a2c',box:'#f4f4f2',word:'#111112'}};
const cv=document.getElementById('road'),g=cv.getContext('2d');
let C,W=0,H=0,hz=0,steer=0,target=0,t=0,last=0,live=false,nextId=8,held=false;
const things=[{k:'car',x:-1.9,z:34,v:5,c:'a',id:1},{k:'car',x:1.9,z:19,v:3.2,c:'b',id:2},{k:'car',x:1.9,z:52,v:4.2,c:'a',id:3},
 {k:'person',x:5.6,z:24,v:10,c:'a',id:4},{k:'person',x:-5.7,z:44,v:10,c:'a',id:5},{k:'parked',x:5.3,z:38,v:10,c:'b',id:6},{k:'car',x:-1.9,z:62,v:5,c:'b',id:7}];
const name={car:'car',person:'person',parked:'parked car'};
function look(){C=looks[isDark()?'dark':'light'];draw()}
function size(){const d=Math.min(devicePixelRatio||1,1.75),r=cv.getBoundingClientRect();W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0);hz=H*.46;draw()}
const F=()=>Math.max(W*.42,H*.62);
const px=(x,z)=>W*.5+(x-steer*2.3)*F()/z-steer*W*.05,py=z=>hz+1.55*F()/z;
function poly(c,p){g.fillStyle=c;g.beginPath();p.forEach((q,i)=>i?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill()}
function ridge(c,h,f,o){g.fillStyle=c;g.beginPath();g.moveTo(0,hz+2);for(let x=0;x<=W+8;x+=8){const u=(x+o-steer*W*.03)/W;g.lineTo(x,hz-h*H*(.45+.3*Math.sin(u*f+1)+.17*Math.sin(u*f*2.7+2)+.08*Math.sin(u*f*6.1)))}g.lineTo(W,hz+2);g.fill()}
function draw(){
 if(!W||!C)return;g.fillStyle=C.sky;g.fillRect(0,0,W,H);
 g.fillStyle=C.sun;g.beginPath();g.arc(W*.76-steer*W*.02,hz-H*.17,Math.min(W,H)*.12,0,7);g.fill();
 ridge(C.r1,.26,7,0);ridge(C.r2,.14,11,300);
 g.fillStyle=C.land;g.fillRect(0,hz,W,H-hz);
 const N=2;poly(C.road,[[px(-4,90),py(90)],[px(4,90),py(90)],[px(4,N),py(N)],[px(-4,N),py(N)]]);
 for(const s of[-1,1])poly(C.mark,[[px(s*3.75,90),py(90)],[px(s*3.83,90),py(90)],[px(s*3.83,N),py(N)],[px(s*3.75,N),py(N)]]);
 for(let i=0;i<16;i++){const a=((i*6-t*11)%96+96)%96+N,b=a+2.6;poly(C.mark,[[px(-.06,b),py(b)],[px(.06,b),py(b)],[px(.06,a),py(a)],[px(-.06,a),py(a)]])}
 for(let i=9;i>=0;i--){const z=((i*10-t*11)%100+100)%100+3;if(z<9)continue;for(const s of[-1,1]){const x=px(s*7.4,z),y=py(z),u=F()/z;g.fillStyle=C.pole;g.fillRect(x-.05*u,y-3.4*u,.1*u,3.4*u);g.fillStyle=C.lamp;g.fillRect(x-(s>0?.9:0)*u,y-3.45*u,.9*u,.1*u)}}
 const tags=[];
 for(const o of[...things].sort((a,b)=>b.z-a.z)){
  const u=F()/o.z,x=px(o.x,o.z),y=py(o.z),p=o.k=='person',w=(p?.6:1.75)*u,h=(p?1.7:1.4)*u,c=C[o.c];
  if(p){g.fillStyle=c;g.beginPath();g.arc(x,y-1.5*u,.17*u,0,7);g.fill();g.fillRect(x-.2*u,y-1.27*u,.4*u,.65*u);const k=still.matches?.1:Math.sin(t*5+o.id)*.12;g.lineWidth=.15*u;g.strokeStyle=c;g.beginPath();g.moveTo(x-.08*u,y-.66*u);g.lineTo(x-(.08+k)*u,y);g.moveTo(x+.08*u,y-.66*u);g.lineTo(x+(.08+k)*u,y);g.stroke()}
  else{for(const s of[-1,1])poly(C.tyre,[[x+s*.78*u,y],[x+s*.45*u,y],[x+s*.45*u,y-.3*u],[x+s*.78*u,y-.3*u]]);
   poly(c,[[x-.85*u,y-.16*u],[x+.85*u,y-.16*u],[x+.85*u,y-.78*u],[x+.62*u,y-1.36*u],[x-.62*u,y-1.36*u],[x-.85*u,y-.78*u]]);
   poly(C.glass,[[x-.66*u,y-.82*u],[x+.66*u,y-.82*u],[x+.53*u,y-1.26*u],[x-.53*u,y-1.26*u]]);
   g.fillStyle=C.glass;g.fillRect(x-.8*u,y-.64*u,.26*u,.11*u);g.fillRect(x+.54*u,y-.64*u,.26*u,.11*u);g.fillRect(x-.24*u,y-.5*u,.48*u,.16*u)}
  if(o.z<58&&o.z>3.2){const m=Math.max(4,.1*u),L=x-w/2-m,T=y-h-m,R=x+w/2+m,B=y+m*.6;
   g.strokeStyle=C.box;g.lineWidth=1.5;g.strokeRect(L,T,R-L,B-T);
   if(u>13)tags.unshift([name[o.k]+' '+o.id,L,T-7])}
 }
 /* Nearest labels win; any label that would overlap one is skipped */
 g.font='500 13px Geist,"Segoe UI",sans-serif';const put=[];
 for(const[s,x,y]of tags){const q=g.measureText(s).width+12;if(put.some(p=>x<p[0]+p[2]+2&&x+q+2>p[0]&&Math.abs(y-p[1])<22))continue;put.push([x,y,q]);
  g.fillStyle=C.box;g.fillRect(x-.75,y-13.5,q,20);g.fillStyle=C.word;g.fillText(s,x+5,y+1)}
}
function tick(n){if(!live)return;const d=Math.min((n-last)/1000,.05);last=n;t+=d;if(!held)target=Math.sin(t*.55)*.75; /* changes lanes by itself until someone steers */
 steer+=(target-steer)*Math.min(1,d*4);
 for(const o of things){o.z-=o.v*d;if(o.z<2){o.z=66+Math.random()*14;o.id=nextId++;if(nextId>99)nextId=1}}
 draw();requestAnimationFrame(tick)}
cv.addEventListener('pointermove',e=>{held=true;const r=cv.getBoundingClientRect();target=((e.clientX-r.left)/r.width-.5)*2;if(still.matches){steer=target;draw()}});
for(const n of['pointerleave','pointercancel'])cv.addEventListener(n,()=>{held=false});
look();mq.addEventListener('change',look);
const roSize=new ResizeObserver(size);roSize.observe(cv);
/* Runs only while the road is on screen */
if(!still.matches){const io=new IntersectionObserver(([e])=>{if(e.isIntersecting&&!live){live=true;last=performance.now();requestAnimationFrame(tick)}else if(!e.isIntersecting)live=false});io.observe(cv)}
}

{
/* ---------- Scheduler: two machines, 6 pm to 10 pm, times in minutes ---------- */
const who=['Bilal','Hina','Omar','Sana','Usman','Zara','Ali','Noor','Asad'];
let list=[[0,120],[15,165],[0,60],[60,120],[120,180],[165,240],[180,240],[60,105],[120,165]].map((s,i)=>({n:who[i],a:s[0],b:s[1]})),mode='fcfs';
function plan(m){
 const L=[[],[]],out=[],free=(l,r)=>l.every(x=>r.b<=x.a||r.a>=x.b);
 const order=m=='best'?[...list].sort((x,y)=>x.b-y.b||y.a-x.a):list;
 for(const r of order){
  /* Best fit: earliest finish first, on the machine that became free most recently */
  const ok=L.filter(l=>free(l,r));if(m=='best')ok.sort((p,q)=>(q.at(-1)?.b||0)-(p.at(-1)?.b||0));
  ok[0]?ok[0].push(r):out.push(r)}
 return{L,out}}
const at=m=>{const h=6+Math.floor(m/60),n=m%60;return h+(n?':'+String(n).padStart(2,'0'):'')};
function show(){
 const p=plan(mode),o=plan(mode=='best'?'fcfs':'best'),n=list.length-p.out.length,k=list.length-o.out.length;
 document.getElementById('lanes').innerHTML=p.L.map((l,i)=>`<div class="lane"><b>Treadmill ${i+1}</b><div class="track">${l.map(r=>`<div class="slot" title="${r.n}, ${at(r.a)} to ${at(r.b)} pm" style="left:${r.a/2.4}%;width:${(r.b-r.a)/2.4}%"><i>${r.n}</i></div>`).join('')}</div></div>`).join('');
 document.getElementById('res').textContent=`${n} of ${list.length} people get a slot. `+(mode=='best'?(n>k?`That is ${n-k} more than first come, first served.`:'First come, first served does just as well this time.'):(k>n?`Best fit finds room for ${k-n} more.`:'Best fit cannot improve on this one.'));
 for(const b of['fcfs','best'])document.getElementById(b).setAttribute('aria-pressed',b==mode)}
for(const b of['fcfs','best'])document.getElementById(b).onclick=()=>{mode=b;show()};
document.getElementById('shuf').onclick=()=>{list=who.map(n=>{const d=[45,45,60,60,90,120][Math.random()*6|0],a=15*Math.floor(Math.random()*((240-d)/15+1));return{n,a,b:a+d}});show()};
show();
}

/* ---------- Videos: native controls without this script; here, one clear button ---------- */
for(const v of document.querySelectorAll('video')){
 const film=document.createElement('div'),btn=document.createElement('button');film.className='film';v.replaceWith(film);film.append(v,btn);v.controls=false;
 if('loop'in v.dataset){
  /* Short silent clip: plays while it is on screen, and stays paused once the visitor pauses it */
  let wanted=!still.matches;const label=()=>btn.textContent=v.paused?'Play':'Pause';v.onplay=v.onpause=label;label();
  btn.onclick=()=>{wanted=v.paused;wanted?v.play():v.pause()};
  new IntersectionObserver(([e])=>e.isIntersecting&&wanted?v.play().catch(()=>{}):v.pause(),{threshold:.4}).observe(v);
 }else{
  btn.className='play';btn.textContent=v.dataset.play;btn.onclick=()=>{btn.remove();v.controls=true;v.play();v.focus()};
 }
}

/* ---------- Copy the email address ---------- */
{
const copy=document.getElementById('copy');
copy.onclick=async()=>{try{await navigator.clipboard.writeText('mrmuhammadasjad@gmail.com');copy.textContent='Copied'}catch{copy.textContent='Select the address above'}setTimeout(()=>copy.textContent='Copy email',2200)};
}
