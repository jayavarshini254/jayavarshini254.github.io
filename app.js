// Scroll story: one 3D "stack" object, driven by scroll position p (0 to 1).
{
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const story=$('story'),stage=$('stage');
const track=(p,k)=>{if(p<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(p<=k[i][0]){const[a,x]=k[i-1],[b,y]=k[i];let t=(p-a)/(b-a);t=t*t*(3-2*t);return x+(y-x)*t}return k[k.length-1][1]};
const goal=()=>Math.min(1,Math.max(0,scrollY/(story.offsetHeight-innerHeight)));

// ---- Words
const scenes=[['s0',-1,-.5,.05,.09],['s1',.17,.21,.31,.35],['s2',.42,.46,.56,.6],['s3',.65,.69,.75,.79],['s4',.87,.92,2,3]];
const words=p=>{for(const[id,a,b,c,d]of scenes){const e=$(id),o=track(p,[[a,0],[b,1],[c,1],[d,0]]);e.style.opacity=o;e.style.visibility=o>.01?'visible':'hidden';e.classList.toggle('on',o>.6);e.style.transform=`translateY(${(p<b?1-o:o-1)*26}px)`}
 $('cue').style.opacity=p<.03?1:0;$('bar').style.transform=`scaleY(${p})`;$('nav').classList.toggle('solid',scrollY>story.offsetHeight-90)};
let fixed=false;
$('fix').onclick=()=>{fixed=!fixed;$('fix').textContent=fixed?'Remove the date reader':'Add the date reader';$('fix').setAttribute('aria-pressed',fixed);$('tell').textContent=fixed?'With the right reader in place, the date passes through and arrives safely on the other side.':'SAP sent a manufacturing date. Blue Yonder never received it. I traced it to the code that reads the message.'};
$('copy').onclick=async()=>{const b=$('copy');try{await navigator.clipboard.writeText('jayavarshinimugundanmj@gmail.com');b.textContent='Email copied'}catch{b.textContent='Select the address to copy'}setTimeout(()=>b.textContent='Copy email',2500)};

let gl=null;try{gl=new THREE.WebGLRenderer({canvas:$('view'),antialias:true,alpha:true,powerPreference:'high-performance'})}catch{}
if(!gl){const f=()=>words(goal());addEventListener('scroll',f,{passive:true});f()}else{
THREE.ColorManagement.legacyMode=false;
const R=gl,V=THREE.Vector3,PI=Math.PI;
R.outputEncoding=THREE.sRGBEncoding;R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.12;R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(30,1,.1,60);cam.position.z=11;

// ---- Studio lighting, baked from soft boxes
{const s=new THREE.Scene();s.background=new THREE.Color(0x1a070d);
 const box=(c,i,x,y,z,w,h)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:new THREE.Color(c).multiplyScalar(i),side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
 box(0xfff0e6,7,-3,7,3,7,3);box(0xffd2c2,5,7,2,3,1.2,7);box(0xff5b70,4,-8,0,-2,2,8);box(0xffffff,6,1,3,-8,8,1);box(0xffb7a6,1.2,0,-7,2,9,4);box(0xffffff,3,-6,1,6,.8,5);
 const g=new THREE.PMREMGenerator(R);scene.environment=g.fromScene(s,.025).texture;g.dispose()}
const key=new THREE.DirectionalLight(0xfff0e8,1.5);key.position.set(-3,7,5);key.castShadow=true;key.shadow.mapSize.set(innerWidth<800?1024:2048,innerWidth<800?1024:2048);Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:20});key.shadow.bias=-.0006;key.shadow.normalBias=.03;key.shadow.radius=5;scene.add(key);
const emberLight=new THREE.PointLight(0xff2f55,0,7,2);

// ---- Materials
const phys=o=>new THREE.MeshPhysicalMaterial(o);
const porcelain=phys({color:0xeddcd5,roughness:.42,clearcoat:.55,clearcoatRoughness:.25,envMapIntensity:.62}),copper=phys({color:0xe39a7c,metalness:1,roughness:.22,envMapIntensity:1.15}),dark=phys({color:0x3a121f,metalness:.6,roughness:.38}),
 ruby=phys({color:0xa80a2c,roughness:.12,clearcoat:1,emissive:0x9c0626,emissiveIntensity:.6,flatShading:true,envMapIntensity:1.5}),glass=phys({color:0x1d0710,roughness:.16,clearcoat:1,envMapIntensity:1.1});

// ---- Shapes
const rr=(w,d,r,S=THREE.Shape)=>{const s=new S(),x=w/2,y=d/2;s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,PI/2,PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,PI,PI*1.5);return s};
const slab=(shape,h,b=.03,seg=4)=>{const g=new THREE.ExtrudeGeometry(shape,{depth:h-2*b,bevelThickness:b,bevelSize:b,bevelOffset:-b,bevelSegments:seg,curveSegments:24});g.rotateX(-PI/2);g.translate(0,b,0);return g};
const mesh=(g,m,p,y=0)=>{const o=new THREE.Mesh(g,m);o.position.y=y;o.castShadow=o.receiveShadow=true;p.add(o);return o};
const W=3.3,D=2.2,rad=.42,wall=.15;
const frame=h=>{const s=rr(W,D,rad);s.holes.push(rr(W-2*wall,D-2*wall,rad-wall*.7,THREE.Path));return slab(s,h,.045,6)};
const floor=(hole=.42)=>{const s=rr(W-.2,D-.2,rad-.08);if(hole){const p=new THREE.Path();p.absarc(0,0,hole,0,PI*2);s.holes.push(p)}return slab(s,.07,.012,2)};
const seam=()=>{const s=rr(W-.05,D-.05,rad-.02);s.holes.push(rr(W-.36,D-.36,rad-.16,THREE.Path));return slab(s,.05,.01,2)};

