// A host-timed opening sequence shared by every player
let cargoRig,canopy,flightMix,flightBody,landingDust
// The host owns both countdowns. Correct drift after buffering or tab suspension.
function classroom(){
 const movie=$('lecture'),elapsed=39-match.intro
 if(movie.hidden){
  setCinema(true)
  movie.hidden=false
  movie.muted=true
  movie.play().catch(()=>{})
  $('skip').textContent='Skip classroom'
  $('sceneTitle').textContent=''
 }
 if(movie.readyState>=1&&!movie.seeking&&Math.abs(movie.currentTime-elapsed)>.55)movie.currentTime=elapsed
 const label=elapsed<4.7?'APEX BLOCK   /   DSA':elapsed<7.45?'ROW 03':elapsed<18?'CAMPUS ALERT':elapsed<23?'APEX BLOCK   /   CORRIDOR':'CAMPUS   /   OUTBREAK'
 const text=elapsed<2.25?'In binary search, start at the middle.':elapsed<5.05?'23 is greater than 16, so look right.':elapsed<7.45?'[Coughing]':elapsed<9?'First infection detected.':elapsed<11?'[Screams]':elapsed<18?'Evacuate the building!':elapsed<20.3?'[Screams echo down the corridor]':elapsed<23?'[Growling closes in]':'[Helicopter approaching]'
 if($('shotTitle').textContent!==label)$('shotTitle').textContent=label
 if($('sub').textContent!==text)$('sub').textContent=text
}
function stopLecture(){
 const movie=$('lecture')
 if(movie.hidden)return
 movie.pause();movie.hidden=true;movie.currentTime=0
 $('skip').textContent='Skip intro'
}
function setCinema(active){
 if(!active)stopLecture()
 document.body.classList.toggle('drop',active)
 $('cinema').hidden=!active
 $('skip').hidden=seat!==0
}
$('skip').onclick=()=>{
 if(seat===0&&phase==='arena'&&match.intro){match.intro=match.intro>12?12:0;sendArena()}
}
function prepareDrop(){
 cargoRig=group(world)
 part(cargoRig,0,0,0,1.52,1.16,1.28,0xdd6120)
 for(const s of [-1,1]){
  part(cargoRig,0,.55*s,0,1.6,.11,1.36,0x293439)
  part(cargoRig,s*.48,0,0,.12,1.28,1.37,0x393e39)
  part(cargoRig,0,0,s*.65,.46,.12,.04,0xffede0)
  part(cargoRig,0,0,s*.65,.12,.46,.04,0xffede0)
 }
 cargoRig.traverse(o=>{if(o.isMesh)o.castShadow=true})
 canopy=group(cargoRig)
 for(let i=0;i<12;i++){
  const a=i*Math.PI/6
  const panel=new T.SphereGeometry(1,8,10,a,Math.PI/6,0,Math.PI/2)
  const m=part(canopy,0,3.7,0,2.7,1.3,2.7,i%3?0xcd4f19:0xf9e0b5,panel)
  m.material.side=T.DoubleSide
  const points=[new T.Vector3(-.6*Math.cos(a),.56,.5*Math.sin(a)),new T.Vector3(-2.7*Math.cos(a),3.7,2.7*Math.sin(a))]
  canopy.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x362f2b})))
 }
 landingDust=group(world,2,.13,-5)
 for(let i=0;i<20;i++){
  const a=i*2.4
  part(landingDust,Math.cos(a)*1.3,.1,Math.sin(a)*1.3,.85,.26,.9,0xbfa986,roundGeo)
 }
}
let cabin,doorway,evacuees=[]
function buildCabin(){
 cabin=group(world)
 doorway=group(world,0,1.36,5.68)
 part(doorway,0,0,0,1.84,1.73,.09,0x111516)
 part(doorway,0,-.91,-.14,1.98,.1,.46,0x373b37)
 for(const h of [-1,1])part(doorway,h*.94,0,0,.06,1.85,.13,0x454b43)
 const plate=(...args)=>part(cabin,...args)
 plate(0,-.06,1.45,4.6,.12,3.1,0x24292a)
 plate(0,2.08,1.45,4.6,.18,3.1,0x303536)
 for(let j=-8;j<=8;j++)plate(j*.24,.006,1.45,.018,.012,2.9,0x494e4e)
 for(const h of [-1,1]){
  plate(h*2.15,1,1.45,.18,2,3,0x313637)
  plate(h*1.96,1,.02,.35,2,.18,0x1a2022)
  plate(h*1.72,1,.04,.05,2,.06,0x717676)
  for(let j=0;j<4;j++){
   plate(h*1.96,1,j*.8,.22,2,.09,0x191e21)
   plate(h*1.86,1.76,j*.8,.06,.06,.16,0xff5932,cube,false)
  }
  plate(h*1.86,.48,1.68,.52,.13,1.97,0x44483b)
 }
 for(let i=-9;i<=9;i++)plate(i*.18,.01,0,.16,.015,.12,i%2?0xb58b36:0x191919)
}
function cinematicPursuit(s){
 if(!evacuees.length&&assets.has('walking22')&&assets.has('zombie8')){
  for(let i=0;i<7;i++){
   const undead=i>=4,src=assets.get(undead?'zombie8':'walking22')
   const g=group(world),model=ModelTools.clone(src.scene),mix=new T.AnimationMixer(model)
   g.add(model)
   const clip=undead?src.animations.find(c=>c.name==='Walk_InPlace'):src.animations[0]
   mix.clipAction(clip).play();mix.setTime(.01)
   g.updateMatrixWorld(true)
   const bounds=new T.Box3().setFromObject(model,true)
   g.scale.setScalar(1.76/bounds.getSize(new T.Vector3()).y)
   let hips
   model.traverse(o=>{
    if(o.isBone&&/Hips/i.test(o.name))hips=o
    if(o.isMesh&&!undead){o.material=o.material.clone();o.material.color.setHex([0xf4cabc,0x92aed7,0xb7d195,0xeeb55c][i])}
   })
   evacuees.push({g,mix,hips,base:hips?.position.clone(),dy:-bounds.min.y*g.scale.y})
  }
 }
 evacuees.forEach(({g,mix,hips,base,dy},i)=>{
  mix.setTime(s*2.25+i*.31)
  if(hips){hips.position.x=base.x;hips.position.z=base.z}
  g.rotation.y=Math.PI/2
  g.position.set(3.1*s-4-i*1.05,dy,-4+(i%3)*1.16)
 })
}
function deploySquad(s,draw){
 const inside=s<3.3
 if(!cabin)buildCabin()
 cabin.visible=inside
 if(inside){
  cabin.position.set(2*s-5,10-.55*s,6)
 }
 if(s<8)cinematicPursuit(s)
 match.heroes.forEach((h,j)=>{
  const side=j%2?1:-1,rank=Math.floor(j/2)
  const k=clamp((s-8.15-rank*.42)/3,0,1)
  const x=inside?cabin.position.x+side*(.88+rank*.55):side*.52+(h.x-side*.52)*k
  const z=inside?6.37+rank*.63:5.58-5.58*k
  draw({...h,x,z,y:inside?cabin.position.y:Math.max(0,.52-k*2.5),angle:Math.PI+(inside?side*.55:Math.atan2(-h.x,6)),look:inside?-.81:-.12,walk:!inside&&k>0&&k<1,speed:2.4})
  const a=actors.get('p'+h.i)
  a.g.visible=inside||s>=8.15+rank*.42
  a.g.position.set(x,inside?cabin.position.y:Math.max(0,.52-k*2.5),z)
  if(a.label)a.label.visible=false
 })
}

