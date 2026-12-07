const $=s=>document.querySelector(s);
const stops=[
 ["Sir M Vishveshwaraya Block","Project exhibition","SV BLOCK","I’ll show you the systems I’ve worked on. Which engineering decision would you like to explore?","projects",0,-5],
 ["University ground","Football & honours","THE GROUND","Football was part of my life beyond the classroom. I won twice at district level. Fancy five penalties?","life",-13,7],
 ["Canteen corner","Emotify listening booth","THE CANTEEN","Pick a mood at the booth. This little audio sketch introduces the idea behind Emotify.","music",12,5],
 ["Covered walkway","Profile & contact","THE WALKWAY","Before you head out, here’s my background and where you can find my work.","profile",1,10]
];
const projects=[
 ["RIO · Predictive autoscaling","Backend team member researching workload forecasting for hybrid-cloud autoscaling. I’m comparing candidate models for efficiency and reliability. My work spans backend integration and research into AWS and Kubernetes. Model selection is ongoing.",null,"cloud"],
 ["BlackTrace","A Python network anomaly detector using Scapy, sliding-window traffic features and Isolation Forest. A dashboard displays alerts. Its features include packet rate, SYN ratio and unique ports.","BlackTrack","trace"],
 ["CareMind","A React and TypeScript monitoring dashboard with a FastAPI backend. LSTM and XGBoost use time-series vitals and tabular features to estimate sepsis risk.","CareMind","vitals"],
 ["Emotify","A Streamlit music recommender that maps facial, text and speech inputs to emotions and uses Spotify to suggest tracks.","Emotify","music"],
 ["GATE Compass","A GATE CSE preparation platform with mock tests, topic predictions and performance analytics.","Gate-Compass"],
 ["CloudSim7G","A cloud simulation project with a frontend, backend and container-based setup.","CloudSim7G"],
 ["Fifantasy","An early football fantasy project. The public branch currently contains the frontend starter.","Fifantasy"]
];
const link=(label,url)=>'<a href="'+url+'" target="_blank" rel="noopener">'+label+' ↗</a>';
const gh=n=>link("GitHub repository","https://github.com/Nihar07ops/"+n);
const btn=(t,p)=>'<button data-panel="'+p+'">'+t+'</button>';
const contact=()=>link("GitHub","https://github.com/Nihar07ops")+link("LinkedIn","https://www.linkedin.com/in/niharthopur07ops/")+'<a href="mailto:thopurnihar@gmail.com">Email Nihar ↗</a>';
let current=0,started=false,hour=0,audioCtx,rainAudio;
const times=["After class","Sunset","Blue hour"];
const climates=["Clear","Overcast","Showers"];
let climate=0;
try{const saved=Number(localStorage.getItem("campus-climate"));if([0,1,2].includes(saved))climate=saved}catch{}
function climateLabel(){$("#weather").textContent=["☀　Clear","☁　Overcast","☂　Showers"][climate];$("#weather").setAttribute("aria-label","Weather: "+climates[climate]+". Change weather")}
climateLabel();$("#weather").onclick=()=>{climate=(climate+1)%3;try{localStorage.setItem("campus-climate",String(climate))}catch{}climateLabel();window.changeHour?.(hour);ambientVolume()};
function travel(i){current=i;started=true;document.body.classList.add("playing");$(".intro").hidden=true;$("#guide").hidden=false;$("#speech").textContent=stops[i][3];$("#place").textContent="REVA　/　"+stops[i][2];window.moveTour?.(i)}
function near(i){if(i===current)return;current=i;$("#speech").textContent=stops[i][3];$("#place").textContent="REVA　/　"+stops[i][2]}
$("#stops").innerHTML=stops.map((s,i)=>'<button class="stop" data-stop="'+i+'"><small>STOP 0'+(i+1)+'</small><strong>'+s[0]+'</strong><span>'+s[1]+'</span><b class="ticket-arrow" aria-hidden="true">↗</b></button>').join("");
const content={
 projects:()=>'<h2>Project exhibition</h2><label>Find a project <input id="project-search" type="search" placeholder="Name or technology"></label><p id="project-count" role="status"></p>'+projects.map(([n,d,r,p])=>'<section><h3>'+n+'</h3><p>'+d+'</p>'+(p?btn("Try the exhibit",p):"")+(r?gh(r):"")+'</section>').join("")+'<h3>Latest on GitHub</h3><div id="github-live" aria-live="polite"></div>',
 profile:()=>'<h2>Nihar Thopur</h2><p>Software engineering & AI/ML · Bengaluru</p><p>I’m a final-year Computer Science and Information Technology student at REVA University. I enjoy building Python backends and connecting machine-learning models to interfaces people can use.</p><h3>Education</h3><p>B.Tech CSIT, REVA University · 2023–2027<br>CGPA 8.7, as listed on my August 2026 résumé.</p><p>Deeksha CFL PU College · PCMC · 93.5%<br>Don Bosco ICSE · Class X · 87.8%</p><h3>Technical skills</h3><p>Python, Java, C++, JavaScript, SQL and MySQL. React, FastAPI, Flask, Git, Linux, Wireshark, Jupyter and AWS. My current project explores Kubernetes and workload forecasting.</p><h3>Beyond the classroom</h3><p>Two-time district-level football champion.</p><button data-panel="honours">View honours</button><h3>Recognition & training</h3><p>First runner-up, REVA’s AI RENA 2.0 national 24-hour hackathon. Training in Cisco Cybersecurity, AI Generative Mastermind, and AWS Cloud and Solutions Architecture.</p>'+btn("Campus involvement","life")+btn("Project exhibition","projects")+'<button id="print">Print / save profile</button><h3>Contact</h3>'+contact(),
 contact:()=>'<h2>Get in touch</h2><p>Nihar Thopur · Bengaluru<br>Software development, backend engineering and applied ML.</p>'+contact(),
 honours:()=>'<small>TOUCHLINE HONOURS</small><h2>Beyond the classroom</h2><section><small>FOOTBALL · DISTRICT LEVEL</small><h3>Two-time district-level football champion</h3></section><section><small>COMMUNITY LEADERSHIP</small><h3>Core member, AIverse Tech Community</h3><p>Helped coordinate Barcamp Bangalore, the Stellantis Tech Event and Researchathon at REVA. Interviewed and onboarded new community members.</p></section><section><small>COMPETITION RECOGNITION</small><h3>First runner-up · AI RENA 2.0</h3><p>REVA University’s national-level, 24-hour AI hackathon.</p></section>',
 notices:()=>'<h2>Campus noticeboard</h2><p>Three stops around the campus today.</p><section><h3>Project exhibition</h3><p>Inside Sir M Vishveshwaraya Block, choose an exhibit to explore.</p>'+btn("Open exhibition","projects")+'</section><section><h3>Football at the ground</h3><p>Five penalties against a moving keeper.</p><button data-trip="1">Walk to the ground</button></section><section><h3>Canteen listening booth</h3><p>Visit the tea counter and try the Emotify booth.</p><button data-trip="2">Visit the canteen</button></section>',
 life:()=>'<h2>Beyond the lab</h2><button data-panel="honours">Football &amp; extracurricular honours</button><p>As a core member of REVA’s AIverse Tech Community, I helped coordinate Barcamp Bangalore, the Stellantis Tech Event and Researchathon. I also interviewed and onboarded new members.</p><h3>AI RENA 2.0</h3><p>First runner-up at REVA’s national-level 24-hour AI hackathon.</p>'+btn("See my profile","profile"),
 cloud:()=>'<h2>The registration rush</h2><p>In this simplified RIO exhibit, 120 requests arrive per second. Each replica handles 35. Choose how much capacity to have ready before the rush.</p><label>Ready replicas <input id="rep" type="range" min="1" max="8" value="2"></label><output id="result" aria-live="polite"></output><p>A reactive policy adds capacity after demand rises. A forecast can start replicas earlier, at the cost of idle capacity if demand is overestimated. These figures illustrate the trade-off.</p>',
 trace:()=>'<h2>Read the traffic</h2><p>Which sample deserves a closer look? The usual baseline here is 90 packets/s and a SYN ratio near 0.06.</p><button data-case="0">A · 92 packets/s · SYN 0.05</button><button data-case="1">B · 810 packets/s · SYN 0.82</button><output id="result" aria-live="polite"></output>'+gh("BlackTrack"),
 vitals:()=>'<h2>Ten readings</h2><p>Scrub through a synthetic sequence like the ten-step input window in CareMind.</p><label>Time step <input id="step" type="range" min="1" max="10" value="1"></label><output id="result" aria-live="polite"></output><p>The LSTM captures changes over time, while XGBoost uses tabular features. This exhibit shows invented readings for the portfolio.</p>'+gh("CareMind"),
 music:()=>'<h2>The listening booth</h2><p>Choose a mood to hear a short original motif. In Emotify, the emotion can come from a face, a sentence or speech, and the full app recommends Spotify tracks.</p>'+["Calm","Joy","Reflective"].map((v,i)=>'<button data-mood="'+i+'">'+v+'</button>').join("")+'<output id="result" aria-live="polite"></output>'+gh("Emotify")
};
function update(){if($("#rep")){const n=+$("#rep").value;$("#result").textContent=n+" replicas · "+Math.max(0,120-35*n)+" requests/s queued · "+Math.max(0,35*n-120)+" requests/s spare capacity."}if($("#step")){const n=+$("#step").value;$("#result").textContent="Reading "+n+" / 10　·　Heart rate "+[81,83,82,85,89,91,92,94,97,99][n-1]+" bpm　·　SpO₂ "+[99,99,98,98,98,97,97,96,96,95][n-1]+"%"}}
function renderPanel(key){$("#content").innerHTML=content[key]();if(!$("#panel").open)$("#panel").showModal();$("#panel").scrollTop=0;update();if(key==="projects"){filterProjects();loadGitHub()}}
let ambientGain;function ambientVolume(){if(ambientGain&&audioCtx)ambientGain.gain.setTargetAtTime([.09,.18,1][climate],audioCtx.currentTime,.15)}
function audio(){audioCtx??=new AudioContext();audioCtx.resume();return audioCtx}
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.trip!==undefined){closePanel();travel(+b.dataset.trip)}if(b.dataset.panel)openPanel(b.dataset.panel);if(b.dataset.stop!==undefined){travel(+b.dataset.stop);$("#campus").scrollIntoView({block:"start"})}if(b.dataset.case!==undefined)$("#result").textContent=+b.dataset.case?"B departs sharply from both baselines. Investigate the traffic before calling it an attack.":"A resembles the baseline. Packet statistics alone can miss a malicious email that blends into ordinary traffic.";if(b.dataset.mood!==undefined){const a=audio();[[261,329,392],[330,440,554],[220,261,329]][+b.dataset.mood].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+i*.23;o.frequency.value=f;o.connect(g).connect(a.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.08,t+.05);g.gain.exponentialRampToValueAtTime(.0001,t+.9);o.start(t);o.stop(t+.95)});$("#result").textContent="Playing the "+b.textContent.toLowerCase()+" motif."}if(b.id==="print")window.print()});
document.addEventListener("input",update);$("#start").onclick=()=>travel(0);$("#visit").onclick=()=>openPanel(stops[current][4]);$("#close").onclick=closePanel;$("#hour").onclick=()=>{hour=(hour+1)%3;$("#hour").textContent="◷　"+times[hour];window.changeHour?.(hour)};$("#sound").onclick=()=>{if(rainAudio){rainAudio.stop();rainAudio=null}else{const a=audio(),buf=a.createBuffer(1,a.sampleRate*2,a.sampleRate),d=buf.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=.95*v+.05*(Math.random()*2-1);d[i]=v*.35}rainAudio=a.createBufferSource();rainAudio.buffer=buf;rainAudio.loop=true;ambientGain=a.createGain();rainAudio.connect(ambientGain).connect(a.destination);ambientVolume();rainAudio.start()}$("#sound").textContent=rainAudio?"♪　Sound on":"♪　Sound off";$("#sound").setAttribute("aria-pressed",String(!!rainAudio))};
$("#postcard").onclick=()=>{const c=document.createElement("canvas");c.width=1200;c.height=800;const g=c.getContext("2d");g.fillStyle="#193a38";g.fillRect(0,0,1200,800);window.drawCard?.(g);g.fillStyle="#f6edd5";g.fillRect(0,655,1200,145);g.fillStyle="#24463d";g.font="italic 52px Georgia";g.fillText(scarves.size===4?"KICKOFF  /  FULL COLOURS":"KICKOFF",40,720);g.font="21px sans-serif";g.fillText("REVA University   /   "+stops[current][0]+"   /   Nihar Thopur",40,765);const a=document.createElement("a");a.href=c.toDataURL();a.download="kickoff-matchday-postcard.png";a.click()};

