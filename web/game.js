const $=id=>document.getElementById(id), roles=['Soldier','Doctor','Engineer','Scout'], skills=['Rapid fire','Team heal','Fortify','Supply drop'], items=['Medkit','Ammo','Antidote','Grenade']
const pick=a=>a[Math.floor(Math.random()*a.length)], pad=n=>String(n).padStart(2,'0')
let turnLimit=10,squad=[],queue=[],horde=[],bag=[],wave,wall,seconds,turn,delay,blackout,healing,running=false,feed=[],flash=0

function show(id){
 gameAudio.screen(id)
 if(id!=='arena')setCinema(false)
 unlock()
 for(const s of document.querySelectorAll('section'))s.hidden=s.id!==id
 const city=id==='lobby'||id==='arena'
 $('foot').hidden=city||id==='game'
 $('world').hidden=!city;$('sky').hidden=city
 document.body.classList.toggle('city',city)
 document.body.classList.toggle('field',id==='arena')
 if(city) campusStart()
 document.body.classList.toggle('play',id==='game')
}


$('help').onclick=()=>$('guide').showModal()
$('closeGuide').onclick=()=>$('guide').close()


const alive=()=>squad.filter(p=>p.hp>0)
const note=t=>{feed.unshift(t);feed.length=Math.min(3,feed.length)}
function spawn(){
 for(let i=0;i<Math.min(8,2+Math.floor(wave/3));i++)horde.push({hp:20,d:5})
 if(wave%5===0){horde.push({hp:80,d:15});note('Boss incoming!')}
}
function begin(time){
 squad=members.map((name,i)=>({i,name:name||roles[i],hp:100,ammo:15,kills:0,cd:0,sick:0}))
 queue=squad.slice();horde=[];bag=items.slice();wave=1;seconds=time;wall=100;turn=10;turnLimit=turn;delay=0
 blackout=healing=false;running=true;feed=[];note('Hold the line until extraction.');spawn();show('game');clearInterval(timer);timer=setInterval(tick,1000);render()
}
function heal(p,n){p.hp=Math.min(100,p.hp+n)}
function loot(){
 if(bag.length>=30)return note('Pack full')
 const item=pick(items);bag.push(item);note('Found '+item)
}
function hit(p,n){
 gameAudio.play('shot',.9);flash=Date.now()+180
 const before=p.kills
 while(n>0&&horde.length){
  const z=horde[0],v=Math.min(z.hp,n);z.hp-=v;n-=v
  if(!z.hp){horde.shift();p.kills++}
 }
 note(p.name+' dealt '+nLabel(p.kills-before))
}
function nLabel(k){return 'damage • '+k+' eliminated'}
function action(k){
 if(!running)return
 const p=queue[0],i=p.i
 if(healing){
  if(k===5){healing=false;render();return}
  const t=squad[k-1];if(!t?.hp)return
  heal(t,i===1?35:15);note('Treated '+t.name)
 }else switch(k){
  case 1:if(!p.ammo||!horde.length)return
   p.ammo--;if(blackout&&Math.random()<.4)note('Missed in darkness');else hit(p,i===0?40:20);break
  case 2:healing=true;render();return
  case 3:if(Math.random()<.8)loot();else note('Nothing found');if(i===3)p.ammo+=3;break
  case 4:wall=Math.min(100,wall+(i===2?35:15));note('Barricade repaired');break
  case 5:if(p.cd)return
   p.cd=4;note(skills[i])
   if(i===0)hit(p,120)
   if(i===1)alive().forEach(t=>heal(t,30))
   if(i===2)wall=100
   if(i===3)for(let j=0;j<3;j++)loot()
   break
  case 6:{
   if(!bag.length)return
   const item=bag.pop();note('Used '+item)
   if(item==='Medkit')heal(p,50)
   if(item==='Ammo')p.ammo+=10
   if(item==='Grenade')hit(p,100)
   if(item==='Antidote'){
    const t=alive().filter(t=>t.sick).sort((a,b)=>a.sick-b.sick)[0]
    if(t){t.sick=0;note(t.name+' cured')}
    else {bag.push(item);note('No infection. Antidote saved.');render();return}
   }break
  }
  default:return
 }
 next()
}
function round(){
 if(horde.length)gameAudio.play('growl',1.1)
 let damage=Math.min(60,horde.reduce((n,z)=>n+z.d,0))
 const spill=damage-wall;wall=Math.max(0,wall-damage)
 if(spill>0){const t=pick(alive());t.hp=Math.max(0,t.hp-spill);note(t.name+' lost '+spill+' HP')}
 if(!alive().length)return
 blackout=false
 if(Math.random()<.45)switch(Math.floor(Math.random()*6)){
 case 0:blackout=true;note('Blackout! Shots may miss');break
 case 1:alive().forEach(t=>t.ammo+=5);note('Ammo drop +5');break
 case 2:horde.push({hp:100,d:15});note('Boss spotted!');break
 case 3:{const t=pick(alive());if(!t.sick){t.sick=15;note(t.name+' infected!')}break}
 case 4:if(delay<60){delay+=30;seconds+=30;note('Extraction delayed 30s')}break
 case 5:bag.push(...['Medkit','Antidote'].slice(0,30-bag.length));note('Medical drop')
 }
 wave++;spawn()
}
function next(){ moveId++
 healing=false;turn=turnLimit
 const p=queue.shift()
 if(p.hp)queue.push(p)
 queue=queue.filter(t=>t.hp)
 if(!queue.length)return finish()
 if(queue[0].i<=p.i){round();queue=queue.filter(t=>t.hp)}
 if(!queue.length)return finish()
 queue[0].cd=Math.max(0,queue[0].cd-1);render()
}
function render(){ share('game')
 const p=queue[0]
 $('stats').textContent='WAVE '+pad(wave)+'   /   '+horde.length+' HOSTILES   /   WALL '+wall+'%'
 $('team').replaceChildren()
 for(const t of squad){
  const el=document.createElement('div');el.className='card'+(p===t?' active':'')
  el.innerHTML='<small>'+roles[t.i]+'</small><strong></strong><progress max="100" value="'+t.hp+'"></progress><br>'+(t.hp?t.hp+' HP · '+t.ammo+' rounds':'Eliminated')+(t.sick&&t.hp?' ⚠ '+t.sick+'s':'')
  el.querySelector('strong').textContent=t.name+(owner(t.i)===seat?' • YOU':'');$('team').append(el)
 }
 $('turn').textContent=healing?'Choose teammate':p.name+' / '+roles[p.i]+' • '+turn+'s'
 $('clock').textContent='Rescue '+pad(Math.floor(seconds/60))+':'+pad(seconds%60)
 const buttons=healing?[...squad.map(t=>t.name),'Cancel']:['Attack','Heal','Search','Repair',skills[p.i]+(p.cd?' ('+p.cd+')':''),'Use '+(bag.at(-1)||'item')]
 $('actions').replaceChildren()
 buttons.forEach((v,i)=>{
  const b=document.createElement('button');b.textContent=(i+1)+'  '+v;b.onclick=()=>submitMove(i+1)
  b.disabled=healing?i<4&&!squad[i].hp:!![!p.ammo||!horde.length,false,false,wall===100,p.cd,!bag.length][i]
  b.dataset.allowed=String(!b.disabled); if(!myTurn()) b.disabled=true; $('actions').append(b)
 })
 $('bag').textContent='Pack · top first   '+bag.slice(-5).reverse().join(' / ')+(bag.length>5?' +'+(bag.length-5):'')
 $('log').textContent=feed.join('\n')
}
function finish(){ document.getElementById('again').textContent=seat===0?'Return squad to lobby':'Leave room'; share('end')
 running=false;clearInterval(timer);show('end')
 $('result').textContent=['Overrun','Last survivor','Extracted','Extracted','Perfect escape'][alive().length]
 const kills=squad.reduce((n,t)=>n+t.kills,0)
 $('stats').textContent='Score '+(kills*10+alive().length*100+wave*20)
 $('report').replaceChildren()
 for(const p of squad){const e=document.createElement('p');e.textContent=p.name+' • '+p.kills+' kills • '+(p.hp?'Rescued':'Lost');$('report').append(e)}
}
function tick(){
 if(!running)return
 seconds--
 for(const t of alive())if(t.sick&&!--t.sick){t.hp=0;horde.push({hp:60,d:12});note(t.name+' turned!')}
 if(seconds<=0)return finish(); if(!queue[0].hp||!--turn){if(!turn){const t=queue[0];t.hp=Math.max(0,t.hp-50);note(t.name+' missed a turn • −50 HP')};next()}else render()
}
let timer
onkeydown=e=>{if(!e.repeat&&/^[1-6]$/.test(e.key))submitMove(+e.key)}
