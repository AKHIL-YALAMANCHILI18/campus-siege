// First-person input and authoritative line-of-sight tests
let pitch=0,zoom=false,trigger=0,dragId=null,dragX,dragY,heldWeapon,flashMesh
const cover=[],clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function block(x,y,z,w,h,d){
 cover.push(new T.Box3().setFromCenterAndSize(new T.Vector3(x,y,z),new T.Vector3(w,h,d)))
}
function aim(dx,dy){
 const scale=zoom?.00105:.00225
 yaw-=dx*scale
 pitch=clamp(pitch-dy*scale,-1.3,1.3)
}
let fireId=null,touchReloadPending=false
function resetTouch(){
 fireId=dragId=null
 firing=zoom=touchReloadPending=false
 $('touchAim').setAttribute('aria-pressed','false')
}
$('touchAim').onclick=()=>{
 if(!engaged()||watch.active)return
 zoom=!zoom
 $('touchAim').setAttribute('aria-pressed',String(zoom))
}
$('touchReload').onclick=()=>{
 if(engaged()&&!watch.active)touchReloadPending=true
}
function unlock(){
 resetTouch()
 if(document.pointerLockElement)document.exitPointerLock()
 firing=zoom=false;keys={};dragId=null;trigger=0;pitch=0
}
function lock(){
 try{document.body.requestPointerLock()?.catch(()=>{})}catch{}
}
function engaged(){return phase==='arena'&&!match.intro&&!match.outro&&!$('guide').open&&!$('mixer').open}
addEventListener('contextmenu',e=>{if(engaged())e.preventDefault()})
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement)confirmReady()
 if(!document.pointerLockElement){firing=zoom=false;keys={}}
})
addEventListener('pointerdown',e=>{
 if(watch.active||!engaged())return
 if(e.target===$('fire')){
  fireId=e.pointerId;e.target.setPointerCapture(fireId)
  firing=true;trigger++
  if(e.pointerType!=='mouse'){dragId=fireId;dragX=e.clientX;dragY=e.clientY}
  return
 }
 if(e.target.closest('button,#stick,dialog'))return
 if(e.pointerType!=='mouse'){e.preventDefault();dragId=e.pointerId;dragX=e.clientX;dragY=e.clientY}
})
// Mouse events fire for every button transition, including firing while zoomed.
addEventListener('mousedown',e=>{
 if(watch.active||!engaged()||e.target.closest('button,#stick,dialog')||e.sourceCapabilities?.firesTouchEvents)return
 if(!document.pointerLockElement&&document.body.requestPointerLock){lock();return}
 if(e.button===2)zoom=true
 if(e.button===0){firing=true;trigger++}
})
addEventListener('mouseup',e=>{
 if(e.button===2)zoom=false
 if(e.button===0)firing=false
})
addEventListener('mousemove',e=>{
 if(!watch.active&&engaged()&&(document.pointerLockElement||e.buttons===1))aim(e.movementX,e.movementY)
})
addEventListener('pointermove',e=>{
 if(!watch.active&&engaged()&&dragId===e.pointerId){aim(e.clientX-dragX,e.clientY-dragY);dragX=e.clientX;dragY=e.clientY}
})
for(const type of ['pointerup','pointercancel'])addEventListener(type,e=>{
 if(e.pointerId===dragId)dragId=null
 if(e.pointerId===fireId){fireId=null;firing=false}
 if(e.pointerType!=='mouse')return
 if(e.button===2)zoom=false
 else if(e.pointerId!==stickId)firing=false
})
addEventListener('blur',resetTouch)
function shoot(p,u,m){
 const dir=new T.Vector3(-Math.sin(u.yaw)*Math.cos(u.pitch),Math.sin(u.pitch),-Math.cos(u.yaw)*Math.cos(u.pitch))
 const ray=new T.Ray(new T.Vector3(p.x,1.68+(p.y||0),p.z),dir),point=new T.Vector3()
 let nearest=Math.min(85,hallRay(ray)),victim=null,head=false
 for(const obstacle of cover){
  if(ray.intersectBox(obstacle,point))nearest=Math.min(nearest,point.distanceTo(ray.origin))
 }
 for(const f of m.foes){
  if(f.hp<=0)continue
  const size=f.boss?1.6:1
  const actor=actors.get((f.boss?'boss':'z')+f.i)
  const points=actor?.aimPoints?.()
  const zone=new T.Sphere()
  function test(center,r,h=false){
   zone.set(center,r*size)
   if(!ray.intersectSphere(zone,point))return
   const d=point.distanceTo(ray.origin)
   if(d<nearest){nearest=d;victim=f;head=h}
  }
  if(points&&actor.bodyZones){
   const limit=nearest
   test(points[0],.185,true)
   // A raised arm can overlap the face during a strike.
   const directHead=victim===f&&nearest<limit&&ray.distanceToPoint(points[0])<.12*size
   test(points[1],.29)
   actor.bodyZones(test,size)
   if(directHead)head=true
  }else{
   // Keep the procedural avatar hittable while its model loads.
   for(const [y,r] of [[1.81,.185],[1.49,.29],[1.17,.26],[.88,.24],[.56,.22],[.24,.21]])
    test(new T.Vector3(f.x,(f.y||0)+y*size,f.z),r,y===1.81)
  }
 }
 p.shots=(p.shots||0)+1;p.ammo--;p.cool=.135;p.shot=.095
 p.hit=victim?(head?2:1):0
 if(victim){
  victim.hp-=(p.i===0?38:32)*(head?3:1)
  if(victim.hp<=0){
   p.kills++
   // Share impact direction with peers, simulate the body locally.
   m.impacts=[...(m.impacts||[]).slice(-9),{i:victim.i,x:dir.x,z:dir.z,head}]
  }
 }
}
function weaponModel(){
 heldWeapon=group(cam);world.add(cam)
 const g=heldWeapon,metal=0x232931,black=0x12161b,sand=0x776044
 const b=(x,y,z,w,h,d,c)=>part(g,x,y,z,w,h,d,c)
 const tube=(x,y,z,r,d,c)=>{const m=part(g,x,y,z,r,d,r,c,cylinder);m.rotation.x=Math.PI/2;return m}
 b(0,0,-.33,.104,.125,.49,metal);b(0,-.08,-.53,.085,.17,.12,black).rotation.x=.18
 b(0,0,-.65,.088,.098,.33,sand)
 tube(0,0,-.92,.047,.32,black);tube(0,0,-1.08,.065,.11,metal)
 for(let j=0;j<24;j++)b(0,.067,-.17-j*.025,.076,.015,.012,black)
 for(let j=0;j<7;j++)b(-.045,0,-.58-j*.03,.006,.024,.017,black)
 b(0,.092,-.39,.106,.03,.083,metal)
 for(const s of [-1,1])b(s*.05,.143,-.39,.012,.106,.058,black)
 b(0,.196,-.39,.106,.013,.06,black)
 b(0,.086,-.82,.014,.075,.02,metal)
 b(-.054,.025,-.3,.009,.015,.04,0xbe6537)
 part(g,-.155,-.172,-.43,.135,.16,.53,0x374137,oval).rotation.set(-.44,-.48,0)
 part(g,-.045,-.062,-.63,.135,.13,.19,0x262828,oval)
 flashMesh=part(g,0,0,-1.16,.12,.12,.34,0xffb336,roundGeo,false)
 g.traverse(o=>{if(o.isMesh){o.renderOrder=100;o.material=o.material.clone();o.frustumCulled=false;o.material.emissive?.setHex(0x0a0b0c)}})
}
let previousShot=0,kick=0,previousHP=100
function firstPerson(p,t,dt){
 const remote=p.i!==seat
 const view=remote?{yaw:(p.angle??Math.PI)-Math.PI,pitch:p.look||0,zoom:!!p.aiming}:{yaw,pitch,zoom}
 if(hands.owner!==p.i){
  previousShot=p.shots||0;previousHP=p.hp;kick=0
  for(const id of ['hurt','hitmark'])for(const anim of $(id).getAnimations())anim.cancel()
 }
 if(!heldWeapon)weaponModel()
 heldWeapon.visible=!!p.hp
 handFrame(p,t,dt,(p.shots||0)!==previousShot,view)
 cam.position.set(p.x,1.68+(p.y||0),p.z);cam.rotation.set(view.pitch,view.yaw,0,'YXZ')
 if((p.shots||0)!==previousShot){
  previousShot=p.shots||0;kick=1
  if(p.hit){$('hitmark').style.color=p.hit===2?'#ff7435':'white';$('hitmark').animate([{opacity:1},{opacity:0}],230)}
 }
 if(p.hp<previousHP)$('hurt').animate([{opacity:1},{opacity:0}],420)
 previousHP=p.hp
 const bob=p.walk?.008*Math.sin(t*13):0
 heldWeapon.position.set(zoom?0:.205,zoom?-.148:-.222+bob,-.10+kick*.034)
 heldWeapon.rotation.set(kick*.04+(p.reload?-.46:0),zoom?0:.115,p.reload?.54:0)
 updateCarbine(p,t)
 flashMesh.visible=hands.age<.043&&!hands.reload;kick=hands.kick
 $('lock').hidden=match.waiting||!!document.pointerLockElement||matchMedia('(pointer:coarse)').matches
}