const ports=(p,y,n)=>{const g=new THREE.CapsuleGeometry(.02,.05,6,12);g.rotateZ(PI/2);const m=new THREE.InstancedMesh(g,copper,n*2),Q=new THREE.Matrix4();for(let i=0;i<n;i++){m.setMatrixAt(i,Q.makeTranslation(.62+i*.115,y,D/2-.006));m.setMatrixAt(n+i,Q.makeTranslation(-.62-i*.115,y,-D/2+.006))}p.add(m)};
const rig=new THREE.Group();scene.add(rig);
const layer=()=>{const g=new THREE.Group();rig.add(g);return g};
const base=layer(),kafka=layer(),service=layer(),lid=layer(),core=layer();

// Database: copper drums in a porcelain tray
mesh(frame(.44),porcelain,base);mesh(floor(0),dark,base,.03);mesh(seam(),copper,base,.42);
{const pr=[[0,0],[.47,0],[.5,.02],[.5,.085],[.47,.105],[0,.105]].map(a=>new THREE.Vector2(...a)),g=new THREE.LatheGeometry(pr,64);
 for(const x of[-.92,.92])for(let i=0;i<3;i++){const m=mesh(g,i==1?porcelain:copper,base,.1+i*.125);m.position.x=x}
 mesh(new THREE.CylinderGeometry(.4,.44,.1,48),copper,base,.13)}

