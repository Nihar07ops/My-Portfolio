import * as T from './three.js';
import {student} from './character.js';

export function shootout(scene,motion){
 const $=s=>document.querySelector(s);
 const keeper=student(scene,0xb85436,0x623636);
 keeper.children.at(-1).visible=false;
 const target=new T.Group();scene.add(target);
 const ring=new T.Mesh(new T.TorusGeometry(.13,.023,6,20),new T.MeshBasicMaterial({color:0xffd472}));
 ring.rotation.y=Math.PI/2;target.add(ring);
 keeper.visible=target.visible=false;
 let state='off',attempts=[],phase=0,elapsed=0,best=0,score=0;
 try{best=Number(localStorage.getItem('reva-penalty-best'))||0}catch{}
 let bendAcceleration=0,feinted=false,bite=0,biteSide=1;
 const zones=[...document.querySelectorAll('[data-zone]')];
 let diveStart=8.8,diveEnd=8.8,reaction=.24,flightTime=.6;
 const active=()=>state!=='off';
 function meter(){
  const side=Number($('#aim').value)/100,elevation=Number($('#height').value)/100;
  $('#power-label').textContent=$('#power').value+'%';
  target.position.set(-19.94,.40+.93*elevation,8.8-side*1.38);
  $('#aim-label').textContent=side===0?'Centre':Math.round(Math.abs(side)*100)+'% '+(side<0?'left':'right');
  $('#height-label').textContent=elevation<.33?'Low':elevation>.67?'High':'Mid-height';
  for(const button of zones)button.setAttribute('aria-pressed',String(button.dataset.zone===[$('#aim').value,$('#height').value].join(',')));
  return {side,elevation}
 }
 function hud(){
  const summary=state==='finished',aiming=state==='aim';
  $('#shot-count').textContent=summary?'FULL TIME':'PENALTY '+(state==='result'?attempts.length:Math.min(5,attempts.length+1))+' / 5';
  $('#match-score').textContent=score+' / 5 goals';
  $('#personal-best').textContent='Best on this device · '+best+' / 5';
  $('#score-strip').textContent=Array.from({length:5},(_,i)=>attempts[i]===undefined?'○':attempts[i]==='Goal'?'●':'×').join('  ');
  $('#shot-inputs').hidden=!aiming;
  $('#match-action').hidden=state==='flight';
  $('#match-action').textContent=summary?'Play again':state==='result'?'Next penalty':'Shoot';
  target.visible=aiming;
 }
 function ready(){state='aim';keeper.rotation.x=0;keeper.rotation.z=0;elapsed=0;bite=0;feinted=false;bendAcceleration=0;$('#feint').disabled=false;motion.setPenaltyBall();meter();$('#match-message').textContent='Pick a spot, watch the keeper, then shoot.';hud()}
 function start(){
  attempts=[];score=0;phase=.5;keeper.visible=true;
  document.body.classList.add('in-match');$('#pitch-hud').hidden=false;
  motion.arrive(-13.5,8.8);$('#aim').value=0;$('#height').value=45;
  ready();$('#aim').focus({preventScroll:true})
 }
 function leave(){if(!active())return;state='off';keeper.visible=target.visible=false;document.body.classList.remove('in-match');$('#pitch-hud').hidden=true;motion.removePenaltyBall();motion.arrive(-13,7);$('#match-start').focus({preventScroll:true})}
 function finish(result){
  attempts.push(result);if(result==='Goal')score++;
  state=attempts.length===5?'finished':'result';
  if(state==='finished'){best=Math.max(best,score);try{localStorage.setItem('reva-penalty-best',String(best))}catch{}}
  $('#match-message').textContent=state==='finished'?result+'! Final score: '+score+' from five penalties.':result+'! '+({Goal:'Past the keeper and over the line.',Saved:'The keeper got across. Try the opposite corner.',High:'Over the bar. Bring the height down.',Wide:'Outside the post. Bring your aim inside.',Miss:'The ball stayed out.'}[result]);hud()
 }
 function action(){
  if(state==='finished'){start();return}
  if(state==='result'){ready();return}
  if(state!=='aim')return;
  const {side,elevation}=meter();
  // Ballistic launch towards the selected point on the goal plane.
  const style=$('#strike').value,power=Number($('#power').value)/100;
  const flight=(style==='chip'?.94:style==='bend'?.71:.62)-.27*(power-.3);
  flightTime=flight;diveStart=keeper.position.z;
  // A keeper reads the early trajectory, and commits later after a dummy.
  reaction=feinted&&bite>.12?.35:.22;
  diveEnd=8.8+Math.max(-.92,Math.min(.92,(8.8-side*1.38-diveStart)*.68+Math.sin(phase)*.26));
  bendAcceleration=style==='bend'?(side<0?-1:1)*10:0;
  const lateral=-side*1.38/flight-.5*bendAcceleration*flight;
  motion.launchPenalty(-5.77/flight,(.40+.93*elevation-.31)/flight+4.905*flight,lateral);
  elapsed=0;state='flight';$('#match-message').textContent='Shot away…';hud()
 }
 function step(dt){
  if(!active())return;
  if(state==='aim'){
   phase+=dt*(1.7+attempts.length*.12);bite=Math.max(0,bite-dt);
   keeper.position.set(-19.55,.13,8.8+Math.sin(phase)*.72+biteSide*.75*Math.sin(Math.PI*bite/.85));
   keeper.rotation.y=Math.PI/2;keeper.userData.pose(phase*2,.3,phase);return;
  }
  if(state!=='flight')return;
  elapsed+=dt;
  const progress=Math.min(1,Math.max(0,(elapsed-reaction)/Math.max(.28,flightTime-reaction)));
  const ease=progress*progress*(3-2*progress);
  keeper.position.z=diveStart+(diveEnd-diveStart)*ease;
  keeper.position.y=.13+.19*Math.sin(Math.PI*progress);
  keeper.rotation.x=(diveEnd-diveStart)*ease*.57;
  motion.ball.velocity.z+=bendAcceleration*dt;const p=motion.ball.position;
  if(Math.abs(p.x+19.55)<.30&&Math.abs(p.z-keeper.position.z)<.36&&p.y<1.63){motion.ball.velocity.x=3;finish('Saved');return}
  if(p.x<=-20.17){finish(p.y>=1.38?'High':p.z>7.87&&p.z<9.73?'Goal':'Wide');return}
  if(elapsed>1.55||(elapsed>.35&&motion.ball.velocity.x>0))finish('Miss')
 }
 function feint(){
  if(state!=='aim'||feinted)return;
  biteSide=Number($('#aim').value)>0?-1:1;bite=.85;feinted=true;
  $('#feint').disabled=true;$('#match-message').textContent='Keeper bites. Aim for the other corner!';
 }
 for(const button of zones)button.onclick=()=>{
  if(state!=='aim')return;
  [$('#aim').value,$('#height').value]=button.dataset.zone.split(',');
  meter();
 };
 $('#feint').onclick=feint;
 document.addEventListener('keydown',e=>{
  if(!active()||document.querySelector('dialog').open||e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.key.toLowerCase();
  if(key==='x'||key==='f'){e.preventDefault();if(!e.repeat)(key==='x'?action:feint)();return}
  if(state!=='aim'||!['a','d','w','s'].includes(key))return;
  e.preventDefault();const input=$(key==='a'||key==='d'?'#aim':'#height');
  if(key==='d'||key==='w')input.stepUp();else input.stepDown();meter();
 });
 $('#power').oninput=$('#aim').oninput=$('#height').oninput=meter;
 $('#match-start').onclick=start;$('#match-action').onclick=action;$('#match-exit').onclick=leave;
 return {active,leave,step}
}