function updateFlight(t,dt,room){
 if(!cargoRig)prepareDrop()
 if(!flightBody&&assets.has('heli9')){
  const src=assets.get('heli9'),m=src.scene.clone()
  const box=new T.Box3().setFromObject(m,true),c=box.getCenter(new T.Vector3())
  for(const o of chopper.children)o.visible=false
  flightBody=group(chopper);flightBody.add(m)
  flightBody.scale.setScalar(13/box.getSize(new T.Vector3()).z)
  m.position.sub(c)
  flightMix=new T.AnimationMixer(m)
  const clip=src.animations[0].clone()
  clip.tracks=clip.tracks.filter(k=>k.name.endsWith('.quaternion')&&!k.name.includes('chassis'))
  flightMix.clipAction(clip).play()
 }
 flightMix?.update(dt)
 const active=!room&&match.intro>0
 setCinema(active||!!(!room&&match.outro))
 cargoRig.visible=!room&&match.cargo
 canopy.visible=landingDust.visible=false
 cargoRig.position.set(2,.67,-5)
 cargoRig.rotation.set(0,0,0)
 chopper.rotation.set(0,0,0)
 if(doorway)doorway.visible=active&&match.intro<4.08
 if(cabin)cabin.visible=active&&match.intro>8.7
 for(const {g} of evacuees)g.visible=active&&match.intro>4
 if(!active)return
 if(heldWeapon)heldWeapon.visible=false
 const s=12-match.intro
 const sat=v=>Math.min(1,Math.max(0,v))
 const ease=v=>{v=sat(v);return v*v*(3-2*v)}
 const release=3.3,fall=Math.max(0,s-release)
 const approach=Math.max(0,release-s),depart=Math.max(0,s-4.2)
 const y=Math.max(.67,12.7-(fall<.7?4.9*fall*fall:2.401+3.35*(fall-.7)))
 const ground=fall-3.575
 chopper.position.set(2-1.75*approach*approach+1.02*depart*depart,14.9+.35*approach+.3*depart*depart,-5)
 if(s>=4.2){
  const travel=ease(depart/3.45),sink=ease(depart/3.78)
  chopper.position.set(2-2*travel,14.9-13.12*sink,-5+12*travel)
 }
 chopper.rotation.set(0,-Math.PI/2,-.05*approach+.09*Math.sin(Math.PI*ease(depart/3.78)))
 cargoRig.position.set(2,y,-5)
 cargoRig.visible=s>=release
 cargoRig.rotation.z=Math.sin(fall*3)*.06*sat(-ground)
 canopy.visible=fall>.25&&ground<.32
 canopy.scale.setScalar(Math.max(.001,ease((fall-.25)/.6)*(1-ease(ground/.32))))
 landingDust.visible=ground>=0&&ground<.48
 if(landingDust.visible)landingDust.scale.set(1+ground*4,1-ground*2,1+ground*4)
 const wide=Math.max(1,1.36/cam.aspect)
 cam.fov=53;cam.updateProjectionMatrix()
 let title,caption
 if(s<3.3){
  const k=ease((s-.75)/1.65),v=cabin.position
  cam.fov=72-34*k;cam.updateProjectionMatrix()
  cam.position.set(v.x+.28-.36*k,v.y+1.68+.022*Math.sin(30*s),8.42-2.67*k)
  cam.lookAt(v.x-.44+1.3*k,v.y+.88-8.7*k,6.12-9*k)
  cam.rotateZ(.026*Math.sin(s*2))
  title='';caption='Students in the courtyard. Infected right behind them.'
 }else if(s<6.6){
  cam.position.set(11,8,12*wide)
  cam.lookAt(1,(chopper.position.y+y)*.5,-3)
  title='Supply drop';caption='Orange crate inbound. Watch the courtyard.'
 }else{
  const k=ease((s-6.6)/1.65),move=ease((s-8)/4)
  cam.position.set(8-7*k-2*move,4.6-3.15*k, -1-3*move)
  cam.lookAt(0,chopper.position.y-.46*k,7-7*move)
  title='';caption=s<8.25?'Touchdown.':'Move out. Extract from the South Wing roof in five minutes.'
 }
 $('shotTitle').textContent='SECTOR 04   /   '+(s<3.3?'APPROACH':s<6.7?'AIRLIFT':'DEPLOYMENT')
 $('sceneTitle').textContent=title;$('sub').textContent=caption
}
function healthBar3D(a,p){
 if(!a.health){
  const canvas=document.createElement('canvas');canvas.width=320;canvas.height=72
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const bar=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,transparent:true,fog:false}))
  world.add(bar);a.health=bar
 }
 const bar=a.health,top=a.aimPoints?.()?.[0]
 if(top)bar.position.copy(top)
 else bar.position.set(p.x,(p.y||0)+(p.boss?3:1.89),p.z)
 bar.position.y+=p.boss?.68:.44
 const dist=cam.position.distanceTo(bar.position)
 bar.visible=dist<33
 const w=clamp(dist*Math.tan(cam.fov*Math.PI/360)*.235,.46,3.4)*(p.boss?1.25:1)
 bar.scale.set(w,w*.225,1)
 if(bar.userData.hp===p.hp)return
 bar.userData.hp=p.hp
 const map=bar.material.map,c=map.image.getContext('2d')
 c.clearRect(0,0,320,72);c.fillStyle='#0b0d15e8';c.fillRect(0,0,320,72)
 c.fillStyle='#fff7e7';c.font='bold 37px Arial';c.textAlign='center'
 c.fillText((p.boss?'BOSS  ':'')+p.hp+' / '+p.maxHp,160,37)
 c.fillStyle='#55252a';c.fillRect(6,47,308,19)
 c.fillStyle=p.hp/p.maxHp<.3?'#ff392e':'#ff754c';c.fillRect(6,47,308*p.hp/p.maxHp,19);map.needsUpdate=true
}
function removeBar(a){
 if(!a.health)return
 world.remove(a.health);a.health.material.map.dispose();a.health.material.dispose()
}

