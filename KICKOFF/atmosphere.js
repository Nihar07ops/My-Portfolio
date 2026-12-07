import * as T from './three.js';

// Small separate meshes keep the same animation visible in both renderers.
export function campusWeather(scene, rand, reduced){
 const leaves=new T.Group(),splashes=new T.Group();scene.add(leaves,splashes);
 const leafShape=new T.SphereGeometry(1,5,3),ring=new T.RingGeometry(.86,1,20);
 const leafColors=[0x839658,0x677e42,0xa58a48];
 for(let i=0;i<36;i++){
  const p=new T.Mesh(leafShape,new T.MeshStandardMaterial({color:leafColors[i%3]}));
  p.userData={x:rand()*40-20,z:rand()*18-6,phase:rand()*8};
  p.scale.set(.09,.018,.041);leaves.add(p)
 }
 for(let i=0;i<28;i++){
  const p=new T.Mesh(ring,new T.MeshBasicMaterial({color:0xa9bbac,side:T.DoubleSide}));
  p.position.set(rand()*36-18,.153,rand()*4+.2);p.rotation.x=-Math.PI/2;p.userData.phase=rand();splashes.add(p)
 }
 return (time,raining)=>{
  leaves.visible=!reduced;splashes.visible=raining&&!reduced;
  for(const p of leaves.children){
   const t=time*.33+p.userData.phase,f=t%1;
   p.position.set(p.userData.x+f*2.4+Math.sin(t*9)*.35,.2+(1-f)*4.7,p.userData.z+Math.sin(t*7)*.6);
   p.rotation.set(t*4,t*7,t*3)
  }
  for(const p of splashes.children){const age=(time*.79+p.userData.phase)%1;p.scale.setScalar(.022+.28*age);p.visible=age<.88}
 }
}
