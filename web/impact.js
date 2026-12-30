// Local visual response. Never modify the player's network aim or movement.
const impactView={seq:0,hit:null,death:null,elapsed:0}
function resetImpactView(){
 const s=impactView
 s.seq=0;s.hit=null;s.death=null;s.elapsed=0
 $('cross').style.visibility=''
}
function localImpact(p,dt,angle=yaw){
 const s=impactView,h=p.impact
 if(!h){s.seq=0;s.hit=null;return}
 if(h.seq!==s.seq){
  s.seq=h.seq;s.elapsed=0
  const x=h.x*Math.cos(angle)-h.z*Math.sin(angle)
  const z=h.z*Math.cos(angle)+h.x*Math.sin(angle)
  s.hit={x,z,strength:h.heavy?1.43:1}
 }
 if(!s.hit)return
 const {x,z,strength}=s.hit
 const wave=u=>u<=0?0:strength*1.9*Math.sin(15*u)*Math.exp(-8*u)
 const a=wave(s.elapsed),b=wave(s.elapsed-.055)
 cam.rotation.x+=a*(.047*z-.017)
 cam.rotation.y-=x*.046*a
 cam.rotation.z-=x*.075*a
 cam.position.x+=h.x*a*.048;cam.position.z+=h.z*a*.048
 cam.position.y-=.034*Math.abs(b)
 heldWeapon.position.x+=x*(.033*b-.051*a)
 heldWeapon.position.y-=.054*Math.abs(b)+.013*Math.abs(a)
 heldWeapon.position.z+=.035*z*b
 heldWeapon.rotation.x-=.154*b+.046*z*a
 heldWeapon.rotation.z+=.19*x*b+.045*z*a
 heldWeapon.rotation.y+=.104*x*a
 s.elapsed+=dt
 if(s.elapsed>.72)s.hit=null
}
function prepareView(room,dt){
 const s=impactView
 if(room||match.intro){resetImpactView();return}
 const me=match.heroes.find(h=>h.i===seat)
 if(me?.hp){
  if(s.death)resetImpactView()
  return
 }
 if(!me?.impact?.fatal||s.death)return
 const hit=me.impact
 const side=hit.x*Math.cos(yaw)-hit.z*Math.sin(yaw)
 const front=hit.z*Math.cos(yaw)+hit.x*Math.sin(yaw)
 const sign=Math.abs(side)>.14?Math.sign(side):(hit.seq%2?1:-1)
 const d=s.death={age:0,solo:!match.heroes.some(h=>h.hp),origin:new T.Vector3(me.x,1.68+(me.y||0),me.z),
  yaw,pitch,fov:cam.fov,side,front,sign,force:hit.heavy?1.32:1,impact:-1,
  base:me.y||0,lastY:1.68,hand:heldWeapon?.position.clone(),rotation:heldWeapon?.rotation.clone()}
 $('hurt').animate([{opacity:1},{opacity:0}],660)
 $('cross').style.visibility='hidden'
 if(flashMesh)flashMesh.visible=false
 const key='p'+seat
 const a=actors.get(key)||avatar(false,seat,false)
 actors.delete(key)
 if(a.label)a.label.visible=false; a.g.position.set(me.x,me.y||0,me.z);a.g.visible=false
 if(!a.updateModel)attachActor(a,me,false)
 if(a.updateModel){
  // Reconstruct the local body at the last authoritative stride and heading.
  const pose={...me,hp:1,impact:null,angle:yaw+Math.PI,look:pitch}
  a.updateModel(pose,0,.1)
  a.updateModel(pose,.1,.1)
  if(collapse(a,{...hit,i:seat})){
   d.actor=a
   d.start=a.pose.eyePoint.clone()
   d.offset=d.origin.clone().sub(d.start)
   if(a.weapon)a.weapon.visible=false
   return
  }
 }
 a.release?.();a.disposeWeapon?.();world.remove(a.g)
}
function fallingView(){
 const d=impactView.death
 return !!d&&(d.age<1.85||d.solo)
}
function followFall(dt){
 const d=impactView.death
 if(!d)return
 const t=d.age
 const smooth=(lo,hi)=>T.MathUtils.smoothstep(t,lo,hi)
 if(fallingView()){
  const a=d.actor
  if(a){
   cam.position.copy(a.pose.eyePoint).addScaledVector(d.offset,1-smooth(0,.48))
   cam.position.y+=.095*smooth(.2,.65)
   if(a.weapon)a.weapon.visible=t>.32
  }else{
   cam.position.copy(d.origin)
   cam.position.y-=1.4*smooth(.05,.8)
  }
  const y=cam.position.y-d.base
  if(d.impact<0&&t>.32&&(y<.38||t>.88||y>d.lastY&&d.lastY<.68))d.impact=t
  d.lastY=y
  const ground=d.impact<0?0:t-d.impact
  const bump=Math.sin(ground*29)*Math.exp(-ground*10)
  const kick=d.force*Math.sin(t*12)*Math.exp(-t*6)
  const tilt=smooth(.08,.84)
  const roll=-d.sign*(.64+.27*Math.abs(d.side))
  cam.rotation.set(d.pitch*(1-tilt)+.34*d.front*tilt+.17*d.front*kick-.054*bump,
   d.yaw-d.side*(.22*tilt+.09*kick),roll*(tilt+.1*bump)-d.side*.14*kick,'YXZ')
  cam.fov=d.fov+(76-d.fov)*smooth(0,.24)
  cam.updateProjectionMatrix()
  if(heldWeapon&&d.hand){
   heldWeapon.visible=t<.31
   heldWeapon.position.copy(d.hand)
   heldWeapon.position.y-=.92*smooth(0,.32)
   heldWeapon.position.x-=d.sign*.18*smooth(0,.25)
   heldWeapon.rotation.copy(d.rotation)
   heldWeapon.rotation.x-=.86*smooth(0,.28)
   heldWeapon.rotation.z+=d.sign*.62*smooth(.01,.29)
  }
 }
 d.age+=dt
}
function fadeView(){
 const d=impactView.death
 if(!d||match.won)return
 const t=d.age
 if(t>=1.85&&!d.solo&&d.actor)d.actor.g.visible=true
 if(match.outro||t>2.14)return
 const fade=T.MathUtils.smoothstep(t,1.38,1.85)-T.MathUtils.smoothstep(t,1.85,2.14)
 $('world').style.filter='brightness('+(1-fade)+') grayscale('+(.68*T.MathUtils.smoothstep(t,.45,1.6)*(1-T.MathUtils.smoothstep(t,1.85,2.14)))+')'
}

