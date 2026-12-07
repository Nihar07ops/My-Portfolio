// Each scarf sits a short walk from a campus stop.
const scarfSpots=[[1,-1],[-12,6],[11,5],[2,10]];
const scarfNames=['Lab colours','Touchline red','Canteen gold','Final whistle'];
const notes=[
 'First colours earned. Sir MV’s project exhibition is just behind you.',
 'Touchline red! Stay for five penalties against the keeper.',
 'Canteen gold! Pick a song for the walk back.',
 'Final whistle. Save a postcard to remember this walk.'
];
let collected=[];
try {collected=JSON.parse(localStorage.getItem('kickoff-scarves')||'[]')} catch {}
const scarves=new Set(Array.isArray(collected)?collected.filter(i=>Number.isInteger(i)&&i>=0&&i<4):[]);
let nearbyScarf=-1;
function updateCollection(){
 $('#collection').textContent=scarves.size===4?'Full colours · 4/4 scarves':'Scarves found · '+scarves.size+'/4';
}
function showNearbyScarf(index){
 if(index===nearbyScarf)return;
 nearbyScarf=index;
 $('#scarf').hidden=index<0;
 if(index>=0)$('#scarf').textContent='Pick up '+scarfNames[index]+' scarf';
}
function collectScarf(){
 if(nearbyScarf<0)return;
 const index=nearbyScarf;
 scarves.add(index);
 try{localStorage.setItem('kickoff-scarves',JSON.stringify([...scarves]))}catch{}
 $('#memory').textContent=scarves.size===4?'Full colours! Your matchday postcard now carries the complete set.':notes[index]+' ('+scarves.size+'/4)';
 showNearbyScarf(-1);updateCollection();
}
$('#scarf').onclick=collectScarf;
updateCollection();
const stations=[
 ['Walkout favourites','playlist','6BJT3naabcAIWkusytJBt7'],
 ['100 United songs & chants','album','2bK38Ng7R9oYGWK0LW61zZ']
];
const radio=$('#radio');
function setStation(index){
 const [name,type,id]=stations[index];
 const frame=document.createElement('iframe');
 frame.title=name;frame.src='https://open.spotify.com/embed/'+type+'/'+id;
 frame.allow='autoplay; encrypted-media; fullscreen; picture-in-picture';
 $('#receiver').replaceChildren(frame);
 $('#listen').href='https://open.spotify.com/'+type+'/'+id;
 $('#listen').hidden=false;$('#radio-stop').disabled=false;
 [...$('#stations').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
stations.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>setStation(i);$('#stations').append(b);
});
function toggleRadio(open){
 radio.hidden=!open;$('#radio-toggle').setAttribute('aria-expanded',String(open));
 if(open){if(!$('#receiver iframe'))setStation(0);radio.scrollIntoView({block:'center'});$('#hide-radio').focus({preventScroll:true})}
 else{$('#world').scrollIntoView({block:'center'});$('#radio-toggle').focus({preventScroll:true})}
}
$('#radio-toggle').onclick=()=>toggleRadio(radio.hidden);
$('#hide-radio').onclick=()=>toggleRadio(false);
$('#radio-stop').onclick=()=>{
 $('#receiver').replaceChildren();$('#listen').hidden=true;$('#radio-stop').disabled=true;
 [...$('#stations').children].forEach(b=>b.setAttribute('aria-pressed','false'));
};
