import * as THREE from 'three';
const $=id=>document.getElementById(id), rnd=(a,b)=>a+Math.random()*(b-a);
const R=new THREE.WebGLRenderer({antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.toneMapping=THREE.ACESFilmicToneMapping;
document.body.prepend(R.domElement);
const S=new THREE.Scene();S.background=new THREE.Color(0xbfd8ea);S.fog=new THREE.Fog(0xbfd8ea,90,320);
const cam=new THREE.PerspectiveCamera(65,1,.5,500);
const resize=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};
addEventListener('resize',resize);resize();
S.add(new THREE.HemisphereLight(0xddeeff,0x806a50,1.6));
const sun=new THREE.DirectionalLight(0xffe2b0,2.4);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-60,right:60,top:60,bottom:-60,far:200});S.add(sun,sun.target);

const mats={},mat=c=>mats[c]??=new THREE.MeshStandardMaterial({color:c,roughness:.8});
const BOX=new THREE.BoxGeometry(1,1,1);
function mesh(g,c,x,y,z,p=S){const m=new THREE.Mesh(g,typeof c==='object'?c:mat(c));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;p.add(m);return m}
const box=(w,h,d,c,x,y,z,p)=>{const m=mesh(BOX,c,x,y,z,p);m.scale.set(w,h,d);return m};
const cyl=(a,b,h,c,x,y,z,p,n=16)=>mesh(new THREE.CylinderGeometry(a,b,h,n),c,x,y,z,p);
const dome=(r,c,x,y,z,p)=>mesh(new THREE.SphereGeometry(r,16,8,0,Math.PI*2,0,Math.PI/2),c,x,y,z,p);

function facade(base){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');
 g.fillStyle=base;g.fillRect(0,0,128,128);
 for(let y=8;y<100;y+=30)for(let x=8;x<120;x+=30){g.fillStyle='#2d4250';g.fillRect(x,y,18,20);g.fillStyle='#eee';g.fillRect(x-2,y+20,22,3)}
 g.fillStyle=['#c0392b','#1f6f50','#1d4e89','#b9770e'][Math.random()*4|0];g.fillRect(0,100,128,28);
 g.fillStyle='#fff';g.font='bold 15px sans-serif';
 g.fillText(['BIRYANI','IRANI CHAI','PEARLS','BANGLES','MEDICALS','TIFFINS'][Math.random()*6|0],8,119);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t})}
const walls=['#d9b38c','#e8d8b8','#c97b63','#9fb8ad','#d6c06a','#b8a9c9','#e3e0d8','#a7c0d6'].map(facade);

// city grid: roads every 60 units
const G=60,N=5,L=N*G,solids=[];
box(900,1,900,0x9b8b72,0,-.5,0).castShadow=false;
for(let i=-N;i<=N;i++){box(14,.1,L*2+14,0x3b3b3f,i*G,.02,0);box(L*2+14,.1,14,0x3b3b3f,0,.03,i*G);
 for(let s=-L;s<L;s+=8){if(Math.abs(((s%G)+G)%G)<8)continue;box(.3,.02,3,0xffffff,i*G,.09,s);box(3,.02,.3,0xffffff,s,.1,i*G)}}
const special={'0,0':'charminar','1,-1':'lake','-3,-3':'hitec','-3,2':'fort','0,1':'CITY CENTRE MALL','-2,-1':'DECCAN MALL','1,1':'MUSI SQUARE MALL'};
function sign(text,w,h,x,y,z,bg='#8e1b3a',p=S){const c=document.createElement('canvas');c.width=512;c.height=96;const g=c.getContext('2d');
 g.fillStyle=bg;g.fillRect(0,0,512,96);g.fillStyle='#fff';g.font='bold 44px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,256,50,490);
 const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t}),x,y,z,p)}
