const strideRun=[[0.01552,-0.74158,0.67069,-0.02025,0.02771,-0.99941,0.06525,-0.5972,-0.79943,0.00214,-0.99992,-0.01223,0.09996,-0.67708,-0.72909,0.08902,-0.98704,0.13354],[0.00303,-0.64765,0.76194,0.00304,-0.30165,-0.95341,0.09981,-0.8058,-0.58372,0.01262,-0.97224,-0.23363,0.07718,-0.67107,-0.73737,0.09983,-0.98883,-0.11064],[-0.00391,-0.58463,0.81129,0.01746,-0.58125,-0.81354,0.12316,-0.94987,-0.28738,0.02031,-0.93235,-0.36098,0.06668,-0.62032,-0.78151,0.11366,-0.93222,-0.34359],[-0.00782,-0.56653,0.824,0.02821,-0.79065,-0.61162,0.12447,-0.99102,0.04884,0.02258,-0.90863,-0.41698,0.06858,-0.52737,-0.84686,0.14307,-0.83808,-0.52645],[-0.01034,-0.5969,0.80225,0.02746,-0.92413,-0.38109,0.08906,-0.92559,0.3679,0.02157,-0.90626,-0.42217,0.07313,-0.39464,-0.91592,0.17545,-0.73639,-0.65341],[-0.01085,-0.65305,0.75724,0.0124,-0.98827,-0.15221,0.01815,-0.80323,0.5954,0.03444,-0.91399,-0.40427,0.0601,-0.2308,-0.97114,0.2074,-0.60837,-0.76608],[-0.00202,-0.70761,0.7066,-0.021,-0.99969,0.01341,-0.05101,-0.68824,0.72369,0.05802,-0.92603,-0.37296,0.04023,-0.05149,-0.99786,0.19662,-0.45979,-0.86599],[0.00833,-0.75456,0.65617,-0.05972,-0.99313,0.10059,-0.08079,-0.61307,0.78589,0.07707,-0.94035,-0.33136,0.01556,0.13298,-0.991,0.14516,-0.31366,-0.93838],[0.01539,-0.7911,0.61149,-0.09578,-0.99024,0.10123,-0.06135,-0.60011,0.79756,0.08402,-0.95812,-0.27375,-0.00506,0.3133,-0.94964,0.06956,-0.1914,-0.97904],[0.0145,-0.8139,0.58082,-0.12172,-0.99249,-0.01202,-0.00043,-0.67869,0.73442,0.06887,-0.98178,-0.17708,0.00013,0.47762,-0.87857,0.01383,-0.12493,-0.99207],[0.01362,-0.84132,0.54036,-0.14361,-0.97706,-0.15728,0.04885,-0.73484,0.67648,0.04453,-0.9985,-0.03179,0.02025,0.5789,-0.81515,-0.03847,-0.0644,-0.99718],[0.02043,-0.87646,0.48105,-0.16361,-0.93676,-0.30938,0.06438,-0.75358,0.6542,0.02208,-0.98406,0.17648,0.031,0.58881,-0.80768,-0.08341,-0.05705,-0.99488],[0.03999,-0.91934,0.39143,-0.1832,-0.87285,-0.4523,0.05878,-0.75724,0.65048,0.00366,-0.91436,0.40489,0.02531,0.5117,-0.85879,-0.12228,-0.13697,-0.983],[0.07063,-0.96478,0.2534,-0.21359,-0.79401,-0.56915,0.05315,-0.7838,0.61874,0.01652,-0.81051,0.58549,-0.00759,0.35261,-0.93574,-0.15388,-0.35314,-0.92283],[0.08653,-0.99361,0.07241,-0.218,-0.72904,-0.64882,0.01685,-0.89447,0.4468,0.02712,-0.74884,0.66219,-0.03175,0.16118,-0.98641,-0.15514,-0.61666,-0.77179],[0.08981,-0.98771,-0.12791,-0.22077,-0.68445,-0.69483,-0.00475,-0.97451,0.22429,0.03544,-0.69136,0.72164,-0.05516,-0.06098,-0.99661,-0.13397,-0.81546,-0.56309],[0.07643,-0.94711,-0.31167,-0.21246,-0.64915,-0.73039,-0.01297,-0.99881,-0.04711,0.0396,-0.63757,0.76937,-0.07491,-0.3024,-0.95023,-0.10889,-0.93899,-0.32625],[0.0497,-0.89357,-0.44616,-0.19158,-0.60168,-0.77542,-0.01167,-0.93305,-0.35956,0.03797,-0.58945,0.80691,-0.07883,-0.54345,-0.83573,-0.10028,-0.99112,-0.08731],[0.01993,-0.86897,-0.49446,-0.16675,-0.48483,-0.85857,-0.04969,-0.80283,-0.59413,0.04238,-0.57507,0.81701,-0.072,-0.75336,-0.65365,-0.0877,-0.98324,0.15984],[0.00454,-0.86813,-0.49631,-0.14969,-0.31786,-0.93625,-0.13046,-0.63374,-0.76247,0.04629,-0.60057,0.79823,-0.05782,-0.89858,-0.43499,-0.03457,-0.91122,0.41046],[-0.00265,-0.88408,-0.46733,-0.12513,-0.12019,-0.98483,-0.19362,-0.42138,-0.88598,0.05008,-0.65821,0.75117,-0.03834,-0.97993,-0.19561,0.0389,-0.78142,0.6228],[-0.00505,-0.90864,-0.41755,-0.10768,0.0882,-0.99027,-0.22814,-0.18795,-0.95532,0.05462,-0.73223,0.67887,-0.01354,-0.99905,0.04138,0.11451,-0.63606,0.7631],[-0.00732,-0.932,-0.36238,-0.09945,0.28102,-0.95453,-0.21569,-0.00864,-0.97642,0.06181,-0.78168,0.6206,0.00822,-0.97648,0.21546,0.13225,-0.60594,0.78444],[-0.00833,-0.95698,-0.29002,-0.09363,0.44677,-0.88974,-0.19016,0.09465,-0.97718,0.05323,-0.81964,0.5704,0.03353,-0.96861,0.24633,0.10761,-0.68328,0.72218],[0.00366,-0.97892,-0.20421,-0.10388,0.58027,-0.80777,-0.16336,0.13613,-0.97713,0.04692,-0.83811,0.54348,0.05618,-0.98694,0.15095,0.04709,-0.73488,0.67656],[0.03267,-0.99442,-0.10029,-0.13261,0.67036,-0.73009,-0.14437,0.118,-0.98246,0.04213,-0.8436,0.53532,0.08161,-0.99554,-0.04732,-0.0121,-0.74283,0.66937],[0.0777,-0.99639,0.03406,-0.16703,0.69724,-0.69711,-0.13138,0.04019,-0.99052,0.03418,-0.85497,0.51755,0.08617,-0.95582,-0.28103,0.00735,-0.75384,0.65702],[0.09058,-0.97036,0.22405,-0.14627,0.6333,-0.75996,-0.10588,-0.0644,-0.99229,0.02926,-0.8884,0.45814,0.08832,-0.89015,-0.44703,0.02852,-0.825,0.56441],[0.07695,-0.90897,0.4097,-0.10451,0.50191,-0.85858,-0.05013,-0.20699,-0.97706,0.01804,-0.93485,0.35459,0.09679,-0.81102,-0.57695,0.04106,-0.8886,0.45684],[0.04755,-0.82453,0.56381,-0.05605,0.29757,-0.95305,0.01772,-0.38722,-0.92182,0.00656,-0.97953,0.2012,0.10603,-0.73465,-0.67011,0.05617,-0.94496,0.32233]],strideWalk=[[-0.04667,-0.98968,0.13551,-0.12966,-0.96525,-0.2269,0.20404,-0.56037,0.80271,-0.13114,-0.91477,0.38211,0.02907,-0.88603,-0.46272,-0.29202,-0.82705,0.48033],[-0.03586,-0.99672,0.0725,-0.14096,-0.95219,-0.27103,0.20253,-0.56061,0.80293,-0.10285,-0.89766,0.42852,-0.01646,-0.99306,-0.11642,-0.28516,-0.5736,0.76789],[-0.0315,-0.99912,-0.02764,-0.13671,-0.94127,-0.30875,0.20701,-0.55073,0.8086,-0.06235,-0.9224,0.38117,-0.02788,-0.96716,0.25264,-0.29593,-0.31655,0.90123],[-0.01157,-0.99178,-0.1274,-0.1258,-0.91995,-0.3713,0.21208,-0.59526,0.77504,-0.01929,-0.92031,0.39072,0.00863,-0.96887,0.24743,-0.33271,-0.2804,0.90038],[0.04037,-0.98672,-0.15736,-0.11863,-0.87091,-0.4769,0.19748,-0.76567,0.61217,0.02019,-0.92453,0.38056,0.04234,-0.99156,0.12252,-0.3635,-0.49503,0.78918],[0.11762,-0.9925,-0.03316,-0.12195,-0.78139,-0.61201,0.1765,-0.95936,0.22017,0.04731,-0.94351,0.32796,0.06345,-0.99769,-0.02442,-0.32439,-0.56237,0.7606],[0.16481,-0.96472,0.20531,-0.11505,-0.72457,-0.67953,0.21504,-0.97561,0.04397,0.06261,-0.96187,0.26624,0.08417,-0.98955,-0.11709,-0.31706,-0.57495,0.75425],[0.1324,-0.92902,0.34554,-0.05898,-0.84791,-0.52684,0.19175,-0.91805,0.347,0.05926,-0.97723,0.20375,0.10672,-0.97989,-0.16858,-0.31712,-0.56999,0.75799],[0.08254,-0.9168,0.39071,-0.0174,-0.97935,-0.2014,0.18401,-0.70881,0.68098,0.05104,-0.99024,0.12973,0.11708,-0.97517,-0.18797,-0.31535,-0.56972,0.75893],[0.04757,-0.92985,0.36484,-0.00558,-0.98294,0.18384,0.17529,-0.42358,0.88874,0.03831,-0.99721,0.06402,0.12186,-0.96463,-0.23376,-0.31569,-0.5662,0.76142],[0.02558,-0.93267,0.35983,-0.01382,-0.95985,0.28018,0.1974,-0.2985,0.93377,0.02224,-0.99944,-0.0252,0.1184,-0.94508,-0.30463,-0.31859,-0.56485,0.76121],[0.00231,-0.94776,0.31896,-0.03494,-0.98171,0.18717,0.21539,-0.4619,0.86038,-0.00797,-0.99425,-0.10683,0.10539,-0.91518,-0.38903,-0.31715,-0.6322,0.70693],[-0.02828,-0.95024,0.31023,-0.06349,-0.99781,0.01846,0.20253,-0.5699,0.79636,-0.07071,-0.99197,-0.1049,0.09439,-0.85111,-0.51643,-0.27494,-0.79971,0.53374],[-0.0563,-0.96141,0.26931,-0.08463,-0.98965,-0.11585,0.20072,-0.58539,0.78551,-0.15671,-0.98463,0.07713,0.1099,-0.75286,-0.64893,-0.24298,-0.95579,0.16558],[-0.05926,-0.97954,0.19231,-0.11,-0.97774,-0.17868,0.2028,-0.57579,0.79205,-0.1661,-0.94952,0.26611,0.08509,-0.75557,-0.64951,-0.31735,-0.93233,0.17332]]
// Sampled thigh, shin and foot directions in actor space. Retarget independently
// of joint names, rest axes and source limb lengths.
function actorMotion(a,p,z,id,src,pivot,rig,mesh,mixer,hip,spine,base,scale,action){
 const brute=id==='zombie6'
 const female=id==='zombie5'
 const native=id==='zombie8'
 const bones=[]
 mesh.traverse(o=>{if(o.isBone)bones.push(o)})
 const legs=[]
 if(!native)for(const side of ['Left','Right']){
  const chain=(female?['Thigh','Calf','Foot','Toe0']:['UpLeg','Leg','Foot','ToeBase']).map(s=>{
   const key=female?'_'+side[0]+'_'+s:side+s
   return bones.find(b=>b.name.replace(/_\d+$/,'').endsWith(key))
  })
  if(chain.every(Boolean))legs.push(chain)
 }
 const get=name=>mixer.clipAction(src.animations.find(c=>c.name===name))
 const idle=native?get('Idle'):action
 const run=native?get('Run_InPlace'):action
 let strike=brute?action:native?get('Attack'):null
 if(female){
  const tracks=[]
  for(const track of assets.get('zombie2').animations[0].tracks){
   const [key,prop]=track.name.split('.')
   const bone=bones.find(b=>b.name.replace(/_\d+$/,'')===key.replace(/_\d+$/,''))
   if(!bone||!key.startsWith('Bip001'))continue
   const copy=track.clone()
   copy.name=bone.name+'.'+prop
   tracks.push(copy)
  }
  strike=mixer.clipAction(new T.AnimationClip('Lunge',-1,tracks))
 }
 const vec=new T.Vector3(),q=new T.Quaternion(),to=new T.Vector3(),v=new T.Vector3()
 const rest=legs.flatMap(l=>l.slice(0,3)).map(b=>[b,b.quaternion.clone()])
 const arms=brute?['RightArm','RightForeArm','LeftArm','LeftForeArm'].map(k=>bones.find(b=>b.name.includes(k+'_'))):[]
 for(const b of arms)rest.push([b,b.quaternion.clone()])
 const back=spine?.quaternion.clone()
 let playing=action,health=p.hp,recoil=0,heading=p.angle||0,phaseStep=(p.i*.618)%1,blend=0
 let strafe=0
 const flash=z?null:new T.Mesh(new T.OctahedronGeometry(.09),new T.MeshBasicMaterial({color:0xffda83}))
 const handling=z?null:squadHandling(a,id,pivot,mesh,bones,spine,flash)
 if(z)action.time=phaseStep*action.getClip().duration
 a.pose={player:!z,bones,hip,spine,id,hall:p.hall,i:p.i,vx:0,vz:0}
 const filtered=z?bones.filter(b=>!/Finger|Digit|Eye/.test(b.name)).map(b=>({b,raw:b.quaternion.clone(),smooth:b.quaternion.clone()})):[]
 let started=false,lift=0,lunge=0,attackClock=0,previousAttack=false
 function applyPose(p,t,dt){
  for(const [b,r] of rest)b.quaternion.copy(r)
  handling?.restore()
  if(z&&back)spine.quaternion.copy(back)
  const attack=z&&!p.walk&&(p.wind>0||p.cool>.29)
  const fast=z?(!p.boss&&match.wave>=7):p.speed>3.3
  const active=attack?strike:!p.walk?idle:fast?run:action
  if(playing!==active){
   playing.fadeOut(.16)
   active.reset().fadeIn(.16).play()
   playing=active
  }
  const speed=z?(p.boss?2.1:1.5+.17*match.wave):p.speed||0
  active.timeScale=native&&p.walk?Math.min(1.65,speed/(fast?3.1:1.7)):female&&p.walk?1:0
  const desired=p.wind>0?.29-p.wind:.29+.8-p.cool
  if(attack){
   if(!previousAttack||desired<attackClock-.35)attackClock=desired
   else attackClock+=(desired-attackClock)*.24+dt*.76
  }
  previousAttack=attack
  if(brute){active.timeScale=0;active.time=.32}
  else if(attack){
   const elapsed=attackClock
   active.time=(female?.035:0)+Math.max(0,elapsed)*(female?1.04:1.24)
  }else if(native&&!p.walk)active.timeScale=1
  else if(!z)active.time=.22
  mixer.update(dt)
  if(p.hp<health)recoil=1
  health=p.hp;recoil=Math.max(0,recoil-dt*4)
  const turn=(p.angle||0)-heading
  heading+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-18*dt))
  pivot.rotation.y=heading
  if(z){
   const reach=attack?Math.exp(-Math.pow((attackClock-.3)/.165,2))-.32*Math.exp(-Math.pow((attackClock-.095)/.07,2)):0
   lunge+=(reach-lunge)*(1-Math.exp(-24*dt))
   rig.position.z=.24*lunge
   rig.rotation.z=.033*Math.sin(phaseStep*6.283+p.i)*blend
  }
  rig.rotation.x=.09*lunge+.038*blend*(z?1:0)-.11*Math.sin(recoil*Math.PI)
  if(hip){
   hip.getWorldPosition(vec);rig.worldToLocal(vec)
   mesh.position.x-=vec.x;mesh.position.z-=vec.z
  }
  rig.position.y=-base*scale+.025
  if(brute){
   // Wind up, reach at damage time, then recover through the follow-through.
   const wind=attack&&attackClock<.29?Math.sin(Math.PI*attackClock/.29):0
   const reach=attack?Math.exp(-Math.pow((attackClock-.29)/.16,2)):0
   const swing=p.walk?.24*Math.sin(phaseStep*Math.PI*2):.04*Math.sin(3*t)
   rig.rotation.x+=.27*reach-.11*wind+.05*swing
   const orientation=pivot.getWorldQuaternion(new T.Quaternion())
   arms.forEach((b,j)=>{
    const sign=j<2?-1:1
    to.set(sign*(.32+.65*wind-.27*reach),j%2?.13+.65*wind-.23*reach:-.86+.97*reach+.95*wind,
     (j%2?.79:.25)+sign*swing+.93*reach)
    b.getWorldQuaternion(q)
    to.normalize().applyQuaternion(orientation).applyQuaternion(q.invert())
    b.quaternion.multiply(q.setFromUnitVectors(v.copy(b.children[0].position).normalize(),to))
   })
  }
  if(!legs.length){blend+=((p.walk?1:0)-blend)*(1-Math.exp(-10*dt));phaseStep+=dt*speed*.56;return}
  blend+=((p.walk?1:0)-blend)*(1-Math.exp(-16*dt))
  const gait=fast?strideRun:strideWalk
  const angle=z?0:(p.moveAngle??heading)-heading
  const dir=Math.cos(angle)<-.1?-1:1
  strafe+=(Math.asin(Math.sin(angle)*dir)-strafe)*(1-Math.exp(-12*dt))
  phaseStep=(phaseStep+1+dir*dt*Math.min(2.45,speed/(fast?2.65:1.52)))%1
  const u=phaseStep*gait.length,i=Math.floor(u)
  const yaw=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),strafe)
  pivot.getWorldQuaternion(q);yaw.premultiply(q)
  let floor=Infinity
  for(let side=0;side<legs.length;side++){
   const chain=legs[side]
   for(let j=0;j<3;j++){
    const bone=chain[j],child=chain[j+1],k=(side*3+j)*3
    to.fromArray(gait[i],k).lerp(v.fromArray(gait[(i+1)%gait.length],k),u-i)
    if(!z){
     v.set((side?-1:1)*.07,j===2?-.45:-1,j===2?1:(j===0?.14:-.14)+(side?.13:-.13)).normalize()
     to.lerp(v,1-blend)
    }
    bone.getWorldQuaternion(q)
    to.normalize().applyQuaternion(yaw).applyQuaternion(q.invert())
    q.setFromUnitVectors(v.copy(child.position).normalize(),to)
    if(z)q.slerp(new T.Quaternion(),1-blend)
    bone.quaternion.multiply(q)
   }
   for(const foot of chain.slice(2)){
    foot.getWorldPosition(vec);pivot.worldToLocal(vec)
    floor=Math.min(floor,vec.y)
   }
  }
  rig.position.y+=.045-floor
 }
 a.updateModel=(p,t,dt)=>{
  if(started)for(const j of filtered)j.b.quaternion.copy(j.raw)
  dt=Math.max(0,dt)
  applyPose(p,t,dt)
  if(!z){
   a.pose.hall=p.hall
   const speed=p.walk?p.speed||0:0
   a.pose.vx=speed*Math.sin(p.moveAngle??heading)
   a.pose.vz=speed*Math.cos(p.moveAngle??heading)
   handling.update(p,t,dt,phaseStep*2*Math.PI,blend,p.speed>3.3);return}
  const k=started?1-Math.exp(-(p.wind>0||p.cool>.29?27:20)*dt):1
  for(const j of filtered){
   j.raw.copy(j.b.quaternion)
   j.smooth.slerp(j.raw,k)
   j.b.quaternion.copy(j.smooth)
  }
  lift+=(rig.position.y-lift)*k
  rig.position.y=lift
  started=true
 }
}
// The animated viewmodel supplies the grip paths, but only the soldier's own skin is drawn.
function squadHandling(actor,id,pivot,mesh,bones,spine,flash){
 const src=assets.get('carbine'),gun=ModelTools.clone(src.scene)
 const mount=new T.Group(),mirror=id==='soldier8'?-1:1
 pivot.add(mount);mount.add(gun,flash)
 mesh.getObjectByName('ak74ux')?.traverse(o=>{if(o.isMesh)o.visible=false})
 gun.rotation.set(0,0,0)
 gun.scale.set(.415*mirror,.415,.415)
 gun.position.set(.09*mirror,-.252,-.023)
 gun.traverse(o=>{
  if(!o.isMesh)return
  o.visible=!o.isSkinnedMesh&&!/lens/i.test(o.name)
  if(o.visible){
   o.material=o.material.clone()
   o.renderOrder=0;o.frustumCulled=true;o.castShadow=true
  }
 })
 const mix=new T.AnimationMixer(gun)
 mix.clipAction(src.animations[0]).play()
 muzzleGlow(flash);flash.position.set(0,-.068,.57);flash.scale.set(.52,.52,1.34);flash.visible=false
 const V=()=>new T.Vector3(),Q=()=>new T.Quaternion()
 const bone=k=>bones.find(b=>b.name.replace(/_\d+$/,'').endsWith(k))
 const head=bone('Head')
 const local=b=>pivot.worldToLocal(b.getWorldPosition(V()))
 const orientation=b=>pivot.getWorldQuaternion(Q()).invert().multiply(b.getWorldQuaternion(Q()))
 const arms=['Left','Right'].map((side,i)=>{
  const front=i===(mirror===1?0:1)
  return {upper:bone(side+'Arm'),lower:bone(side+'ForeArm'),hand:bone(side+'Hand'),
   target:gun.getObjectByName(front?'L_wrist_03':'R_wrist_027'),sign:i?-1:1,front}
 })
 const modified=[spine,head,...arms.flatMap(a=>[a.upper,a.lower,a.hand])]
 let raw,aim=0,elevation=0,load=0,age=2,shotCount,impulse=0
 function restore(){
  if(raw)modified.forEach((b,i)=>b.quaternion.copy(raw[i]))
 }
 function rotate(b,axis,angle){
  b.rotateOnAxis(axis.applyQuaternion(orientation(b).invert()),angle)
 }
 function align(b,child,dir){
  const desired=dir.normalize().applyQuaternion(orientation(b).invert())
  b.quaternion.multiply(Q().setFromUnitVectors(child.position.clone().normalize(),desired))
 }
 function solve(a){
  const {upper,lower,hand,sign,target}=a
  const shoulder=local(upper),mid=local(lower),wrist=local(hand)
  const length=shoulder.distanceTo(mid),span=mid.distanceTo(wrist)
  const dest=local(target)
  const axis=dest.clone().sub(shoulder)
  const reach=clamp(axis.length(),Math.abs(length-span)+.002,length+span-.001)
  axis.normalize()
  const along=(length*length-span*span+reach*reach)/(2*reach)
  const pole=new T.Vector3(sign*(a.front?.38:.67),-1,-.25)
  pole.addScaledVector(axis,-pole.dot(axis)).normalize()
  const elbow=axis.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,length*length-along*along)))
  align(upper,lower,elbow.clone())
  align(lower,hand,axis.multiplyScalar(reach).sub(elbow))
  // Keep wrist rotation relative to the authored grip as the magazine tilts.
  const wristQ=orientation(target)
  if(!a.offset)a.offset=wristQ.clone().invert().multiply(a.neutral)
  hand.quaternion.copy(orientation(lower).invert().multiply(wristQ).multiply(a.offset))
 }
 let lastContact=0,elapsed=1,hitX=0,hitZ=0
 function update(p,t,dt,stride,blend,fast){
  const hit=p.impact
  elapsed+=dt
  if(!hit){lastContact=0;elapsed=1}
  else if(hit.seq!==lastContact){
   elapsed=0;lastContact=hit.seq
   const force=hit.heavy?1.48:1
   hitX=force*(hit.x*Math.cos(pivot.rotation.y)-hit.z*Math.sin(pivot.rotation.y))
   hitZ=force*(hit.z*Math.cos(pivot.rotation.y)+hit.x*Math.sin(pivot.rotation.y))
  }
  // Fast compression, delayed head motion, then a smaller counter-swing.
  const pulse=u=>u<=0||u>=.62?0:Math.sin(12*u)*Math.exp(-6*u)*1.92
  const shock=pulse(elapsed),lag=pulse(elapsed-.052)
  const lateral=hitX*shock,forward=hitZ*shock
  mesh.parent.rotation.x+=.057*forward
  mesh.parent.rotation.z-=.057*lateral
  raw=modified.map(b=>b.quaternion.clone())
  for(const a of arms)if(!a.neutral)a.neutral=orientation(a.hand)
  const shots=p.shots||0
  age+=dt;impulse*=Math.exp(-dt*15)
  if(shotCount!==undefined&&shots!==shotCount){age=0;impulse=Math.min(1.33,impulse+1)}
  shotCount=shots
  if(p.reload>0){
   const target=1-p.reload/1.45
   load=clamp(load+dt/1.45,Math.max(0,target-.04),target+.04)
  }else load=load>.89&&load<1?Math.min(1,load+dt/1.45):0
  const lift=Math.sin(Math.PI*load)
  aim+=((p.aiming||age<.24?1:0)-aim)*(1-Math.exp(-17*dt))
  elevation+=(clamp(p.look||0,-.82,.82)-elevation)*(1-Math.exp(-17*dt))
  const steady=aim*(1-lift),pace=blend*(fast?1:.44)*(1-.88*steady)
  const sway=Math.sin(stride)*pace,bob=Math.sin(stride*2)*pace
  const lean=.085*pace-.036*impulse+.013*Math.sin(t*2.4+p.i)
  rotate(spine,V().set(0,0,1),-.23*lateral)
  rotate(head,V().set(0,0,1),hitX*(.105*shock-.17*lag))
  rotate(head,V().set(1,0,0),hitZ*(-.1*shock+.19*lag))
  rotate(spine,V().set(1,0,0),.25*forward+lean-.56*elevation)
  rotate(spine,V().set(0,1,0),-.12*lateral+.08*sway)
  rotate(head,V().set(1,0,0),-.41*elevation-lean+.2*lift)
  rotate(head,V().set(0,0,1),.09*mirror*steady)
  const eye=local(head)
  const drop=(1-steady)*(.065+.13*pace)
  mount.position.copy(eye).add(new T.Vector3(-mirror*(.055+drop*.32)+.023*sway,.056-drop+.019*bob-.014*lift,.185+.16*lift-.035*impulse).applyAxisAngle(V().set(1,0,0),-elevation))
  mount.rotation.set(.18*forward+.13*lag-elevation+.11*(1-steady)+.27*pace-.06*impulse+.031*bob+.05*lift,
   -.19*lateral-.21*mirror*pace+.048*sway-.21*mirror*lift,mirror*(.12*pace+.32*lift)+.022*sway,'YXZ')
  mix.setTime(load?.23+2.07*load:age<.135?age*1.45:0)
  flash.visible=age<.047&&!load
  flash.rotation.z=shots*1.9
  for(const a of arms)solve(a)
 }
 actor.weapon=mount
 actor.dropWeapon=()=>{
  flash.visible=false
  world.attach(mount)
 }
 actor.disposeWeapon=()=>{
  mix.stopAllAction();mix.uncacheRoot(gun)
  gun.traverse(o=>{
   if(o.isSkinnedMesh)o.skeleton.dispose()
   if(o.isMesh&&o.visible)o.material.dispose()
  })
  flash.geometry.dispose();flash.material.dispose()
  mount.removeFromParent()
 }
 return {restore,update}
}
function muzzleGlow(flash){
 const geo=flash.geometry
 flash.geometry=new T.PlaneGeometry(.21,.21)
 geo.dispose()
 flash.material.dispose()
 flash.material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`varying vec2 at;
   void main(){
    at=uv*2.-1.;
    vec4 p=modelViewMatrix*vec4(0.,0.,0.,1.);
    p.xy+=position.xy;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec2 at;
   void main(){
    float r=length(at),a=atan(at.y,at.x);
    float bloom=exp(-4.6*r*r);
    float core=exp(-25.*r*r);
    float rays=pow(.5+.5*cos(7.*a+.65),8.)*bloom;
    gl_FragColor=vec4(vec3(1.,.47,.11)*bloom+vec3(.9,.86,.69)*core+rays,1.);
   }`
 })
}