ports(base,.22,5);
// Kafka: copper tracks with messages running round them
mesh(frame(.3),porcelain,kafka);mesh(floor(.5),dark,kafka,.03);mesh(seam(),copper,kafka,.28);
const loops=[[2.72,1.62,.42],[2.4,1.36,.38],[2.08,1.18,.36],[1.8,1.06,.34]].map(([w,d,r])=>{const pts=rr(w,d,r).getSpacedPoints(240).map(v=>new V(v.x,.17,-v.y));pts.pop();mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,true),300,.021,8,true),copper,kafka);return pts});
const at=(pts,t,o)=>{t=((t%1)+1)%1*pts.length;const i=Math.floor(t);return o.copy(pts[i%pts.length]).lerp(pts[(i+1)%pts.length],t-i)};
const dot=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#fff');g.addColorStop(.14,'rgba(255,225,212,.85)');g.addColorStop(.4,'rgba(255,120,110,.22)');g.addColorStop(1,'rgba(255,60,80,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new THREE.CanvasTexture(c)})();
const beads=[];loops.forEach((l,j)=>{const n=[5,8,6,7][j];for(let i=0;i<n;i++)beads.push({l,o:i/n+j*.07,s:(j%2?1:-1)*(.028+j*.006),j})});
const beadPos=new Float32Array(beads.length*3),beadGeo=new THREE.BufferGeometry();beadGeo.setAttribute('position',new THREE.BufferAttribute(beadPos,3));
const beadPts=new THREE.Points(beadGeo,new THREE.PointsMaterial({map:dot,size:.3,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));beadPts.frustumCulled=false;kafka.add(beadPts);
const pearl=new THREE.InstancedMesh(new THREE.SphereGeometry(.042,16,12),new THREE.MeshStandardMaterial({color:0xffe6dc,emissive:0xff9c86,emissiveIntensity:.9}),beads.length);pearl.frustumCulled=false;kafka.add(pearl);
ports(kafka,.15,3);
// The lost date, and the reader it passes through
const date=mesh(new THREE.SphereGeometry(.085,32,24),new THREE.MeshStandardMaterial({color:0xffffff,emissive:0xffc26b,emissiveIntensity:1.6}),kafka);
const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));date.add(halo);
const gate=new THREE.Group();kafka.add(gate);{const m=phys({color:0xb00d33,roughness:.15,clearcoat:1,emissive:0xff1744,emissiveIntensity:.5});gate.m=m;const a=mesh(new THREE.TorusGeometry(.2,.036,16,48),m,gate,.17);a.rotation.y=PI/2;gate.position.set(.35,0,.81)}

// Spring Boot: a small warehouse of crates
mesh(frame(.36),porcelain,service);ports(service,.18,4);mesh(floor(.5),dark,service,.03);mesh(seam(),copper,service,.34);
{const g=slab(rr(.24,.2,.035),1,.02,2),spots=[];let q=7;const rnd=()=>(q=q*16807%2147483647)/2147483647;
 for(let i=-5;i<=5;i++)for(let j=-3;j<=3;j++){const x=i*.265,z=j*.232;if(Math.hypot(x,z)<.6||(Math.abs(i)==5&&Math.abs(j)==3))continue;if(rnd()<.1)continue;spots.push([x,z,.1+rnd()*.17,rnd()])}
 const set=[[porcelain,a=>a<.55],[copper,a=>a>=.55&&a<.84],[ruby,a=>a>=.84]],M=new THREE.Matrix4();
 for(const[m,f]of set){const u=spots.filter(s=>f(s[3])),k=new THREE.InstancedMesh(g,m,u.length);u.forEach((s,i)=>k.setMatrixAt(i,M.makeScale(1,s[2],1).setPosition(s[0],.1,s[1])));k.castShadow=k.receiveShadow=true;k.frustumCulled=false;service.add(k)}}