function openPanel(key){
 if(!Object.hasOwn(content,key))return;
 if(location.hash!=="#"+key)history.pushState(null,"","#"+key);
 renderPanel(key);
}
function closePanel(){
 if($("#panel").open)$("#panel").close();
 if(Object.hasOwn(content,location.hash.slice(1)))history.replaceState(null,"",location.pathname+location.search);
}
function syncPanel(){
 const key=location.hash.slice(1);
 if(Object.hasOwn(content,key))renderPanel(key);
 else if($("#panel").open)$("#panel").close();
}
$("#panel").addEventListener("cancel",event=>{event.preventDefault();closePanel()});
window.addEventListener("hashchange",syncPanel);
function filterProjects(){
 const query=$("#project-search").value.trim().toLowerCase();
 const cards=[...document.querySelectorAll("#content > section")];
 for(const card of cards)card.hidden=!card.textContent.toLowerCase().includes(query);
 const count=cards.filter(card=>!card.hidden).length;
 $("#project-count").textContent=count?count+" of "+cards.length+" projects":"No matches. Try Python, cloud or music.";
}
document.addEventListener("input",event=>{if(event.target.id==="project-search")filterProjects()});
let githubFeed=null;
async function loadGitHub(){
 const container=$("#github-live");
 container.textContent="Checking public repositories…";
 try{
  if(!githubFeed||Date.now()-githubFeed.time>300000){
   const response=await fetch("https://api.github.com/users/Nihar07ops/repos?sort=pushed&per_page=3",{signal:AbortSignal.timeout(7000)});
   if(!response.ok)throw Error();
   const rows=await response.json();
   githubFeed={time:Date.now(),rows};
  }
  const list=document.createElement("ul");
  for(const repo of githubFeed.rows){
   const a=document.createElement("a");a.href="https://github.com/Nihar07ops/"+encodeURIComponent(repo.name);
   a.textContent=repo.name;a.target="_blank";a.rel="noopener";
   const li=document.createElement("li");li.append(a," · "+new Date(repo.pushed_at).toLocaleDateString());list.append(li);
  }
  container.replaceChildren(list);
 }catch{
  container.innerHTML="Live updates are unavailable. "+link("Browse public repositories","https://github.com/Nihar07ops?tab=repositories");
 }
}
syncPanel();
