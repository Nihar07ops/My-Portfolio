import * as T from './three.js';

export function campusDetails(scene,motion,reduced){
 const cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,12),orb=new T.SphereGeometry(1,8,5),wheel=new T.TorusGeometry(.32,.036,6,20);
 const palette=new Map();
 function mesh(parent,geo,color,x,y,z,w=1,h=1,d=1){
  if(!palette.has(color))palette.set(color,new T.MeshStandardMaterial({color,roughness:.72}));
  const m=new T.Mesh(geo,palette.get(color));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 function group(x,y,z){const g=new T.Group();g.position.set(x,y,z);scene.add(g);return g}
 function rod(g,a,b,r,c){
  const v=new T.Vector3(...a),u=new T.Vector3(...b),dir=u.clone().sub(v),mid=v.add(u).multiplyScalar(.5);
  const m=mesh(g,round,c,mid.x,mid.y,mid.z,r,dir.length(),r);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
 }
 const board=group(1.9,.13,-3.5);
 for(const x of [-1.03,1.03])mesh(board,cube,0x554c3e,x,1,0,.09,2,.12);
 mesh(board,cube,0x6e5443,0,1.48,0,2.33,1.15,.15);
 mesh(board,cube,0xbd9870,0,1.48,.085,2.16,.98,.025);
 const ink=[0x577665,0xc37253,0x546d82];
 for(let i=0;i<3;i++){const x=(i-1)*.64;mesh(board,cube,0xf0dfba,x,1.47,.12,.52,.72,.025);
 mesh(board,cube,ink[i],x,1.62,.14,.43,.21,.018);for(let j=0;j<3;j++)mesh(board,cube,0x867860,x,1.43-j*.065,.36-j*.04,.018,.02);
 mesh(board,orb,0xd8af63,x,1.8,.16,.025,.025,.015)}
 motion.wall(1.9,-3.5,2.32,.19,2.2);
 const bike=group(2.4,.14,10.8);
 for(const x of [-.52,.52]){mesh(bike,wheel,0x2f3936,x,.34,0);for(let j=0;j<6;j++){const a=j*Math.PI/6;rod(bike,[x-.30*Math.cos(a),.34-.30*Math.sin(a),0],[x+.30*Math.cos(a),.34+.30*Math.sin(a),0],.009,0x9caaa2)}}
 for(const [a,b] of [[[-.52,.34,0],[-.19,.78,0]],[[-.19,.78,0],[0,.33,0]],[[0,.33,0],[-.52,.34,0]],[[-.19,.78,0],[.34,.79,0]],[[.34,.79,0],[0,.33,0]],[[.52,.34,0],[.31,.96,0]]])rod(bike,a,b,.031,0x457b72);
 mesh(bike,cube,0x59483a,-.21,.85,0,.31,.075,.14);mesh(bike,cube,0x565e55,.31,.97,0,.07,.045,.39);motion.wall(2.4,10.8,1.6,.25,1.12);
 const birds=[];for(let i=0;i<3;i++){const g=group(0,0,0);mesh(g,orb,0x515751,0,0,0,.092,.09,.17);mesh(g,orb,0x65685a,0,.09,.083,.061,.067,.066);for(const side of [-1,1])mesh(g,orb,0x444f4d,side*.08,.012,0,.1,.025,.125);birds.push(g)}
 const counter=group(13.35,.135,4.0);
 mesh(counter,cube,0x795b43,0,.42,0,1.6,.82,.65);mesh(counter,cube,0xcaaf84,0,.86,0,1.74,.085,.78);
 mesh(counter,round,0x849693,-.45,1.12,0,.215,.43,.215);mesh(counter,orb,0x596c67,-.45,1.35,0,.23,.06,.23);
 const cup=mesh(counter,round,0xc78050,.37,.985,0,.093,.17,.093),tea=mesh(counter,round,0x764622,.37,1.065,0,.079,.01,.079);
 const steam=[];for(let i=0;i<4;i++)steam.push(mesh(counter,orb,0xdacfc0,.37,1.13,0,.019,.041,.021));
 motion.wall(13.35,4,1.7,.75,.95);
 const button=document.querySelector('#local-action'),note=document.querySelector('#local-note');
 const places=[{x:1.9,z:-3.5,label:'Read the noticeboard'},{x:2.4,z:10.8,label:'Ring the cycle bell'},{x:13.35,z:4,label:'Pour a cup of chai'}];
 let nearest=-1,clock=0,bellTime=-100,chaiTime=-100;
 function interact(){
  if(nearest===0){openPanel('notices');return}
  if(nearest===1){bellTime=clock;note.textContent='The pigeons lift off beside the cycle stand.';
   if(document.querySelector('#sound').getAttribute('aria-pressed')==='true'){const a=audio();for(const hz of [1460,2180]){const o=a.createOscillator(),g=a.createGain();o.frequency.value=hz;g.gain.setValueAtTime(.045,a.currentTime);g.gain.exponentialRampToValueAtTime(.0001,a.currentTime+1);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+1)}}}
  if(nearest===2){chaiTime=clock;note.textContent='A fresh cup of chai is steaming on the counter.'}
 }
 button.onclick=interact;
 return (time,position,enabled)=>{
  clock=time;const next=enabled?places.findIndex(p=>Math.hypot(p.x-position.x,p.z-position.z)<3.5):-1;
  if(next!==nearest){nearest=next;button.hidden=next<0;note.textContent='';if(next>=0)button.textContent=places[next].label}
  const age=time-bellTime,flight=age<4?Math.sin(Math.PI*age/4):0;
  birds.forEach((g,i)=>{g.position.set(3.1+i*.29+flight*2,.25+(reduced?0:flight*(1.9+i*.22)),10.4-i*.35-flight);g.rotation.y=i*.8;g.children.slice(2).forEach((w,k)=>w.rotation.z=flight*(reduced?0:Math.sin(time*21))*(k?1:-1))});
  const served=time-chaiTime<9;cup.visible=tea.visible=served;steam.forEach((s,i)=>{s.visible=served&&!reduced;const f=(time*.7+i*.25)%1;s.position.set(.37+Math.sin(f*6+i)*.035,1.12+f*.29,0);s.scale.x=.012+.019*f});
 };
}
