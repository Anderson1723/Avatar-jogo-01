import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x91cbd7);
scene.fog = new THREE.FogExp2(0x91cbd7, 0.0075);

const camera = new THREE.PerspectiveCamera(65, innerWidth / innerHeight, 0.1, 400);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
document.body.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9f7ff, 0x435a43, 2.0));
const sun = new THREE.DirectionalLight(0xffedce, 3.0);
sun.position.set(-35, 55, 25);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
scene.add(sun);

const material = (color, roughness = 0.85, metalness = 0) =>
  new THREE.MeshStandardMaterial({ color, roughness, metalness });
const M = {
  grass: material(0x60916a), grass2: material(0x719d73),
  stone: material(0x7c8b8b), wood: material(0x76533b),
  water: new THREE.MeshStandardMaterial({ color: 0x36b9d2, roughness: 0.2, metalness: 0.2, transparent: true, opacity: 0.82 })
};

function addMesh(geometry, mat, x, y, z, shadows = true) {
  const mesh = new THREE.Mesh(geometry, mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = shadows;
  mesh.receiveShadow = true;
  scene.add(mesh);
  return mesh;
}
function box(x,y,z,sx,sy,sz,mat) {
  return addMesh(new THREE.BoxGeometry(sx,sy,sz), mat, x,y,z);
}
function sphere(x,y,z,r,mat) {
  return addMesh(new THREE.SphereGeometry(r,16,12),mat,x,y,z);
}
function cylinder(x,y,z,rt,rb,h,mat) {
  return addMesh(new THREE.CylinderGeometry(rt,rb,h,12),mat,x,y,z);
}

// Ilha gramada, rio e colinas ao redor
const ground = addMesh(new THREE.PlaneGeometry(250,250), M.grass, 0, -0.08, 0);
ground.rotation.x = -Math.PI / 2;
for (let i=0; i<34; i++) {
  const x=(Math.random()-.5)*210, z=(Math.random()-.5)*210, h=8+Math.random()*15;
  const hill=sphere(x,h*.28,z,1,i%2?M.grass:M.grass2);
  hill.scale.set(14+Math.random()*16,h,14+Math.random()*14);
}
const river = addMesh(new THREE.PlaneGeometry(17,150), M.water, 3, 0.04, -15, false);
river.rotation.x = -Math.PI/2;

// Casas da aldeia
function house(x,z,scale=1,roofColor=0x965e45) {
  const group = new THREE.Group();
  const wall = new THREE.Mesh(new THREE.BoxGeometry(7*scale,4.5*scale,6*scale),material(0xe2d4b7));
  wall.position.y=2.25*scale; wall.castShadow=true; group.add(wall);
  const roof = new THREE.Mesh(new THREE.ConeGeometry(5.3*scale,2.7*scale,4),material(roofColor));
  roof.position.y=5.8*scale; roof.rotation.y=Math.PI/4; roof.castShadow=true; group.add(roof);
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.2*scale,2.2*scale,.15),M.wood);
  door.position.set(0,1.1*scale,3.08*scale); group.add(door);
  group.position.set(x,0,z); scene.add(group);
}
house(-18,-14,1.1); house(-31,-5,.8); house(-20,5,.9);
house(24,-19,1.1,0x687f91); house(35,-8,.8,0x687f91);

// Árvores
for(let i=0;i<58;i++){
  const x=(Math.random()-.5)*140, z=(Math.random()-.5)*130;
  if(Math.abs(x)<11 && z<18 && z>-48) continue;
  cylinder(x,1.5,z,.28,.45,3,M.wood);
  sphere(x,4,z,2.1,material(i%2?0x397b54:0x4b895c));
  sphere(x-1,4.7,z+.4,1.35,material(0x5d9b63));
}