function powerLost(m){
 return [3,6,9].includes(m.wave)&&(300-m.left)%30<15
}
let emergency,torch
function missionEffects(t,room){
 if(room||!match.outro)$('world').style.filter=''
 const m=room?null:match
 if(!emergency){
  emergency=new T.PointLight(0xff2812,0,12)
  torch=new T.SpotLight(0xffefd0,0,24,.52,.65,1.3)
  world.add(emergency,torch,torch.target)
 }
 const dark=m&&!m.outro&&powerLost(m)
 const flicker=dark&&(300-m.left)%30<1&&Math.sin(t*33)>0
 const light=dark&&!flicker?.095:1
 for(const obj of world.children)if(obj.isHemisphereLight||obj.isDirectionalLight){
  obj.userData.normal??=obj.intensity
  obj.intensity=obj.userData.normal*light
 }
 world.backgroundIntensity=4.1*light
 world.environmentIntensity=light
 emergency.intensity=dark?14+13*Math.sin(t*6):0
 torch.intensity=dark?32:0
 emergency.position.copy(cam.position);emergency.position.y+=.8
 torch.position.copy(cam.position)
 cam.getWorldDirection(torch.target.position).add(cam.position)
 chopper.visible=!(m&&m.intro>8.7)

 if(!m||m.intro)return
 const b=halls.find(h=>h.roof),pad=globalAt(b,5.5,6.5),y=b.floors*storey+1.78
 const k=Math.min(1,m.left/12)
 chopper.rotation.y=Math.PI/2
 chopper.position.set(pad.x-21*k*k,y+15*k,pad.z)
 chopper.visible=m.left<=12||m.left>294
 if(m.left>294){
  const a=300-m.left
  chopper.rotation.y=-Math.PI/2
  chopper.position.set(a*a*.65,1.78+2*a+a*a*.53,7)
 }
 if(!m.outro)return
 $('skip').hidden=true
 if(heldWeapon&&!fallingView())heldWeapon.visible=false
 const a=6-m.outro
 if(!fallingView()){cam.fov=56;cam.updateProjectionMatrix()}
 if(m.won){
  chopper.visible=true
  chopper.position.set(pad.x+a*a*.62,y+a*2,pad.z-a*a*.35)
  cam.position.set(pad.x+14*Math.sin(a*.23),y+4+a,pad.z-16)
  cam.lookAt(chopper.position)
 }else if(!fallingView()){
  const p=m.heroes[m.lastDown??0]||m.heroes[0]
  const f=m.foes.reduce((n,v)=>!n||distance(v,p)<distance(n,p)?v:n,null)
  cam.position.set(p.x,(p.y||0)+.32+1.3*Math.exp(-a*2),p.z)
  if(f)cam.lookAt(f.x,(f.y||0)+1.35,f.z)
  cam.rotateZ(-.24*Math.min(1,a))
 }
 $('shotTitle').textContent=m.won?'RAVEN ONE   /   DEPARTURE':'SECTOR 04   /   SIGNAL LOST'
 $('sceneTitle').textContent=m.won?'Airborne':'Last transmission'
 $('sub').textContent=m.won?m.heroes.filter(p=>p.hp).length+' survivors aboard. Returning to base.':'No response from the squad.'
 $('world').style.filter='brightness('+Math.max(.04,Math.min(1,m.outro/1.6))+')'+(m.won?'':' grayscale('+Math.min(1,a/3)+')')
}