// Front end: a glass screen
mesh(frame(.2),porcelain,lid);mesh(slab(rr(W-.24,D-.24,rad-.1),.13,.012,2),glass,lid,.01);
const shot=new THREE.TextureLoader().load('gethired.jpg',()=>{});shot.encoding=THREE.sRGBEncoding;shot.anisotropy=8;
const plane=(()=>{const w=W-.36,d=D-.36,g=new THREE.ShapeGeometry(rr(w,d,.24),16),p=g.attributes.position,u=g.attributes.uv,ia=1264/790,a=w/d;for(let i=0;i<p.count;i++)u.setXY(i,.5+p.getX(i)/w*Math.min(1,a/ia),.5+p.getY(i)/d*Math.min(1,ia/a));g.rotateX(-PI/2);return g})();
const screen=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:shot,transparent:true,opacity:0,toneMapped:false}));screen.position.y=.146;lid.add(screen);
const mono=(()=>{const c=document.createElement('canvas');c.width=1024;c.height=640;const x=c.getContext('2d'),t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;t.anisotropy=8;const draw=()=>{x.clearRect(0,0,1024,640);x.strokeStyle='#ffb7a6';x.lineCap='round';x.lineWidth=9;const rows=[[150,330,'#ffb7a6'],[205,560,'#f8ece9'],[205,410,'#e0405f'],[260,470,'#f8ece9'],[205,300,'#ffb7a6'],[150,210,'#f8ece9']];rows.forEach(([a,b,k],i)=>{x.strokeStyle=k;x.globalAlpha=.9;x.beginPath();x.moveTo(a,170+i*60);x.lineTo(b,170+i*60);x.stroke()});x.globalAlpha=1;x.fillStyle='#f8ece9';x.font='500 230px "Hanken Grotesk",sans-serif';x.textAlign='right';x.fillText('jm',890,400);t.needsUpdate=true};draw();document.fonts?.load('500 230px "Hanken Grotesk"').then(draw).catch(()=>{});
 const m=new THREE.Mesh(plane,new THREE.MeshBasicMaterial({map:t,transparent:true,toneMapped:false}));m.position.y=.145;lid.add(m);return m})();

// AI core: a cut ruby held in copper rings
const cut=(()=>{const P=[],n=10,v=(r,y,k)=>[r*Math.cos(k*PI/n),y,r*Math.sin(k*PI/n)],T=(...a)=>a.forEach(q=>P.push(...q));
 for(let i=0;i<n;i++){const k=i*2;T(v(0,.72,0),v(.2,.72,k+2),v(.2,.72,k));T(v(.2,.72,k),v(.2,.72,k+2),v(.3,.61,k+1));T(v(.3,.61,k-1),v(.2,.72,k),v(.3,.61,k+1));T(v(.3,.61,k-1),v(.3,.61,k+1),v(.36,.47,k));T(v(.3,.61,k+1),v(.36,.47,k+2),v(.36,.47,k));T(v(.36,.47,k),v(.36,.47,k+2),v(.19,.2,k+1));T(v(.19,.2,k-1),v(.36,.47,k),v(.19,.2,k+1));T(v(.19,.2,k-1),v(.19,.2,k+1),v(0,-.02,0))}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.computeVertexNormals();return g})();
const inside=phys({color:0xff2b50,roughness:.12,metalness:.35,emissive:0xb30a2c,emissiveIntensity:.5,envMapIntensity:2.2,side:THREE.BackSide,flatShading:true}),cutRuby=phys({color:0x8f0622,roughness:.03,clearcoat:1,clearcoatRoughness:.02,transparent:true,opacity:.66,envMapIntensity:1.6,flatShading:true});
mesh(cut,inside,core,.02);mesh(cut,cutRuby,core,.02);
const rings=[0,1,2].map(i=>{const m=mesh(new THREE.TorusGeometry(.43,.018,14,90),copper,core,.4);m.rotation.x=PI/2;return m});
const gemGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xff3355,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));gemGlow.position.y=.4;core.add(gemGlow);emberLight.position.y=.45;core.add(emberLight);

