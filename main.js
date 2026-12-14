import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#scene');
const player = document.querySelector('#player');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color('#101b2c');
scene.fog = new THREE.Fog('#101b2c',13,32);
const camera = new THREE.PerspectiveCamera(36,9/16,.1,100);
camera.position.set(0,3.1,13.5);
camera.lookAt(0,1.5,0);
scene.add(new THREE.HemisphereLight('#b8d5ff','#172033',2.0));
const key = new THREE.DirectionalLight('#ffe1bb',3.1); key.position.set(-4,8,7); key.castShadow = true; key.shadow.mapSize.set(1024,1024); scene.add(key);
const rim = new THREE.DirectionalLight('#527ab5',2.2); rim.position.set(5,4,-5); scene.add(rim);
const world = new THREE.Group(); scene.add(world);
const mats = {};
function mat(name,color,rough=.85,metal=0){return mats[name]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});}
mat('navy','#14253d'); mat('deep','#0a1424'); mat('blue','#456c96'); mat('skin','#d49a72'); mat('shirt','#d46f45'); mat('pants','#263c58'); mat('gold','#efad51',.55); mat('red','#ed4c52',.45); mat('white','#e6e7df'); mat('screen','#74b9c7',.35,.2); mat('wood','#76543e'); mat('green','#64846a'); mat('hair','#172033'); mat('shoe','#101827'); mat('hoodie','#c46a48'); mat('eye','#171b25'); mat('glow','#ffd27c',.35);
const geo = new THREE.BoxGeometry(1,1,1);
function box(parent,m,x,y,z,sx,sy,sz,rot=0){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.y=rot;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function ico(parent,m,x,y,z,r=1,d=0){const o=new THREE.Mesh(new THREE.IcosahedronGeometry(r,0),m);o.position.set(x,y,z);parent.add(o);return o;}
function cylinder(parent,m,x,y,z,r1,r2,h,seg=8,rot=0){const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m);o.position.set(x,y,z);o.rotation.z=rot;parent.add(o);return o;}
function line(parent,m,a,b,r=.035){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),6),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());parent.add(o);return o;}
function group(parent=world){const g=new THREE.Group();parent.add(g);return g;}
function ball(parent,m,x,y,z,sx,sy,sz,detail=12){const o=new THREE.Mesh(new THREE.SphereGeometry(1,detail,Math.max(8,Math.floor(detail*.7))),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function capsule(parent,m,a,b,r,radial=8){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),d=B.clone().sub(A);const o=new THREE.Mesh(new THREE.CapsuleGeometry(r,Math.max(.01,d.length()-2*r),4,radial),m);o.position.copy(A.add(B).multiplyScalar(.5));o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;}
function clear(){while(world.children.length)world.remove(world.children[0]);}
function ground(color='#1a2a3e'){const m=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.MeshStandardMaterial({color,roughness:1}));m.rotation.x=-Math.PI/2;m.position.y=-.04;m.receiveShadow=true;world.add(m);}
function makeStudent(parent,x=0,y=0,z=0,scale=1){
  const g=group(parent);g.position.set(x,y,z);g.scale.setScalar(scale);
  // Stylized low-poly student with rounded, articulated anatomy.
  const skin=mats.skin, shirt=mats.hoodie, pants=mats.pants, hair=mats.hair;
  // Legs, knees and chunky sneakers.
  capsule(g,pants,[-.2,.82,0],[-.22,.28,0],.145,7);
  capsule(g,pants,[.2,.82,0],[.22,.28,0],.145,7);
  ball(g,pants,-.22,.53,.015,.15,.16,.15,8);
  ball(g,pants,.22,.53,.015,.15,.16,.15,8);
  ball(g,mats.shoe,-.23,.13,.09,.23,.13,.34,8);
  ball(g,mats.shoe,.23,.13,.09,.23,.13,.34,8);
  // Torso, hoodie hood and collar.
  const torso=ball(g,shirt,0,1.38,0,.43,.56,.27,9);
  torso.rotation.z=-.04;
  ball(g,hair,0,1.78,-.12,.27,.25,.22,8);
  cylinder(g,skin,0,1.91,0,.115,.12,.2,8);
  // Neck and expressive head.
  ball(g,skin,0,2.2,.015,.31,.39,.29,12);
  // Hair cap and fringe silhouette.
  ball(g,hair,0,2.48,-.015,.33,.2,.31,9);
  ball(g,hair,-.23,2.38,.12,.13,.2,.16,7);
  ball(g,hair,.19,2.39,.13,.14,.18,.16,7);
  ball(g,hair,-.08,2.31,.275,.12,.075,.055,7);
  // Ears, eyes, nose and subtle mouth.
  ball(g,skin,-.31,2.19,0,.065,.1,.075,8);
  ball(g,skin,.31,2.19,0,.065,.1,.075,8);
  ball(g,mats.eye,-.115,2.22,.285,.035,.045,.025,8);
  ball(g,mats.eye,.115,2.22,.285,.035,.045,.025,8);
  ball(g,skin,0,2.14,.32,.045,.065,.045,8);
  box(g,mats.red,0,2.04,.292,.09,.018,.025);
  // Arms with shoulder, elbow and hand joints.
  ball(g,shirt,-.39,1.65,0,.18,.2,.18,8);
  ball(g,shirt,.39,1.65,0,.18,.2,.18,8);
  capsule(g,shirt,[-.42,1.65,0],[-.62,1.27,.06],.105,8);
  capsule(g,shirt,[.42,1.65,0],[.62,1.27,.06],.105,8);
  ball(g,skin,-.62,1.23,.07,.105,.12,.105,8);
  ball(g,skin,.62,1.23,.07,.105,.12,.105,8);
  // Backpack straps make the student read clearly in silhouette.
  capsule(g,mats.deep,[-.29,1.77,-.23],[-.22,1.1,-.25],.045,6);
  capsule(g,mats.deep,[.29,1.77,-.23],[.22,1.1,-.25],.045,6);
  const backpack=ball(g,mats.blue,0,1.35,-.29,.34,.43,.16,8);
  backpack.rotation.z=-.04;
  return g;
}
let student,props=[],sceneIndex=0,playing=false,elapsed=0,last=performance.now(),audioCtx=null,muted=true;
const duration=170;
const scenes=[
 {start:0,end:35,eyebrow:'01 • WAKTU YANG TERUS MENGEJAR',title:'TREADMILL DI ATAS<br>JARUM JAM',sub:'Seolah setiap detik adalah tenggat baru.',caption:'“Satu tugas lagi. Satu malam lagi.”'},
 {start:35,end:65,eyebrow:'02 • SEMUA MEMINTA PERHATIAN',title:'TANGAN GURITA &<br>LAYAR TERBELAH',sub:'Kuliah, kerja, pesan, dan hiburan tak pernah berhenti.',caption:'“Kalau berhenti sebentar, semuanya tertinggal.”'},
 {start:65,end:100,eyebrow:'03 • TUBUH DALAM MODE PAKSA',title:'MODE<br>OVERCLOCK',sub:'Energi terasa ada, padahal cadangan makin tipis.',caption:'“Aku masih kuat.” Tubuhnya berkata lain.'},
 {start:100,end:130,eyebrow:'04 • SAAT KESADARAN TERPUTUS',title:'KEDIPAN<br>HITAM',sub:'Microsleep dapat muncul tanpa disadari.',caption:'“Cuma merem sebentar…”'},
 {start:130,end:170,eyebrow:'05 • TUBUH MENAGIH KEMBALI',title:'UTANG<br>BIOLOGIS',sub:'Istirahat bukan hadiah. Ia kebutuhan.',caption:'Produktivitas seharusnya tidak meminta kita mengorbankan kesehatan.'}
];
function setCopy(i){const s=scenes[i];document.querySelector('#chapter').textContent=String(i+1).padStart(2,'0')+' / 05';document.querySelector('#eyebrow').textContent=s.eyebrow;document.querySelector('#sceneTitle').innerHTML=s.title;document.querySelector('#sceneSubtitle').textContent=s.sub;document.querySelector('#caption').textContent=s.caption;document.querySelectorAll('.scene-item').forEach((b,j)=>b.classList.toggle('active',i===j));}
function buildScene(i){
 clear();props=[];ground(i===3?'#172538':'#18283b');
 const horizon=box(world,mats.deep,0,3,-9,24,7,.5);horizon.material=mats.navy;
 if(i===0){
   // Giant horizontal clock: the student literally runs across its face.
   const base=cylinder(world,mats.deep,0,.02,0,3.65,3.65,.34,64);
   const rimClock=cylinder(world,mats.gold,0,.20,0,3.48,3.48,.12,64);
   const face=cylinder(world,mats.blue,0,.28,0,3.34,3.34,.10,64);
   // Raised outer bezel and minute markings on the clock surface.
   const bezel=new THREE.Mesh(new THREE.TorusGeometry(3.48,.075,8,64),mats.gold);
   bezel.rotation.x=Math.PI/2;bezel.position.y=.29;world.add(bezel);
   for(let n=0;n<60;n++){
     const a=n*Math.PI/30,major=n%5===0;
     const mark=box(world,major?mats.white:mats.gold,Math.sin(a)*(major?2.98:3.08),.345,Math.cos(a)*(major?2.98:3.08),major?.11:.045,major?.035:.02,major?.34:.16,-a);
   }
   // Clock hands sweep beneath the runner's path.
   const minute=box(world,mats.white,0,.37,-.78,.09,.035,2.25);minute.rotation.y=.42;
   const second=box(world,mats.gold,.52,.39,.05,.055,.035,2.75);second.rotation.y=-1.18;
   const hub=cylinder(world,mats.gold,0,.41,0,.16,.16,.10,12);
   props.push({type:'hand',o:minute},{type:'secondHand',o:second});
   // Student is placed on top of the clock face, leaning into a running stride.
   student=makeStudent(world,0,.34,.15,.88);
   student.rotation.x=-.08;student.rotation.z=-.08;
   props.push({type:'runner',o:student});
   // Falling deadlines orbit the edge: books, laptop and bag-like props.
   const book=box(world,mats.red,-2.15,.8,1.55,.62,.16,.82,.25);
   const book2=box(world,mats.white,2.18,.75,-1.55,.65,.15,.82,-.3);
   const laptop=box(world,mats.deep,2.55,.85,.8,.8,.10,.58,.45);
   const bag=ball(world,mats.gold,-2.55,.75,-.85,.38,.42,.24,8);
   props.push({type:'deadline',o:book,phase:0},{type:'deadline',o:book2,phase:1},{type:'deadline',o:laptop,phase:2},{type:'deadline',o:bag,phase:3});
   props.push({type:'clock',o:face});
 }else if(i===1){
   student=makeStudent(world,0,.05,1,.9);
   box(world,mats.wood,0,.8,-.1,3.2,.18,1.5);box(world,mats.deep,0,1.55,-.45,1.7,1.25,.13);
   for(let j=0;j<5;j++){const g=group(world);g.position.set(-2.2+j*1.1,2.5-(j%2)*.4,-.2);box(g,mats.deep,0,0,0,.85,.9,.12);box(g,j%2?mats.red:mats.screen,0,0,.075,.68,.67,.035);props.push({type:'screen',o:g,phase:j});}
   for(let j=0;j<4;j++){const arm=box(world,mats.gold,-2+j*1.3,1.9,.8,.08,1.25,.08);arm.rotation.z=(j-1.5)*.27;props.push({type:'arm',o:arm,phase:j});}
   // Vanishing bed silhouette.
   box(world,mats.blue,-2.2,.5,-2,1.5,.25,2.4);box(world,mats.white,-2.2,.68,-2.8,1.3,.13,.6);
 }else if(i===2){
   student=makeStudent(world,-.6,.05,.4,1.1);
   box(world,mats.wood,0,.8,-.4,3.6,.18,1.6);box(world,mats.deep,0,1.6,-1,1.55,1.3,.16);
   box(world,mats.screen,0,1.6,-.89,1.28,1.02,.03);
   const battery=box(world,mats.red,.2,2.95,.5,.45,.12,.12);props.push({type:'battery',o:battery});
   for(let j=0;j<9;j++){let x=(Math.random()-.5)*5,y=.5+Math.random()*3,z=-1+Math.random()*2;let p=ico(world,mats.gold,x,y,z,.05);props.push({type:'spark',o:p,phase:Math.random()*6});}
   for(let j=0;j<3;j++){let c=line(world,mats.red,[-1.1+j*.8,2.7,.5],[-.5+j*.8,2.2,.5],.035);props.push({type:'cable',o:c,phase:j});}
   const sign=ico(world,mats.red,2.2,2.7,-.3,.4);props.push({type:'pulse',o:sign});
 }else if(i===3){
   // Stylized night road and approaching headlights.
   box(world,mats.deep,0,-.01,-1,7,.06,15);
   for(let j=-2;j<=2;j++){box(world,mats.gold,j*1.15,.02,-1,.045,.025,14);}
   for(let j=0;j<7;j++){box(world,mats.white,0,.03,-5+j*1.8,.12,.025,.75);}
   student=makeStudent(world,0,.05,3,.62);
   box(world,mats.deep,0,1.35,2,3,.08,1.2);
   const lights=group(world);lights.position.set(0,.8,-5);for(let s of [-1,1]){ico(lights,mats.gold,s*.7,0,0,.22);const beam=new THREE.Mesh(new THREE.ConeGeometry(.7,4,5),new THREE.MeshBasicMaterial({color:'#f3dcaa',transparent:true,opacity:.13,depthWrite:false}));beam.rotation.x=-Math.PI/2;beam.position.set(s*.7,-.15,-2);lights.add(beam);}props.push({type:'lights',o:lights});
   const blink=box(world,mats.deep,0,2.3,0,2.9,1.5,.2);props.push({type:'blink',o:blink});
 }else{
   student=makeStudent(world,0,.05,.8,1);
   box(world,mats.wood,0,.8,-.5,3.3,.18,1.7);box(world,mats.deep,0,1.7,-.9,1.4,1.4,.14);
   const mirror=box(world,mats.blue,0,1.8,-.78,1.2,1.2,.04);
   const receipt=box(world,mats.white,1.6,.5,.4,.75,2.9,.08);props.push({type:'receipt',o:receipt});
   for(let j=0;j<8;j++){let p=ico(world,j%2?mats.red:mats.blue,1.6+(Math.random()-.5)*.5,1.6-j*.3,.5,.045);props.push({type:'debt',o:p,phase:j});}
   const chain=group(world);for(let j=0;j<9;j++){let a=ico(chain,mats.gold,1.8+Math.sin(j)*.12,.3+j*.2,.8,.09);a.scale.set(1,.5,1);}
   props.push({type:'chain',o:chain});
   for(let j=0;j<3;j++){const bar=box(world,mats.red,-1.5+j*1.5,3.3,-1,.08,.08,.08);props.push({type:'heart',o:bar,phase:j});}
 }
}
function resize(){const w=player.clientWidth,h=player.clientHeight;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(player);resize();
function fmt(t){let s=Math.floor(t);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function sceneAt(t){return scenes.findIndex(s=>t>=s.start&&t<s.end)|| (t>=130?4:0);}
function update(dt){
 const idx=sceneAt(elapsed);if(idx!==sceneIndex){sceneIndex=idx;buildScene(idx);setCopy(idx);}
 const local=elapsed-scenes[idx].start;
 if(student){student.position.y=.05+Math.sin(elapsed*3.2)*.045;student.rotation.y=Math.sin(elapsed*.55)*.12;}
 props.forEach(p=>{
  if(p.type==='hand')p.o.rotation.y=.42+elapsed*.22;\n  if(p.type==='secondHand')p.o.rotation.y=-1.18-elapsed*.9;\n  if(p.type==='runner'){p.o.position.y=.34+Math.abs(Math.sin(elapsed*10))*.12;p.o.rotation.z=-.08+Math.sin(elapsed*10)*.035;}\n  if(p.type==='deadline'){p.o.position.y=.75+Math.sin(elapsed*3+p.phase)*.28;p.o.rotation.x=Math.sin(elapsed*2+p.phase)*.18;p.o.rotation.z+=Math.sin(elapsed*2+p.phase)*.002;}
  if(p.type==='float')p.o.position.y=.5+(p.phase%2)*.55+Math.sin(elapsed*1.7+p.phase)*.2;
  if(p.type==='screen')p.o.position.y=2.5-(p.phase%2)*.4+Math.sin(elapsed*2+p.phase)*.12;
  if(p.type==='arm')p.o.rotation.z=Math.sin(elapsed*2+p.phase)*.4;
  if(p.type==='spark'){p.o.material=mats.gold;p.o.scale.setScalar(.5+Math.abs(Math.sin(elapsed*9+p.phase))*1.8);}
  if(p.type==='pulse')p.o.scale.setScalar(.8+Math.sin(elapsed*7)*.35);
  if(p.type==='lights')p.o.position.z=-5+Math.sin(elapsed*1.4)*.3;
  if(p.type==='blink')p.o.visible=(local>8&&local<10.1);
  if(p.type==='receipt')p.o.scale.y=1+Math.min(1,local/40)*.65;
  if(p.type==='debt')p.o.position.y=1.6-p.phase*.3+Math.sin(elapsed*2+p.phase)*.04;
  if(p.type==='heart')p.o.scale.x=.08+Math.abs(Math.sin(elapsed*5+p.phase))*.15;
 });
 // Microsleep blackout beat: two short eyelid-like black intervals.
 let flash=document.querySelector('#flash');let black=(idx===3&&((local>8&&local<10)||(local>17&&local<18.2)));flash.style.opacity=black?1:0;flash.style.background='#02050b';
 const targetX=idx===0?Math.sin(elapsed*.3)*.35:idx===3?Math.sin(elapsed*.8)*.12:0;
 camera.position.x+=(targetX-camera.position.x)*Math.min(1,dt*2);
 if(idx===0){camera.position.set(5.6,8.4,10.5);camera.lookAt(0,.65,0);}\n else {camera.position.y=3.1+Math.sin(elapsed*.45)*.07;camera.lookAt(0,1.45,0);}
 document.querySelector('#time').textContent=fmt(elapsed);
 document.querySelector('#progress').style.width=(elapsed/duration*100)+'%';
}
function start(){playing=true;document.querySelector('#play').innerHTML='Ⅱ <span>Jeda</span>';document.querySelector('#startCover').classList.add('hidden');}
function pause(){playing=false;document.querySelector('#play').innerHTML='▶ <span>Putar</span>';}
function seekScene(i){elapsed=scenes[i].start;sceneIndex=-1;update(0);start();}
document.querySelector('#play').addEventListener('click',()=>playing?pause():start());
document.querySelector('#coverPlay').addEventListener('click',()=>{elapsed=0;sceneIndex=-1;update(0);start();});
document.querySelector('#restart').addEventListener('click',()=>{elapsed=0;sceneIndex=-1;update(0);document.querySelector('#startCover').classList.remove('hidden');pause();});
document.querySelector('#prev').addEventListener('click',()=>seekScene(Math.max(0,sceneIndex-1)));
document.querySelector('#next').addEventListener('click',()=>seekScene(Math.min(4,sceneIndex+1)));
document.querySelectorAll('.scene-item').forEach(b=>b.addEventListener('click',()=>seekScene(Number(b.dataset.scene))));
document.querySelector('#mute').addEventListener('click',()=>{muted=!muted;document.querySelector('#mute').textContent=muted?'♫':'♪';});
window.addEventListener('keydown',e=>{if(e.key==='ArrowRight')seekScene(Math.min(4,sceneIndex+1));if(e.key==='ArrowLeft')seekScene(Math.max(0,sceneIndex-1));if(e.key.toLowerCase()==='m')document.querySelector('#mute').click();if(e.code==='Space'){e.preventDefault();playing?pause():start();}});
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(playing){elapsed+=dt;if(elapsed>=duration){elapsed=duration;pause();document.querySelector('#centerMessage').style.opacity=1;document.querySelector('#centerMessage').innerHTML='TIDUR BUKAN<br>KELEMAHAN';}update(dt);}renderer.render(scene,camera);requestAnimationFrame(loop);}
buildScene(0);setCopy(0);requestAnimationFrame(loop);
