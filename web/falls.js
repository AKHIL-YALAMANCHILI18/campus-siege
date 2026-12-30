// World-space Verlet particles and distance constraints drive the existing skin.
const fallen=[]
function retireBody(body){
 world.remove(body.actor.g)
 body.actor.release?.()
 body.actor.disposeWeapon?.()
 const label=body.actor.label
 if(label){label.geometry.dispose();label.material.map?.dispose();label.material.dispose()}
}
function collapse(actor,hit){
 const {g,pose}=actor
 if(!pose)return false
 const {bones,hip,spine,id,hall}=pose
 const vec=()=>new T.Vector3(),size=g.scale.x
 g.updateWorldMatrix(true,true)
 const points=[],links=[],limbs=[]
 const point=(bone,r)=>{
  const x=bone.getWorldPosition(vec())
  const node={bone,x,prev:x.clone(),r:r*size}
  points.push(node)
  return node
 }
 const link=(a,b,min=1,max=1)=>{
  const d=a.x.distanceTo(b.x)
  links.push({a,b,min:d*min,max:d*max})
 }
 const find=key=>bones.find(b=>b.name.replace(/_\d+$/,'').endsWith(key))
 const pelvis=point(hip,.155),chest=point(spine,.18),head=point(find('Head'),.175)
 pose.eyePoint=head.x
 const neck=point(find('Neck'),.105)
 const core=[pelvis,chest,neck,head]
 const sides=[]
 for(const side of ['Left','Right']){
  const s=side[0]
  const keys=pose.player||id==='zombie6'?['Arm','ForeArm','Hand','UpLeg','Leg','Foot'].map(k=>side+k):
   id==='zombie5'?['UpperArm','Forearm','Hand','Thigh','Calf','Foot'].map(k=>'_'+s+'_'+k):
   ['ArmUpperarm','ArmForearm','ArmPalm','Thigh','Calf','Foot'].map((k,i)=>s+(i>=3&&s==='L'?'Leg':'')+k)
  const joints=keys.map(find)
  if(!joints.every(Boolean))return false
  const [arm,elbow,wrist,leg,knee,foot]=joints.map((b,i)=>point(b,[.1,.082,.07,.116,.099,.09][i]))
  core.push(arm,leg)
  sides.push({knee,foot,elbow})
  for(const [a,b,c] of [[arm,elbow,wrist],[leg,knee,foot]]){
   link(a,b);link(b,c)
   const span=a.x.distanceTo(b.x)+b.x.distanceTo(c.x)
   links.push({a,b:c,min:span*(a===leg?.54:.25),max:span*.999})
   limbs.push([a,b],[b,c])
  }
 }
 for(let i=0;i<core.length;i++)for(let j=0;j<i;j++)link(core[i],core[j])
 for(const k of ['knee','foot','elbow'])links.push({a:sides[0][k],b:sides[1][k],min:.17*size,max:1.15*size})
 const building=halls[hall-1],base=g.position.y
 const local=building?localAt(building,g.position):null
 const stair=local&&Math.abs(local.x)<1.24&&local.d>4&&local.d<10
 const level=stair?Math.round(base/storey-(local.d-4)/6):Math.round(base/storey)
 const ground=x=>{
  if(!building)return base
  const pos=localAt(building,x)
  if(stair)return storey*(level+Math.max(0,Math.min(1,(pos.d-3.85)/6)))
  return storey*Math.round(base/storey)
 }
 const walls=stair?[]:building?building.solids.filter(b=>b.max.y>base+.12&&b.min.y<base+2.7&&b.min.z<-local.d+4&&b.max.z>-local.d-4&&b.min.x<local.x+4&&b.max.x>local.x-4):
 cover.filter(b=>b.distanceToPoint(g.position)<4&&b.max.y>.12)
 const step=1/90,delta=vec(),temp=vec(),tmp=vec()
 const impulse=new T.Vector3(hit.x,.11,hit.z).normalize()
 const sidePush=Math.sin(hit.i*23.7)*.55
 for(const n of points){
  const height=(n.x.y-base)/size
  const kick=(pose.player?(hit.heavy?1.36:.91):1)*(.28+Math.max(0,height-.68)*(hit.head?3.25:2.35))/size
  n.prev.addScaledVector(impulse,-step*kick)
  n.prev.x-=step*(pose.vx*.37+sidePush*height)
  n.prev.z-=step*pose.vz*.37
  n.prev.y-=step*(n===head?.62:.16)
  if(pose.player&&n===pelvis)n.prev.y+=step*.86
 }
 // The rifle has its own rigid triangle for stock, muzzle and magazine.
 let syncWeapon
 if(pose.player&&actor.weapon){
  actor.dropWeapon()
  const rifle=actor.weapon
  const offsets=[vec().set(0,-.07,-.31),vec().set(0,-.07,.56),vec().set(0,-.27,.12)]
  const riflePoints=offsets.map((off,i)=>{
   const x=rifle.localToWorld(off.clone()),prev=x.clone()
   prev.addScaledVector(impulse,-step*.65)
   prev.x-=step*(pose.vx*.55+(i===2?.85:-.35))
   prev.z-=step*pose.vz*.55
   prev.y+=step*(i===1?1.1:.13)
   const n={x,prev,r:.045}
   points.push(n)
   return n
  })
  const [stock,tip,mag]=riflePoints
  link(stock,tip);link(stock,mag);link(tip,mag)
  syncWeapon=()=>{
   const z=vec().subVectors(tip.x,stock.x).normalize()
   const x=vec().subVectors(stock.x,mag.x).cross(z).normalize()
   const y=vec().crossVectors(z,x)
   rifle.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
   rifle.position.copy(stock.x).sub(tmp.copy(offsets[0]).applyQuaternion(rifle.quaternion))
  }
 }
 function contacts(n){
  const {x,r,prev}=n
  if(stair){
   const p=localAt(building,x),edge=1.16-r
   if(p.d>3.95&&p.d<10.05&&Math.abs(p.x)>edge){
    const bounded=globalAt(building,Math.sign(p.x)*edge,p.d)
    prev.x+=bounded.x-x.x;prev.z+=bounded.z-x.z
    x.x=bounded.x;x.z=bounded.z
   }
  }
  const floor=ground(x)+r
  if(x.y<floor){
   prev.x+=(x.x-prev.x)*.36;prev.z+=(x.z-prev.z)*.36
   prev.y=floor+.08*(x.y-prev.y)
   x.y=floor
  }
  if(!walls.length)return
  if(building){
   const p=localAt(building,x)
   temp.set(p.x,x.y,-p.d)
  }else temp.copy(x)
  for(const box of walls){
   box.clampPoint(temp,tmp)
   delta.subVectors(temp,tmp)
   const d=delta.length()
   if(d<r&&d>.00001)temp.addScaledVector(delta,(r-d)/d)
  }
  if(building){
   const p=globalAt(building,temp.x,-temp.z)
   x.set(p.x,temp.y,p.z)
  }else x.copy(temp)
 }
 // Only teammate bodies interact, keeping the crowd solver bounded.
 const torsoPoints=pose.player?[pelvis,chest,head,...sides.map(s=>s.knee)]:null
 function separate(){
  for(const other of fallen){
   if(!other.torsoPoints||other.actor===actor)continue
   for(const a of torsoPoints)for(const b of other.torsoPoints){
    const d=delta.subVectors(a.x,b.x).length()
    const min=a.r+b.r+.045
    if(d>=min||d<.0001)continue
    delta.multiplyScalar((min-d)*.48/d)
    a.x.add(delta);a.prev.addScaledVector(delta,.75)
   }
  }
 }
 function physics(){
  for(const n of points){
   delta.subVectors(n.x,n.prev).clampLength(0,step*9).multiplyScalar(.993)
   n.prev.copy(n.x)
   n.x.add(delta);n.x.y-=9.81*step*step
  }
  for(let iteration=0;iteration<7;iteration++){
   for(const {a,b,min,max} of links){
    delta.subVectors(b.x,a.x)
    const d=delta.length()||.00001
    if(d>=min&&d<=max)continue
    delta.multiplyScalar(.5*(d-(d<min?min:max))/d)
    a.x.add(delta);b.x.sub(delta)
   }
   if(torsoPoints)separate()
   for(const n of points)contacts(n)
  }
 }
 const basis=()=>{
  const y=vec().subVectors(chest.x,pelvis.x).normalize()
  const x=vec().subVectors(core[4].x,core[6].x)
  const z=vec().crossVectors(x,y).normalize()
  x.crossVectors(y,z)
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z))
 }
 const initial=basis().invert()
 const rotations=limbs.map(([a])=>a.bone.quaternion.clone())
 const q=new T.Quaternion()
 function skin(){
  syncWeapon?.()
  g.quaternion.copy(basis()).multiply(initial)
  hip.getWorldPosition(tmp)
  g.position.add(delta.subVectors(pelvis.x,tmp))
  limbs.forEach(([a,b],i)=>{
   const bone=a.bone
   bone.quaternion.copy(rotations[i])
   bone.getWorldQuaternion(q).invert()
   delta.subVectors(b.x,a.x).normalize().applyQuaternion(q)
   bone.quaternion.multiply(q.setFromUnitVectors(tmp.copy(b.bone.position).normalize(),delta))
  })
 }
 let age=0,acc=0
 if(fallen.length>=12)retireBody(fallen.shift())
 fallen.push({actor,torsoPoints,advance(dt){
  age+=dt
  if(age<3.2){
   acc+=dt
   while(acc>=step){physics();acc-=step}
   skin()
  }
  if(age>6){g.position.y-=dt*1.6;if(syncWeapon)actor.weapon.position.y-=dt*1.6}
  return age<6.8
 }})
 return true
}
function updateFalls(dt,reset){
 for(let i=fallen.length-1;i>=0;i--)if(reset||!fallen[i].advance(Math.max(0,dt))){
  retireBody(fallen[i]);fallen.splice(i,1)
 }
}

