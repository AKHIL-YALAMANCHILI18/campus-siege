const palmSites=[],windowSites=[],skylineSites=[]
let fittedGun=false
function updateCarbine(p,t){
 if(!assets.has('carbine'))return
 if(!fittedGun){
  fittedGun=true
  for(const o of heldWeapon.children)o.visible=false
  const gun=assets.get('carbine').scene
  gun.rotation.y=Math.PI
  gun.scale.setScalar(.46)
  gun.position.set(-.218*.46,-.607*.46,0)
  heldWeapon.add(gun)
  flashMesh.position.set(0,-.075,-.64)
  // Compress viewmodel depth while preserving occlusion between the hands and rifle.
  for(const root of [gun,flashMesh])root.traverse(o=>{
   if(!o.isMesh)return
   o.frustumCulled=o.castShadow=false
   o.renderOrder=o===flashMesh?115:110
   if(/lens/i.test(o.name))o.visible=false
   o.material=o.material.clone()
   o.material.onBeforeCompile=s=>{
    s.vertexShader=s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\ngl_Position.z=mix(-gl_Position.w,gl_Position.z,.08);')
   }
  })
 }
 poseCarbine(p,t)
}
function fitWindows(){
 const src=assets.get('window0').scene
 src.updateMatrixWorld(true)
 const box=new T.Box3().setFromObject(src),d=box.getSize(new T.Vector3()),c=box.getCenter(new T.Vector3())
 const mounts=windowSites.map(({g,x,y,z,w,h},i)=>g.matrixWorld.clone()
  .multiply(new T.Matrix4().makeTranslation(x,y,z+.19+(i*37%11)*.012))
  .multiply(new T.Matrix4().makeScale(w/d.x,h/d.y,(.035+(i*37%11)*.029)/d.z))
  .multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z)))
 src.traverse(o=>{
  if(!o.isMesh)return
  const m=new T.InstancedMesh(o.geometry,o.material,mounts.length)
  mounts.forEach((a,i)=>m.setMatrixAt(i,a.clone().multiply(o.matrixWorld)))
  m.receiveShadow=true
  if(/Wood/.test(o.material.name))o.material.color.setHex(0x978f89)
  if(/Glass/.test(o.material.name))o.material.color.setHex(0x617586)
  world.add(m)
 })
 windowSites.length=0
}
function updateDetails(t){
 if(windowSites.length&&assets.has('window0'))fitWindows()
 for(const [i,s] of palmSites.entries()){
  const id=i%3?'palmyra':'canary'
  if(!s.tree&&assets.has(id)){
   const root=assets.get(id).scene.clone()
   const scale=(s.h+2)/new T.Box3().setFromObject(root).getSize(new T.Vector3()).y
   const width=id==='canary'?.65:1
   root.scale.set(scale*width,scale,scale*width)
   if(id==='canary'){
    const leaves=root.children.find(o=>o.material?.alphaTest>0)
    if(leaves){
     leaves.material.alphaTest=.19
     leaves.scale.x*=1.7
     leaves.scale.z*=1.7
     const second=leaves.clone()
     second.rotation.y+=1.85
     root.add(second)
    }
   }
   root.rotation.y=i*2.4
   s.tree=group(world,s.x,0,s.z)
   s.tree.add(root)
   s.crown.visible=s.trunk.visible=false
  }
  if(s.tree)s.tree.rotation.z=.013*Math.sin(t*.83+i*2)
 }
 if(skylineSites.length&&assets.has('annex')){
  const src=assets.get('annex').scene
  const height=new T.Box3().setFromObject(src).getSize(new T.Vector3()).y
  for(const {g,h} of skylineSites){
   const tower=src.clone()
   tower.scale.setScalar((h+6)/height)
   g.add(tower)
  }
  skylineSites.length=0
 }
}