const glass=new THREE.MeshStandardMaterial({color:0x6fa8c7,metalness:.6,roughness:.15});
function block(x,z){solids.push({x,z,hx:21,hz:21});}
for(let i=-N;i<N;i++)for(let j=-N;j<N;j++){const x=i*G+30,z=j*G+30,k=special[i+','+j];
 box(46,.3,46,k==='lake'?0x2f6f8f:0xb5aa98,x,.15,z);
 if(k==='charminar'){const c=0xd8c39a;block(x,z);
  for(const a of[-8,8])for(const b of[-8,8]){cyl(1.8,2.2,30,c,x+a,15,z+b);for(const y of[16,24,30])cyl(2.8,2.8,.8,c,x+a,y,z+b);dome(2.2,c,x+a,30,z+b)}
  for(const a of[-8,8]){box(14,6,2,c,x,15,z+a);box(2,6,14,c,x+a,15,z);box(16,2,1,c,x,20,z+a);box(1,2,16,c,x+a,20,z)}}
 else if(k==='lake'){block(x,z);cyl(5,6,2,0x8a8a85,x,1,z);cyl(1,2,10,0xcfcabb,x,7,z);mesh(new THREE.SphereGeometry(1.4,12,10),0xcfcabb,x,13,z)}
 else if(k==='hitec'){block(x,z);cyl(12,12,22,0x6f9fc0,x,11,z,S,32);cyl(13,13,2,0xeeeeee,x,23,z,S,32);box(8,36,8,0x4a7896,x+15,18,z+14)}
 else if(k==='fort'){block(x,z);for(let t=0;t<4;t++)box(36-t*9,5,36-t*9,t%2?0x8d7b66:0x9c8a72,x,2.5+t*5,z)}
 else if(k){block(x,z);box(40,18,36,0xe6ddd0,x,9,z);
  for(const f of[-1,1]){for(const y of[5,10,15])box(36,3.5,.3,glass,x,y,z+f*18.2);const t=sign(k,30,5,x,20.5,z+f*18.5);if(f<0)t.rotation.y=Math.PI;
   box(12,.5,4,0xc0392b,x,3.5,z+f*20);for(const a of[-5,5])cyl(.3,.3,3.5,0xdddddd,x+a,1.7,z+f*21.5)}}
 else{for(const a of[-10.5,10.5])for(const b of[-10.5,10.5]){const h=rnd(7,18),w=rnd(15,19);
   box(w,h,w,walls[Math.random()*walls.length|0],x+a,h/2,z+b);
   box(3,1.5,3,0x333333,x+a+3,h+.7,z+b);solids.push({x:x+a,z:z+b,hx:w/2,hz:w/2})}}
 for(const a of[-22,0,22]){cyl(.25,.35,4,0x6b4a2f,x+a,2,z+22.5);mesh(new THREE.IcosahedronGeometry(2,0),0x3f7d3a,x+a,5,z+22.5)}}

const lamp=()=>[0xff2222,0xffbb00,0x22ff55].map(c=>new THREE.MeshBasicMaterial({color:c}));
const sig=[lamp(),lamp()],hue=[0xff2222,0xffbb00,0x22ff55];
for(let i=-N;i<=N;i++)for(let j=-N;j<=N;j++){const x=i*G,z=j*G;
 for(let s=-5;s<=5;s+=2)for(const f of[-9,9]){box(1,.02,3,0xdddddd,x+s,.12,z+f);box(3,.02,1,0xdddddd,x+f,.12,z+s)}
 for(const[a,b,ax]of[[-1,-1,0],[1,1,0],[-1,1,1],[1,-1,1]]){const px=x+a*7.6,pz=z+b*7.6;cyl(.15,.2,6,0x333333,px,3,pz);box(.9,2.6,.9,0x151515,px,6.8,pz);
  sig[ax].forEach((m,n)=>mesh(new THREE.SphereGeometry(.34,8,6),m,px+(ax?-a*.45:0),7.6-n*.8,pz+(ax?0:-b*.45)))}}
let phase=[2,0];
function signals(t){const c=t%18,a=c<7?2:c<9?1:0,b=c<9?0:c<16?2:1;phase=[a,b];
 sig.forEach((set,ax)=>set.forEach((m,n)=>m.color.set(hue[n]).multiplyScalar(2-n===phase[ax]?1:.12)))}

const groups=new Map();
for(const m of [...S.children])if(m.isMesh&&m.geometry===BOX){const k=m.material.uuid+m.castShadow;(groups.get(k)??groups.set(k,[]).get(k)).push(m)}
for(const list of groups.values()){const im=new THREE.InstancedMesh(BOX,list[0].material,list.length);im.castShadow=list[0].castShadow;im.receiveShadow=true;
 list.forEach((m,n)=>{m.updateMatrix();im.setMatrixAt(n,m.matrix);S.remove(m)});S.add(im)}

