{
window.ready=true;
const $=i=>document.getElementById(i),root=document.documentElement,all=(s,r=document)=>[...r.querySelectorAll(s)],calm=matchMedia('(prefers-reduced-motion:reduce)').matches,wait=t=>new Promise(r=>setTimeout(r,t)),clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,out=t=>1-(1-t)**3,rnd=(a,b)=>a+Math.random()*(b-a),small=()=>innerWidth<=820;
{const u=$('run').firstElementChild;for(let i=0;i<3;i++){const c=u.cloneNode(true);c.setAttribute('aria-hidden','true');$('run').append(c)}}

/* ---------- helpers: every step stops waiting at once if the visitor skips ---------- */
let run=0,skip=false;const tween=(ms,fn)=>new Promise(r=>{const s=performance.now(),me=run;const go=n=>{const t=skip||me!==run?1:clamp((n-s)/ms);fn(t);t<1?requestAnimationFrame(go):r()};requestAnimationFrame(go)});
const hold=async ms=>{const s=performance.now(),me=run;while(performance.now()-s<ms&&!skip&&me===run)await new Promise(requestAnimationFrame)};
const box=e=>{const r=e.getBoundingClientRect();return{x:r.left+scrollX,y:r.top+scrollY,w:r.width,h:r.height}};

/* ---------- content arrives as it scrolls into view: headings type, numbers count, the rest sharpens in ---------- */
const build=async e=>{if(e.classList.contains('done')||e.dataset.go)return;e.dataset.go=1;const k=e.dataset.k;
 if(k==='type'){const l=all('.w i',e);e.classList.add('on');const bar=document.createElement('div');bar.className='bar';document.body.append(bar);let shown=0;await tween(Math.min(1200,l.length*52),t=>{const n=Math.ceil(t*l.length);for(;shown<n;shown++)l[shown].classList.add('t');const r=box(l[Math.max(0,n-1)]);bar.style.cssText=`left:${r.x+r.w+3}px;top:${r.y}px;height:${r.h}px`});bar.remove()}
 else{e.classList.add('on');const side=e.closest('.r')&&!small()?'translateX(70px)':e.closest('.l')&&!small()?'translateX(-50px)':'translateY(26px)';if(!skip)e.animate([{opacity:0,filter:'blur(12px)',transform:side},{opacity:1,filter:'blur(0)',transform:'none'}],{duration:800,easing:'cubic-bezier(.16,.9,.2,1)'});const n=k==='count'&&e.querySelector('b'),to=n&&+n.textContent;await tween(800,t=>{if(n)n.textContent=Math.round(to*out(t))})}
 e.classList.add('done');e.classList.remove('on')};
const see=new IntersectionObserver(es=>{es.sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top||a.boundingClientRect.left-b.boundingClientRect.left);let i=0;for(const e of es){if(e.isIntersecting){see.unobserve(e.target);setTimeout(()=>build(e.target),skip?0:Math.min(i++*110,900))}else if(e.boundingClientRect.bottom<0){see.unobserve(e.target);e.target.classList.add('done')}}},{rootMargin:'0px 0px -4% 0px'});
const watch=()=>all('[data-f]:not(.done)').forEach(e=>see.observe(e));

/* ---------- opening: black, neon outline, colour, portrait, everything else, blink ---------- */
let blinkSoon=()=>{},stopBlink=()=>{};const anims=[];const play=(e,k,o)=>{const a=e.animate(k,{fill:'both',...o});anims.push(a);return a},drop=()=>{anims.splice(0).forEach(a=>a.cancel())};
const opening=async()=>{const me=++run;skip=false;drop();stopBlink();root.classList.add('dark','wait');const w=$('word'),b=$('body'),L=all('i',w);w.classList.remove('ok');b.classList.remove('ok');all('.bar').forEach(x=>x.remove());
 all('.hero [data-f]').forEach(e=>{see.unobserve(e);e.classList.remove('done','on');delete e.dataset.go;all('.t',e).forEach(i=>i.classList.remove('t'))});
 const gone=()=>me!==run;await hold(700);if(gone())return;
 /* 1. neon tubes trace on, then flicker to full */
 if(!skip)L.forEach((l,i)=>{const o=l.firstElementChild,d=i*130;play(o,[{opacity:1},{opacity:1}],{duration:1,delay:d});all('path',o).forEach(p=>play(p,[{strokeDashoffset:1.02},{strokeDashoffset:0}],{duration:1300,delay:d,easing:'cubic-bezier(.5,0,.3,1)'}))});
 await hold(2450);if(gone())return;if(!skip)w.animate([{opacity:1},{opacity:.35},{opacity:1},{opacity:.55},{opacity:1}],{duration:420});await hold(900);if(gone())return;
 /* 2. colour rises inside each letter */
 if(!skip)L.forEach((l,i)=>play(l.lastElementChild,[{opacity:1,clipPath:'inset(100% -5% -2% -5%)'},{opacity:1,clipPath:'inset(-2% -5% -2% -5%)'}],{duration:950,delay:i*140,easing:'cubic-bezier(.45,0,.2,1)'}));
 await hold(2250);if(gone())return;w.classList.add('ok');drop();
 /* 3. the portrait comes up slowly */
 root.classList.remove('dark');await tween(2800,t=>{const e=1-(1-t)**2.6;b.style.opacity=clamp(t*5);b.style.transform=`translateY(${mix(100,0,e)}%)`;b.style.filter=t<1?`brightness(${mix(.45,1,clamp(t*1.3))})`:''});if(gone())return;b.classList.add('ok');b.style.cssText='';
 /* 4. menu, name, cards and skills strip */
 await hold(150);if(gone())return;root.classList.remove('wait');watch();await hold(2000);if(gone())return;
 /* 5. blink */
 skip=false;blinkSoon()};