// ---- Message streams crossing behind the block
const streams=new THREE.Group();scene.add(streams);const sm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{T:{value:0},A:{value:1}},vertexShader:'attribute float t,o;varying float a,b;void main(){a=t;b=o;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float T,A;varying float a,b;void main(){float h=fract(a*1.4-T*(.05+b*.05)-b*7.);float g=pow(h,14.);float e=smoothstep(0.,.18,a)*smoothstep(1.,.82,a);gl_FragColor=vec4(mix(vec3(.75,.2,.27),vec3(1.,.82,.74),g),(.13+g*.9)*e*A);}'});
for(let k=0;k<34;k++){const n=160,p=new Float32Array(n*3),t=new Float32Array(n),o=new Float32Array(n).fill((k*.618)%1),s=(k/33-.5);for(let i=0;i<n;i++){const u=i/(n-1),x=(u-.5)*26,pinch=.16+Math.pow(Math.abs(u-.52)*2,1.7);p.set([x,s*7*pinch+Math.sin(u*5+s*2)*.5,-5-Math.cos(u*4+k)*1.2],i*3);t[i]=u}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('t',new THREE.BufferAttribute(t,1));g.setAttribute('o',new THREE.BufferAttribute(o,1));const l=new THREE.Line(g,sm);l.frustumCulled=false;streams.add(l)}
const dust=(()=>{const n=170,p=new Float32Array(n*3);for(let i=0;i<n;i++)p.set([(Math.random()-.5)*15,(Math.random()-.5)*9,Math.random()*9-6],i*3);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(p,3));const o=new THREE.Points(g,new THREE.PointsMaterial({map:dot,size:.09,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));scene.add(o);return o})();
const back=new THREE.Sprite(new THREE.SpriteMaterial({map:dot,color:0xb01238,transparent:true,opacity:.3,depthWrite:false,blending:THREE.AdditiveBlending}));back.scale.setScalar(13);back.position.z=-4;scene.add(back);

// ---- Labels tied to points on the model
const tags=[
 {o:lid,p:[-1.4,.2,.75],side:-1,a:.17,b:.34,h:'React and TypeScript',s:'Front end'},{o:service,p:[1.45,.36,.3],side:1,a:.18,b:.34,h:'Java and Spring Boot',s:'Services'},{o:kafka,p:[-1.5,.25,.6],side:-1,a:.19,b:.34,h:'Kafka',s:'Messages'},{o:base,p:[1.42,.3,.6],side:1,a:.2,b:.34,h:'SQL and MySQL',s:'Database'},
 {o:kafka,p:[.35,.38,.81],side:1,a:.44,b:.58,gate:1,n:92,h:'Lost here',s:'No date reader'},
 {o:core,p:[-.2,.6,.15],side:-1,n:-92,dy:-60,a:.67,b:.77,h:'Claude Certified Developer',s:'Professional and Foundations',u:'https://www.credly.com/badges/61f96b05-6569-44f5-87e4-2b7557941ead'},{o:core,p:[.42,.4,.1],side:1,dy:-10,n:120,a:.68,b:.77,h:'Gemini Agent Development',s:'Certified Partner Specialist',u:'https://www.credly.com/badges/03424867-37fd-41f0-b869-1cb79bf557e7'}];
const svg=document.querySelector('#tags svg');for(const t of tags){t.e=document.createElement(t.u?'a':'div');t.e.className='tag';if(t.u)t.e.href=t.u;t.e.append(t.h);t.i=document.createElement('span');t.i.textContent=t.s;t.e.append(t.i);$('tags').append(t.e);t.l=svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg','path'));t.c=svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg','circle'));t.c.setAttribute('r',3);t.v=new V(...t.p)}

let w=0,h=0,narrow=false,fit=1;
const size=()=>{w=stage.clientWidth;h=stage.clientHeight;narrow=w/h<.9;fit=Math.min(1,Math.max(.5,w/h*.98));R.setPixelRatio(Math.min(devicePixelRatio,narrow?2:1.75));R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();for(const t of tags)t.w=t.e.offsetWidth};
new ResizeObserver(size).observe(stage);size();document.fonts?.ready.then(size);