const capsule=(r,h,c,x,y,z,p)=>mesh(new THREE.CapsuleGeometry(r,h,4,8),c,x,y,z,p);
function human(i){const g=new THREE.Group(),skin=[0x8d5524,0xa86b3c,0xc68642][i%3],top=[0x2e5aac,0xc2185b,0x00897b,0xef6c00,0xeeeeee,0x6a1b9a][i%6],saree=i%3===1;
 const limb=(x,y,len,r,c)=>{const j=new THREE.Group();j.position.set(x,y,0);g.add(j);capsule(r,len,c,0,-len/2,0,j);return j};
 const legs=[-.16,.16].map(x=>limb(x,1.05,.85,.11,0x2b2f3d));
 const arms=[-.42,.42].map(x=>limb(x,1.85,.7,.08,skin));
 capsule(.27,.5,top,0,1.45,0,g).scale.z=.65;
 if(saree){cyl(.25,.42,1,top,0,.65,0,g,12);box(.12,1,.04,0xffd54f,.05,1.5,.2,g).rotation.z=.6}
 mesh(new THREE.SphereGeometry(.23,12,10),skin,0,2.12,0,g);
 dome(.25,0x111111,0,2.15,-.02,g);if(saree)mesh(new THREE.SphereGeometry(.13,8,6),0x111111,0,2.1,-.24,g);
 for(const a of[-.08,.08])mesh(new THREE.SphereGeometry(.03,6,4),0x111111,a,2.14,.215,g);
 S.add(g);return{g,legs,arms}}

function wheel(x,z,r,g){const w=new THREE.Group();w.position.set(x,r,z);w.rotation.z=Math.PI/2;g.add(w);cyl(r,r,.34,0x111111,0,0,0,w,20);cyl(r*.5,r*.5,.37,0xbbbbbb,0,0,0,w)}
function auto(){const g=new THREE.Group(),k=0x17171a;
 const paint=new THREE.MeshStandardMaterial({color:0xf4c20d,metalness:.35,roughness:.3});
 // side-profile extrusion: x of the shape is the auto's length
 const shell=(pts,w,m)=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));
  const e=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,bevelSegments:3});e.translate(0,0,-w/2);e.rotateY(-Math.PI/2);return mesh(e,m,0,0,0,g)};
 shell([[-1.7,.6],[1.2,.6],[1.2,.9],[-.2,.9],[-.5,1.5],[-1.7,1.5]],1.9,paint);
 shell([[1,.6],[1.9,.8],[2.05,1.3],[1.45,1.75],[1.15,1.75]],1.1,paint);
 shell([[-1.75,2.55],[1.3,2.55],[1.1,2.9],[.4,3.05],[-1.4,3],[-1.75,2.8]],1.95,k);
 shell([[-1.75,1.5],[-1.55,1.5],[-1.55,2.55],[-1.75,2.55]],1.9,k);
 const screen=box(1.5,1,.06,new THREE.MeshStandardMaterial({color:0xbfe6ff,transparent:true,opacity:.35,roughness:.05}),0,2.1,1.25,g);screen.rotation.x=-.12;
 for(const a of[-.93,.93]){box(.07,1.2,.07,k,a*.85,2,1.3,g);box(.07,1.1,.07,k,a,2,-.35,g);box(.06,.06,1.6,0xcccccc,a,1.45,.3,g);
  box(.4,.14,1.2,paint,a*1.12,1.12,-1,g);box(.25,.18,.06,0xff3322,a*.8,1.1,-1.8,g);box(.2,.3,.08,0x222222,a,2,1.4,g)}
 box(1.7,.35,.6,0x7a2e22,0,1.15,-1,g);g.userData.driver=[box(.55,.8,.35,0xb5893c,0,1.75,.25,g),mesh(new THREE.SphereGeometry(.27,12,10),0x8d5a3b,0,2.38,.3,g)];
 for(const a of[-.99,.99]){box(.07,1.05,.65,k,a,2.05,-1.37,g);box(.04,.35,.3,0x9fc6d6,a*1.02,2.2,-1.35,g);box(.08,.1,2.2,paint,a,.75,-.2,g);box(.05,.05,1,0xdddddd,a,1.85,-.75,g)}
 const guard=mesh(new THREE.TorusGeometry(.56,.11,8,16,Math.PI),paint,0,.45,1.75,g);guard.rotation.y=Math.PI/2;
 box(1.4,.06,.06,0x222222,0,1.62,1.02,g);sign('AUTO',.7,.18,0,2.78,1.45,'#111',g);
 const hl=mesh(new THREE.SphereGeometry(.2,12,8),new THREE.MeshBasicMaterial({color:0xfff6c8}),0,1.35,2.08,g);hl.scale.z=.5;
 sign('TS 09 UA 4521',1,.22,0,1,-1.82,'#222',g).rotation.y=Math.PI;
 wheel(0,1.75,.45,g);wheel(-1.05,-1,.48,g);wheel(1.05,-1,.48,g);
 S.add(g);return g}