// Personagens estilizados
function makePerson(role, robeColor, scale=1) {
  const g=new THREE.Group();
  const skin=material(0xe6b78f), robe=material(robeColor), dark=material(0x293d45);
  const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.82,4,8),robe);
  torso.position.y=1.45; g.add(torso);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.36,16,12),skin);
  head.position.y=2.35; g.add(head);
  for(const x of [-.22,.22]){
    const leg=new THREE.Mesh(new THREE.CylinderGeometry(.15,.19,.78,8),dark);
    leg.position.set(x,.45,0);g.add(leg);
  }
  for(const side of [-1,1]){
    const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.14,.62,3,7),robe);
    arm.position.set(side*.62,1.5,0);arm.rotation.z=-side*.2;g.add(arm);
  }
  if(role==='aang'){
    const arrow=new THREE.Mesh(new THREE.ConeGeometry(.12,.7,3),material(0x4387b2));
    arrow.position.set(0,2.66,0);arrow.rotation.z=Math.PI;g.add(arrow);
    const tattoo=new THREE.Mesh(new THREE.SphereGeometry(.11,8,8),material(0x4387b2));
    tattoo.position.set(0,2.35,.34);g.add(tattoo);
    const sash=new THREE.Mesh(new THREE.BoxGeometry(.9,.16,.55),material(0xb66b43));
    sash.position.set(0,1.65,.03);g.add(sash);
  }
  g.scale.setScalar(scale);
  return g;
}
const player=makePerson('aang',0xd7c8a5,1);
player.position.set(0,0,13);scene.add(player);

const npcData=[
  {name:'KATARA',x:-5,z:-5,color:0x397fa1,role:'katara',lines:[
    'Aang! A aldeia precisa da sua ajuda. Algumas pedras bloquearam a passagem perto do campo de treino.',
    'Experimente usar o domínio da terra para abrir o caminho. Depois procure o mestre perto das casas.'
  ]},
  {name:'SOKKA',x:-22,z:-2,color:0x456d89,role:'sokka',lines:[
    'Eu desenhei um mapa da região! Quer dizer... acho que desenhei.',
    'O mestre está perto das casas do outro lado. Boa sorte, Aang!'
  ]},
  {name:'MESTRE',x:24,z:-8,color:0x98734d,role:'master',lines:[
    'Muito bem, jovem Avatar. Os elementos são diferentes, mas fazem parte de um mesmo equilíbrio.',
    'Continue treinando. O mundo precisa de alguém que compreenda todos os povos.'
  ]}
];
const npcs=npcData.map(data=>{
  const obj=makePerson('npc',data.color,.95);
  obj.position.set(data.x,0,data.z);scene.add(obj);
  return {data,obj};
});

// Pedras do desafio e marco de treino
const rocks=[];
for(let i=0;i<4;i++){
  const rock=sphere(8+i*1.7,.75,-5-i*1.6,1.25,M.stone);
  rock.scale.y=.8;rock.userData.challengeRock=true;rocks.push(rock);
}
const ring=addMesh(new THREE.TorusGeometry(1.9,.11,8,32),new THREE.MeshStandardMaterial({color:0x9eefff,emissive:0x318ca7,emissiveIntensity:1.3}),13,.12,-12,false);
ring.rotation.x=Math.PI/2;
const beacon=sphere(13,2,-12,.32,new THREE.MeshBasicMaterial({color:0x9cecff}));

// Nuvens
for(let i=0;i<14;i++){
  const cloud=new THREE.Group();
  for(let j=0;j<5;j++){
    const puff=new THREE.Mesh(new THREE.SphereGeometry(2+Math.random(),12,8),
      new THREE.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.75}));
    puff.position.set(j*2-4,Math.random(),Math.random()*2);cloud.add(puff);
  }
  cloud.position.set((Math.random()-.5)*150,29+Math.random()*12,-65+Math.random()*120);
  scene.add(cloud);
}

const keys={};
let selected='air', avatarMode=false, energy=100, questStep=0, nearNpc=null;
let yaw=0,pitch=.28,dragging=false,lastX=0,lastY=0;
const effects=[];
const colors={air:0xbdeeff,water:0x3bbce8,earth:0xb58a54,fire:0xff713b};

