import * as T from './three.js';
import {campusDetails} from './campus-details.js';
import {surfaces} from './surfaces.js';
import {student} from './character.js';
import {campusWeather} from './atmosphere.js';
import {depthRenderer} from './depth-renderer.js';
import {shootout} from './shootout.js';
import {campusMotion} from './motion.js';
const canvas=document.querySelector('#campus');
let renderer;
try{renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,preserveDrawingBuffer:true})}catch{renderer=depthRenderer(canvas)}
build();
function build(){
const scene=new T.Scene(),overview=new T.PerspectiveCamera(47,1,.15,180), clock=new T.Clock(),reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion=campusMotion();
const eyes=new T.PerspectiveCamera(58,1,.15,180);
let camera=overview;
const eyeOffset=new T.Vector3(),lookPoint=new T.Vector3();
let seed=3127;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
const geo={box:new T.BoxGeometry(),tree:new T.IcosahedronGeometry(1,1),trunk:new T.CylinderGeometry(.76,1,1,7),roof:new T.ConeGeometry(1,1,4),cone:new T.ConeGeometry(1,1,12),ball:new T.SphereGeometry(1,12,8)};
const finishes=surfaces();geo.brick=geo.glass=geo.paving=geo.box;
const meshes=new Map(),mat=new T.MeshStandardMaterial({roughness:.83,flatShading:true}),obj=new T.Object3D();
function add(type,x,y,z,w,h,d,col,ry=0,rz=0){obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(0,ry,rz);obj.updateMatrix();if(!meshes.has(type))meshes.set(type,[]);meshes.get(type).push([obj.matrix.clone(),new T.Color(col)])}
const box=(...a)=>add('box',...a);const cylinder=(...a)=>add('trunk',...a);
box(0,-.45,0,170,.8,135,0x739289);
for(let i=0;i<65;i++){const x=rand()*160-80,z=-28-rand()*23;add('tree',x,1,z,7+rand()*8,4+rand()*6,7,0x728e83)}
box(0,.015,2.2,76,.12,5.4,0x97a4a2);box(0,.02,11,63,.14,2.4,0xaba99b);box(3,.04,1,3,.17,32,0xb2b0a3);
function signs(title,x,y,z,width){const c=document.createElement('canvas');c.width=1024;c.height=100;const ctx=c.getContext('2d');ctx.fillStyle='#354b45';ctx.fillRect(0,0,1024,100);ctx.strokeStyle='#d8cdb1';ctx.strokeRect(8,8,1008,84);ctx.fillStyle='#fff0cf';ctx.font='bold 50px Georgia';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(title,512,52,975);const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;const p=new T.Mesh(new T.PlaneGeometry(width,width/10.24),new T.MeshBasicMaterial({map:tx}));p.position.set(x,y,z);scene.add(p)}
function block(x,z,bays,floors){
 const w=bays*1.72,h=floors*1.73;for(let bay=0;bay<bays;bay++)for(let floor=0;floor<floors;floor++)add("brick",x+(bay-(bays-1)/2)*1.72,(floor+.5)*1.73,z,1.72,1.73,4.9,0xffffff);
 for(let l=0;l<floors;l++){const y=l*1.73;box(x,y+.14,z+.55,w+.55,.18,5.3,0xdfc7a3);box(x,y+1.49,z+2.57,w+.3,.14,.8,0xdebb92);
 for(let j=0;j<bays;j++){const xx=x+(j-(bays-1)/2)*1.72;if(rand()>.76)box(xx,y+.94,z+2.47,1.2,1.03,.1,0xe3ca92);else add("glass",xx,y+.94,z+2.47,1.2,1.03,.1,0xffffff);box(xx,y+.92,z+2.55,.06,1.06,.08,0xc4a082);box(xx,y+.82,z+2.55,1.2,.055,.1,0xa7a59a);box(xx-.78,y+.8,z+2.83,.19,1.5,.35,0xe1c7a7)}}
 box(x,h+.06,z,w+.65,.23,5.6,0x6e756e);box(x,h+.29,z,w+.2,.24,5,0xc19d7f);
 for(let j=0;j<3;j++)box(x+(j-1)*w/3,h+.6,z-.5,1.4,.5,.85,0x919b90)
}
block(-3,-11,9,4);block(8,-13,4,3);block(-15,-13,5,3);signs('SIR M VISHVESHWARAYA BLOCK',-3,4.9,-7.96,12.4);
box(-3,2,-6.9,6.3,.24,2.8,0x596d65);for(const x of [-5.5,-.5])cylinder(x,1,-5.75,.13,2,.13,0xdac8aa);
for(let i=0;i<4;i++)box(-3,.13+i*.12,-4.95-i*.28,6,.26+i*.15,.43,0xb2ada0);
const windCrowns=[];
function tree(x,z,h){
 if(z>-15){
  for(let j=0;j<12;j++){const angle=j*2.4,spread=(j%4)*h*.13;
   add('tree',x+Math.sin(angle)*spread,h*.81+rand()*h*.23,z+Math.cos(angle)*spread,h*.21,h*.15,h*.18,[0x395e4a,0x4e7553,0x769563][j%3],angle)}
  for(let j=0;j<4;j++){const a=j*1.64;add('trunk',x+Math.sin(a)*.34,h*.55,z+Math.cos(a)*.34,.105,h*.38,.1,0x695a49,a,.47)}
  const crown=new T.Group();crown.position.set(x,h*.8,z);
  for(let j=0;j<5;j++){const a=j*1.28,m=new T.Mesh(geo.tree,new T.MeshStandardMaterial({color:j%2?0x829a59:0x638454}));m.position.set(Math.cos(a)*h*.37,(j%2)*.42,Math.sin(a)*h*.34);m.scale.set(h*.16,h*.12,h*.15);crown.add(m)}
  scene.add(crown);windCrowns.push(crown);
 }
motion.wall(x,z,.52,.52,h*.72);cylinder(x,h*.36,z,.25,h*.72,.25,0x685745);for(let i=0;i<7;i++){const a=i*2.4;add('tree',x+Math.cos(a)*h*.21,h*(.7+.24*rand()),z+Math.sin(a)*h*.21,h*(.31+.09*rand()),h*.31,h*.34,[0x52775a,0x608564,0x668b6a,0x809769,0x476f60][Math.floor(rand()*5)],rand()*3)}}
for(let i=0;i<26;i++)tree(-31+i*2.55,-17-rand()*3,4+rand()*4);
for(const [x,z,h] of [[-22,-1,6],[-19,-4,5],[14,-6,6],[20,-2,5],[22,6,6],[-19,15,5],[19,15,6],[-26,5,6],[9,-3,5],[-11,-4,4]])tree(x,z,h);
box(-13,.02,8.8,15,.16,8.9,0x728e65);for(const x of [-20,-13,-6])box(x,.12,8.8,.07,.04,7.6,0xd5d4ae);for(const z of [5,12.6])box(-13,.12,z,14,.04,.07,0xd5d4ae);
for(const x of [-20,-6]){for(const z of [7.7,9.9])cylinder(x,.8,z,.06,1.55,.06,0xe9dfbc);box(x,1.55,8.8,.09,.1,2.3,0xe9dfbc)}
box(15,1.12,1,5,2.24,3.4,0xd2aa76);box(15,1.2,2.73,3.85,1,.08,0x3c5852);box(15,.7,2.95,4.3,.15,.64,0xc7986b);for(let i=0;i<15;i++)box(12.48+i*.36,2.46,1.3,.36,.17,4.5,i%2?0xa56553:0xebd3ab);signs('CANTEEN',15,2.05,2.85,3.2);
for(const x of [-5,0,5,10]){box(x,2.75,11,5.15,.18,2.7,0x627873);for(const z of [10,12])cylinder(x,1.4,z,.075,2.8,.075,0x526662)}
for(const x of [-16,-9,6,18]){box(x,.59,.05,2,.16,.56,0x926e51);box(x,.88,-.18,2,.43,.12,0xa7845c);for(const dx of [-.72,.72])box(x+dx,.28,.05,.12,.55,.42,0x485e55)}
for(const x of [-21,-13,5,11,20]){cylinder(x,1.65,-.7,.085,3.3,.085,0x485e5c);box(x,3.45,-.7,.45,.52,.45,0xffdd99);box(x,3.76,-.7,.58,.1,.58,0x54645c)}
for(let i=0;i<115;i++){let x=rand()*54-27,z=rand()*4+.2;box(x,.102,z,rand()*.9+.12,.012,.025,0xc0cfbf)}
// Staggered pavers, wet patches and pools of reflected lamplight.
for(let row=0;row<7;row++)for(let column=0;column<43;column++){
 const x=-24+column*1.13+(row%2)*.56,z=-.06+row*.74;
 add("paving",x,.082,z,1.114,.014,.722,0xffffff)
}
const pools=new T.Group();scene.add(pools);
const waterMat=new T.MeshStandardMaterial({color:0xa4b6ae,roughness:.12});
for(let i=0;i<30;i++){const x=rand()*44-22,z=rand()*4+.18;const patch=new T.Mesh(geo.ball,waterMat);patch.scale.set(.19+rand()*.8,.006,.09+rand()*.22);patch.position.set(x,.099,z);pools.add(patch)}
for(const x of [-20,-15,-10,-5,0,5,10]){
 for(let j=0;j<7;j++)box(x+j*.52,.34,-7.72,.495,.28,.25,j%2?0xad7c5f:0xaa795e)
}
// Striped red-and-gold touchline flags and rail banners at the football ground.
for(const x of [-20,-6])for(const z of [5,12.6]){
 cylinder(x,.73,z,.025,1.32,.025,0xf6eee0);
 box(x+.16,1.27,z,.32,.19,.018,0xb71932);
 box(x+.16,1.19,z,.32,.034,.02,0xe2b754)
}
for(let n=0;n<4;n++){
 const x=-18.4+n*3.3;box(x,.64,13.12,3.18,.83,.08,n%2?0x27272a:0xac1930);
 box(x,1.04,13.12,3.18,.05,.10,0xebc266);
}
for(const [type,items] of meshes){const m=new T.InstancedMesh(geo[type],finishes[type]||mat,items.length);items.forEach(([mx,c],i)=>{m.setMatrixAt(i,mx);m.setColorAt(i,c)});scene.add(m)}
motion.wall(15,1.2,5.2,3.9,2.4);
for(const x of [-16,-9,6,18])motion.wall(x,0,2.05,.67,1);
for(const x of [-21,-13,5,11,20])motion.wall(x,-.7,.18,.18,3.4);
for(const x of [-5,0,5,10])for(const z of [10,12])motion.wall(x,z,.17,.17,2.8);
for(const x of [-20,-6]){for(const z of [7.7,9.9])motion.wall(x,z,.12,.12,1.55);motion.wall(x,8.8,.12,2.3,.13,1.55)}
const football=new T.Group();scene.add(football);
const shell=new T.IcosahedronGeometry(.17,1),positions=shell.attributes.position;
for(let i=0;i<positions.count;i+=3){
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(positions.array.slice(i*3,i*3+9),3));g.computeVertexNormals();
 football.add(new T.Mesh(g,new T.MeshStandardMaterial({color:i%12===0?0x263330:0xf2ebd7})));
}
const visitor=student(scene,0xc52035,0x272329),guide=student(scene,0x302b30,0xb11b34);visitor.position.set(4,0,4);guide.position.set(5.3,0,3.6);
const walkers=[
 {body:student(scene,0x914e42,0xa9b6a1),z:2.6,offset:2},
 {body:student(scene,0x557769,0x706e8e),z:4,offset:10}
];
const weather=campusWeather(scene,rand,reduce);
const shadowGeometry=new T.CircleGeometry(1,22);
const shadows=[visitor,...walkers.map(w=>w.body)].map(body=>{
 const group=new T.Group();const patch=new T.Mesh(shadowGeometry,new T.MeshBasicMaterial({color:0x637571}));
 patch.rotation.x=-Math.PI/2;patch.scale.set(.53,.28,1);group.add(patch);scene.add(group);return {body,group}
});
const detailTick=campusDetails(scene,motion,reduce);
const scarfModels=scarfSpots.map(([x,z],i)=>{
 const group=new T.Group();
 const stripe=(w,h,px,py,red)=>{
  const piece=new T.Mesh(new T.BoxGeometry(w,h,.08),new T.MeshStandardMaterial({color:red?0xc90d33:0xffdc88}));
  piece.position.set(px,py,0);group.add(piece);
 };
 stripe(1.12,.22,0,0,true);
 for(const side of [-1,1]){stripe(.19,.36,side*.47,-.12,true);stripe(.10,.23,side*.30,0,false);stripe(.19,.065,side*.47,-.27,false)}
 group.position.set(x,1.25,z);group.visible=!scarves.has(i);scene.add(group);return group;
});
const match=shootout(scene,motion);
const hemi=new T.HemisphereLight(0xfff2db,0x728779,2.1),sun=new T.DirectionalLight(0xffe9bb,2.35);sun.position.set(-16,25,16);scene.add(hemi,sun);
if(renderer.shadowMap){
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-29,right:29,top:28,bottom:-28,far:85});sun.shadow.normalBias=.035;
 scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
}
const count=reduce?0:340,rp=new Float32Array(count*6);for(let i=0;i<count;i++){rp[i*6]=rand()*64-32;rp[i*6+1]=rand()*21;rp[i*6+2]=rand()*46-23}const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(rp,3));const rain=new T.LineSegments(rg,new T.LineBasicMaterial({color:0xe1e9dc,transparent:true,opacity:.38}));rain.frustumCulled=false;scene.add(rain);
const target=new T.Vector3(),focus=new T.Vector3(-7,2.7,-4),keys=new Set(),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0);let walking=false,drag=null,yaw=.47,zoom=1;
let accumulated=0,stride=0,cameraReady=false;
const facing=new T.Vector3(0,0,1),desired=new T.Vector3(),cameraGoal=new T.Vector3();
window.changeHour=h=>{
 const raining=climate===2,clear=climate===0;
 scene.background=new T.Color((clear?[0xaacfe2,0xf4bb94,0x879dbb]:[0xb7c5c6,0xc8ab9e,0x849aad])[h]);
 scene.fog=new T.FogExp2(scene.background,clear?.008:raining?.021:.014);
 sun.color.setHex([0xffe9bb,0xffb983,0xe0eaff][h]);sun.intensity=clear?2.75:raining?1.25:1.65;
 rain.visible=pools.visible=raining;motion.setWet(raining);
 for(const actor of [visitor,guide,...walkers.map(w=>w.body)])actor.children.at(-1).visible=raining;
};changeHour(hour);
window.moveTour=i=>{match.leave();target.set(stops[i][5],0,i===0?-1.9:stops[i][6]);motion.arrive(target.x,target.z);walking=false;cameraReady=false;camera=eyes;size();canvas.focus({preventScroll:true})};
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.setSize(w,h,false);eyes.aspect=w/h;eyes.updateProjectionMatrix();overview.aspect=w/h;overview.updateProjectionMatrix()}
new ResizeObserver(size).observe(canvas);size();
canvas.onkeydown=e=>{if(match.active())return;const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','e'].includes(k)){e.preventDefault();if(!started)travel(0);if(k==='e'){if(nearbyScarf>=0){collectScarf();return}if(visitor.position.distanceTo(new T.Vector3(stops[current][5],0,stops[current][6]))<4)openPanel(stops[current][4])}else keys.add(k)}};window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));canvas.onblur=()=>keys.clear();
canvas.onpointerdown=e=>{if(started&&!match.active()){drag={x:e.clientX,y:e.clientY,start:e.clientX,moved:false};canvas.setPointerCapture(e.pointerId)}};canvas.onpointermove=e=>{if(drag){if(Math.abs(e.clientX-drag.start)>6)drag.moved=true;if(drag.moved)yaw-=(e.clientX-drag.x)*.008;drag.x=e.clientX}};canvas.onpointerup=e=>{if(drag&&!drag.moved){const r=canvas.getBoundingClientRect();ray.setFromCamera({x:(e.clientX-r.left)/r.width*2-1,y:1-(e.clientY-r.top)/r.height*2},camera);const pos=new T.Vector3();if(ray.ray.intersectPlane(plane,pos)){target.set(T.MathUtils.clamp(pos.x,-20,20),0,T.MathUtils.clamp(pos.z,-5,13));walking=true}}drag=null};canvas.onpointercancel=()=>drag=null;
window.drawCard=g=>{renderer.render(scene,camera);const w=canvas.width,h=canvas.height,s=Math.min(w/1200,h/655);g.drawImage(canvas,(w-1200*s)/2,(h-655*s)/2,1200*s,655*s,0,0,1200,655)};
let last=false,elapsed=0;function frame(){requestAnimationFrame(frame);const dt=Math.min(clock.getDelta(),.06);elapsed+=dt;const animTime=reduce?0:elapsed;weather(animTime,climate===2);for(const crown of windCrowns)crown.rotation.z=.027*Math.sin(animTime*1.38+crown.position.x);
for(const walker of walkers){const phase=(animTime*.82+walker.offset)%28;walker.body.position.set(-6+(phase<14?phase:28-phase),.13,walker.z);walker.body.rotation.y=phase<14?Math.PI/2:-Math.PI/2;walker.body.userData.pose(animTime*3.6+walker.offset,reduce?0:.8,animTime)}
for(const scarf of scarfModels){if(scarf.visible){scarf.rotation.y=animTime*.9;scarf.position.y=1.25+.11*Math.sin(animTime*2)}}
if(started&&!match.active()){
 const here=scarfSpots.findIndex(([x,z],i)=>!scarves.has(i)&&Math.hypot(motion.player.position.x-x,motion.player.position.z-z)<2.8);
 showNearbyScarf(here);
}
for(let i=0;i<scarfModels.length;i++)if(scarves.has(i))scarfModels[i].visible=false;
if(last!==started){size();last=started}
if(started&&match.active()&&!document.querySelector('dialog').open){accumulated+=dt;while(accumulated>=1/90){motion.step(0,0,1/90);match.step(1/90);accumulated-=1/90};visitor.position.set(-13.4,.13,9.55);visitor.rotation.y=-Math.PI/2;visitor.userData.pose(0,0,animTime)}
if(started&&!match.active()&&!document.querySelector('dialog').open){let x=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft')),z=Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'));desired.set(0,0,0);
if(x||z){walking=false;desired.set(x*Math.cos(yaw)+z*Math.sin(yaw),0,-x*Math.sin(yaw)+z*Math.cos(yaw)).normalize().multiplyScalar(3.5)}
else if(walking){desired.set(target.x-motion.player.position.x,0,target.z-motion.player.position.z);const dist=desired.length();if(dist<.12){walking=false;desired.set(0,0,0)}else desired.multiplyScalar(Math.min(3.5,2.6*dist)/dist)}
accumulated+=dt;while(accumulated>=1/90){motion.step(desired.x,desired.z,1/90);accumulated-=1/90}
const body=motion.player;visitor.position.set(body.position.x,body.position.y-.36,body.position.z);
const speed=Math.hypot(body.velocity.x,body.velocity.z);
if(speed>.12){facing.set(body.velocity.x/speed,0,body.velocity.z/speed);visitor.rotation.y+=Math.atan2(Math.sin(Math.atan2(facing.x,facing.z)-visitor.rotation.y),Math.cos(Math.atan2(facing.x,facing.z)-visitor.rotation.y))*(1-Math.exp(-12*dt))}
stride+=speed*dt*4.2;
visitor.userData.pose(stride,reduce?0:Math.min(speed/3.5,1),animTime);
const field=current===1;document.querySelector('#football-actions').hidden=!field;
if(!walking){let closest=stops.map(s=>Math.hypot(visitor.position.x-s[5],visitor.position.z-s[6]));let n=closest.indexOf(Math.min(...closest));if(closest[n]<3)near(n)}focus.lerp(visitor.position.clone().add(new T.Vector3(0,1,-1)),1-Math.exp(-3*dt))}
if(match.active()){eyes.position.set(-11.4,1.72,8.8);eyes.lookAt(-19,.85,8.8);guide.visible=false;cameraReady=false}
else if(started){
 // The guide faces the hirer. Dragging moves the guide around the visitor.
 const distance=eyes.aspect<1?5:4.4;
 eyeOffset.set(Math.sin(yaw),0,Math.cos(yaw));
 lookPoint.copy(visitor.position);lookPoint.y+=1.64;
 eyeOffset.multiplyScalar(motion.cameraDistance(lookPoint,eyeOffset,distance));
 guide.position.copy(visitor.position).add(eyeOffset);
 guide.rotation.y=yaw+Math.PI;
 guide.visible=false;
 cameraGoal.copy(guide.position);cameraGoal.y+=1.66;
 if(!cameraReady||reduce)eyes.position.copy(cameraGoal);else eyes.position.lerp(cameraGoal,1-Math.exp(-10*dt));cameraReady=true;
 lookPoint.copy(visitor.position);lookPoint.y=1.28;
 eyes.lookAt(lookPoint);
 }else{
 const orbit=.33+.10*Math.sin(animTime*.12),range=overview.aspect<1?33:24;
 overview.position.set(-5+range*Math.sin(orbit),5.6+.55*Math.sin(animTime*.13),-3+range*Math.cos(orbit));overview.lookAt(-4,2.2,-5);
 }
 for(const {body,group} of shadows)group.position.set(body.position.x+.15,.147,body.position.z+.07);
 football.visible=match.active();football.position.copy(motion.ball.position);football.quaternion.copy(motion.ball.quaternion);
detailTick(elapsed,visitor.position,started&&!match.active());
camera.updateMatrixWorld();
if(rain.visible){for(let i=0;i<rp.length;i+=6){rp[i+1]-=dt*12;if(rp[i+1]<0)rp[i+1]=21;rp[i+3]=rp[i]+.08;rp[i+4]=rp[i+1]-.42;rp[i+5]=rp[i+2]+.02}rg.attributes.position.needsUpdate=true}renderer.render(scene,camera)}frame()
}
