// A host-timed opening sequence shared by every player
let cabinDoor
let cargoRig,canopy,flightMix,flightBody,landingDust
// The host owns both countdowns. Correct drift after buffering or tab suspension.
// One continuous film, with separate host skip points for the walk and lecture.
function classroom(){
 const movie=$('lecture'),position=49-match.intro,elapsed=position-10
 if(movie.hidden){
  setCinema(true)
  movie.hidden=false
  movie.muted=true
  movie.play().catch(()=>{})
  $('sceneTitle').textContent=''
  $('sub').textContent=''
  $('shotTitle').parentElement.style.opacity=''
 }
 // Ease small decoder delays back onto the host clock without cutting frames.
 if(movie.readyState>=1&&!movie.seeking){
  const drift=position-movie.currentTime
  if(Math.abs(drift)>.35)movie.currentTime=position
  const rate=Math.abs(drift)>.045?1+Math.max(-.08,Math.min(.08,drift*.55)):1
  if(Math.abs(movie.playbackRate-rate)>.009)movie.playbackRate=rate
 }
 const skip=elapsed<0?'Skip campus':'Skip classroom'
 if($('skip').textContent!==skip)$('skip').textContent=skip
 if(elapsed<0){
 const label=elapsed< -8.4?'MSRIT   /   APEX BLOCK':elapsed<6.6?'MCA   /   DEPARTMENT OF COMPUTER APPLICATIONS':'DSA   /   CLASSROOM'
 if($('shotTitle').textContent!==label)$('shotTitle').textContent=label
  return
 }
 const blend=T.MathUtils.smoothstep(elapsed,26.12,26.95)
 movie.style.opacity=1-blend
 $('shotTitle').parentElement.style.opacity=1-T.MathUtils.smoothstep(elapsed,26,26.6)
 const label=elapsed<4.7?'APEX BLOCK   /   DSA':elapsed<7.45?'ROW 06':elapsed<16.8?'CAMPUS ALERT':elapsed<23?'APEX BLOCK   /   CORRIDOR':'STUDENT POV   /   OUTBREAK'
 const text=elapsed<2.25?'In binary search, start at the middle.':elapsed<5.05?'23 is greater than 16, so look right.':elapsed<7.45?'[Coughing]':elapsed<9?'First infection detected.':elapsed<10.3?'[Screams]':elapsed<11?'[Pen clatters]':elapsed<16.8?'Evacuate the building!':elapsed<20.3?'[Screams echo down the corridor]':elapsed<23?'[Growling closes in]':'[Helicopter approaching]'
 if($('shotTitle').textContent!==label)$('shotTitle').textContent=label
 if($('sub').textContent!==text)$('sub').textContent=text
}
function stopLecture(){

 const movie=$('lecture')
 if(movie.hidden)return
 movie.pause();movie.playbackRate=1;movie.hidden=true;movie.currentTime=0
 movie.style.opacity=''
 $('shotTitle').parentElement.style.opacity=''
 $('skip').textContent='Skip intro'
}
function setCinema(active){
 if(!active){
  stopLecture()
  $('shotTitle').parentElement.style.opacity=''
 }
 document.body.classList.toggle('drop',active)
 $('cinema').hidden=!active
 $('skip').hidden=seat!==0
}
$('skip').onclick=()=>{
 if(seat===0&&phase==='arena'&&match.intro){match.intro=match.intro>39?39:match.intro>12?12:0;sendArena()}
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
function updateFlight(t,dt,room){
 if(!cargoRig)prepareDrop()
 if(!flightBody&&assets.has('heli9')){
  const src=assets.get('heli9'),m=src.scene.clone()
  const box=new T.Box3().setFromObject(m,true),c=box.getCenter(new T.Vector3())
  for(const o of chopper.children)o.visible=false
  flightBody=group(chopper);flightBody.add(m)
  flightBody.scale.setScalar(13/box.getSize(new T.Vector3()).z)
  m.position.sub(c)
  // Align the rotor mast with the pad instead of centering the tail boom.
  flightBody.position.z=-1.25
  part(chopper,-1.24,-.29,.65,.06,1.67,1.68,0x141519)
  part(chopper,-1.39,-1.15,.65,.48,.085,1.78,0x24272a)
  cabinDoor=group(chopper,-1.31,-.29,.65)
  part(cabinDoor,0,0,0,.075,1.68,1.69,0x525548)
  part(cabinDoor,-.05,.31,0,.04,.69,1.35,0x25303b)
  part(cabinDoor,-.08,-.17,.53,.07,.05,.26,0x171b19)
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
 if(cabinDoor)cabinDoor.position.z=.65
 if(!active)return
 if(heldWeapon)heldWeapon.visible=false
 const s=Math.max(0,12-match.intro)
 const sat=v=>Math.min(1,Math.max(0,v))
 const ease=v=>{v=sat(v);return v*v*(3-2*v)}
 if(cabinDoor)cabinDoor.position.z-=1.74*ease((s-7.59)/.49)*(1-ease((s-11.24)/.72))
 const release=3.3,fall=Math.max(0,s-release)
 const approach=Math.max(0,release-s),depart=Math.max(0,s-4.2)
 const y=Math.max(.67,12.7-(fall<.7?4.9*fall*fall:2.401+3.35*(fall-.7)))
 const ground=fall-3.575
 chopper.position.set(2-1.75*approach*approach+1.02*depart*depart,14.9+.35*approach+.3*depart*depart,-5)
 if(s>=4.2){
  const travel=ease(depart/3.45),sink=ease(depart/3.78)
  chopper.position.set(2-2*travel,14.9-13.04*sink,-5+5*travel)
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
  cam.position.set(chopper.position.x+9-s*1.5,1.7+12*ease(s/3.3),-4+17*wide*ease(s/3.3))
  cam.lookAt(chopper.position.x,14,-5)
  title='Campus siege';caption='Raven One approaching the landing zone.'
 }else if(s<6.7){
  cam.position.set(2+Math.sin(fall*.64)*10*wide,Math.max(2.1,y-1.2),-5+Math.cos(fall*.64)*10*wide)
  cam.lookAt(2,y+1.7,-5)
  title='Supply drop';caption='Orange crate inbound. Watch the courtyard.'
 }else{
  const k=ease((s-6.7)/5.3)
  cam.position.set(-7+4*k,4.7-3*k,-11*wide+3*k)
  cam.lookAt(-.6,Math.max(1.2,chopper.position.y-.58),-2*k)
  title='Touchdown';caption='Survive five minutes. Extract from the South Wing roof.'
 }
 if(match.intro>12)return
 $('shotTitle').parentElement.style.opacity=s<.48?T.MathUtils.smoothstep(s,0,.48):''
 $('shotTitle').textContent='RAVEN ONE   /   '+(s<3.3?'APPROACH':s<6.7?'AIRLIFT':'DEPLOYMENT')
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
 chopper.visible=true
 if(!m||m.intro)return
 const b=halls.find(h=>h.roof),pad=globalAt(b,5.5,6.5),y=b.floors*storey+1.78
 const k=Math.min(1,m.left/12)
 chopper.rotation.y=Math.PI/2
 chopper.position.set(pad.x-21*k*k,y+15*k,pad.z)
 chopper.visible=m.left<=12||m.left>294
 if(m.left>294){
  const a=300-m.left
  chopper.rotation.y=-Math.PI/2
  chopper.position.set(a*a*.65,1.86+2*a+a*a*.53,0)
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
