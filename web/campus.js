// Campus geometry and character animation
const T=THREE, obstacles=[],actors=new Map(), palette=[0xe88c35,0x48cfb7,0x789dfa,0xde678a]
let renderer,world,cam,rotor,chopper,crateMeshes=[],clock3=0
const cube=new T.BoxGeometry(), paints=new Map()
function paint(color,lit=true){
 const k=color+'-'+lit
 if(!paints.has(k))paints.set(k,lit?new T.MeshStandardMaterial({color,roughness:.84}):new T.MeshBasicMaterial({color}))
 return paints.get(k)
}
function part(parent,x,y,z,w,h,d,color,geo=cube,lit=true){
 const m=new T.Mesh(geo,paint(color,lit));m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
}
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
const roundGeo=new T.DodecahedronGeometry(.55),cylinder=new T.CylinderGeometry(.5,.5,1,12)
function tag(parent,text,x,y,z,w,h,bg='#172430',fg='#ffeec8'){
 const c=document.createElement('canvas');c.width=512;c.height=96
 const a=c.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,512,96);a.fillStyle=fg;a.textAlign='center';a.font='bold 52px Arial';a.fillText(text,256,67,490)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}))
 mesh.position.set(x,y,z);parent.add(mesh);return mesh
}
const touchGPU=matchMedia('(pointer:coarse)').matches
const viewBounds=new T.Frustum(), viewProjection=new T.Matrix4()
const bodyBounds=new T.Sphere(new T.Vector3(),2.4), offscreen=[]
let shadowTime=-1,radarTime=-1,renderScale=1,slowWindows=0,fastWindows=0
let sampleTime=0,samples=0
function fitCanvas(w,h,t){
 const gap=t-clock3
 if(gap>0&&gap<.25&&!document.hidden){
  sampleTime+=gap;samples++
  if(sampleTime>=1){
   const fps=samples/sampleTime
   slowWindows=fps<(touchGPU?38:48)?slowWindows+1:0
   fastWindows=fps>56?fastWindows+1:0
   // Require sustained headroom before increasing resolution again.
   if(slowWindows>=2){renderScale=Math.max(.65,renderScale-.12);slowWindows=0}
   if(fastWindows>=5){renderScale=Math.min(1,renderScale+.06);fastWindows=0}
   samples=sampleTime=0
  }
 }
 const budget=touchGPU?920000:2073600
 const ratio=Math.min(devicePixelRatio,touchGPU?1:1.5,Math.sqrt(budget/(w*h)))*renderScale
 if(worldWidth!==w||worldHeight!==h||renderer.getPixelRatio()!==ratio){
  worldWidth=w;worldHeight=h
  cam.aspect=w/h;cam.updateProjectionMatrix()
  renderer.setDrawingBufferSize(w,h,ratio)
 }
}
function renderCampus(t){
 // Cull whole animated bodies only during rendering. Keep their poses and hit zones live.
 cam.updateMatrixWorld()
 viewBounds.setFromProjectionMatrix(viewProjection.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
 for(const [id,a] of actors){
  if(id.startsWith('p')||!a.g.visible)continue
  bodyBounds.center.copy(a.g.position);bodyBounds.center.y+=1.1
  if(!viewBounds.intersectsSphere(bodyBounds)){
   a.g.visible=false;offscreen.push(a.g)
  }
 }
 if(t-shadowTime>=(touchGPU?1/12:1/24)){
  renderer.shadowMap.needsUpdate=true;shadowTime=t
 }
 renderer.render(world,cam)
 for(const g of offscreen)g.visible=true
 offscreen.length=0
}
function campusStart(){
 if(renderer)return
 try{renderer=new T.WebGLRenderer({canvas:$('world'),antialias:!touchGPU,powerPreference:'high-performance'})}
 catch{ $('world').hidden=true;$('sky').hidden=false;$('launch').disabled=true;$('launch').textContent='WebGL unavailable';return }
 world=new T.Scene();cam=new T.PerspectiveCamera(52,1,.028,190)
 world.fog=new T.FogExp2(0xc4d5e7,.0085)
 const sky=new T.Mesh(new T.SphereGeometry(145,36,24),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 v;void main(){vec3 n=normalize(v);float d=distance(n,normalize(vec3(.25,.21,-1.)));vec3 col=mix(vec3(1.,.68,.42),vec3(.23,.49,.74),smoothstep(.03,.56,n.y));col+=vec3(1.,.72,.4)*(.14/(.15+d*5.)+1.-smoothstep(.062,.065,d));gl_FragColor=vec4(col,1.);}' }))
 world.userData.sky=sky;world.add(sky,new T.HemisphereLight(0xe4efff,0xc3ac98,1.42))
 const sun=new T.DirectionalLight(0xffe8c9,2.65);sun.position.set(14,22,-12);world.add(sun)
 buildMSRIT()
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.type=T.PCFSoftShadowMap;sun.castShadow=true;sun.shadow.mapSize.setScalar(touchGPU?1024:1536);Object.assign(sun.shadow.camera,{left:-47,right:47,top:47,bottom:-47,far:115});sun.shadow.camera.updateProjectionMatrix();sun.position.set(38,48,25);sun.shadow.normalBias=.04;world.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial)m.castShadow=m.receiveShadow=true})
 const pad=part(world,0,.025,0,10,.04,10,0x699372,new T.CylinderGeometry(.5,.5,1,48))
 pad.material=surface('paving',10/1.28,10/2.15,.9,1,.02)
 pad.material.color.setHex(0x658e83);pad.receiveShadow=true
 const ring=new T.Mesh(new T.RingGeometry(4.45,4.65,64),paint(0xffc767,false));ring.rotation.x=-Math.PI/2;ring.position.y=.055;world.add(ring)
 for(const x of [-1.35,1.35])part(world,x,.06,0,.56,.02,4,0xf2d8b0)
 part(world,0,.06,0,3,.02,.56,0xf2d8b0)
 for(const [x,z] of supplies){
  const g=group(world,x,.5,z);crateMeshes.push(g)
  part(g,0,0,0,1.1,.76,.85,0x238875);part(g,0,0,.45,.52,.13,.05,0xffffff);part(g,0,0,.45,.13,.52,.05,0xffffff)
 }
 chopper=group(world);part(chopper,0,0,0,2.7,2.5,5.4,0x364956,roundGeo);part(chopper,0,.2,1.3,2.6,1.9,2.6,0x224361,roundGeo)
 part(chopper,0,.25,-3.6,.5,.52,5,0x34454e);part(chopper,0,.88,-6,.17,1.8,1,0xcf6632)
 rotor=part(chopper,0,1.6,0,10,.1,.28,0x222532)
 for(const x of [-1,1])part(chopper,x,-1.2,0,.15,.15,4,0x171f2b)
}

