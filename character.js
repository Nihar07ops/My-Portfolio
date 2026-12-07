import * as T from './three.js';
const sphere=new T.SphereGeometry(1,10,7),box=new T.BoxGeometry(),cache=new Map();
function material(color){if(!cache.has(color))cache.set(color,new T.MeshStandardMaterial({color,roughness:.77}));return cache.get(color)}
function joint(parent,x,y,z){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function shape(parent,geo,color,x,y,z,w,h,d){const mesh=new T.Mesh(geo,material(color));mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh}
export function student(scene,coat,canopy,skin=0xad7458){
 const root=joint(scene,0,0,0),hips=joint(root,0,.88,0),torso=joint(hips,0,.035,0);
 const oval=(p,c,x,y,z,w,h,d)=>shape(p,sphere,c,x,y,z,w,h,d);
 const cloth=0x344858,hair=0x302d2b;
 oval(hips,cloth,0,.035,0,.21,.15,.14);
 oval(torso,coat,0,.245,0,.244,.32,.155);
 oval(torso,skin,0,.55,0,.073,.09,.074);
 for(const s of [-1,1]){
  const collar=shape(torso,box,0xe2d9be,s*.047,.49,.105,.077,.078,.025);collar.rotation.z=s*.47;
  shape(torso,box,0x424f49,s*.158,.29,.103,.037,.35,.037).rotation.z=-s*.075
 }
 shape(torso,box,0x4a5b55,0,.266,-.153,.30,.39,.14);
 const head=joint(torso,0,.69,.008);
 oval(head,skin,0,0,0,.145,.188,.139);oval(head,hair,0,.102,-.015,.15,.114,.145);
 oval(head,hair,0,.028,-.097,.145,.13,.068);
 for(const s of [-1,1]){
  oval(head,skin,s*.141,-.009,0,.027,.044,.023);
  oval(head,0x29292a,s*.056,.012,.126,.018,.008,.009);
  oval(head,hair,s*.055,.036,.128,.028,.008,.009).rotation.z=s*.09
 }
 oval(head,skin,0,-.012,.138,.023,.035,.028);
 oval(head,0x834f43,0,-.073,.122,.033,.006,.007);
 const legs=[],arms=[];
 for(const s of [-1,1]){
  const hip=joint(hips,s*.104,-.016,0),knee=joint(hip,0,-.41,0);
  oval(hip,cloth,0,-.19,0,.10,.24,.105);oval(knee,cloth,0,-.18,0,.073,.218,.084);
  oval(knee,0x3b4140,0,-.366,.05,.084,.072,.147);
  oval(knee,0xc4c5b0,0,-.414,.052,.087,.024,.148);legs.push([hip,knee]);
  const shoulder=joint(torso,s*.218,.417,0),elbow=joint(shoulder,0,-.255,0);
  oval(shoulder,coat,0,-.11,0,.077,.171,.084);
  oval(elbow,coat,0,-.12,0,.060,.15,.066);
  oval(elbow,skin,0,-.255,.012,.056,.077,.051);
  arms.push([shoulder,elbow])
 }
 const umbrella=joint(root,.20,2.10,.135);
 shape(umbrella,new T.CylinderGeometry(.012,.012,1,8),0x5b5c55,0,-.48,0,1,1,1);
 const points=[new T.Vector2(.002,.19),new T.Vector2(.24,.16),new T.Vector2(.48,.086),new T.Vector2(.67,-.052)];
 const canopyMesh=shape(umbrella,new T.LatheGeometry(points,12),canopy,0,0,0,1,1,1);canopyMesh.material=material(canopy).clone();canopyMesh.material.side=T.DoubleSide;
 for(let i=0;i<12;i++){const angle=i*Math.PI/6;const rib=oval(umbrella,0x655e48,Math.sin(angle)*.59,-.004,Math.cos(angle)*.59,.009,.009,.099);rib.rotation.y=angle}
 root.userData.pose=(phase,amount,time)=>{
  hips.position.y=.88+Math.cos(phase*2)*.022*amount;torso.rotation.z=Math.sin(phase)*.037*amount;
  for(let i=0;i<2;i++){const f=phase+i*Math.PI;legs[i][0].rotation.x=Math.sin(f)*.48*amount;legs[i][1].rotation.x=Math.max(0,-Math.cos(f))*.69*amount;
   arms[i][0].rotation.x=i?-.26:-Math.sin(f)*.35*amount;arms[i][1].rotation.x=i?-1.45:-.17}
  head.rotation.y=.09*Math.sin(time*.62);umbrella.rotation.z=-.10+Math.sin(time*1.4)*.035
 };root.userData.pose(0,0,0);return root
}