const me=auto();me.position.set(3.5,0,40);
function car(c){const g=new THREE.Group();box(2.2,.9,4.4,c,0,1,0,g);box(2,.8,2.2,0x222b33,0,1.8,-.2,g);
 for(const a of[-1.1,1.1])for(const z of[-1.4,1.4])cyl(.45,.45,.3,0x111111,a,.45,z,g).rotation.z=Math.PI/2;S.add(g);return g}
function bus(){const g=new THREE.Group(),red=0xb3261e;box(2.8,2.6,9,red,0,2,0,g);box(2.85,1,8.4,glass,0,2.5,0,g);box(2.7,.2,8.8,0xeeeeee,0,3.4,0,g);
 for(let z=-3;z<=3;z+=1.5)box(2.9,1,.15,red,0,2.5,z,g);box(2.4,1.3,.1,glass,0,2.3,4.5,g);
 sign('CITY BUS  MEHDIPATNAM',2.4,.45,0,3.1,4.57,'#111',g);for(const a of[-1.3,1.3])for(const z of[-3,3])wheel(a,z,.6,g);S.add(g);return g}
const traffic=Array.from({length:60},(_,i)=>{const big=i%4===0;return{m:big?bus():i%4===1?auto():car([0xc0392b,0xeeeeee,0x2e5aac,0x777777,0x2e8b57][i%5]),
 half:big?4.5:2.2,ax:(i>>2)%2,line:(i%11-5)*G,dir:(i>>3)%2?1:-1,p:-L+i*47%(L*2),v:big?7:rnd(8,12)}});
const walkers=Array.from({length:260},(_,i)=>({...human(i),bx:(i%10-5)*G+30,bz:((i/10|0)*3%10-5)*G+30,t:rnd(0,172),v:rnd(.9,1.8)}));
function walk(dt){for(const w of walkers){w.t=(w.t+w.v*dt)%172;const s=w.t%43-21.5,e=w.t/43|0;
 const[x,z]=[[s,21.5],[21.5,-s],[-s,-21.5],[-21.5,s]][e];w.g.position.set(w.bx+x,.3+Math.abs(Math.sin(w.t*5))*.08,w.bz+z);w.g.rotation.y=e*Math.PI/2+Math.PI/2;
 w.g.visible=Math.hypot(w.g.position.x-me.position.x,w.g.position.z-me.position.z)<130;
 const a=Math.sin(w.t*4)*.5;w.legs[0].rotation.x=a;w.legs[1].rotation.x=-a;w.arms[0].rotation.x=-a*.7;w.arms[1].rotation.x=a*.7}}

function person(){return human(1).g}
const rider=person(),ring=mesh(new THREE.TorusGeometry(4,.3,8,40),new THREE.MeshBasicMaterial({color:0xffd000}),0,.4,0);ring.rotation.x=Math.PI/2;
const beam=cyl(.5,.5,40,new THREE.MeshBasicMaterial({color:0xffd000,transparent:true,opacity:.35}),0,20,0);beam.castShadow=false;
const places=[['Charminar',30,0],['Tank Bund',90,0],['Hitec City',-150,-120],['Golconda Fort',-150,180],['Ameerpet',-60,-90],['Secunderabad',120,-183],['Koti',63,90],['Mehdipatnam',-120,63],['Dilsukhnagar',150,123],['Banjara Hills',-63,-30],['City Centre Mall',30,63],['Deccan Mall',-90,-3],['Musi Square Mall',90,63],['Kukatpally',-240,-243],['LB Nagar',243,240],['Gachibowli',-240,123],['Uppal',240,-123]];
let cash=0,trips=0,fuel=100,speed=0,head=Math.PI,target,carrying=false,start,fare,msg='',last=0,hit=0;
function next(except){let p;do p=places[Math.random()*places.length|0];while(p===except);target=p;
 ring.position.set(p[1],.4,p[2]);beam.position.set(p[1],20,p[2]);
 const c=carrying?0x22dd66:0xffd000;ring.material.color.set(c);beam.material.color.set(c);
 rider.visible=!carrying;rider.position.set(p[1],0,p[2])}