function drawCampus(t){
 if(!renderer||$('world').hidden)return
 // Render the first approach frame under the last second of the courtyard shot.
 const bridging=phase==='arena'&&match.intro>12
 if(bridging){
  classroom()
  if(match.intro>13){clock3=t;return}
 }else stopLecture()
 const w=innerWidth,h=innerHeight,wide=w/h,room=phase==='lobby'
 fitCanvas(w,h,t)
 const dt=Math.min(.1,t-clock3);clock3=t
 updateProps()
 if(!world.background&&assets.has('sky')){
  world.userData.sky.visible=false
  world.background=assets.get('sky');world.backgroundIntensity=4.1
  world.environment=world.background
 }

 prepareView(room,Math.max(0,dt))
 const me=room?null:match.heroes.find(h=>h.i===seat)
 const viewer=selectView(room,me)
 visibleHalls(room||match.intro?{x:0,z:0}:viewer||match.heroes[0])
 const visible=new Set()
 function draw(p,z=false){
  if(!p.hp)return
  const key=(z?(p.boss?'boss':'z'):'p')+p.i;visible.add(key)
  if(!actors.has(key))actors.set(key,avatar(z,p.i,p.boss))
  const a=actors.get(key),g=a.g
  if(z){
   const snap=!a.pose||Math.hypot(g.position.x-p.x,g.position.z-p.z)>2
   const amount=snap?1:1-Math.exp(-25*Math.max(0,dt))
   const dx=(p.x-g.position.x)*amount,dz=(p.z-g.position.z)*amount
   g.position.x+=dx;g.position.z+=dz
   g.position.y+=((p.y||0)-g.position.y)*amount
   if(a.pose){
    const k=1-Math.exp(-10*Math.max(0,dt))
    a.pose.vx+=k*((snap?0:dx/Math.max(.001,dt))-a.pose.vx)
    a.pose.vz+=k*((snap?0:dz/Math.max(.001,dt))-a.pose.vz)
    a.pose.hall=p.hall
   }
  }else if(!g.visible||room)g.position.set(p.x,0,p.z)
  else{
   const follow=1-Math.exp(-22*Math.max(0,dt))
   g.position.x+=(p.x-g.position.x)*follow
   g.position.z+=(p.z-g.position.z)*follow
  }
  if(!z)g.position.y=p.y||0
  a.watched=false;g.visible=true
  if(!a.updateModel)attachActor(a,p,z)
  a.updateModel?.(p,t,dt)
  if(z)healthBar3D(a,p)
  a.body.rotation.y=p.angle||0
  a.body.position.y=.08+.018*Math.sin(t*3+p.i)
  const step=p.walk?Math.sin(t*10+p.i)*.6:0
  a.legs[0].rotation.x=step;a.legs[1].rotation.x=-step
  a.muzzle.visible=!!p.shot;a.muzzle.scale.z=p.shot?.18:.12
  if(a.label){
   a.label.visible=true
   const name=p.name+(p.i===seat?' • YOU':'')
   if(a.name!==name){
    const m=a.label.material;m.map.dispose();m.dispose();g.remove(a.label);a.label.geometry.dispose()
    a.label=tag(g,name,0,2.42,0,1.54,.28,p.i===seat?'#c45024':'#152636');a.name=name
   }
   a.label.quaternion.copy(cam.quaternion)
  }
 }
 if(room){
  if(heldWeapon)heldWeapon.visible=false;cam.fov=52;cam.updateProjectionMatrix()
  const ids=members.map((n,i)=>n?i:-1).filter(i=>i>=0)
  const mobile=wide<.95||w<=740,dist=mobile?Math.max(5,ids.length*1.16/wide):Math.max(4.45,ids.length*3.95/wide)
  const offset=mobile?0:-dist*wide*.19
  cam.position.set(offset+.12*Math.sin(t*.5),1.5,dist)
  cam.lookAt(offset,mobile?1.3-dist*.235:1.35,0)
  ids.forEach((i,j)=>draw({i,hp:1,x:(j-(ids.length-1)/2)*1.92,z:0,angle:-.18+.07*Math.sin(t+i),name:members[i]}))
 }else if(match.intro>0){
  // Exit the port door one at a time, then fan out to the spawn points.
  match.heroes.forEach((h,j)=>{
   const time=12-match.intro-8.05-j*.58
   if(time<0)return
   const step=T.MathUtils.smoothstep(time,0,.48)
   const spread=T.MathUtils.smoothstep(time,.23,1.77)
   const x=-.65+(h.x+.65)*spread,z=-1.16-step+(h.z+2.16)*spread
   const y=.47*(1-step)
   const vx=(h.x+.65)*spread*(1-spread)*3.9
   const vz=step*(1-step)*12.5+5.6*spread*(1-spread)
   const speed=Math.hypot(vx,vz)
   draw({...h,x,y,z,angle:Math.PI-Math.atan2(vx,vz+.25),speed,walk:speed>.1})
   const actor=actors.get('p'+h.i)
   actor.g.position.set(x,y,z)
   if(actor.label)actor.label.visible=false
  })
 }else{
  const p=viewer||match.heroes[0]
  if(!match.outro&&!fallingView()){
   firstPerson(p,t,dt)
   localImpact(p,Math.max(0,dt),cam.rotation.y)
  }
  if(t-radarTime>=.05){radar(p,Math.sin(cam.rotation.y),Math.cos(cam.rotation.y));radarTime=t}
  match.heroes.forEach(h=>{
   if(h!==p)draw(h)
   else if(watch.active){
    // Keep the hidden body current for a fatal hit or an immediate camera switch.
    draw(h)
    const tracked=actors.get('p'+h.i)
    if(tracked){tracked.g.visible=false;tracked.watched=true}
   }
  });match.foes.forEach(p=>draw(p,true))
 }
 updateFalls(dt,room||match.intro>0)
 for(const [key,a] of actors)if(!visible.has(key)){
  if(key.startsWith('p')){
   const hero=!room&&!match.intro&&match.heroes.find(h=>h.i===a.pose?.i)
   if(hero&&!hero.hp&&hero.impact?.fatal&&(a.g.visible||a.watched)){
    a.g.visible=true
    actors.delete(key)
    if(a.label)a.label.visible=false
    if(!collapse(a,{...hero.impact,i:hero.i})){
     a.release?.();a.disposeWeapon?.();world.remove(a.g)
    }
   }else a.g.visible=false
   continue
  }
  removeBar(a);actors.delete(key)
  if(!room&&!match.intro){
   const hit=match.impacts?.find(h=>h.i===a.pose?.i)
   if(hit&&collapse(a,hit))continue
  }
  a.release?.();world.remove(a.g)
 }
 crateMeshes.forEach((g,i)=>{g.visible=!room&&!match.crates[i];g.rotation.y=t;g.position.y=.6+Math.sin(t*3)*.12})
 chopper.position.set(room?12:0,room?10+Math.sin(t):Math.max(2.8,match.left*.6+2.8),room?-20:0);rotor.rotation.y=t*33
 followFall(Math.max(0,dt))
 updateFlight(t,dt,room)
 missionEffects(t,room)
 fadeView()
 animateCampus(t,dt,room)
 updateDetails(t)
 renderCampus(t)
}

let worldWidth,worldHeight
