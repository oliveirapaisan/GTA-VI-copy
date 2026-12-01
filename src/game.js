
(()=>{try{
if(!window.THREE){document.getElementById('loading').textContent='No se ha podido cargar el motor 3D. Comprueba internet.';return}
const T=THREE,scene=new T.Scene();scene.background=new T.Color(0x9bd5ed);scene.fog=new T.Fog(0x9bd5ed,400,1700);
const camera=new T.PerspectiveCamera(62,innerWidth/innerHeight,.1,3500);
const renderer=new T.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.physicallyCorrectLights=true;renderer.outputEncoding=T.sRGBEncoding;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;document.body.appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xd8efff,0x59674a,1.6));const sun=new T.DirectionalLight(0xffdfae,2.1);sun.position.set(-500,700,400);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-650;sun.shadow.camera.right=650;sun.shadow.camera.top=650;sun.shadow.camera.bottom=-650;sun.shadow.camera.near=1;sun.shadow.camera.far=1800;sun.shadow.bias=-0.00018;scene.add(sun);const fill=new T.DirectionalLight(0xb9d8ff,.55);fill.position.set(450,260,-500);scene.add(fill);
const material=(c,r=.85)=>new T.MeshStandardMaterial({color:c,roughness:r});
const mats={grass:material(0x67965b),road:material(0x30363c),side:material(0xbab6aa),sand:material(0xdac28e),water:material(0x278eae),white:material(0xecece4),yellow:material(0xf6cb46),tree:material(0x287342),trunk:material(0x765034)};
function tileTexture(base,kind){const c=document.createElement('canvas');c.width=c.height=512;const g=c.getContext('2d');g.fillStyle=base;g.fillRect(0,0,512,512);if(kind==='road'){for(let i=0;i<18000;i++){let v=Math.random()*65;g.fillStyle='rgba('+v+','+v+','+v+',.20)';let x=Math.random()*512,y=Math.random()*512;g.fillRect(x,y,1+Math.random()*2,1+Math.random()*2)}for(let i=0;i<90;i++){g.strokeStyle='rgba(190,190,180,.07)';g.lineWidth=1;g.beginPath();g.moveTo(Math.random()*512,Math.random()*512);g.lineTo(Math.random()*512,Math.random()*512);g.stroke()}}else{for(let i=0;i<26000;i++){let v=Math.random()*90;g.fillStyle='rgba('+v+','+v+','+v+',.12)';g.fillRect(Math.random()*512,Math.random()*512,2,2)}}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(18,18);t.anisotropy=renderer.capabilities.getMaxAnisotropy();return t}
mats.road.map=tileTexture('#30343a','road');mats.road.roughness=.98;mats.grass.map=tileTexture('#668b51','grass');mats.grass.roughness=1;
const facadeCache={};function facadeMaterial(color){if(facadeCache[color])return facadeCache[color];const c=document.createElement('canvas');c.width=256;c.height=512;const g=c.getContext('2d');g.fillStyle='#'+color.toString(16).padStart(6,'0');g.fillRect(0,0,256,512);for(let y=16;y<500;y+=34){for(let x=12;x<250;x+=36){g.fillStyle='#283b48';g.fillRect(x,y,22,23);g.fillStyle='rgba(190,225,236,.65)';g.fillRect(x+2,y+2,18,3);g.fillStyle='rgba(255,255,255,.28)';g.fillRect(x+1,y+1,1,20);}}const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace||T.sRGBEncoding;return facadeCache[color]=new T.MeshStandardMaterial({map:tex,roughness:.72})}

function mesh(geo,mat,x,y,z,cast=true){let o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;scene.add(o);return o}
function block(...a){let x,z,w,h,d,m,y=0;if(a.length===7){[x,y,z,w,h,d,m]=a}else{[x,z,w,h,d,m]=a}let o=mesh(new T.BoxGeometry(w,h,d),m,x,y+h/2,z);return o}
const ground=mesh(new T.PlaneGeometry(2600,2600),mats.grass,0,0,0,false);ground.rotation.x=-Math.PI/2;
// Coastline / ocean / sandy beach at southern edge
block(0,-.2,-1250,2600,.3,180,mats.sand);let ocean=mesh(new T.PlaneGeometry(2600,850),mats.water,0,-.15,-1700,false);ocean.rotation.x=-Math.PI/2;
// road network with markings
for(let r=-1100;r<=1100;r+=275){block(r,.05,0,24,.12,2400,mats.road);block(r-17,.1,0,5,.18,2400,mats.side);block(r+17,.1,0,5,.18,2400,mats.side);block(0,.05,r,2400,.12,24,mats.road);block(0,.1,r-17,2400,.18,5,mats.side);block(0,.1,r+17,2400,.18,5,mats.side)}
// dashed road markings
const stripe=material(0xd4d3bc);for(let r=-1100;r<=1100;r+=275){for(let q=-1150;q<=1150;q+=50){block(r,.18,q,1,.05,18,stripe);block(q,.18,r,18,.05,1,stripe)}}
// Buildings distributed with different district styles
const colors=[0xd0a17b,0xe2d0ad,0x91b3ba,0x9988a5,0xc0b7a0,0xf0c48c,0x708495,0xb6d0c8,0xd66f57,0xe3e5e1];
for(let x=-1050;x<=1050;x+=110)for(let z=-1050;z<=1050;z+=110){
if(Math.abs(x%275)<72||Math.abs(z%275)<72)continue;
let w=64+Math.random()*25,d=65+Math.random()*22,h=18+Math.random()*70;
if(Math.abs(x)<440&&Math.abs(z)<440)h=65+Math.random()*220;
if(z>650&&x>400)h=22+Math.random()*50; // suburban
const c=colors[Math.floor(Math.random()*colors.length)];block(x,z,w,h,d,facadeMaterial(c));
if(h>75){block(x,z,w*.85,h*.03,d*.85,material(0x424e56));}
// facade window pattern on front face and one side
const glass=material(0x8bc4dc,.35);for(let yy=8;yy<h-5;yy+=9)for(let xx=-w/2+8;xx<w/2-7;xx+=13){mesh(new T.BoxGeometry(4,4,.35),glass,x+xx,yy,z+d/2+.2,false)}
for(let yy=10;yy<h-6;yy+=12)for(let zz=-d/2+9;zz<d/2-7;zz+=14){mesh(new T.BoxGeometry(.35,4,4),glass,x+w/2+.2,yy,z+zz,false)}
}
// palms, street trees and parks
function palm(x,z){mesh(new T.CylinderGeometry(.7,.95,13,8),mats.trunk,x,6.5,z);for(let k=0;k<7;k++){let a=k*Math.PI*2/7;let f=mesh(new T.ConeGeometry(3.2,15,5),mats.tree,x+Math.cos(a)*5,12,z+Math.sin(a)*5);f.rotation.z=Math.cos(a)*.75;f.rotation.x=Math.sin(a)*.75}}
for(let i=-1050;i<=1050;i+=65){palm(i,-1160);palm(i,-990)}
// Detalles urbanos: farolas, señales, azoteas y montañas lejanas
const lampMat=material(0x343b3e),bulbMat=new T.MeshStandardMaterial({color:0xffe6ad,emissive:0xffbd66,emissiveIntensity:1.2});
function streetLamp(x,z){mesh(new T.CylinderGeometry(.22,.32,9,8),lampMat,x,4.5,z);let arm=mesh(new T.BoxGeometry(3,.18,.18),lampMat,x+1.25,8.7,z);let bulb=mesh(new T.SphereGeometry(.38,8,8),bulbMat,x+2.5,8.5,z,false);bulb.material=bulbMat}
for(let x=-1100;x<=1100;x+=275)for(let z=-1100;z<=1100;z+=275){streetLamp(x+22,z+22)}
// Volúmenes de azotea y terrazas para romper las siluetas repetidas
for(let x=-1050;x<=1050;x+=110)for(let z=-1050;z<=1050;z+=110){if(Math.abs(x%275)<72||Math.abs(z%275)<72)continue;if(Math.random()>.48){let h=26+Math.random()*70;block(x+12,z-10,12,5,10,material(0x68747a));block(x-15,z+12,8,3,7,material(0x899398));}}
function distantHill(x,z,sx,sy,sz,col){let h=mesh(new T.SphereGeometry(1,18,12),material(col),x,sy*.15,z);h.scale.set(sx,sy,sz)}
for(let i=0;i<15;i++)distantHill(-1250+i*180,-1500,130+Math.random()*100,100+Math.random()*100,260,0x718c70);
for(let i=0;i<12;i++)distantHill(-1250+i*210,1250,150,110,260,0x718b77);

for(let [px,pz] of [[-650,440],[650,450],[-650,-450],[400,700]]){block(px,pz,170,.3,150,material(0x397d4a));for(let k=0;k<24;k++){let x=px+(Math.random()-.5)*145,z=pz+(Math.random()-.5)*130;mesh(new T.SphereGeometry(5+Math.random()*4,8,7),mats.tree,x,5+Math.random()*3,z)}}
// Harbor cranes, piers and container stacks
block(830,-950,350,.5,90,material(0x866d51));for(let i=0;i<5;i++){block(850,-950+i*24,170,1,7,material(0x80694d));for(let j=0;j<4;j++)block(760+j*35,-950+i*24,22,4,12,material([0xe5e4d8,0xe65a48,0x3975b5,0x5d9b62][j%4]))}
for(let i=0;i<12;i++){block(950+i%4*32,-800+Math.floor(i/4)*34,28,12,24,material([0xc34c3b,0x3e76a9,0xdda84c][i%3]))}
// Airport area, runway, terminal, tower, taxiways
block(-850,780,520,.3,180,material(0x414951));block(-850,780,460,.4,24,mats.white);for(let i=0;i<36;i++)block(-1070+i*13,780,3,.35,18,mats.white);block(-700,630,260,18,85,material(0xb8c1c6));block(-590,700,24,80,24,material(0x8c9ca4));
// little aircraft silhouettes
function plane(x,z){let g=new T.Group();g.add(new T.Mesh(new T.BoxGeometry(4,2,32),material(0xe6e5de)));g.add(new T.Mesh(new T.BoxGeometry(24,1,5),material(0xe6e5de)));g.add(new T.Mesh(new T.BoxGeometry(10,1,3),material(0xe6e5de)));g.position.set(x,3,z);scene.add(g)}plane(-900,840);plane(-780,850);
// residential area: houses with roofs
for(let x=650;x<1050;x+=100)for(let z=400;z<900;z+=100){let house=block(x,z,45,14,42,material(0xd8c4a4));let roof=mesh(new T.ConeGeometry(32,12,4),material(0x9c5844),x,20,z);roof.rotation.y=Math.PI/4;}
// Nubes volumétricas suaves y sol visible en el horizonte
const cloudMat=new T.MeshStandardMaterial({color:0xffffff,transparent:true,opacity:.72,roughness:1});
const clouds=[];for(let i=0;i<24;i++){let g=new T.Group();for(let j=0;j<5;j++){let puff=new T.Mesh(new T.SphereGeometry(18+Math.random()*16,10,8),cloudMat);puff.position.set((j-2)*19,Math.random()*8,Math.random()*8);g.add(puff)}g.position.set((Math.random()-.5)*2300,180+Math.random()*130,(Math.random()-.5)*2200);g.scale.set(1.7,.45,1);scene.add(g);clouds.push(g)}
// Vehicle model: body, cabin, wheels, headlamps
function carModel(color){
 let g=new T.Group();
 const bm=material(color,.32),rubber=material(0x101419,.92),rim=material(0x9ca6aa,.28),glass=new T.MeshPhysicalMaterial({color:0x5d8797,roughness:.16,metalness:.18,transparent:true,opacity:.76}),chrome=material(0x9ca5a7,.25),lamp=new T.MeshStandardMaterial({color:0xfff4d2,emissive:0xffe6a1,emissiveIntensity:1.5}),tail=new T.MeshStandardMaterial({color:0xc9251e,emissive:0x9d0805,emissiveIntensity:.7});
 function part(geo,mat,x,y,z){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;g.add(o);return o}
 part(new T.BoxGeometry(4.45,1.05,7.8),bm,0,1.12,0);
 part(new T.BoxGeometry(4.25,.42,2.1),bm,0,1.67,2.72);
 part(new T.BoxGeometry(4.2,.38,1.65),bm,0,1.62,-3.05);
 part(new T.BoxGeometry(3.55,1.22,3.55),glass,0,2.18,-.15);
 part(new T.BoxGeometry(3.68,.16,3.7),bm,0,2.82,-.15);
 part(new T.BoxGeometry(3.28,.92,.09),glass,0,2.2,1.66).rotation.x=-.22;
 part(new T.BoxGeometry(3.28,.88,.09),glass,0,2.17,-1.96).rotation.x=.22;
 for(let side of [-1,1]){
  part(new T.BoxGeometry(.08,1.02,2.75),glass,side*1.79,2.2,-.12);
  part(new T.BoxGeometry(.12,1.25,.14),bm,side*1.82,2.15,1.45);
  part(new T.BoxGeometry(.12,1.25,.14),bm,side*1.82,2.15,-1.62);
  part(new T.BoxGeometry(.12,.22,7.5),chrome,side*2.22,1.18,0);
  part(new T.BoxGeometry(.16,.12,.42),chrome,side*2.28,1.55,.55);
 }
 for(let sx of [-2.18,2.18])for(let sz of [-2.55,2.55]){
  const tire=part(new T.CylinderGeometry(.76,.76,.48,24),rubber,sx,.76,sz);tire.rotation.z=Math.PI/2;
  const hub=part(new T.CylinderGeometry(.39,.39,.5,20),rim,sx,.76,sz);hub.rotation.z=Math.PI/2;
  const center=part(new T.CylinderGeometry(.13,.13,.52,16),chrome,sx,.76,sz);center.rotation.z=Math.PI/2;
 }
 for(let sx of [-1.48,1.48]){
  part(new T.BoxGeometry(.72,.3,.12),lamp,sx,1.38,3.94);
  part(new T.BoxGeometry(.62,.27,.12),tail,sx,1.35,-3.94);
  part(new T.BoxGeometry(.12,.22,.12),chrome,sx,1.75,3.93);
 }
 part(new T.BoxGeometry(1.55,.32,.1),material(0x20272a,.4),0,1.17,3.98);
 part(new T.BoxGeometry(3.9,.2,.24),chrome,0,.72,3.98);
 part(new T.BoxGeometry(3.9,.2,.24),chrome,0,.72,-3.98);
 part(new T.BoxGeometry(.8,.08,.08),chrome,0,1.25,4.05);
 scene.add(g);return g
}
let player={x:0,z:0,heading:0},car=null,traffic=[];for(let i=0;i<35;i++){let v=carModel([0xd84b42,0xe9e9e9,0x307bd1,0xe3b344,0x20232b,0x41a77d,0xc5c7c7][i%7]);let lane=Math.floor(Math.random()*9)-4,road=Math.floor(Math.random()*9)-4,axis=i%2;v.position.set(axis?lane*275+7:road*275,0,axis?road*275:lane*275+7);v.rotation.y=axis?Math.PI/2:0;v.userData.axis=axis;v.userData.dir=(i%3===0?-1:1);v.userData.speed=.35+Math.random()*.55;traffic.push(v)}
// Stylized player
let playerModel=new T.Group();let shirt=mesh(new T.BoxGeometry(.85,1.4,.55),material(0x2674c7),0,1.5,0);shirt.position.set(0,0,0);playerModel.add(shirt);let head=mesh(new T.SphereGeometry(.42,16,12),material(0xf0c5a1),0,2.65,0);playerModel.add(head);scene.add(playerModel);
// Personaje principal: modelo humano civil riggeado con texturas y animaciones reales
let realisticPlayer=null,playerMixer=null,playerActions={},activePlayerAction=null;
function setPlayerAnimation(name){
 if(!playerMixer||!playerActions[name]||activePlayerAction===playerActions[name])return;
 const next=playerActions[name];next.reset().fadeIn(.22).play();if(activePlayerAction)activePlayerAction.fadeOut(.22);activePlayerAction=next;
}
const crowdMixers=[];
const characterFiles=[
 'https://models.vinish.dev/people/casual-man.glb',
 'https://models.vinish.dev/people/casual-woman.glb',
 'https://models.vinish.dev/people/business-man.glb',
 'https://models.vinish.dev/people/business-woman.glb',
 'https://models.vinish.dev/people/construction-worker.glb',
 'https://models.vinish.dev/people/doctor.glb',
 'https://models.vinish.dev/people/runner-woman.glb'
];
function loadGLB(url){return new Promise((resolve,reject)=>new T.GLTFLoader().load(url,resolve,undefined,reject))}
if(T.GLTFLoader){
 Promise.all(characterFiles.map(url=>loadGLB(url).catch(err=>{console.warn('Modelo no disponible:',url,err);return null}))).then(people=>{
  const usable=people.filter(Boolean);
  if(!usable.length)return;
  const hero=usable[0];
  realisticPlayer=hero.scene;
  realisticPlayer.scale.setScalar(1.0);
  realisticPlayer.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  realisticPlayer.position.set(player.x,0,player.z);scene.add(realisticPlayer);scene.remove(playerModel);
  playerMixer=new T.AnimationMixer(realisticPlayer);
  hero.animations.forEach(clip=>{playerActions[clip.name]=playerMixer.clipAction(clip)});
  const idle=playerActions.Idle||(hero.animations.length&&playerMixer.clipAction(hero.animations[0]));
  if(idle){idle.play();activePlayerAction=idle}
  pedestrians.forEach((p,i)=>{
   const source=usable[(i+1)%usable.length];
   const clone=T.SkeletonUtils?T.SkeletonUtils.clone(source.scene):source.scene.clone(true);
   clone.scale.setScalar(1.0);clone.position.copy(p.g.position);
   clone.rotation.y=p.axis?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?0:Math.PI);
   clone.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
   scene.add(clone);scene.remove(p.g);p.model=clone;
   const mixer=new T.AnimationMixer(clone),actions={};
   source.animations.forEach(clip=>{actions[clip.name]=mixer.clipAction(clip)});
   const walk=actions.Walk||(source.animations.length&&mixer.clipAction(source.animations[0]));
   if(walk)walk.play();p.modelMixer=mixer;crowdMixers.push(mixer);
  });
 }).catch(err=>console.warn('No se pudieron cargar los personajes:',err));
}
// Peatones con cuerpo, cabeza y extremidades animadas
const pedestrians=[];
function makePedestrian(x,z,color,axis,dir){
 const g=new T.Group(),skin=material(0xd9a783),shirtMat=material(color),pants=material(0x263344),shoe=material(0x171b20);
 const torso=new T.Mesh(new T.CylinderGeometry(.28,.34,.82,10),shirtMat);torso.position.y=1.25;g.add(torso);
 const head=new T.Mesh(new T.SphereGeometry(.24,12,10),skin);head.position.y=1.92;g.add(head);
 const arms=[],legs=[];
 for(const side of [-1,1]){
  const arm=new T.Mesh(new T.CylinderGeometry(.085,.075,.68,7),skin);arm.position.set(side*.4,1.25,0);arm.rotation.z=side*.16;g.add(arm);arms.push(arm);
  const leg=new T.Mesh(new T.CylinderGeometry(.12,.1,.7,7),pants);leg.position.set(side*.15,.48,0);g.add(leg);legs.push(leg);
  const foot=new T.Mesh(new T.BoxGeometry(.2,.12,.32),shoe);foot.position.set(side*.15,.12,.07);g.add(foot);
 }
 g.position.set(x,0,z);scene.add(g);pedestrians.push({g,axis,dir,phase:Math.random()*6.28,arms,legs,home:axis?z:x});
}
for(let i=0;i<34;i++){let axis=i%2,road=(Math.floor(i/2)%7-3)*275,lane=(Math.floor(i/14)%2?1:-1)*19,along=(Math.random()-.5)*1800;makePedestrian(axis?along:road+lane,axis?road+lane:along,[0x3479a8,0xb85b45,0x6a8b55,0xd1a34b,0x815e9d,0xe0ded2][i%6],axis,i%3?1:-1)}
const missionPts=[{x:500,z:500,name:'Mirador',reward:1000},{x:-750,z:700,name:'Aeropuerto',reward:1500},{x:850,z:-900,name:'Puerto',reward:2000},{x:0,z:-1150,name:'Playa',reward:2500}];let missionIndex=0,cash=2500,keys={};let marker=mesh(new T.CylinderGeometry(8,8,.35,24),material(0xffd64b),missionPts[0].x,.35,missionPts[0].z,false);let beacon=mesh(new T.SphereGeometry(3,14,12),material(0xffe26b),missionPts[0].x,5,missionPts[0].z,false);
addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=true;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))e.preventDefault();if(e.key.toLowerCase()==='e')interact()});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=false);
function toast(t){let el=document.getElementById('toast');el.textContent=t;el.style.display='block';setTimeout(()=>el.style.display='none',2000)}
function interact(){if(car){player.x=car.position.x+5;player.z=car.position.z+4;scene.add(playerModel);car=null;toast('Has bajado del coche');return}let nearest=null,dist=13;traffic.forEach(v=>{let d=Math.hypot(v.position.x-player.x,v.position.z-player.z);if(d<dist){dist=d;nearest=v}});if(nearest){car=nearest;scene.remove(playerModel);toast('Vehículo listo · conduce');}}
function update(){
 const now=Date.now()*.006;
 clouds.forEach(c=>{c.position.x+=.035;if(c.position.x>1350)c.position.x=-1350});traffic.forEach(v=>{if(v===car)return;let a=v.userData.axis,dir=v.userData.dir,sp=v.userData.speed;if(a){v.position.x+=dir*sp;if(v.position.x>1250)v.position.x=-1250;if(v.position.x< -1250)v.position.x=1250}else{v.position.z+=dir*sp;if(v.position.z>1250)v.position.z=-1250;if(v.position.z< -1250)v.position.z=1250}});
 pedestrians.forEach(p=>{p.phase+=.09;let step=Math.sin(p.phase)*.42;if(p.axis){p.g.position.x+=p.dir*.18;if(p.g.position.x>1220)p.g.position.x=-1220;if(p.g.position.x< -1220)p.g.position.x=1220}else{p.g.position.z+=p.dir*.18;if(p.g.position.z>1220)p.g.position.z=-1220;if(p.g.position.z< -1220)p.g.position.z=1220}if(p.arms)p.arms.forEach((a,i)=>a.rotation.x=(i?1:-1)*step);if(p.legs)p.legs.forEach((l,i)=>l.rotation.x=(i?-1:1)*step);if(p.model){p.model.position.copy(p.g.position);p.model.rotation.y=p.axis?(p.dir>0?Math.PI/2:-Math.PI/2):(p.dir>0?0:Math.PI)}});
 let speed=car?0.0:(keys.shift?3.5:2.1);if(!car){let dx=0,dz=0;if(keys.w||keys.arrowup)dz-=1;if(keys.s||keys.arrowdown)dz+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;let len=Math.hypot(dx,dz)||1;player.x+=dx/len*speed;player.z+=dz/len*speed;playerModel.position.set(player.x,0,player.z);if(realisticPlayer){realisticPlayer.position.set(player.x,0,player.z);if(dx||dz){realisticPlayer.rotation.y=Math.atan2(dx,dz);setPlayerAnimation(keys.shift?'Run':'Walk')}else setPlayerAnimation('Idle')}if(dx||dz){playerModel.rotation.y=Math.atan2(dx,dz);shirt.rotation.x=Math.sin(Date.now()*.012)*.12;}}else{if(keys.a||keys.arrowleft)car.rotation.y+=.045;if(keys.d||keys.arrowright)car.rotation.y-=.045;let forward=(keys.w||keys.arrowup )?3.2:(keys.s||keys.arrowdown)?-1.8:0;car.position.x-=Math.sin(car.rotation.y)*forward;car.position.z-=Math.cos(car.rotation.y)*forward;player.x=car.position.x;player.z=car.position.z}
player.x=Math.max(-1250,Math.min(1250,player.x));player.z=Math.max(-1250,Math.min(1250,player.z));let p=car||playerModel;camera.position.lerp(new T.Vector3(player.x,car?9:7,player.z+(car?17:12)),.15);camera.lookAt(player.x,car?2:1.5,player.z);
let target=missionPts[missionIndex];if(target&&Math.hypot(player.x-target.x,player.z-target.z)<32){cash+=target.reward;missionIndex++;toast('OBJETIVO COMPLETADO +$'+target.reward.toLocaleString('es-ES'));if(missionIndex>=missionPts.length){document.getElementById('mission').innerHTML='🏆 <b>Todos los recorridos completados.</b><br>¡Explora la ciudad libremente!';marker.visible=false;beacon.visible=false}else{target=missionPts[missionIndex];marker.position.set(target.x,.35,target.z);beacon.position.set(target.x,5,target.z);document.getElementById('mission').innerHTML='📍 <b>Nuevo destino: '+target.name+'</b><br>Recompensa: $'+target.reward.toLocaleString('es-ES')}}document.getElementById('stats').textContent='💵 $'+cash.toLocaleString('es-ES')+'　'+(car?'🚗 En coche':'🚶 A pie')}
function minimap(){let c=document.getElementById('map').getContext('2d');c.fillStyle='#538d58';c.fillRect(0,0,190,190);c.fillStyle='#2d87a4';c.fillRect(0,0,190,23);c.fillStyle='#555';for(let r=-1100;r<=1100;r+=275){let q=(r+1300)/2600*190;c.fillRect(q-2,0,4,190);c.fillRect(0,q-2,190,4)}c.fillStyle='#c9c6b6';for(let x=-1050;x<=1050;x+=110)for(let z=-1050;z<=1050;z+=110){if(Math.abs(x%275)<72||Math.abs(z%275)<72)continue;c.fillRect((x+1300)/2600*190,(z+1300)/2600*190,5,5)}c.fillStyle='#ffe05a';if(missionIndex<missionPts.length){let t=missionPts[missionIndex];c.fillRect((t.x+1300)/2600*190-3,(t.z+1300)/2600*190-3,7,7)}c.fillStyle='#fff';c.fillRect((player.x+1300)/2600*190-3,(player.z+1300)/2600*190-3,7,7)}
const clock=new T.Clock();function frame(){let dt=Math.min(clock.getDelta(),.05);update();if(playerMixer)playerMixer.update(dt);crowdMixers.forEach(m=>m.update(dt));renderer.render(scene,camera);minimap();requestAnimationFrame(frame)}frame();addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});document.getElementById('loading').style.display='none';
}catch(e){document.getElementById('loading').textContent='Error al iniciar: '+e.message;console.error(e)}})();