function toast(message){
  const el=document.getElementById('toast');
  el.textContent=message;el.classList.add('show');
  clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove('show'),2200);
}
function updateQuest(){
  const titles=['O chamado da aldeia','Pedras no caminho','O conselho do mestre','Equilíbrio restaurado'];
  const desc=['Encontre Katara perto do rio.','Use o domínio da terra perto das pedras.','Converse com o mestre da aldeia.','Você concluiu a primeira etapa da jornada!'];
  document.getElementById('quest-title').textContent=titles[questStep];
  document.getElementById('quest-desc').textContent=desc[questStep];
  document.getElementById('objective-main').textContent=['Fale com Katara','Libere o caminho','Fale com o mestre','Missão concluída'][questStep];
  document.getElementById('objective-sub').textContent=questStep===1?'Use terra perto das rochas':'Aproxime-se e pressione E';
  document.getElementById('progress-fill').style.width=(questStep/3*100)+'%';
  document.getElementById('progress-label').textContent=Math.min(questStep,3)+' / 3 etapas';
}
updateQuest();

function selectElement(name){
  selected=name;
  document.querySelectorAll('.element').forEach(b=>b.classList.toggle('active',b.dataset.element===name));
  toast('Domínio de '+({air:'ar',water:'água',earth:'terra',fire:'fogo'}[name]));
}
document.querySelectorAll('.element').forEach(b=>b.addEventListener('click',()=>selectElement(b.dataset.element)));

function createEffect(position,type){
  const group=new THREE.Group();group.position.copy(position);scene.add(group);
  for(let i=0;i<24;i++){
    const geo=type==='earth'?new THREE.DodecahedronGeometry(.17):new THREE.SphereGeometry(.12,8,6);
    const particle=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:colors[type],transparent:true,opacity:.95}));
    particle.position.set((Math.random()-.5)*1.5,Math.random()*1.3,(Math.random()-.5)*1.5);
    particle.userData.velocity=new THREE.Vector3((Math.random()-.5)*.08,.04+Math.random()*.1,(Math.random()-.5)*.08);
    group.add(particle);
  }
  effects.push({group,life:1.4});
}
function usePower(){
  if(energy<8){toast('Energia elemental baixa. Aguarde um instante.');return;}
  energy=Math.max(0,energy-(avatarMode?2:8));
  const forward=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const position=player.position.clone().addScaledVector(forward,2.8);position.y=1.1;
  createEffect(position,selected);
  if(selected==='earth' && questStep===1){
    questStep=2;rocks.forEach(r=>{r.visible=false;});
    updateQuest();toast('Passagem liberada! Agora fale com o mestre.');
  }else if(avatarMode){toast('MODO AVATAR: domínio amplificado!');}
}
function toggleAvatar(){
  avatarMode=!avatarMode;
  document.getElementById('avatar-mode').classList.toggle('on',avatarMode);
  player.traverse(o=>{
    if(o.isMesh && o.material && 'emissive' in o.material){
      o.material.emissive.set(avatarMode?0x6255aa:0x000000);
      o.material.emissiveIntensity=avatarMode?.8:0;
    }
  });
  toast(avatarMode?'MODO AVATAR ATIVADO':'Modo Avatar desativado');
}
document.getElementById('avatar-mode').addEventListener('click',toggleAvatar);

let dialogueOwner=null, dialogueLines=[];
function openDialogue(npc){
  dialogueOwner=npc;dialogueLines=npc.data.lines.slice();
  document.getElementById('speaker').textContent=npc.data.name;
  document.getElementById('dialogue').classList.remove('hidden');
  document.getElementById('interaction').classList.add('hidden');
  advanceDialogue();
}
function advanceDialogue(){
  if(dialogueLines.length){
    document.getElementById('dialogue-text').textContent=dialogueLines.shift();
    return;
  }
  document.getElementById('dialogue').classList.add('hidden');
  if(dialogueOwner?.data.role==='katara' && questStep===0){
    questStep=1;updateQuest();toast('Nova missão: libere a passagem!');
  }
  if(dialogueOwner?.data.role==='master' && questStep===2){
    questStep=3;updateQuest();toast('MISSÃO CONCLUÍDA! O equilíbrio está mais perto.');
  }
  dialogueOwner=null;
}
document.getElementById('dialogue-next').addEventListener('click',advanceDialogue);
function interact(){
  if(nearNpc && document.getElementById('dialogue').classList.contains('hidden'))openDialogue(nearNpc);
}

