const supplies=[[-10,9],[10,9],[-10,-9],[10,-9],[0,28],[0,-28]]
let confirmed=false
function confirmReady(){
 if(phase==='arena'&&match.waiting&&!match.intro)confirmed=true
}
$('deployReady').onclick=()=>{
 confirmReady()
 if(matchMedia('(pointer:fine)').matches&&!document.pointerLockElement)lock()
}
let yaw=0,match,controls={},keys={},stick=[0,0],firing=false,lastSignal=0,lastFrame=performance.now(),elapsed=0,packets=0
function unit(i,name){return {i,name,x:i*1.65-2.5,z:-3.6,hp:100,ammo:30,kills:0,cool:0,reload:0,shot:0,angle:Math.PI}}
$('launch').onclick=()=>{
 if(seat!==0||phase!=='lobby'||!renderer)return
 yaw=0;controls={};keys={};firing=false;elapsed=0
 confirmed=false;match={waiting:true,intro:49,cargo:true,left:300,heroes:members.map((n,i)=>n?unit(i,n):null).filter(Boolean),foes:[],crates:supplies.map(()=>0),wave:1,spawn:0,num:0}
 phase='arena';show('arena');sendArena()
}
function sendArena(){
 for(const [conn,i] of clients)if(conn.open&&conn.bufferSize<3)conn.send({type:phase,seat:i,members,code,match})
}
function syncArena(s){
 const starting=phase!=='arena';phase=s.type;match=s.match
 if(phase==='debrief')return summary()
 if(starting){confirmed=false;yaw=0;keys={};firing=false;show('arena')}
}
function dropPlayer(i){
 const p=match.heroes.find(h=>h.i===i)
 if(p)p.hp=0
}
function guestInput(i,m){
 if(match.intro||!members[i]||!m||!Number.isFinite(m.x)||!Number.isFinite(m.z))return
 if(match.waiting){
  const hero=match.heroes.find(h=>h.i===i)
  if(hero&&m.ready===true)hero.ready=true
  return
 }
 const old=controls[i]||{}
 const count=Number.isSafeInteger(m.trigger)?m.trigger:0
 controls[i]={pending:old.pending||count>(old.count||0),count,aiming:!!m.aiming,yaw:Number.isFinite(m.yaw)?m.yaw:0,pitch:Number.isFinite(m.pitch)?clamp(m.pitch,-1.3,1.3):0,x:Math.max(-1,Math.min(1,m.x)),z:Math.max(-1,Math.min(1,m.z)),fire:!!m.fire,reload:!!m.reload,at:performance.now()}
}
function control(){
 const down=(a,b)=>Number(!!(keys[a]||keys[b]))
 const x=stick[0]+down('d','arrowright')-down('a','arrowleft'),z=stick[1]+down('s','arrowdown')-down('w','arrowup')
 const pace=keys.shift?.4:1
 return {yaw,pitch,aiming:zoom,trigger,x:pace*(x*Math.cos(yaw)+z*Math.sin(yaw)),z:pace*(z*Math.cos(yaw)-x*Math.sin(yaw)),fire:firing||!!keys[' '],reload:!!keys.r||touchReloadPending}
}
addEventListener('keydown',e=>{if(phase==='arena'&&!($('guide').open||$('mixer').open)){keys[e.key.toLowerCase()]=true;if(e.key===' ')e.preventDefault()}})
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false})
addEventListener('blur',()=>{keys={};stick=[0,0];firing=false})
let stickId=null
function steer(e){
 const b=$('stick').getBoundingClientRect()
 let x=e.clientX-b.left-b.width/2,z=e.clientY-b.top-b.height/2,d=Math.max(32,Math.hypot(x,z))
 stick=[x/d,z/d];$('marker').style.transform='translate('+x/d*30+'px,'+z/d*30+'px)'
}
$('stick').onpointerdown=e=>{stickId=e.pointerId;e.target.setPointerCapture(stickId);steer(e)}
$('stick').onpointermove=e=>{if(e.pointerId===stickId)steer(e)}
$('stick').onlostpointercapture=()=>{stickId=null;stick=[0,0];$('marker').style.transform=''}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z,(a.y||0)-(b.y||0))
function move(p,x,z,v){
 const d=Math.max(1,Math.hypot(x,z))
 p.walk=d>1||!!(x||z)
 const from={x:p.x,z:p.z}
 p.x+=v*x/d;p.z+=v*z/d
 if(p.walk)p.angle=Math.atan2(x,z)
 if(!p.hall)for(const [a,b,r] of obstacles){
  const dx=p.x-a,dz=p.z-b,len=Math.hypot(dx,dz)||.01
  if(len<r+.35){p.x=a+dx*(r+.35)/len;p.z=b+dz*(r+.35)/len}
 }
 campusMove(p,from)
}
// Steer around the closest obstacle crossing the pursuit line.
function pursuit(f,p){
 const goal=navigate(f,p)
 if(f.hall)return goal
 const dx=goal.x-f.x,dz=goal.z-f.z,len=Math.hypot(dx,dz)
 if(len<.01)return goal
 const ux=dx/len,uz=dz/len
 let nearest=len,next=goal
 for(const [x,z,r] of obstacles){
  const forward=(x-f.x)*ux+(z-f.z)*uz
  const lateral=(x-f.x)*uz-(z-f.z)*ux
  if(forward<=0||forward>=nearest||Math.abs(lateral)>=r+.37)continue
  nearest=forward
  const offset=(lateral>=0?-1:1)*(r+.55)
  next={x:x+uz*offset,z:z-ux*offset}
 }
 return next
}
function onPad(p){
 const b=halls[p.hall-1]
 if(!b?.roof||p.y<b.floors*storey-.01)return false
 const a=localAt(b,p)
 return Math.hypot(a.x-5.5,a.d-6.5)<=3.28
}
function finishFlight(won){
 match.outro=6;match.won=won
 for(const p of match.heroes)if(!won||!onPad(p))p.hp=0
 sendArena()
}
function simulate(dt){
 if(match.outro){
  match.outro-=dt
  if(match.outro<=0)summary()
  return
 }
 if(match.intro>0){match.intro=Math.max(0,match.intro-dt);return}
 const m=match,team=m.heroes.filter(p=>p.hp)
 if(!team.length)return finishFlight(false)
 if(m.waiting){
  if(team.some(h=>!h.ready))return
  m.waiting=false
 }
 m.left=Math.max(0,m.left-dt)
 if(!m.left){
  if(!m.board&&team.some(onPad))m.board=10
  if(m.board){
   m.board-=dt
   if(m.board<=0)return finishFlight(team.some(onPad))
  }
 }
 const waveNow=Math.min(10,1+Math.floor((300-m.left)/30))
 const boss=waveNow!==m.wave&&waveNow%5===0;m.wave=waveNow
 if((m.spawn-=dt)<=0||boss){
  m.spawn=Math.max(.6,2.6-.17*m.wave)/Math.sqrt(team.length)
  if(m.foes.length<30||boss){
   const target=pick(team),a=m.num===0?-Math.PI/2:Math.random()*6.28
   let x=target.x+Math.sin(a)*16,z=target.z+Math.cos(a)*16
   if(Math.abs(x)>33)x=target.x-Math.sin(a)*16
   if(Math.abs(z)>33)z=target.z-Math.cos(a)*16
   x=clamp(x,-31,31);z=clamp(z,-25,31)
   m.foes.push({i:++m.num,x,z,maxHp:boss?420:50+5*m.wave,hp:boss?420:50+5*m.wave,boss,cool:0})
  }
 }
 m.crates=m.crates.map(c=>Math.max(0,c-dt))
 for(const p of team){
  const u=controls[p.i]||{}
  if(performance.now()-u.at>800||!u.at){u.x=u.z=0;u.fire=false;u.pending=false;u.reload=false}
  const oldX=p.x,oldZ=p.z
  move(p,u.x,u.z,dt*(p.i===3?7:5.8))
  p.speed=Math.hypot(p.x-oldX,p.z-oldZ)/Math.max(.001,dt)
  p.walk=p.speed>.1
  if(p.walk)p.moveAngle=Math.atan2(p.x-oldX,p.z-oldZ)
  p.look=u.pitch||0;p.aiming=!!u.aiming
  p.angle=(u.yaw||0)+Math.PI;p.cool-=dt;p.shot=Math.max(0,p.shot-dt)
  if(p.reload>0){p.reload=Math.max(0,p.reload-dt);if(!p.reload)p.ammo=30}
  else if(!p.ammo||u.reload&&p.ammo<30)p.reload=1.45
  else if((u.fire||u.pending)&&p.cool<=0){shoot(p,u,m);u.pending=false}
  if(m.cargo&&Math.hypot(p.x-2,p.z+5)<1.65){m.cargo=false;for(const h of team){h.hp=100;h.ammo=30;h.reload=0}}
  supplies.forEach(([x,z],i)=>{if(!m.crates[i]&&p.hp<100&&Math.hypot(p.x-x,p.z-z)<1.55){p.hp=Math.min(100,p.hp+(p.i===1?65:40));m.crates[i]=25}})
 }
 m.foes=m.foes.filter(f=>f.hp>0)
 for(const f of m.foes){
  const living=team.filter(h=>h.hp>0)
  if(!living.length)break
  const p=living.reduce((a,b)=>distance(a,f)<distance(b,f)?a:b)
  f.cool-=dt
  if(distance(p,f)>(f.boss?1.85:1.45)||!canBite(f,p)){
   f.wind=0
   const goal=pursuit(f,p)
   move(f,goal.x-f.x,goal.z-f.z,dt*(f.boss?2.1:1.5+.17*m.wave))
  }
  else {
   f.walk=false
   f.angle=Math.atan2(p.x-f.x,p.z-f.z)
   if(f.cool<=.29&&!f.wind)f.wind=.29
   if(f.wind>0){
    f.wind=Math.max(0,f.wind-dt)
    if(f.wind>0)continue
    p.hp=Math.max(0,p.hp-(f.boss?25:p.i===2?7:10))
    // Replicate the contact once; each client simulates the visual response.
    const dx=p.x-f.x,dz=p.z-f.z,len=Math.hypot(dx,dz)
    p.impact={seq:(p.impact?.seq||0)+1,x:len?dx/len:Math.sin(f.angle),
     z:len?dz/len:Math.cos(f.angle),heavy:!!f.boss,fatal:!p.hp}
    if(!p.hp)m.lastDown=m.heroes.indexOf(p)
    f.cool=.8
   }
  }
 }
}
function summary(){
 if(seat===0){phase='debrief';sendArena()}
 show('end')
 const won=match.won
 $('result').textContent=won?'Extraction complete':'Mission failed'
 $('stats').textContent='Wave '+match.wave
 $('again').textContent=!code?'Back to setup':seat===0?'Return to lobby':'Leave room'
 $('report').replaceChildren()
 for(const p of match.heroes){const row=document.createElement('p');row.textContent=p.name+' • '+p.kills+' kills • '+(p.hp?'Rescued':'Lost or left behind');$('report').append(row)}
}
function hud(){
 const button=$('deployReady')
 button.hidden=!match.waiting||!!match.intro
 if(!button.hidden){
  const team=match.heroes.filter(h=>h.hp)
  button.textContent=confirmed?'Waiting for squad • '+team.filter(h=>h.ready).length+'/'+team.length:'Soldier POV • Click or tap when ready'
 }
 const p=match.heroes.find(h=>h.i===(watch.active?watch.id:seat))||match.heroes[0]
 $('vitals').textContent=p.hp?p.name+' • '+p.hp+' HP • '+(p.reload?'Reloading':p.ammo+'/30'):!impactView.death||fallingView()?'Eliminated':'Spectating • '+(match.heroes.find(h=>h.hp)?.name||'Squad')
 const sec=Math.ceil(match.left)
 $('stats').textContent='WAVE '+match.wave+' / '+pad(Math.floor(sec/60))+':'+pad(sec%60)
 $('objective').textContent=match.board?'Departing in '+Math.ceil(match.board)+'s • '+(onPad(p)?'Stay on H':'Board now'):sec>75?'Hold out • '+p.kills+' kills':(sec?'Head to ':'Board at ')+'SOUTH rooftop • '+(onPad(p)?'On pad':p.hall===halls.find(b=>b.roof).id?'Climb to roof':'Gold radar dot')
 $('statusLine').textContent=hallHint(p)||match.heroes.filter(h=>h!==p&&h.hp).map(h=>h.name+' '+h.hp+' HP').join('  /  ')||'Green crates restore health'
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.25,(now-lastFrame)/1000);lastFrame=now
 if(phase==='arena'){
  if(!match.intro&&!watch.active)yaw+=dt*2*((keys.q?1:0)-(keys.e?1:0))
  const input=watch.active||match.intro||($('guide').open||$('mixer').open)?{x:0,z:0}:control()
  if(match.waiting&&!match.intro)input.ready=confirmed
  if(seat===0){
   guestInput(0,input);elapsed+=dt
   while(elapsed>=.033&&phase==='arena'){simulate(.033);touchReloadPending=false;elapsed-=.033}
  }
  if(phase!=='arena')return
  gameAudio.update()
  if(now-lastSignal>60){
   lastSignal=now
   if(seat===0)sendArena()
   else if(link?.open&&link.bufferSize<3){link.send(input);touchReloadPending=false}
   hud()
  }
 }
 if(phase==='arena'||phase==='lobby')drawCampus(now/1000)
}
requestAnimationFrame(frame)
$('spin').onclick=()=>{yaw-=Math.PI/3}
function radar(p,s,c){
 const a=$('radar').getContext('2d')
 a.fillStyle='#101b2a';a.fillRect(0,0,240,240);a.strokeStyle='#334758'
 for(const r of [45,90,118]){a.beginPath();a.arc(120,120,r,0,Math.PI*2);a.stroke()}
 function dot(x,z,color,r){
  x-=p.x;z-=p.z
  const scale=Math.min(4,110/Math.max(1,Math.hypot(x,z)))
  a.fillStyle=color;a.beginPath();a.arc(120+(c*x-s*z)*scale,120+(s*x+c*z)*scale,r,0,Math.PI*2);a.fill()
 }
 for(const h of halls)dot(h.x,h.z,'#62f3ed',5)
 const south=halls.find(b=>b.roof),marker=p.hall===south.id?globalAt(south,5.5,6.5):south;dot(marker.x,marker.z,'#f6b952',10);if(match.cargo)dot(2,-5,'#ff7631',8)
 supplies.forEach(([x,z],i)=>{if(!match.crates[i])dot(x,z,'#50da99',5)})
 for(const f of match.foes)dot(f.x,f.z,'#ff5147',f.boss?11:6)
 for(const h of match.heroes)if(h.hp)dot(h.x,h.z,h===p?'white':'#41c5ff',7)
}
