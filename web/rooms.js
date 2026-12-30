let peer,link,seat=-1,phase='setup',code='',moveId=0,members=Array(4).fill(null),watchdog
const clients=new Map(), prefix='campus-siege-v2-'
const owner=i=>members[i]?i:0
const myTurn=()=>running&&queue.length&&owner(queue[0].i)===seat
const tell=msg=>$('message').textContent=msg
const clean=s=>String(s||'').trim().slice(0,14)
function busy(value){
 for(const id of ['create','join','connect'])$(id).disabled=value
}
function resetRoom(msg=''){
 clearTimeout(watchdog);clearInterval(timer);running=false
 const old=peer;peer=null;link=null;clients.clear();old?.destroy()
 phase='setup';seat=-1;members=Array(4).fill(null);busy(false)
 $('solo').hidden=true;show('setup');$('stats').textContent='Online co-op';tell(msg)
}
function lobby(){
 phase='lobby';running=false;show('lobby');$('classic').hidden=seat!==0
 $('stats').textContent=seat===0?'Room host':'Connected'
 $('code').textContent=code;$('count').textContent=members.filter(Boolean).length+' / 4'
 $('launch').hidden=seat!==0
 $('hint').textContent=seat===0?'Share this code with teammates. Keep this tab open. Only connected players deploy in 3D.':'Waiting for the host to start the mission.'
 $('roster').replaceChildren()
 members.forEach((name,i)=>{
  const card=document.createElement('div');card.className='card'+(i===seat?' active':'')
  const label=document.createElement('small');label.textContent=roles[i]+(i===0?' • HOST':'')+(i===seat?' • YOU':'')
  card.append(label,document.createElement('br'),name||'Open slot');$('roster').append(card)
 })
 share('lobby')
}
// Only the host advances the simulation. Guests submit numbered moves.
function share(type){
 if(seat!==0)return
 phase=type
 const state={type,code,members}
 if(type!=='lobby')Object.assign(state,{squad,order:queue.map(p=>p.i),horde,bag,wave,wall,seconds,turn,blackout,healing,feed,moveId,shot:flash>Date.now()})
 for(const [conn,i] of clients)if(conn.open)conn.send({...state,seat:i})
}
function receive(s){
 if(s?.type==='reject')return resetRoom(s.reason)
 if(!s||s.code!==code||!Array.isArray(s.members))return
 clearTimeout(watchdog);seat=s.seat;members=s.members
 if(s.type==='lobby')return lobby()
 if(s.type==='arena'||s.type==='debrief')return syncArena(s)
 phase=s.type
 ;({squad,horde,bag,wave,wall,seconds,turn,blackout,healing,feed,moveId}=s)
 queue=s.order.map(i=>squad[i]);if(s.shot)flash=Date.now()+180
 if(phase==='end')return finish()
 running=true;show('game');render()
}
function submitMove(k){
 if(!myTurn()||$('guide').open||$('actions').children[k-1]?.disabled)return
 if(seat===0)action(k)
 else if(link?.open)link.send({k,moveId,healing})
}
function accept(conn){
 conn.on('open',()=>{
  if(seat!==0)return conn.close()
  const i=members.indexOf(null)
  if(i<0||phase!=='lobby'){
   conn.send({type:'reject',reason:phase==='lobby'?'Room is full.':'Mission already started.'})
   setTimeout(()=>conn.close(),600);return
  }
  members[i]=clean(conn.metadata?.name)||'Player '+(i+1);clients.set(conn,i);lobby()
  conn.on('data',m=>{
   if(phase==='arena')return guestInput(clients.get(conn),m)
   if(!running||clients.get(conn)!==queue[0]?.i||m?.moveId!==moveId||m.healing!==healing)return
   if(Number.isInteger(m.k)&&m.k>=1&&m.k<=6&&$('actions').children[m.k-1]?.dataset.allowed==='true')action(m.k)
  })
  function drop(){
   if(!clients.delete(conn))return
   members[i]=null
   if(phase==='lobby')lobby()
   else if(phase==='arena'){dropPlayer(i)}
   else if(running){note(roles[i]+' disconnected. Host takes over.');render()}
  }
  conn.on('close',drop);conn.on('error',drop)
 })
}
$('solo').onclick=()=>{
 const name=clean($('name').value)||'Survivor'
 resetRoom();seat=0;members[0]=name;code='';lobby();$('launch').click()
}
function openRoom(host,retry=false){
 const name=clean($('name').value)
 if(!name){$('name').focus();return tell('Enter your callsign first.')}
 const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
 code=host?Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%32]).join(''):$('pin').value.trim().toUpperCase()
 if(!/^[A-Z2-9]{6}$/.test(code))return tell('Enter the six-character room code.')
 $('solo').hidden=true
 busy(true);tell(host?'Creating room…':'Contacting host…')
 let reconnecting=false
 const p=peer=new Peer(host?prefix+code:prefix+crypto.randomUUID(),{secure:true})
 watchdog=setTimeout(()=>{if(peer===p){resetRoom('Connection timed out. Retry or play solo.');$('solo').hidden=false}},20000)
 // Signaling and the active WebRTC data channel have separate lifetimes.
 let retryDelay=1500,signalTimer
 function restoreSignal(){
  if(peer!==p||seat<0||p.destroyed||signalTimer)return
  if(phase==='lobby')$('stats').textContent='Reconnecting to room service…'
  signalTimer=setTimeout(()=>{
   signalTimer=null
   if(peer!==p||p.destroyed||!p.disconnected)return
   retryDelay=Math.min(retryDelay*2,15000)
   p.reconnect()
  },retryDelay)
 }
 p.on('disconnected',restoreSignal)
 p.on('error',e=>{
  if(p!==peer)return
  if(seat===0&&e.type==='webrtc')return
  if(['network','socket-error','socket-closed','server-error'].includes(e.type)){
   if(seat>=0&&!p.destroyed){restoreSignal();return}
   if(reconnecting)return
   if(!retry){
    reconnecting=true
    clearTimeout(watchdog);tell('Reconnecting…')
    watchdog=setTimeout(()=>{
     if(peer!==p||seat!==-1)return
     peer=null;p.destroy();openRoom(host,true)
    },1500)
    return
   }
   resetRoom('Co-op unavailable. Try another network or play solo.')
   $('solo').hidden=false
   return
  }
  resetRoom(e.type==='peer-unavailable'?'Room not found. Check the code and ask the host to keep the room open.':'Connection failed. Try again. '+e.type)
 })
 p.on('connection',accept)
 p.on('open',()=>{
  if(peer!==p||reconnecting)return
  clearTimeout(signalTimer);signalTimer=null;retryDelay=1500
  if(seat>=0){
   if(phase==='lobby')$('stats').textContent=seat===0?'Room host':'Connected'
   return
  }
  if(host){clearTimeout(watchdog);seat=0;members[0]=name;lobby();return}
  link=p.connect(prefix+code,{reliable:true,metadata:{name}})
  link.on('data',s=>{if(p===peer)receive(s)})
  const lost=()=>{if(p===peer)resetRoom('Host disconnected. Join a new room.')}
  link.on('close',lost);link.on('error',lost)
 })
}
$('start').onclick=()=>resetRoom()
$('create').onclick=()=>openRoom(true)
$('join').onclick=()=>{$('joinPanel').hidden=false;$('pin').focus();tell('Ask the host for the room code.')}
$('connect').onclick=()=>openRoom(false)
$('pin').onkeydown=e=>{if(e.key==='Enter'&&!$('connect').disabled)openRoom(false)}
$('back').onclick=()=>{resetRoom();show('intro')}
$('leave').onclick=()=>resetRoom()
$('copy').onclick=async()=>{
 try{await navigator.clipboard.writeText(code);$('copy').textContent='Copied!';setTimeout(()=>$('copy').textContent='Copy code',1600)}
 catch{$('hint').textContent='Select the code above and copy it manually.'}
}
$('classic').onclick=()=>{if(seat===0&&phase==='lobby'){moveId++;begin(300)}}
$('again').onclick=()=>seat===0&&code?lobby():resetRoom()
window.addEventListener('pagehide',()=>peer?.destroy())