window.addEventListener('keydown',e=>{
  keys[e.key.toLowerCase()]=true;
  if(['1','2','3','4'].includes(e.key))selectElement(['air','water','earth','fire'][Number(e.key)-1]);
  if(e.key.toLowerCase()==='q')toggleAvatar();
  if(e.key.toLowerCase()==='e')interact();
  if(e.code==='Space'){e.preventDefault();usePower();}
});
window.addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);

renderer.domElement.addEventListener('pointerdown',e=>{
  if(e.button===0 && document.getElementById('dialogue').classList.contains('hidden'))usePower();
  dragging=true;lastX=e.clientX;lastY=e.clientY;
});
window.addEventListener('pointerup',()=>dragging=false);
window.addEventListener('pointermove',e=>{
  if(!dragging)return;
  yaw-=(e.clientX-lastX)*.004;
  pitch=THREE.MathUtils.clamp(pitch+(e.clientY-lastY)*.003,-.05,.8);
  lastX=e.clientX;lastY=e.clientY;
});

const clock=new THREE.Clock();
function animate(){
  requestAnimationFrame(animate);
  const dt=Math.min(clock.getDelta(),.04);
  const forward=(keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0);
  const side=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0);
  const speed=keys.shift?9.5:5.2;
  const direction=new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw));
  const right=new THREE.Vector3(direction.z,0,-direction.x);
  player.position.addScaledVector(direction,forward*speed*dt);
  player.position.addScaledVector(right,side*speed*dt);
  player.position.x=THREE.MathUtils.clamp(player.position.x,-105,105);
  player.position.z=THREE.MathUtils.clamp(player.position.z,-105,105);
  if(forward||side){
    player.rotation.y=Math.atan2(direction.x,direction.z);
    player.position.y=Math.abs(Math.sin(performance.now()*.012))*.055;
  }else player.position.y=0;

  const target=player.position.clone().add(new THREE.Vector3(0,2.15,0));
  const offset=new THREE.Vector3(Math.sin(yaw)*10,4+pitch*5,Math.cos(yaw)*10);
  camera.position.lerp(target.clone().add(offset),.09);
  camera.lookAt(target);

  nearNpc=null;let nearest=4.2;
  for(const npc of npcs){
    const d=player.position.distanceTo(npc.obj.position);
    if(d<nearest){nearest=d;nearNpc=npc;}
  }
  const interaction=document.getElementById('interaction');
  if(nearNpc && document.getElementById('dialogue').classList.contains('hidden')){
    interaction.classList.remove('hidden');
    document.getElementById('interaction-text').textContent='Conversar com '+nearNpc.data.name;
  }else interaction.classList.add('hidden');

  effects.forEach((effect,index)=>{
    effect.life-=dt;
    effect.group.children.forEach(p=>{
      p.position.addScaledVector(p.userData.velocity,dt*12);
      p.material.opacity=Math.max(0,effect.life/1.4);
    });
    if(effect.life<=0){scene.remove(effect.group);effects.splice(index,1);}
  });

  energy=Math.min(100,energy+dt*(avatarMode?2:5));
  document.getElementById('energy-fill').style.width=energy+'%';
  document.getElementById('energy-text').textContent=Math.round(energy)+'%';
  ring.rotation.z+=dt*.5;
  beacon.position.y=2+Math.sin(performance.now()*.002)*.35;
  renderer.render(scene,camera);
}
animate();

window.addEventListener('resize',()=>{
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
setTimeout(()=>{
  const loading=document.getElementById('loading');
  loading.style.opacity='0';setTimeout(()=>loading.remove(),750);
},900);