const tmp=new V(),M=new THREE.Matrix4(),mouse={x:0,y:0,X:0,Y:0};
addEventListener('pointermove',e=>{if(e.pointerType=='mouse'){mouse.X=e.clientX/innerWidth-.5;mouse.Y=e.clientY/innerHeight-.5}});
let p=goal(),last=0,dt=0,time=0,trip=0,born=performance.now();
const frameUp=now=>{requestAnimationFrame(frameUp);dt=Math.min(.05,(now-last)/1000);last=now;const g=goal();
 if(scrollY>story.offsetHeight){words(1);return}
 p+=(g-p)*(calm?1:1-Math.exp(-dt*6));if(Math.abs(g-p)<.00005)p=g;time+=calm?0:dt;words(p);
 mouse.x+=(mouse.X-mouse.x)*.05;mouse.y+=(mouse.Y-mouse.y)*.05;
 const intro=calm?1:Math.min(1,(now-born)/1800),io=1-Math.pow(1-intro,4);
 // pose
 const x=track(p,[[0,.95],[.1,.7],[.2,.25],[.34,.25],[.46,.75],[.6,.6],[.69,.1],[.78,.1],[.92,.75]])*(narrow?0:1),y=track(p,[[0,.25],[.2,.5],[.34,.5],[.46,.72],[.6,.62],[.7,.4],[.78,.35],[.92,.78]])+(narrow?track(p,[[0,.55],[.2,.12],[.34,.12],[.46,.4]]):0);
 rig.position.set(x,y+Math.sin(time*.8)*.045,0);
 rig.rotation.set(track(p,[[0,.5],[.1,.42],[.2,.34],[.34,.4],[.46,.86],[.58,.8],[.69,.2],[.78,.25],[.92,1.22]])+mouse.y*.12,track(p,[[0,-.62],[.2,.55],[.34,.95],[.46,.28],[.58,-.12],[.69,-.6],[.78,.6],[.92,-.14]])+mouse.x*.22+(1-io)*-1.2,track(p,[[0,.07],[.2,0],[.46,-.04],[.69,0],[.92,.03]]));
 rig.scale.setScalar(fit*track(p,[[0,1.32],[.1,1.2],[.2,.94],[.34,.96],[.46,1.42],[.58,1.5],[.69,2.5],[.78,2.55],[.92,1.3]])*(.86+.14*io)*(narrow?track(p,[[.1,1],[.2,.92],[.4,.95],[.46,.86],[.6,.86],[.69,1],[.8,1],[.92,1.12]]):1));
 const G=track(p,[[.07,0],[.2,1],[.34,1.06],[.8,1],[.9,0]]),up=track(p,[[.35,0],[.45,1],[.8,1],[.89,0]]),dn=track(p,[[.35,0],[.45,1],[.8,1],[.89,0]]),kg=track(p,[[.58,0],[.68,1],[.79,1],[.88,0]]),cr=track(p,[[.58,0],[.68,1],[.79,1],[.88,0]]);
 const c=-.66,g2=narrow?1.75:1;base.position.y=c-G*.95*g2-dn*8;kafka.position.y=c+.46-G*.36*g2+track(p,[[.35,0],[.45,.1],[.58,.1]])*(1-kg)+kg*4.2;service.position.y=c+.78+G*.34*g2+up*4.8;lid.position.y=c+1.16+G*1.12*g2+up*6;
 core.position.y=c+.18-G*.95*g2-dn*8*(1-cr)+cr*(narrow?1.6:1);core.rotation.y=time*.28+p*9;
 rings.forEach((r,i)=>{r.rotation.x=PI/2+cr*Math.sin(time*.5+i*2)*.5*(i+1)/3;r.rotation.y=cr*Math.cos(time*.4+i*1.7)*.35;r.scale.setScalar(1+cr*i*.22);r.position.y=.4+(i-1)*.1*(1-cr)});
 ruby.emissiveIntensity=.3;inside.emissiveIntensity=.3+cr*.35+Math.sin(time*2)*.06;emberLight.intensity=G*1.1+cr*1.2;gemGlow.scale.setScalar(1.3+cr*1.9);gemGlow.material.opacity=.1*G+cr*.24;
 // messages
 const live=.45+.55*G;beads.forEach((b,i)=>{at(b.l,b.o+time*b.s,tmp);beadPos.set([tmp.x,tmp.y,tmp.z],i*3);pearl.setMatrixAt(i,M.makeTranslation(tmp.x,tmp.y,tmp.z))});beadGeo.attributes.position.needsUpdate=true;pearl.instanceMatrix.needsUpdate=true;beadPts.material.opacity=live;
 const show=track(p,[[.4,0],[.45,1],[.58,1],[.62,0]]);if(calm)trip=fixed?.75:.36;else trip=(trip+dt*.15)%1;
 // travel along the front edge, left to right, through the reader
 const px=-1.36+trip*3.2,lost=!fixed&&px>.35?Math.max(0,1-(px-.35)*5):1,edge=Math.min(1,trip*9,(1-trip)*9+.0);date.position.set(Math.min(px,1.36),.17+(px>1.36?(px-1.36)*.9:0),.81);date.scale.setScalar(Math.max(.001,show*lost*edge));halo.scale.setScalar(.95);
 gate.scale.setScalar(Math.max(.001,show));gate.m.color.set(fixed?0xffb27a:0xb00d33);gate.m.emissive.set(fixed?0xff9a4d:0xff1744);gate.m.emissiveIntensity=.45+Math.max(0,1-Math.abs(px-.35)*4)*1.3;
 mono.material.opacity=track(p,[[.78,1],[.84,0]])*io;screen.material.opacity=track(p,[[.84,0],[.92,1]]);
 sm.uniforms.T.value=time;sm.uniforms.A.value=track(p,[[0,.55],[.2,.8],[.46,1.1],[.7,.5],[.92,.5]])*io;streams.rotation.z=-.16+p*.35;streams.position.set(x*.4,y*.5,0);dust.rotation.y=time*.02+p*.6;base.visible=dn<.97;core.visible=dn<.97||cr>.02;back.position.set(x*1.3,y+(narrow?.5:.3)+cr*(narrow?.45:.7),-4);back.material.opacity=.24+cr*.16;
 R.render(scene,cam);
 // labels
 const used={'-1':-99,1:-99};for(const t of tags){const o=track(p,[[t.a,0],[t.a+.025,1],[t.b-.02,1],[t.b,0]]);t.e.style.opacity=o;t.e.style.pointerEvents=t.u&&o>.5?'auto':'none';t.e.style.visibility=o>.01?'visible':'hidden';t.l.style.opacity=t.c.style.opacity=o;if(o<.01)continue;
  if(t.gate){t.e.firstChild.data=fixed?'Date received':'Lost here';t.i.textContent=fixed?'Reader added':'No date reader'}
  tmp.copy(t.v);if(t.o===core)tmp.applyAxisAngle(new V(0,1,0),-core.rotation.y);t.o.localToWorld(tmp).project(cam);const X=(tmp.x+1)*w/2,Y=(1-tmp.y)*h/2,m=narrow?20:Math.max(40,w*.07);
  let ly=Y+(narrow?(t.n??-46):(t.dy??-34));ly=Math.max(84,Math.max(ly,used[t.side]+58));used[t.side]=ly;const lx=t.side<0?m:w-m-t.w,ex=t.side<0?lx+t.w+10:lx-10;
  t.e.style.transform=`translate(${lx}px,${ly-14}px)`;const bend=t.side<0?Math.min(ex+16,X):Math.max(ex-16,X),room=t.side<0?X>ex:X<ex;t.l.setAttribute('d',room?`M${ex} ${ly}H${bend}L${X} ${Y}`:`M${Math.min(w-m,Math.max(m,X))} ${ly+(ly>Y?-18:30)}L${X} ${Y}`);t.c.setAttribute('cx',X);t.c.setAttribute('cy',Y)}
};requestAnimationFrame(frameUp);
}}
