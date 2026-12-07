import {World,Body,Vec3,Box,Sphere,Plane,Material,ContactMaterial,RaycastResult} from './cannon.js';

export function campusMotion(){
 const world=new World({gravity:new Vec3(0,-9.81,0),allowSleep:true});
 const floor=new Material(),leather=new Material(),stone=new Material(),shoes=new Material();
 function pair(a,b,friction,restitution){world.addContactMaterial(new ContactMaterial(a,b,{friction,restitution}))}
 pair(leather,floor,.37,.48);pair(leather,stone,.36,.6);pair(shoes,floor,0,0);pair(shoes,stone,0,0);pair(shoes,leather,.22,.25);
 const base=new Body({mass:0,material:floor,shape:new Plane(),collisionFilterGroup:2});
 base.quaternion.setFromEuler(-Math.PI/2,0,0);base.position.y=.13;world.addBody(base);
 function wall(x,z,width,depth,height,y=height/2){world.addBody(new Body({mass:0,material:stone,shape:new Box(new Vec3(width/2,height/2,depth/2)),position:new Vec3(x,y,z),collisionFilterGroup:2}))}
 const player=new Body({mass:72,position:new Vec3(4,.51,4),material:shoes,fixedRotation:true,linearDamping:0,allowSleep:false});
 player.addShape(new Sphere(.36));player.addShape(new Sphere(.3),new Vec3(0,.77,0));world.addBody(player);
 const ball=new Body({mass:.43,shape:new Sphere(.17),material:leather,linearDamping:.06,angularDamping:.22,collisionFilterGroup:4});

 function place(body,x,y,z){body.position.set(x,y,z);body.previousPosition.copy(body.position);body.velocity.setZero();body.angularVelocity.setZero();body.force.setZero();body.wakeUp();world.broadphase.dirty=true}
 function resetBall(){place(ball,-14,.37,7.4)}
 for(const x of [-21,21])wall(x,4,.15,21,5);
 for(const z of [-6.5,14])wall(0,z,42,.12,4);
 let rainy=false;
 function step(x,z,dt){
  const v=player.velocity,wet=rainy&&player.position.z<4.9&&player.position.z>-.5;
  const dx=x-v.x,dz=z-v.z,length=Math.hypot(dx,dz);
  const maximum=(wet?8.2:13)*dt,scale=length?Math.min(1,maximum/length):0;
  v.x+=dx*scale;v.z+=dz*scale;
  if(ball.position.y<.34){const rate=ball.position.x<-5&&ball.position.z>4?.96:.58;ball.velocity.x*=Math.exp(-rate*dt);ball.velocity.z*=Math.exp(-rate*dt)}
  world.step(dt);
  if(ball.position.y<-2||Math.abs(ball.position.x)>22||ball.position.z>15||ball.position.z<-8)resetBall()
 }
 function cameraDistance(origin,direction,distance){const hit=new RaycastResult(),end=new Vec3(origin.x+direction.x*distance,origin.y,origin.z+direction.z*distance);
 world.raycastClosest(new Vec3(origin.x,origin.y,origin.z),end,{collisionFilterMask:2,skipBackfaces:true},hit);return hit.hasHit?Math.max(.22,hit.distance-.22):distance}
 return {setWet:value=>{rainy=value},setPenaltyBall:()=>{if(!ball.world)world.addBody(ball);place(ball,-14.4,.31,8.8)},removePenaltyBall:()=>{if(ball.world)world.removeBody(ball)},launchPenalty:(x,y,z)=>{ball.wakeUp();ball.velocity.set(x,y,z);ball.angularVelocity.set(0,0,-6)},player,ball,step,wall,cameraDistance,arrive:(x,z)=>place(player,x,.52,z)}
}