// All time values are seconds. Keep the camera's aiming ray aligned with shoot().
const hands={low:0,owner:-1,ads:0,pace:0,run:0,stride:0,age:1,load:0,kick:0,drift:0,turn:0,nod:0}
function handFrame(p,t,dt,shot,{yaw,pitch,zoom}){
 const s=hands
 dt=clamp(dt,0,.1)
 const fresh=s.owner!==p.i||!s.last||Math.abs(t-s.last)>.35
 if(fresh)Object.assign(s,{owner:p.i,ads:zoom&&!p.reload?1:0,low:0,stride:0,pace:0,run:0,age:1,load:0,kick:0,drift:0,turn:0,nod:0,yaw,pitch})
 s.last=t;s.dt=dt
 const follow=(k,x,hz)=>s[k]+=(x-s[k])*(1-Math.exp(-dt*hz))
 const speed=p.walk?Math.min(7,p.speed||5.8):0
 follow('pace',Math.min(1,speed/2),12)
 follow('run',clamp((speed-2.7)/2.7,0,1),9)
 s.stride+=dt*(6.6+4.2*s.run)*clamp(speed/1.8,0,1.1)
 const remaining=p.reload||0
 if(remaining>0){
  const target=1-remaining/1.45
  s.load=clamp(s.load+dt/1.45,Math.max(0,target-.04),target+.04)
 }else s.load=s.load>.88&&s.load<1?Math.min(1,s.load+dt/1.45):0
 s.reload=remaining>0||s.load>0
 follow('ads',zoom&&!s.reload?1:0,zoom?19:21)
 if(s.ads<.0005)s.ads=0
 if(s.ads>.9995)s.ads=1
 const y=yaw-s.yaw
 follow('turn',clamp(Math.atan2(Math.sin(y),Math.cos(y))/Math.max(.005,dt),-3,3),12)
 follow('nod',clamp((pitch-s.pitch)/Math.max(.005,dt),-2,2),12)
 s.yaw=yaw;s.pitch=pitch
 s.age+=dt
 s.kick*=Math.exp(-dt*14)
 s.drift*=Math.exp(-dt*12)
 if(shot&&!fresh){
  s.age=0
  s.kick=Math.min(1.38,s.kick+1)
  s.drift+=.006*Math.sin(p.shots*2.4)
 }
 const fov=76-29*s.ads
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
}
function poseCarbine(p,t){
 const s=hands,a=s.ads,r=s.run,free=1-a
 if(!s.mixer){
  const src=assets.get('carbine')
  s.mixer=new T.AnimationMixer(src.scene)
  s.mixer.clipAction(src.animations[0]).play()
  const depth=flashMesh.material.onBeforeCompile
  flashMesh.material=new T.MeshBasicMaterial({color:0xffde91,transparent:true,opacity:.87,depthWrite:false,blending:T.AdditiveBlending})
  flashMesh.material.onBeforeCompile=depth
  flashMesh.scale.set(.068,.068,.17)
 }
 // Authored action strip: fire at 0, mag out at .8, seated by 1.55, return at 2.3.
 const u=s.load
 const lift=Math.sin(Math.PI*u)
 const fire=Math.min(.196,s.age*1.45)
 s.mixer.setTime(s.reload?.23+2.07*u:fire>=.196?0:fire)
 const step=s.stride,move=s.pace*(1-.94*a)*(1-.75*lift)
 const sway=move*Math.sin(step),rise=move*(.77*Math.sin(2*step-.7)+.23*Math.sin(4*step))
 const recoil=s.kick*(1-.49*a),breath=Math.sin(t*1.82)*free*(1-s.pace)
 const low=s.low+=((r*move*clamp((s.age-.11)*5,0,1))-s.low)*(1-Math.exp(-22*s.dt))
 heldWeapon.position.set(
  .175*free+(.012+.017*r)*sway+.005*s.turn*free-.038*lift+s.drift*.36,
  -.17*free+(.009+.012*r)*rise+.003*breath-.041*low+.158*lift+.004*recoil-.005*s.nod*free,
  -.33-.028*low+.012*rise-.156*lift+.008*recoil)
 heldWeapon.rotation.set(
  .05*recoil-.009*Math.exp(-Math.pow((s.age-.125)/.042,2))+.014*rise-.085*low-.018*s.nod*free+.004*breath+.095*lift,
  .12*free+s.drift+.018*sway+.014*s.turn*free+.12*low+.43*lift,
  -.09*low+.034*sway+.012*s.turn*free-.013*recoil-.43*lift)
 flashMesh.rotation.z=(p.shots||0)*1.97
}