next();

const keys={},alias={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
const key=(e,v)=>{const k=e.key.toLowerCase();keys[alias[k]||k]=v;if(k.startsWith('arrow')||k===' ')e.preventDefault()};
addEventListener('keydown',e=>key(e,true));addEventListener('keyup',e=>key(e,false));
for(const b of document.querySelectorAll('#pad button')){b.onpointerdown=()=>keys[b.dataset.k]=true;
 b.onpointerup=b.onpointercancel=b.onpointerleave=()=>keys[b.dataset.k]=false}

const blocked=(x,z)=>Math.abs(x)>L+6||Math.abs(z)>L+6||solids.some(s=>Math.abs(x-s.x)<s.hx+1.3&&Math.abs(z-s.z)<s.hz+1.3);
function crash(){if(hit<=0&&Math.abs(speed)>4){cash=Math.max(0,cash-10);msg='Crash! ₹10 repair';hit=2}speed*=-.3}
const mc=$('map').getContext('2d'),mp=v=>160+v*.5;
function drawMap(){mc.fillStyle='#173b2f';mc.fillRect(0,0,320,320);mc.fillStyle='#888';
 for(let i=-N;i<=N;i++){mc.fillRect(mp(i*G)-3,mp(-L),6,L);mc.fillRect(mp(-L),mp(i*G)-3,L,6)}
 const dot=(x,z,c,r)=>{mc.fillStyle=c;mc.beginPath();mc.arc(mp(x),mp(z),r,0,7);mc.fill()};
 dot(target[1],target[2],carrying?'#2d6':'#fc0',10);dot(me.position.x,me.position.z,'#f44',8)}


// dashboard phone with navigation
const pc=document.createElement('canvas');pc.width=256;pc.height=400;const pg=pc.getContext('2d');
const ptex=new THREE.CanvasTexture(pc);ptex.colorSpace=THREE.SRGBColorSpace;
box(.42,.62,.05,0x111111,-.36,1.9,1.08,me);box(.06,.3,.06,0x333333,-.36,1.55,1.1,me);
mesh(new THREE.PlaneGeometry(.37,.57),new THREE.MeshBasicMaterial({map:ptex,toneMapped:false}),-.36,1.9,1.05,me).rotation.y=Math.PI;
function route(){const x=me.position.x,z=me.position.z,tx=target[1],tz=target[2],snap=v=>Math.round(v/G)*G,rx=snap(x),rz=snap(z),tv=tx%G===0;
 if(Math.abs(x-rx)<Math.abs(z-rz))return tv?[[x,z],[rx,rz],[tx,rz],[tx,tz]]:[[x,z],[rx,tz],[tx,tz]];
 return tz%G===0?[[x,z],[rx,rz],[rx,tz],[tx,tz]]:[[x,z],[tx,rz],[tx,tz]]}
function phone(){const p=me.position,sn=Math.sin(head),cs=Math.cos(head),k=2.2,path=route();
 pg.setTransform(1,0,0,1,0,0);pg.fillStyle='#e8eadf';pg.fillRect(0,0,256,400);
 pg.setTransform(-k*cs,-k*sn,k*sn,-k*cs,128,280);pg.translate(-p.x,-p.z);
 pg.fillStyle='#fff';for(let i=-N;i<=N;i++){pg.fillRect(i*G-6,-L,12,L*2);pg.fillRect(-L,i*G-6,L*2,12)}
 pg.strokeStyle='#1a73e8';pg.lineWidth=5;pg.lineJoin='round';pg.beginPath();path.forEach((q,i)=>pg[i?'lineTo':'moveTo'](...q));pg.stroke();
 pg.fillStyle='#d93025';pg.beginPath();pg.arc(target[1],target[2],7,0,7);pg.fill();
 pg.setTransform(1,0,0,1,0,0);pg.fillStyle='#1a73e8';pg.beginPath();pg.moveTo(128,262);pg.lineTo(142,296);pg.lineTo(114,296);pg.fill();
 const pts=path.filter((q,i)=>!i||Math.hypot(q[0]-path[i-1][0],q[1]-path[i-1][1])>1);
 const rel=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1];return[dx*sn+dz*cs,-dx*cs+dz*sn]};
 let tip='Arriving';if(pts[1]){const[f,r]=rel(pts[0],pts[1]);
  if(f<-8)tip='Make a U-turn';else if(Math.abs(r)>Math.abs(f)&&Math.abs(r)>8)tip='Turn '+(r>0?'right':'left');
  else if(pts[2]){const side=rel(pts[1],pts[2])[1];tip=(Math.abs(side)<5?'Straight ':side>0?'Right in ':'Left in ')+(f|0)+' m'}else tip='Straight '+(f|0)+' m'}
 pg.fillStyle='#0b8043';pg.fillRect(0,0,256,76);pg.fillStyle='#fff';pg.textAlign='center';pg.font='bold 28px sans-serif';pg.fillText(tip,128,34,240);
 pg.font='20px sans-serif';pg.fillText(target[0],128,62,240);ptex.needsUpdate=true}

