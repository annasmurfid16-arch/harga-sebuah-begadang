import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas = document.querySelector('#scene');
const player = document.querySelector('#player');
const renderer = new THREE.WebGLRenderer({canvas, antialias:true, alpha:false, powerPreference:'high-performance'});
let recordingVertical=false;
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
  // Roblox-inspired block avatar: square head, rectangular torso and hinged block limbs.
  const g=group(parent);g.position.set(x,y,z);g.scale.setScalar(scale);
  const limbMat=mats.hoodie, skin=mats.skin;
  // Backpack first so it sits behind the torso.
  box(g,mats.blue,0,1.30,-.34,.52,.62,.24);
  box(g,mats.deep,-.22,1.32,-.49,.09,.58,.08);
  box(g,mats.deep,.22,1.32,-.49,.09,.58,.08);
  // Legs pivot from hips; blocky shoes give the classic avatar silhouette.
  const leftLeg=group(g);leftLeg.position.set(-.19,.86,0);
  box(leftLeg,mats.pants,0,-.31,0,.27,.62,.29);
  box(leftLeg,mats.shoe,0,-.68,.09,.34,.20,.46);
  const rightLeg=group(g);rightLeg.position.set(.19,.86,0);
  box(rightLeg,mats.pants,0,-.31,0,.27,.62,.29);
  box(rightLeg,mats.shoe,0,-.68,.09,.34,.20,.46);
  // Torso, hoodie pocket, drawstrings and neck.
  box(g,limbMat,0,1.36,0,.78,.78,.40);
  box(g,mats.red,0,1.16,.211,.40,.20,.025);
  box(g,mats.white,-.09,1.57,.215,.025,.20,.025);
  box(g,mats.white,.09,1.57,.215,.025,.20,.025);
  box(g,skin,0,1.83,0,.22,.20,.22);
  // Arms are separate pivot groups for visible running swings.
  const leftArm=group(g);leftArm.position.set(-.49,1.66,0);
  box(leftArm,limbMat,0,-.28,0,.25,.62,.28);
  box(leftArm,skin,0,-.64,.015,.25,.16,.27);
  const rightArm=group(g);rightArm.position.set(.49,1.66,0);
  box(rightArm,limbMat,0,-.28,0,.25,.62,.28);
  box(rightArm,skin,0,-.64,.015,.25,.16,.27);
  // Square, slightly softened-looking head with hair and a readable face.
  const head=group(g);head.position.set(0,1.83,0);
  box(head,skin,0,.39,.015,.66,.66,.58);
  box(head,mats.hair,0,.74,-.005,.69,.18,.61);
  box(head,mats.hair,-.25,.65,.18,.18,.18,.24);
  box(head,mats.hair,.22,.65,.18,.20,.18,.24);
  box(head,mats.eye,-.14,.42,.312,.075,.085,.035);
  box(head,mats.eye,.14,.42,.312,.075,.085,.035);
  box(head,mats.skin,0,.30,.32,.10,.07,.045);
  box(head,mats.deep,0,.19,.312,.18,.025,.025);
  // Hoodie hood visible behind the head.
  box(g,mats.deep,0,1.92,-.22,.48,.34,.12);
  g.userData={leftArm,rightArm,leftLeg,rightLeg,head};
  return g;
}
let student,props=[],sceneIndex=0,playing=false,elapsed=0,last=performance.now(),audioCtx=null,muted=true;
const duration=170;
let videoRecorder=null,videoChunks=[];
const scenes=[
 {start:0,end:35,eyebrow:'01 • WAKTU YANG TERUS MENGEJAR',title:'TREADMILL DI ATAS<br>JARUM JAM',sub:'Seolah setiap detik adalah tenggat baru.',caption:'“Satu tugas lagi. Satu malam lagi.”'},
 {start:35,end:65,eyebrow:'02 • SEMUA MEMINTA PERHATIAN',title:'TANGAN GURITA &<br>LAYAR TERBELAH',sub:'Kuliah, kerja, pesan, dan hiburan tak pernah berhenti.',caption:'“Kalau berhenti sebentar, semuanya tertinggal.”'},
 {start:65,end:100,eyebrow:'03 • TUBUH DALAM MODE PAKSA',title:'MODE<br>OVERCLOCK',sub:'Energi terasa ada, padahal cadangan makin tipis.',caption:'“Aku masih kuat.” Tubuhnya berkata lain.'},
 {start:100,end:130,eyebrow:'04 • SAAT KESADARAN TERPUTUS',title:'KEDIPAN<br>HITAM',sub:'Microsleep dapat muncul tanpa disadari.',caption:'“Cuma merem sebentar…”'},
 {start:130,end:158,eyebrow:'05 • TUBUH MENAGIH KEMBALI',title:'UTANG<br>BIOLOGIS',sub:'Istirahat bukan hadiah. Ia kebutuhan.',caption:'Produktivitas seharusnya tidak meminta kita mengorbankan kesehatan.'},
 {start:158,end:170,eyebrow:'06 • DATA GANGGUAN TIDUR',title:'SIAPA YANG<br>LEBIH TERDAMPAK?',sub:'Survei daring terhadap 1.212 responden di Indonesia.',caption:'49,6% perempuan dan 54,9% laki-laki melaporkan sulit tidur atau sering mengalami gangguan tidur.'}
];
function setCopy(i){const s=scenes[i];document.querySelector('#chapter').textContent=String(i+1).padStart(2,'0')+' / 06';document.querySelector('#eyebrow').textContent=s.eyebrow;document.querySelector('#sceneTitle').innerHTML=s.title;document.querySelector('#sceneSubtitle').textContent=s.sub;document.querySelector('#caption').textContent=s.caption;document.querySelectorAll('.scene-item').forEach((b,j)=>b.classList.toggle('active',i===j));}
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
     box(world,major?mats.white:mats.gold,Math.sin(a)*(major?2.98:3.08),.345,Math.cos(a)*(major?2.98:3.08),major?.11:.045,major?.035:.02,major?.34:.16,-a);
   }
   // Large readable numerals make the prop unmistakably a clock face.
   for(let n=1;n<=12;n++){
     const a=n*Math.PI/6, x=Math.sin(a)*2.55, z=Math.cos(a)*2.55;
     const canvas=document.createElement('canvas');canvas.width=128;canvas.height=128;
     const ctx=canvas.getContext('2d');ctx.clearRect(0,0,128,128);
     ctx.fillStyle='#f4e6c8';ctx.font='bold 76px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(n),64,66);
     const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
     const numeral=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshBasicMaterial({map:tex,transparent:true,side:THREE.DoubleSide,depthWrite:false}));
     numeral.position.set(x,.39,z);numeral.rotation.x=-Math.PI/2;world.add(numeral);
   }
   // Both clock hands share the exact center pivot; minute hand is longer.
   const handPivot=group(world);handPivot.position.set(0,.385,0);
   const hourHand=box(handPivot,mats.white,0,.018,-.48,.13,.045,.98);
   const minuteHand=box(handPivot,mats.gold,0,.045,-.91,.075,.035,1.82);
   props.push({type:'clockHands',o:handPivot});
   const hub=cylinder(world,mats.gold,0,.445,0,.17,.17,.12,16);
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
   // Multitasking: the student sits facing a main monitor while extra octopus arms reach devices.
   student=makeStudent(world,0,.05,-.75,.88);
   student.rotation.y=0;
   // Desk and workstation placed directly in front of the student's face.
   box(world,mats.wood,0,.92,1.05,3.8,.20,1.45);
   // Monitor faces the student (-Z); camera sees only its rear casing (+Z).
   box(world,mats.deep,0,1.72,.55,1.72,1.22,.16);
   box(world,mats.screen,0,1.72,.445,1.48,.91,.025);
   box(world,mats.blue,0,1.72,.646,1.58,1.08,.055);
   box(world,mats.deep,0,1.12,.55,.18,.30,.18);
   box(world,mats.deep,0,1.045,.55,1.05,.045,.42);
   // Rear ventilation slots and a small maker badge establish the back view.
   for(let k=0;k<7;k++)box(world,mats.blue,-.48+k*.16,1.93,.678,.075,.018,.012);
   box(world,mats.gold,0,1.48,.678,.12,.07,.015);
   // Laptop, phone, books and a ringing notification device show competing tasks.
   const laptop=group(world);laptop.position.set(-1.18,1.04,1.12);
   box(laptop,mats.deep,0,.42,0,.72,.76,.09);box(laptop,mats.screen,0,.42,-.052,.62,.62,.025);box(laptop,mats.blue,0,.42,.058,.66,.68,.025);
   box(laptop,mats.white,0,.025,.18,.82,.045,.42);
   const phone=box(world,mats.deep,1.22,1.12,1.18,.32,.055,.58,.18);
   box(world,mats.red,1.22,1.152,1.18,.24,.012,.43,.18);
   box(world,mats.white,-1.45,1.08,.18,.62,.12,.78,-.16);
   box(world,mats.red,-1.45,1.15,.18,.62,.025,.78,-.16);
   // Four busy tentacle arms each visibly hold a different task object.
   const tentacleMat=mats.gold;
   for(let j=0;j<4;j++){
     const side=j%2===0?-1:1, row=Math.floor(j/2);
     const root=group(world);root.position.set(side*.38,1.55-row*.22,-.95);
     const reachX=side*(1.05+row*.48), reachY=.35+(j%3)*.38, reachZ=1.8+row*.22;
     const points=[
       new THREE.Vector3(0,0,0),
       new THREE.Vector3(side*.35,.55+row*.12,.25),
       new THREE.Vector3(side*.72,.72-row*.12,.72),
       new THREE.Vector3(reachX,reachY,reachZ)
     ];
     const curve=new THREE.CatmullRomCurve3(points);
     const tube=new THREE.Mesh(new THREE.TubeGeometry(curve,28,.085,8,false),tentacleMat);
     tube.castShadow=true;root.add(tube);
     box(root,mats.skin,reachX,reachY,reachZ,.24,.16,.22);
     for(let f=0;f<3;f++)box(root,mats.skin,reachX+(f-1)*.10,reachY-.13,reachZ+.03,.055,.18,.07);
     // Props are attached to the palms so the multitasking reads instantly.
     if(j===0){
       box(root,mats.white,reachX,reachY+.23,reachZ+.08,.42,.52,.055);
       box(root,mats.red,reachX,reachY+.23,reachZ+.115,.32,.40,.012);
     }else if(j===1){
       box(root,mats.deep,reachX,reachY+.16,reachZ+.10,.23,.40,.045);
       box(root,mats.screen,reachX,reachY+.16,reachZ+.13,.18,.31,.012);
     }else if(j===2){
       cylinder(root,mats.gold,reachX,reachY+.22,reachZ+.08,.12,.14,.32,10);
       box(root,mats.white,reachX+.17,reachY+.23,reachZ+.08,.12,.12,.08);
     }else{
       box(root,mats.blue,reachX,reachY+.18,reachZ+.08,.42,.30,.12);
       box(root,mats.white,reachX,reachY+.35,reachZ+.15,.30,.025,.02);
     }
     props.push({type:'tentacle',o:root,phase:j});
   }
   props.push({type:'notification',o:phone,phase:0});
   props.push({type:'screen',o:laptop,phase:1});
   // A dim bed in the background contrasts with the work that keeps the student awake.
   box(world,mats.blue,-2.15,.35,-2.7,1.45,.22,2.25);
   box(world,mats.white,-2.15,.49,-3.35,1.25,.12,.62);
 }else if(i===2){
   // Student seen from behind, seated at a desk and typing furiously at a bright monitor.
   student=makeStudent(world,0,.02,1.65,1.02);
   student.rotation.y=Math.PI;
   const u=student.userData;
   // Chair and seat: hips settle into the chair, knees bent under the desk.
   const chair=group(world);chair.position.set(0,0,.85);
   box(chair,mats.deep,0,1.08,0,.82,.95,.20);
   box(chair,mats.blue,0,.58,.12,.92,.16,.82);
   cylinder(chair,mats.deep,0,.22,.12,.10,.10,.56,12);
   for(let k=0;k<5;k++){const a=k*Math.PI*2/5;line(chair,mats.deep,[0,.06,.12],[Math.cos(a)*.48,.04,.12+Math.sin(a)*.48],.055);}
   if(u.leftLeg)u.leftLeg.rotation.x=-1.08;
   if(u.rightLeg)u.rightLeg.rotation.x=-1.08;
   if(u.leftArm)u.leftArm.rotation.x=-1.02;
   if(u.rightArm)u.rightArm.rotation.x=-1.02;
   // Large desk and monitor directly in front of the avatar (negative Z).
   box(world,mats.wood,0,1.02,-.05,4.2,.18,1.72);
   box(world,mats.deep,0,.48,-.05,3.85,.88,1.48);
   // Monitor faces the student; camera sees the back of the monitor above the desk.
   box(world,mats.deep,0,2.02,-.92,1.82,1.22,.16);
   box(world,mats.blue,0,2.02,-.815,1.66,1.06,.035);
   box(world,mats.screen,0,2.02,-.785,1.52,.91,.025);
   // Screen glow and a small progress dashboard.
   box(world,mats.white,0,2.02,-.765,1.34,.73,.012);
   for(let k=0;k<5;k++)box(world,k%2?mats.blue:mats.red,-.43+k*.20,2.0,-.75,.12,.035,.012);
   box(world,mats.deep,0,1.34,-.91,.16,.42,.16);
   box(world,mats.deep,0,1.14,-.91,.82,.08,.48);
   // Keyboard and mouse where both hands reach.
   const keyboard=box(world,mats.deep,0,1.125,.52,1.18,.055,.42);
   for(let k=0;k<5;k++)for(let n=0;n<12;n++)box(world,mats.white,-.51+n*.093,1.158,.36+k*.075,.065,.012,.045);
   ball(world,mats.deep,.88,1.14,.52,.11,.075,.13,10);
   // A mountain of assignments: books, folders, loose paper stacks and binders.
   const paperStacks=[[-1.55,1.20,-.02],[-1.95,1.36,-.16],[1.55,1.19,-.08],[1.92,1.38,-.18],[-1.35,1.52,-.12],[1.36,1.55,-.16]];
   paperStacks.forEach((p,j)=>{
     const [x,y,z]=p;
     for(let n=0;n<4+(j%3);n++)box(world,n%2?mats.white:mats.screen,x,y+n*.035,z,.72,.025,.55,(j%2)*.06);
     box(world,j%2?mats.blue:mats.red,x,y+.18,z-.22,.76,.045,.58,(j%2)*.06);
     for(let n=0;n<3;n++)box(world,mats.white,x+(n-1)*.12,y+.215,z-.22,.09,.012,.02);
   });
   // Extra loose pages, open notebook and a desk lamp make the workload unmistakable.
   for(let j=0;j<7;j++)box(world,mats.white,-.35+j*.11,1.17,.48,.42,.018,.30,(j-3)*.025);
   box(world,mats.white,.48,1.17,.43,.62,.025,.48,-.12);
   line(world,mats.deep,[1.62,1.12,-.38],[1.62,2.1,-.38],.055);
   line(world,mats.deep,[1.62,2.1,-.38],[1.28,2.25,-.38],.055);
   const lamp=ball(world,mats.glow,1.28,2.23,-.38,.24,.10,.18,12);
   const lampLight=new THREE.PointLight('#ffd99b',1.4,5);lampLight.position.set(1.28,2.25,-.38);world.add(lampLight);
   // Small desk clock reinforces the late-night rush.
   const clock=group(world);clock.position.set(-.05,1.28,.54);
   cylinder(clock,mats.blue,0,0,0,.22,.22,.07,20);
   line(clock,mats.deep,[0,0,.05],[0,.13,.05],.018);
   line(clock,mats.deep,[0,0,.05],[.10,-.04,.05],.018);
   props.push({type:'typing',o:student,phase:0},{type:'screenGlow',o:lamp,phase:0});
 }else if(i===3){
   // First-person driver POV: a winding mountain road at night, no visible avatar.
   scene.background=new THREE.Color('#030914');scene.fog=new THREE.Fog('#030914',9,34);
   // Moving exterior world creates the sensation that the car is advancing.
   const roadMotion=group(world);
   props.push({type:'roadMotion',o:roadMotion});
   // Mountain silhouettes frame the road.
   for(let s of [-1,1]){
     const ridge=group(roadMotion);ridge.position.set(s*7,0,-10);
     for(let j=0;j<9;j++){
       const h=2.8+(j%4)*1.15;
       const peak=new THREE.Mesh(new THREE.ConeGeometry(2.4,h,5),mats.deep);
       peak.position.set((j-4)*1.55,h*.48,-(j%3)*2.4);peak.castShadow=true;ridge.add(peak);
     }
   }
   // Road ribbon follows a clear right-hand bend in the distance.
   const roadCurve=new THREE.CatmullRomCurve3([
     new THREE.Vector3(0,.015,9),new THREE.Vector3(0,.015,3),
     new THREE.Vector3(.05,.015,-2),new THREE.Vector3(.55,.015,-7),
     new THREE.Vector3(2.0,.015,-12),new THREE.Vector3(4.8,.015,-18),
     new THREE.Vector3(8.2,.015,-24)
   ]);
   const roadPts=roadCurve.getPoints(100), roadVerts=[], roadIdx=[];
   for(let n=0;n<roadPts.length;n++){
     const p=roadPts[n], tangent=roadCurve.getTangent(n/100);
     const side=new THREE.Vector3(-tangent.z,0,tangent.x).normalize();
     roadVerts.push(p.x-side.x*3.2,p.y,p.z-side.z*3.2,p.x+side.x*3.2,p.y,p.z+side.z*3.2);
     if(n<roadPts.length-1){const a=n*2;roadIdx.push(a,a+1,a+2,a+1,a+3,a+2);}
   }
   const roadGeo=new THREE.BufferGeometry();roadGeo.setAttribute('position',new THREE.Float32BufferAttribute(roadVerts,3));roadGeo.setIndex(roadIdx);roadGeo.computeVertexNormals();
   const asphalt=new THREE.Mesh(roadGeo,new THREE.MeshStandardMaterial({color:'#202a36',roughness:1,side:THREE.DoubleSide}));asphalt.receiveShadow=true;roadMotion.add(asphalt);
   // Center dashes and reflective edge lines follow the same bend.
   for(let n=0;n<34;n++){
     const t=n/34,p=roadCurve.getPoint(t),tan=roadCurve.getTangent(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
     if(n%2===0){const dash=box(roadMotion,mats.white,p.x,.045,p.z,.10,.025,.72);dash.rotation.y=Math.atan2(tan.x,tan.z);}
     for(let s of [-1,1]){
       const edge=box(roadMotion,mats.gold,p.x+side.x*s*2.95,.04,p.z+side.z*s*2.95,.055,.025,.42);
       edge.rotation.y=Math.atan2(tan.x,tan.z);
     }
   }
   // Guardrail on the outside of the bend, with regularly spaced posts.
   for(let n=0;n<19;n++){
     const t=.12+n*.027,p=roadCurve.getPoint(t),tan=roadCurve.getTangent(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
     const x=p.x+side.x*3.75,z=p.z+side.z*3.75;
     box(roadMotion,mats.blue,x,.48,z,.12,.95,.14);
     const rail=box(roadMotion,mats.white,x,.86,z,.16,.13,1.15);rail.rotation.y=Math.atan2(tan.x,tan.z);
   }
   // Sparse dark pines on the mountain shoulder.
   for(let n=0;n<22;n++){
     const t=(n%11)/12+.08,p=roadCurve.getPoint(t),s=n<11?-1:1;
     const tan=roadCurve.getTangent(t),side=new THREE.Vector3(-tan.z,0,tan.x).normalize();
     const x=p.x+side.x*s*(5.0+(n%3)*.8),z=p.z+side.z*s*(5.0+(n%3)*.8);
     const trunk=cylinder(roadMotion,mats.wood,x,.55,z,.12,.16,1.1,6);
     const crown=new THREE.Mesh(new THREE.ConeGeometry(.72,2.0,6),mats.green);crown.position.set(x,1.9,z);roadMotion.add(crown);
   }
   // Beyond the broken outer rail, the road drops into a deep mountain ravine.
   const ravine=new THREE.Mesh(new THREE.PlaneGeometry(34,42),new THREE.MeshStandardMaterial({color:'#02050b',roughness:1,side:THREE.DoubleSide}));
   ravine.rotation.x=-Math.PI/2;ravine.position.set(10,-2.8,-13);roadMotion.add(ravine);
   for(let n=0;n<12;n++){
     const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.7+(n%3)*.35,0),mats.deep);
     rock.position.set(7.2+(n%4)*1.5,-1.5-(n%3)*.55,-8-Math.floor(n/4)*4);
     rock.rotation.set(n*.3,n*.6,n*.2);roadMotion.add(rock);
   }
   // Dashboard fills the bottom foreground; dim instruments glow toward the driver.
   const dash=box(world,mats.deep,0,.52,5.9,5.8,.62,1.15);
   const dashTop=box(world,mats.navy,0,.84,5.55,5.9,.16,.72);
   const instrument=group(world);instrument.position.set(0,.94,5.12);
   for(let s of [-1,1]){
     const gauge=new THREE.Mesh(new THREE.CircleGeometry(.28,32),new THREE.MeshBasicMaterial({color:'#173a48'}));gauge.position.set(s*.82,0,0.01);instrument.add(gauge);
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.29,.025,6,32),new THREE.MeshBasicMaterial({color:'#68c6d4'}));ring.position.set(s*.82,0,.025);instrument.add(ring);
     const needle=box(instrument,mats.gold,s*.82,.08,.055,.018,.18,.018);needle.rotation.z=s*.22;
   }
   const console=box(world,mats.blue,0,.67,5.0,.72,.34,.16);
   for(let n=0;n<3;n++){const led=new THREE.Mesh(new THREE.CircleGeometry(.045,12),new THREE.MeshBasicMaterial({color:n===1?'#f4b65c':'#54c6ce'}));led.position.set((n-1)*.18,.72,4.905);world.add(led);}
   // Steering wheel ring and central hub face the driver/camera.
   const wheel=group(world);wheel.position.set(0,1.17,4.72);
   const wheelRing=new THREE.Mesh(new THREE.TorusGeometry(.83,.105,10,64),new THREE.MeshStandardMaterial({color:'#111923',roughness:.45,metalness:.25}));wheel.add(wheelRing);
   const hub=box(wheel,mats.deep,0,0,.02,.43,.35,.18);
   for(let s of [-1,1]){const spoke=box(wheel,mats.blue,s*.27,-.03,.01,.48,.085,.10);spoke.rotation.z=s*.34;}
   const wheelLogo=ico(wheel,mats.gold,0,0,.13,.09);
   // Both blocky hands visibly grip the wheel at roughly 10 and 2 o'clock.
   const hands=group(wheel);
   for(let s of [-1,1]){
     const hand=group(hands);hand.position.set(s*.59,.48,.04);hand.rotation.z=-s*.38;
     box(hand,mats.skin,0,0,0,.23,.34,.19);
     box(hand,mats.skin,0,-.17,.035,.22,.13,.20);
   }
   props.push({type:'steering',o:wheel},{type:'dashboard',o:instrument});
   // Dua lampu depan terlihat menyala, dengan sorot cahaya panjang ke jalan.
   const headlampMat=new THREE.MeshStandardMaterial({color:'#fff0c2',emissive:'#ffd879',emissiveIntensity:3.2,roughness:.25});
   const headlampGlass=new THREE.MeshBasicMaterial({color:'#fff0c2'});
   const headlampGlows=[];
   for(let s of [-1,1]){
     const housing=box(world,mats.deep,s*1.38,.48,4.25,.72,.20,.42);
     const lens=ball(world,headlampGlass,s*1.38,.52,4.02,.25,.075,.045,16);
     const glow=new THREE.PointLight('#ffdf9a',3.5,12);glow.position.set(s*1.38,.56,3.9);world.add(glow);
     headlampGlows.push(glow);
     // Translucent volumetric-style beam widens toward the road ahead.
     const beam=new THREE.Mesh(new THREE.ConeGeometry(3.25,16,24,1,true),new THREE.MeshBasicMaterial({color:'#ffe8b8',transparent:true,opacity:.085,side:THREE.DoubleSide,depthWrite:false}));
     beam.position.set(s*1.05,.28,-3.8);beam.rotation.x=-Math.PI/2;world.add(beam);
     const beamCore=new THREE.Mesh(new THREE.ConeGeometry(1.65,13,20,1,true),new THREE.MeshBasicMaterial({color:'#fff0ca',transparent:true,opacity:.055,side:THREE.DoubleSide,depthWrite:false}));
     beamCore.position.set(s*1.05,.30,-2.4);beamCore.rotation.x=-Math.PI/2;world.add(beamCore);
   }
   props.push({type:'headlights',o:group(world),lights:headlampGlows});
   // Angin malam: garis-garis tipis melesat melewati sisi windshield saat mobil melaju.
   const windMat=new THREE.MeshBasicMaterial({color:'#a8c9dc',transparent:true,opacity:.42});
   const wind=group(world);
   for(let n=0;n<38;n++){
     const streak=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.55+(n%4)*.22),windMat);
     streak.position.set((Math.random()-.5)*13,.65+Math.random()*4,-18+Math.random()*23);
     streak.rotation.y=(Math.random()-.5)*.28;wind.add(streak);
   }
   props.push({type:'wind',o:wind});
   // Headlight cones cast warm pools onto the road ahead.
   for(let s of [-1,1]){
     const spot=new THREE.SpotLight('#ffe2a8',34,25,Math.PI/7,.55,1.4);
     spot.position.set(s*.78,.75,5.35);spot.target.position.set(1.0,-.1,-9);world.add(spot,spot.target);
     const beam=new THREE.Mesh(new THREE.ConeGeometry(2.0,12,16),new THREE.MeshBasicMaterial({color:'#ffe8b6',transparent:true,opacity:.045,depthWrite:false}));
     beam.position.set(1.0,.42,-2.0);beam.rotation.x=-Math.PI/2;world.add(beam);
   }
   const headGlow=new THREE.PointLight('#f5dca7',2.0,13);headGlow.position.set(0,1.1,3.6);world.add(headGlow);
   const blink=box(world,mats.deep,0,1.65,0,7.5,3.5,.15);blink.material=new THREE.MeshBasicMaterial({color:'#02040a',transparent:true,opacity:1});blink.visible=false;props.push({type:'blink',o:blink});
   props.push({type:'roadCamera',o:wheel});
 }else if(i===4){
   // Biological debt: tight restraints bind the avatar itself; nothing trails outside the frame.
   student=makeStudent(world,0,.05,.9,1);
   // Turn the avatar fully away from the viewer so its attention is on the computer.
   student.rotation.y=Math.PI;
   // A workstation sits directly in front of the avatar, with the screen facing the avatar.
   box(world,mats.wood,0,1.02,-.48,3.25,.16,1.45);
   box(world,mats.deep,0,1.72,-1.12,1.62,1.12,.15);
   box(world,mats.blue,0,1.72,-1.025,1.48,.98,.035);
   box(world,mats.screen,0,1.72,-.995,1.34,.82,.018);
   box(world,mats.white,0,1.72,-.978,1.18,.68,.012);
   for(let k=0;k<5;k++)box(world,k%2?mats.blue:mats.red,-.43+k*.21,1.72,-.96,.13,.035,.012);
   box(world,mats.deep,0,1.22,-1.12,.16,.38,.16);
   box(world,mats.deep,0,1.08,-1.12,.72,.07,.40);
   // Keyboard and mouse sit between the avatar's hands and the monitor.
   box(world,mats.deep,0,1.12,-.32,1.02,.045,.34);
   for(let k=0;k<4;k++)for(let n=0;n<10;n++)box(world,mats.white,-.43+n*.095,1.146,-.43+k*.075,.065,.012,.04);
   ball(world,mats.deep,.72,1.14,-.32,.09,.06,.11,10);
   const silver=mat('silver','#c4ced9',.24,.92);
   const darkSilver=mat('darkSilver','#718094',.3,.86);
   const restraint=group(student);
   const linkGeo=new THREE.TorusGeometry(.105,.034,8,12);
   const addLoop=(rx,rz,y,phase=0)=>{
     const count=34,pts=[];
     for(let j=0;j<count;j++){
       const a=j/count*Math.PI*2;
       pts.push(new THREE.Vector3(Math.cos(a)*rx,y+Math.sin(a*2+phase)*.025,Math.sin(a)*rz));
     }
     pts.forEach((p,j)=>{
       const link=new THREE.Mesh(linkGeo,j%2?silver:darkSilver);
       link.position.copy(p);
       const tangent=pts[(j+1)%count].clone().sub(pts[(j+count-1)%count]).normalize();
       link.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tangent);
       link.rotateOnAxis(new THREE.Vector3(0,0,1),j%2?Math.PI/2:0);
       link.castShadow=true;restraint.add(link);
     });
   };
   // Two tight rings wrap around chest and waist, hugging the avatar's silhouette.
   addLoop(.48,.285,1.48,0);
   addLoop(.49,.29,1.12,.4);
   // Cross restraints pin the torso from shoulder to opposite waist.
   const addStrap=(a,b)=>{
     const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),delta=B.clone().sub(A);
     const steps=15;
     for(let j=0;j<steps;j++){
       const t=(j+.5)/steps;
       const link=new THREE.Mesh(linkGeo,j%2?silver:darkSilver);
       link.position.copy(A.clone().lerp(B,t));
       link.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),delta.clone().normalize());
       link.rotateOnAxis(new THREE.Vector3(0,0,1),j%2?Math.PI/2:0);
       restraint.add(link);
     }
   };
   addStrap([-.34,1.72,.24],[.34,1.02,.25]);
   addStrap([.34,1.72,.24],[-.34,1.02,.25]);
   // Wrist and ankle shackles make the restraint read as a full-body binding.
   const cuff=(x,y,z,rx,rz)=>{
     const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.045,8,18),silver);
     ring.position.set(x,y,z);ring.scale.set(rx/.13,1,rz/.13);restraint.add(ring);
   };
   cuff(-.49,1.08,.02,.14,.13);cuff(.49,1.08,.02,.14,.13);
   cuff(-.19,.82,.02,.13,.12);cuff(.19,.82,.02,.13,.12);
   // A compact central padlock anchors the chains to the avatar's chest.
   box(restraint,darkSilver,0,1.39,.315,.24,.25,.09);
   const lockLoop=new THREE.Mesh(new THREE.TorusGeometry(.075,.025,8,16),silver);
   lockLoop.position.set(0,1.53,.33);restraint.add(lockLoop);
   box(restraint,mats.gold,0,1.38,.367,.045,.065,.018);
   // Six small health-risk emblems sit directly on the restraints, close to the body.
   const tag=(x,y,z,color)=>{
     const plate=box(restraint,darkSilver,x,y,z,.22,.19,.055);
     const rim=new THREE.Mesh(new THREE.TorusGeometry(.095,.018,6,14),silver);
     rim.position.set(x,y,z+.035);restraint.add(rim);
     return plate;
   };
   // Heart / stroke.
   tag(-.30,1.58,.305);ball(restraint,mats.red,-.30,1.59,.35,.065,.075,.035,10);
   // High blood pressure.
   tag(.30,1.58,.305);box(restraint,mats.screen,.30,1.60,.35,.10,.07,.025);
   // Type 2 diabetes.
   tag(-.30,1.30,.32);ico(restraint,mats.red,-.30,1.31,.36,.075);
   // Obesity / metabolism.
   tag(.30,1.30,.32);box(restraint,mats.blue,.30,1.31,.36,.12,.045,.025);
   // Depression and anxiety.
   tag(-.30,1.03,.29);ball(restraint,mats.deep,-.30,1.04,.33,.07,.07,.035,10);
   // Lowered immunity.
   tag(.30,1.03,.29);ico(restraint,mats.blue,.30,1.04,.34,.08);
   // Chain extends behind the avatar to a compact, heavy biological-debt weight.
   const trailing=group(world);
   const chainPath=[];
   for(let j=0;j<25;j++){
     const t=j/24;
     chainPath.push(new THREE.Vector3(.02+Math.sin(t*4)*.12,.82-t*.68,.48+t*2.25));
   }
   const trailGeo=new THREE.TorusGeometry(.105,.034,8,12);
   chainPath.forEach((p,j)=>{
     const link=new THREE.Mesh(trailGeo,j%2?silver:darkSilver);
     link.position.copy(p);
     const tangent=chainPath[Math.min(j+1,24)].clone().sub(chainPath[Math.max(0,j-1)]).normalize();
     link.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),tangent);
     link.rotateOnAxis(new THREE.Vector3(0,0,1),j%2?Math.PI/2:0);
     link.castShadow=true;trailing.add(link);
   });
   box(trailing,darkSilver,.02,.12,2.82,.95,.48,.78);
   const weightRim=new THREE.Mesh(new THREE.TorusGeometry(.25,.055,8,18),silver);
   weightRim.position.set(.02,.39,2.82);trailing.add(weightRim);
   box(trailing,silver,.02,.13,3.23,.48,.25,.055);
   ball(trailing,mats.red,-.13,.15,3.27,.10,.11,.035,10);
   box(trailing,mats.blue,.16,.15,3.27,.13,.13,.035);
   // Four extra biological-debt weights fan out behind the main load, each on its own short chain.
   const extraLoads=[[-1.12,.18,3.92],[-.38,.12,4.55],[.48,.12,4.55],[1.18,.18,3.92]];
   extraLoads.forEach(([x,y,z],n)=>{
     const start=new THREE.Vector3(.02,.12,3.20),end=new THREE.Vector3(x,y,z-.42),pts=[];
     for(let j=0;j<9;j++)pts.push(start.clone().lerp(end,j/8).add(new THREE.Vector3(0,-Math.sin(j/8*Math.PI)*.12,0)));
     pts.forEach((p,j)=>{
       if(j===8)return;
       const a=pts[j],b=pts[j+1],link=new THREE.Mesh(new THREE.TorusGeometry(.075,.024,7,10),j%2?silver:darkSilver);
       link.position.copy(a.clone().add(b).multiplyScalar(.5));
       link.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),b.clone().sub(a).normalize());
       link.rotateOnAxis(new THREE.Vector3(0,0,1),j%2?Math.PI/2:0);trailing.add(link);
     });
     box(trailing,darkSilver,x,y,z,.62,.42,.60,n%2?-.12:.12);
     box(trailing,silver,x,y+.03,z+.31,.34,.22,.035);
     ball(trailing,n%2?mats.blue:mats.red,x-.09,y+.04,z+.34,.075,.075,.035,10);
     box(trailing,mats.gold,x+.10,y+.04,z+.34,.09,.045,.025);
   });
   props.push({type:'restraint',o:restraint},{type:'trailingChain',o:trailing});
 }else{
   // Scene 6: two block avatars stand on their respective bars in a clean 3D comparison chart.
   ground('#17223a');
   const floor=box(world,mats.deep,0,-.12,-.2,8,.18,3.8);
   const axisMat=new THREE.MeshStandardMaterial({color:'#dce5f4',roughness:.6});
   box(world,axisMat,0,.02,-.45,5.4,.045,.07);
   const addText=(text,x,y,z,size,color)=>{
     const cv=document.createElement('canvas');cv.width=1024;cv.height=180;
     const ctx=cv.getContext('2d');ctx.clearRect(0,0,1024,180);
     const fontSize=text.length>30?38:(text.length>12?62:112);
     ctx.font='900 '+fontSize+'px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=color;
     ctx.fillText(text,512,92,990);
     const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
     const mesh=new THREE.Mesh(new THREE.PlaneGeometry(size,size*.18),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:THREE.DoubleSide}));
     mesh.position.set(x,y,z);world.add(mesh);
   };
   const addPill=(text,x,z,color)=>{
     box(world,color,x,.16,z,1.62,.34,.10);
     addText(text,x,.17,z+.061,1.42,'#17223a');
   };
   const bars=[{x:-1.35,h:1.92,color:mats.red,pct:'49,6%',label:'PEREMPUAN'},{x:1.35,h:2.13,color:mats.blue,pct:'54,9%',label:'LAKI-LAKI'}];
   bars.forEach((b,j)=>{
     box(world,b.color,b.x,b.h/2,-.35,1.55,b.h,.92);
     // A slim highlight edge gives each bar a polished infographic finish.
     box(world,j===0?mats.white:mats.screen,b.x-.70,b.h/2,-.35,.045,b.h,.94);
     addPill(b.label,b.x,.38,j===0?mats.white:mats.white);
     addText(b.pct,b.x,b.h+3.05,.75,1.48,j===0?'#f39bb8':'#83b5f2');
     const avatar=makeStudent(world,b.x,b.h,.15,.78);
     avatar.rotation.y=0;
     if(j===0){
       // Long-haired feminine avatar: flowing hair falls behind the shoulders and down both sides.
       const longHair=mat('longHair','#182238',.94);
       box(avatar,longHair,0,2.12,-.285,.68,1.12,.24);
       box(avatar,longHair,-.31,2.02,.015,.16,1.05,.30,.06);
       box(avatar,longHair,.31,2.02,.015,.16,1.05,.30,-.06);
       box(avatar,longHair,0,2.52,-.015,.72,.20,.61);
       // Small pink hairband and a soft pink clothing accent distinguish her silhouette.
       box(avatar,mats.red,0,2.47,.285,.52,.055,.025);
       box(avatar,mats.red,0,1.55,.22,.42,.12,.035);
     }else{
       box(avatar,mats.blue,0,1.58,.23,.44,.12,.035);
     }
     props.push({type:'chartAvatar',o:avatar,phase:j});
   });
   // Subtle chart grid and vertical axis keep the comparison legible without crowding the scene.
   for(let y=0;y<=3;y++)box(world,mats.blue,0,.12+y*.72,-.92,5.2,.012,.018);
   box(world,axisMat,-2.75,1.35,-.92,.045,2.7,.045);
   // Source caption sits clearly below the bars, in front of the chart rather than across it.
   addText('SUMBER: KATADATA INSIGHT CENTER (KIC) • APRIL–MEI 2025',0,-.43,1.12,4.35,'#dce5f4');
 }
}
function resize(){const w=player.clientWidth,h=player.clientHeight;if(recordingVertical)renderer.setPixelRatio(1080/w);else renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();}
new ResizeObserver(resize).observe(player);resize();
function fmt(t){let s=Math.floor(t);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');}
function sceneAt(t){const found=scenes.findIndex(s=>t>=s.start&&t<s.end);return found>=0?found:(t>=158?5:0);}
function update(dt){
 const idx=sceneAt(elapsed);if(idx!==sceneIndex){sceneIndex=idx;buildScene(idx);setCopy(idx);}
 const local=elapsed-scenes[idx].start;
 if(student){
   student.position.y=(idx===0?.34:.05)+ (idx===5?0:Math.sin(elapsed*3.2)*.035);
   student.rotation.y=idx===2||idx===4?Math.PI:(idx===5?0:Math.sin(elapsed*.55)*.10);
   const gait=idx===0?Math.sin(elapsed*10):Math.sin(elapsed*2.2);
   const swing=idx===0?.72:.12;
   const u=student.userData;
   if(idx===2&&u.head){
     // Look left, then right, then return to the monitor and stay focused while typing.
     const phase=local%9;
     const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
     let glance=0;
     if(phase<1.5)glance=-.58*smooth(phase/1.5);
     else if(phase<3)glance=-.58+1.16*smooth((phase-1.5)/1.5);
     else if(phase<4.5)glance=.58*(1-smooth((phase-3)/1.5));
     u.head.rotation.y=glance;
   }else if(u.head)u.head.rotation.y=0;
   if(idx===5&&u.leftArm){u.leftArm.rotation.set(0,0,0);u.rightArm.rotation.set(0,0,0);u.leftLeg.rotation.set(0,0,0);u.rightLeg.rotation.set(0,0,0);}
   if((idx===2||idx===4)&&u.leftArm){
     // Both hands remain on the keyboard while the avatar repeatedly glances left and right.
     const typing=Math.sin(elapsed*(idx===4?18:23));
     u.leftArm.rotation.x=-1.02+typing*.10;
     u.rightArm.rotation.x=-1.02-typing*.10;
     u.leftArm.rotation.z=-.10+Math.sin(elapsed*17)*.035;
     u.rightArm.rotation.z=.10+Math.sin(elapsed*17+1)*.035;
     student.rotation.x=idx===4?.025:.045+Math.sin(elapsed*2.2)*.012;   }else if(u.leftArm){
     u.leftArm.rotation.x=gait*swing;u.rightArm.rotation.x=-gait*swing;u.leftLeg.rotation.x=-gait*swing;u.rightLeg.rotation.x=gait*swing;
   }
 }
 props.forEach(p=>{
  if(p.type==='clockHands'){p.o.rotation.y=elapsed*.22;const hour=p.o.children[0];if(hour)hour.rotation.y=0;}
  if(p.type==='runner'){p.o.position.y=.34+Math.abs(Math.sin(elapsed*10))*.12;p.o.rotation.z=-.08+Math.sin(elapsed*10)*.035;}
  if(p.type==='deadline'){p.o.position.y=.75+Math.sin(elapsed*3+p.phase)*.28;p.o.rotation.x=Math.sin(elapsed*2+p.phase)*.18;p.o.rotation.z+=Math.sin(elapsed*2+p.phase)*.002;}
  if(p.type==='float')p.o.position.y=.5+(p.phase%2)*.55+Math.sin(elapsed*1.7+p.phase)*.2;
  if(p.type==='screen'&&idx!==1)p.o.position.y=2.5-(p.phase%2)*.4+Math.sin(elapsed*2+p.phase)*.12;
  if(p.type==='arm')p.o.rotation.z=Math.sin(elapsed*2+p.phase)*.4;
  if(p.type==='tentacle'){p.o.rotation.z=Math.sin(elapsed*3.4+p.phase*1.7)*.22;p.o.rotation.x=Math.cos(elapsed*2.8+p.phase)*.16;}
  if(p.type==='notification'){p.o.rotation.z=.18+Math.sin(elapsed*7)*.06;}
  if(p.type==='sweat'){p.o.position.y+=(Math.sin(elapsed*5+p.phase)-.5)*.002;p.o.rotation.z=Math.sin(elapsed*4+p.phase)*.18;}
  if(p.type==='dizzy'){p.o.rotation.y=elapsed*2.2;p.o.position.y=3.05+Math.sin(elapsed*4)*.06;}
  if(p.type==='spark'){p.o.material=mats.gold;p.o.scale.setScalar(.5+Math.abs(Math.sin(elapsed*9+p.phase))*1.8);}
  if(p.type==='pulse')p.o.scale.setScalar(.8+Math.sin(elapsed*7)*.35);
  if(p.type==='steering'){
    // Strong steering correction, then a sudden uncontrolled pull toward the ravine.
    const drift=local>10?Math.min(1,(local-10)/5):0;
    const recovery=local>20?Math.min(1,(local-20)/3):0;
    p.o.rotation.z=Math.sin(local*1.8)*.055-.10-drift*.78+recovery*.18;
    p.o.rotation.x=Math.sin(elapsed*5.2)*.055;
  }
  if(p.type==='headlights'){
    const pulse=1+Math.sin(elapsed*9)*.035;
    p.lights.forEach(l=>{l.intensity=3.5*pulse;});
  }
  if(p.type==='wind'){
    p.o.children.forEach((streak,n)=>{
      streak.position.z+=dt*(13+(n%5)*1.8);
      streak.position.x+=Math.sin(elapsed*2+n)*dt*.22;
      if(streak.position.z>6){streak.position.z=-19-(n%7)*1.2;streak.position.x=(Math.random()-.5)*13;streak.position.y=.65+Math.random()*4;}
    });
  }
  if(p.type==='dashboard'){p.o.rotation.z=Math.sin(elapsed*3.2)*.025;}
  if(p.type==='roadCamera'){p.o.position.x=Math.sin(elapsed*4.5)*.10;}
  if(p.type==='roadMotion'){
    // Road markings and roadside objects visibly stream toward and past the windshield.
    p.o.position.z=local*.88;
    const drift=local>10?Math.min(1,(local-10)/5):0;
    p.o.position.x=-drift*5.2;
    p.o.rotation.y=-drift*.16;
  }
  if(p.type==='blink')p.o.visible=(local>8&&local<10.1);
  if(p.type==='receipt')p.o.scale.y=1+Math.min(1,local/40)*.65;
  if(p.type==='debt')p.o.position.y=1.6-p.phase*.3+Math.sin(elapsed*2+p.phase)*.04;
  if(p.type==='heart')p.o.scale.x=.08+Math.abs(Math.sin(elapsed*5+p.phase))*.15;
  if(p.type==='chartAvatar')p.o.position.y+=Math.sin(elapsed*2+p.phase)*.012;
 });
 // Microsleep blackout beat: two short eyelid-like black intervals.
 let flash=document.querySelector('#flash');let black=(idx===3&&((local>8&&local<10)||(local>17&&local<18.2)));flash.style.opacity=black?1:0;flash.style.background='#02050b';
 const targetX=idx===0?Math.sin(elapsed*.3)*.35:0;
 if(idx===0){camera.position.set(5.6,8.4,10.5);camera.lookAt(0,.65,0);}
 else if(idx===3){
   const sway=Math.sin(elapsed*2.8)*.10;
   const drift=local>10?Math.min(1,(local-10)/5):0;
   const jolt=local>8&&local<11?Math.sin(local*18)*.055:0;
   camera.position.set(sway+drift*1.45+jolt,1.72+Math.sin(elapsed*5.0)*.035,8.0);
   camera.lookAt(1.0+sway+drift*5.1,1.45,-2.5);
   // Roll the whole driver's view as the car fishtails toward the cliff edge.
   camera.rotateZ(-drift*.24+Math.sin(elapsed*4.5)*.018);
 }else if(idx===5){
   camera.position.set(0,4.0,16.2);camera.lookAt(0,2.55,-.15);
 }else{
   camera.position.x+=(targetX-camera.position.x)*Math.min(1,dt*2);
   camera.position.y=3.1+Math.sin(elapsed*.45)*.07;camera.position.z=13.5;
   camera.lookAt(0,1.45,0);
 }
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
document.querySelector('#next').addEventListener('click',()=>seekScene(Math.min(5,sceneIndex+1)));
document.querySelectorAll('.scene-item').forEach(b=>b.addEventListener('click',()=>seekScene(Number(b.dataset.scene))));
document.querySelector('#mute').addEventListener('click',()=>{muted=!muted;document.querySelector('#mute').textContent=muted?'♫':'♪';});
let pendingVideoUrl=null,pendingVideoType=null;
document.querySelector('#downloadVideo').addEventListener('click',()=>{
 const button=document.querySelector('#downloadVideo');
 // The second, direct user click saves the completed recording. This avoids browsers blocking a delayed auto-download.
 if(pendingVideoUrl){
  const isMp4=pendingVideoType==='video/mp4';
  const link=document.createElement('a');link.href=pendingVideoUrl;link.download=isMp4?'harga-sebuah-begadang-1080x1920.mp4':'harga-sebuah-begadang-1080x1920.webm';
  document.body.appendChild(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(pendingVideoUrl),60000);pendingVideoUrl=null;pendingVideoType=null;
  button.innerHTML='⬇ <span>Unduh Video MP4</span>';
  return;
 }
 if(videoRecorder&&videoRecorder.state==='recording')return;
 if(!('MediaRecorder' in window)||!canvas.captureStream){alert('Browser ini belum mendukung perekaman video. Coba gunakan Chrome atau Edge terbaru.');return;}
 // Prefer native H.264 MP4 recording. Do not disguise a WebM file with an .mp4 extension.
 const mimeTypes=['video/mp4;codecs=avc1.42E01E','video/mp4'];
 const mimeType=mimeTypes.find(type=>MediaRecorder.isTypeSupported(type));
 if(!mimeType){alert('Browser ini belum mendukung ekspor MP4 langsung. Coba Safari versi terbaru, atau gunakan konversi MP4 setelah rekaman.');return;}
 try{
  videoChunks=[];
  // Render at a fixed 1080x1920 canvas while keeping the on-page preview size unchanged.
  recordingVertical=true;resize();
  const stream=canvas.captureStream(30);
  videoRecorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:6000000});
  videoRecorder.ondataavailable=e=>{if(e.data&&e.data.size)videoChunks.push(e.data);};
  videoRecorder.onerror=e=>{
   recordingVertical=false;resize();
   console.error('Video recording error:',e.error||e);
   stream.getTracks().forEach(track=>track.stop());
   videoRecorder=null;button.disabled=false;button.innerHTML='⬇ <span>Unduh Video MP4</span>';
   alert('Perekaman gagal. Coba muat ulang halaman dan gunakan Chrome atau Edge terbaru.');
  };
  videoRecorder.onstop=()=>{
   recordingVertical=false;resize();
   const blob=new Blob(videoChunks,{type:mimeType});
   stream.getTracks().forEach(track=>track.stop());
   videoRecorder=null;videoChunks=[];
   if(!blob.size){button.disabled=false;button.innerHTML='⬇ <span>Unduh Video</span>';alert('File video kosong. Coba rekam ulang.');return;}
   pendingVideoUrl=URL.createObjectURL(blob);pendingVideoType=blob.type.startsWith('video/mp4')?'video/mp4':'video/webm';
   const sizeMB=(blob.size/1024/1024).toFixed(1);
   button.disabled=false;button.innerHTML='⬇ <span>Simpan MP4 ('+sizeMB+' MB)</span>';
   document.querySelector('#centerMessage').style.opacity=0;
  };
  // Keep one continuous MP4 recording so the final file has a single uninterrupted timeline.
  videoRecorder.start();
  button.disabled=true;button.innerHTML='● <span>Merekam MP4 02:50...</span>';
  elapsed=0;sceneIndex=-1;document.querySelector('#centerMessage').style.opacity=0;
  update(0);start();
 }catch(err){
  console.error('Unable to start video recording:',err);
  if(videoRecorder&&videoRecorder.state!=='inactive'){try{videoRecorder.stop();}catch(_){}}
  videoRecorder=null;button.disabled=false;button.innerHTML='⬇ <span>Unduh Video</span>';
  alert('Gagal memulai perekaman. Coba gunakan Chrome atau Edge terbaru.');
 }
});
window.addEventListener('keydown',e=>{if(e.key==='ArrowRight')seekScene(Math.min(5,sceneIndex+1));if(e.key==='ArrowLeft')seekScene(Math.max(0,sceneIndex-1));if(e.key.toLowerCase()==='m')document.querySelector('#mute').click();if(e.code==='Space'){e.preventDefault();playing?pause():start();}});
function loop(now){const dt=Math.min(.05,(now-last)/1000);last=now;if(playing){elapsed+=dt;if(elapsed>=duration){elapsed=duration;pause();if(videoRecorder&&videoRecorder.state==='recording'){videoRecorder.stop();}document.querySelector('#centerMessage').style.opacity=1;document.querySelector('#centerMessage').innerHTML='TIDUR BUKAN<br>KELEMAHAN';}update(dt);}renderer.render(scene,camera);requestAnimationFrame(loop);}
buildScene(0);setCopy(0);requestAnimationFrame(loop);