const quit=e=>{if(!e.target.closest?.('[data-replay]')&&!$('body').classList.contains('ok'))skip=true};
const ready=()=>{$('body').classList.add('ok');$('word').classList.add('ok');root.classList.remove('dark','wait')};

if(calm){all('[data-f]').forEach(e=>e.classList.add('done'));ready()}
else{
 const eyes=$('eyes'),fr=Array.from({length:20},(_,i)=>({backgroundPosition:i/19*100+'% 0',easing:'steps(1,end)'}));let nx=0;const blink=()=>{clearTimeout(nx);if(scrollY<innerHeight*.8&&!document.hidden)eyes.animate(fr,{duration:760});nx=setTimeout(blink,rnd(2800,5400))};new Image().src='eyes.webp';blinkSoon=()=>{clearTimeout(nx);nx=setTimeout(blink,250)};stopBlink=()=>clearTimeout(nx);
 for(const e of['pointerdown','keydown','wheel','touchmove'])addEventListener(e,quit,{passive:true});
 Promise.race([Promise.all([$('me').decode().catch(()=>{}),document.fonts.ready]),wait(2200)]).then(()=>{if(scrollY>80||location.hash.length>1&&location.hash!=='#top'){ready();watch();blinkSoon()}else opening()});
 /* a slow wave of light through the title */
 setInterval(()=>{if(scrollY>innerHeight||document.hidden||root.classList.contains('wait')||!$('word').classList.contains('ok'))return;all('.fl',$('word')).forEach((x,i)=>x.animate([{opacity:1},{opacity:.25},{opacity:1}],{duration:900,delay:i*110}))},8000)}
all('[data-replay]').forEach(a=>a.addEventListener('click',e=>{if(calm)return;e.preventDefault();scrollTo({top:0,behavior:'instant'});opening()}));