// sound: engine, horn and an original tune, all generated in the browser
let ac,eng,gain,musicOn=true,song=null,beat=0;
function tone(f,d,type='triangle',v=.08,at=0){if(!ac)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}
function startAudio(){if(ac){ac.resume();return}ac=new AudioContext();eng=ac.createOscillator();eng.type='sawtooth';gain=ac.createGain();gain.gain.value=.04;
 const f=ac.createBiquadFilter();f.frequency.value=380;eng.connect(f).connect(gain).connect(ac.destination);eng.start();
 const tune=[0,4,7,9,7,4,2,0,4,7,12,9,7,4,2,4];
 setInterval(()=>{if(!musicOn||song)return;tone(262*2**(tune[beat%16]/12),.3,'triangle',.05);
  if(beat%2===0)tone(beat%4?150:90,.15,'sine',.2);tone(3000,.03,'square',.008,.12);beat++},240)}
const horn=()=>{startAudio();tone(440,.35,'square',.08);tone(554,.35,'square',.08)};
const music=()=>{startAudio();musicOn=!musicOn;if(song)musicOn?song.play():song.pause()};
const views=['Chase','Driver','Side','Top'];let view=0;
const bar=document.createElement('div');bar.style.cssText='position:fixed;top:115px;left:10px;display:flex;flex-direction:column;gap:6px';document.body.append(bar);
function btn(text,fn){const b=document.createElement('button');b.textContent=text;b.style.cssText='padding:8px 12px;border:0;border-radius:6px;background:#ffc400;font-weight:700';
 b.onclick=()=>{startAudio();fn(b);b.blur()};bar.append(b);return b}
const camBtn=btn('Camera: Chase (C)',()=>{view=(view+1)%4;camBtn.textContent=`Camera: ${views[view]} (C)`;me.userData.driver.forEach(m=>m.visible=view!==1)});
btn('Horn (H)',horn);btn('Music on/off (M)',music);
const pick=document.createElement('input');pick.type='file';pick.accept='audio/*';
pick.onchange=()=>{if(!pick.files[0])return;song?.pause();song=new Audio(URL.createObjectURL(pick.files[0]));song.loop=true;musicOn=true;song.play()};
btn('Play my song',()=>pick.click());
addEventListener('keydown',e=>{startAudio();if(e.repeat)return;const k=e.key.toLowerCase();if(k==='c')camBtn.click();if(k==='h')horn();if(k==='m')music()});
addEventListener('pointerdown',startAudio);
function camera(p,dt){const f=new THREE.Vector3(Math.sin(head),0,Math.cos(head)),side=new THREE.Vector3(f.z,0,-f.x),at=(a,b,y)=>p.clone().addScaledVector(f,a).addScaledVector(side,b).setY(y);
 const[pos,look]=[[at(-11,0,6.5),at(0,0,2)],[at(-.15,0,2.3),at(5,0,1.6)],[at(1,9,3),at(0,0,1.6)],[at(-4,0,45),at(3,0,0)]][view];
 if(view===1)cam.position.copy(pos);else cam.position.lerp(pos,1-Math.exp(-6*dt));cam.near=view===1?.1:.5;cam.updateProjectionMatrix();cam.lookAt(look)}