/* ---------- project ring ---------- */
{const G=$('globe'),ps=all('.p',G),n=ps.length;let a=0,goal=0,drag=null,moved=0,hover=false,seen=false,front=-1,idle=0;
 const lay=()=>{const w=ps[0].offsetWidth,R=Math.min(innerWidth*.36,470),sm=small();ps.forEach((p,i)=>{const t=(i-a)*6.2832/n,z=Math.cos(t),x=Math.sin(t)*(sm?w*.82:Math.max(R,w*.95)),d=(z+1)/2,s=mix(.5,1,d**1.1);p.style.transform=`translate3d(${x}px,${(1-d)*-46}px,${(z-1)*160}px) rotateY(${-Math.sin(t)*20}deg) scale(${s})`;p.style.zIndex=Math.round(d*100);p.style.filter=d>.985?'none':`brightness(${mix(.28,1,d**1.6)})`});
  const f=((Math.round(a)%n)+n)%n;if(f!==front){front=f;ps.forEach((p,i)=>{p.classList.toggle('front',i===f);all('a',p).forEach(l=>l.tabIndex=i===f?0:-1)});$('which').textContent=ps[f].getAttribute('aria-label')}};
 const step=d=>{goal=Math.round(goal)+d;idle=performance.now()+4500;kick()};let on=false;const loop=()=>{const d=goal-a;a+=d*(drag?.35:.075);lay();if(Math.abs(d)>.0005||drag){requestAnimationFrame(loop)}else{a=goal;lay();on=false}};const kick=()=>{if(calm){a=goal;lay();return}if(!on){on=true;requestAnimationFrame(loop)}};
 $('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);
 G.addEventListener('pointerdown',e=>{if(e.button)return;drag={x:e.clientX,g:goal};moved=0});addEventListener('pointermove',e=>{if(!drag)return;const d=e.clientX-drag.x;moved=Math.max(moved,Math.abs(d));goal=drag.g-d/(small()?230:330);kick()},{passive:true});const end=()=>{if(!drag)return;drag=null;goal=Math.round(goal);idle=performance.now()+4500;kick()};addEventListener('pointerup',end);addEventListener('pointercancel',end);
 G.addEventListener('click',e=>{if(moved>6){e.preventDefault();e.stopPropagation();return}const i=ps.indexOf(e.target.closest('.p'));if(i>=0&&i!==front){e.preventDefault();let d=((i-front)%n+n)%n;if(d>n/2)d-=n;step(d)}},true);G.addEventListener('dragstart',e=>e.preventDefault());
 G.addEventListener('pointerenter',e=>hover=e.pointerType==='mouse');G.addEventListener('pointerleave',()=>hover=false);new IntersectionObserver(e=>{seen=e[0].isIntersecting},{threshold:.4}).observe(G);
 if(!calm)setInterval(()=>{if(seen&&!hover&&!drag&&!document.hidden&&!G.parentElement.contains(document.activeElement)&&performance.now()>idle)step(1),idle=0},2800);addEventListener('resize',lay);lay()}

/* ---------- scroll ---------- */
const links=all('nav a:not(.me)');const spy=new IntersectionObserver(es=>es.forEach(e=>{const l=links.find(a=>a.hash==='#'+e.target.id);if(l)l.classList.toggle('now',e.isIntersecting)}),{rootMargin:'-45% 0px -50% 0px'});all('section[id],footer,header.hero').forEach(s=>spy.observe(s));
let mx=0,q=0;const paint=()=>{q=0;const y=scrollY,h=innerHeight;$('prog').style.transform=`scaleY(${clamp(y/(document.documentElement.scrollHeight-h))})`;if(calm)return;const r=$('path').getBoundingClientRect(),v=innerWidth<=900;$('path').style.setProperty('--p',clamp(v?(h*.7-r.top)/r.height:(h*.95-r.top)/(h*.5)));if(y<h*1.2&&!small()){$('word').style.transform=`translate(${mx*-14}px,${y*.16}px)`;$('pic').style.transform=`translate(calc(-50% + ${mx*10}px),${y*.06}px)`}};
const ask=()=>{if(!q)q=requestAnimationFrame(paint)};addEventListener('scroll',ask,{passive:true});addEventListener('resize',()=>{if(small())$('word').style.transform=$('pic').style.transform='';ask()});if(!calm)addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&scrollY<innerHeight&&$('body').classList.contains('ok')){mx=e.clientX/innerWidth*2-1;ask()}},{passive:true});paint();

/* ---------- lost date demo ---------- */
let on=false,busy=false;const src=all('#from li'),dst=all('#to li'),wipe=()=>dst.forEach(d=>{d.className='';d.lastElementChild.textContent='Waiting'});
$('sw').onclick=()=>{if(busy)return;on=!on;$('sw').setAttribute('aria-checked',on);wipe();$('tell').textContent=on?'Date reader added. Send the message again.':'Date reader removed. Send the message again.'};
const fly=async(s,d,i)=>{const lost=i===2&&!on;await wait(i*170);if(!calm){const a=s.getBoundingClientRect(),b=d.getBoundingClientRect(),f=document.createElement('div');f.className='fly';f.textContent=s.lastElementChild.textContent;f.style.height=a.height+'px';document.body.append(f);const at=(k,dy=0,r=0)=>`translate(${a.left+(b.left-a.left)*k}px,${a.top+(b.top-a.top)*k+dy}px) rotate(${r}deg)`;await f.animate(lost?[{transform:at(0)},{transform:at(.5),offset:.55,easing:'ease-in'},{transform:at(.52,170,38),opacity:0}]:[{transform:at(0)},{transform:at(1)}],{duration:lost?1300:900,easing:'cubic-bezier(.5,0,.2,1)',fill:'forwards'}).finished;f.remove()}
d.className=lost?'no':i===2?'ok':'';d.lastElementChild.textContent=lost?'Missing':s.lastElementChild.textContent};
$('send').onclick=async()=>{if(busy)return;busy=true;wipe();await Promise.all(src.map((s,i)=>fly(s,dst[i],i)));$('tell').textContent=on?'The date arrived. The reader turned it into a value Blue Yonder understands.':'The date got lost on the way, and nothing warned anyone. Turn on the date reader and try again.';busy=false};
$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText('jayavarshinimugundanmj@gmail.com');b.textContent='Email copied'}catch{b.textContent='Select the address to copy'}setTimeout(()=>b.textContent='Copy email',2500)};
}