let told='';
function extras(){if(eng){eng.frequency.value=40+Math.abs(speed)*7;gain.gain.value=.03+Math.abs(speed)*.002}
 if(msg!==told){told=msg;if(/Earned|board/.test(msg)){tone(660,.2);tone(990,.35,'triangle',.08,.15)}if(/Crash|fine/.test(msg))tone(110,.4,'sawtooth',.15)}phone()}

let inBox=false,prev=performance.now();
R.setAnimationLoop(now=>{const dt=Math.min((now-prev)/1000,.05);prev=now;hit-=dt;signals(now/1000);walk(dt);
 const gas=fuel>0?(keys.w?1:0):0;
 speed+=(gas*11-(keys.s?14:0))*dt;speed*=1-(keys[' ']?2.5:.4)*dt;speed=THREE.MathUtils.clamp(speed,-6,22);
 head+=((keys.a?1:0)-(keys.d?1:0))*2*dt*THREE.MathUtils.clamp(speed/7,-1,1);
 const p=me.position,x=p.x+Math.sin(head)*speed*dt,z=p.z+Math.cos(head)*speed*dt;
 if(blocked(x,z))crash();else{p.x=x;p.z=z}
 me.rotation.y=head;fuel=Math.max(0,fuel-Math.abs(speed)*dt*.04);
 if(fuel<=0&&Math.abs(speed)<.5){const cost=Math.min(cash,100);cash-=cost;fuel=100;msg=`Refuelled for ₹${cost}`}
 for(const t of traffic){const d=(((-t.p*t.dir)%G)+G)%G;
  const red=phase[t.ax]!==2&&d>10+t.half&&d<12.5+t.half;
  const queued=traffic.some(o=>o!==t&&o.ax===t.ax&&o.line===t.line&&o.dir===t.dir&&(o.p-t.p)*t.dir>0&&(o.p-t.p)*t.dir<t.half+o.half+2);
  if(!red&&!queued)t.p+=t.v*t.dir*dt;if(Math.abs(t.p)>L)t.p=-L*t.dir;
  const off=t.line+(t.ax?t.dir:-t.dir)*3.5;t.m.position.set(t.ax?t.p:off,0,t.ax?off:t.p);
  t.m.rotation.y=t.ax?t.dir*Math.PI/2:(t.dir>0?0:Math.PI);
  const dx=p.x-t.m.position.x,dz=p.z-t.m.position.z,along=t.ax?dx:dz,side=t.ax?dz:dx;
  if(Math.abs(along)<t.half+1.4&&Math.abs(side)<2.4){crash();const k=Math.sign(side)||1,nx=p.x+(t.ax?0:k*.4),nz=p.z+(t.ax?k*.4:0);if(!blocked(nx,nz)){p.x=nx;p.z=nz}}}
 const now_in=Math.abs(p.x-Math.round(p.x/G)*G)<8&&Math.abs(p.z-Math.round(p.z/G)*G)<8;
 if(now_in&&!inBox&&Math.abs(speed)>2&&phase[Math.abs(Math.sin(head))>.7?1:0]===0){cash=Math.max(0,cash-20);msg='Red light! ₹20 fine'}inBox=now_in;
 const dist=Math.hypot(p.x-target[1],p.z-target[2]);
 if(dist<6&&Math.abs(speed)<2){const here=target;
  if(!carrying){carrying=true;next(here);fare=Math.round(30+Math.hypot(here[1]-target[1],here[2]-target[2])*.6);start=now;msg='Passenger on board'}
  else{const tip=(now-start)/1000<fare/4?20:0;cash+=fare+tip;trips++;carrying=false;msg=`Earned ₹${fare}${tip?' + ₹20 tip':''}`;next(here)}}
 camera(p,dt);
 sun.position.set(p.x+40,70,p.z+25);sun.target.position.copy(p);
 if(now-last>100){last=now;$('cash').textContent='₹'+cash;
  $('stats').textContent=`Trips ${trips} | Fuel ${fuel|0}% | ${Math.abs(speed*3)|0} km/h`;
  $('job').textContent=`${carrying?'Drop at':'Pick up at'} ${target[0]} (${dist|0} m)${carrying?` for ₹${fare}`:''}. ${msg}`;drawMap();extras()}
 R.render(S,cam)});
