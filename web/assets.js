const assets=new Map(), modelIDs=["carbine","canary","palmyra","window0","annex",'heli9','soldier8','swat10','zombie2','zombie6','zombie5','zombie8','brick7','brick4','brick5','apartment6','oak0','oak2','sedan3','sedan5','walking22']
function installModel(n,asset){
 const root=asset.scene
 root.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true
  if(o.isSkinnedMesh)o.frustumCulled=false
  for(const m of [].concat(o.material)){
   if(m.map)m.map.anisotropy=touchGPU?2:4
   if(n.startsWith("oak")||n==="palmyra"||n==="canary"){m.side=T.DoubleSide;if(m.transparent){m.alphaTest=.44;m.transparent=false}}
   if(m.metalness>.65)m.metalness=.28
  }
 })
 assets.set(n,asset)
}
function modelBytes(n,b){
 const bin=atob(b),a=new Uint8Array(bin.length)
 for(let i=0;i<a.length;i++)a[i]=bin.charCodeAt(i)
 if(n==='sky')return sunset(a.buffer)
 ModelTools.loader.parse(a.buffer,'',o=>installModel(n,o),console.warn)
}
function loadModels(){
 if(location.protocol==='file:'){
  const script=document.createElement('script');script.src='../local-models.js';document.head.append(script)
  const more=document.createElement('script');more.src='../local-detail.js';document.head.append(more)
  const actorsFile=document.createElement('script');actorsFile.src='../local-actors.js';document.head.append(actorsFile)
 }else{
 fetch('models/sky.exr').then(r=>r.arrayBuffer()).then(sunset).catch(console.warn)
 for(const n of modelIDs)ModelTools.loader.load('models/'+n+'.glb',o=>installModel(n,o),undefined,console.warn)
 }
}
function sunset(bytes){
 const img=new ModelTools.EXRLoader().parse(bytes)
 const tex=new T.DataTexture(img.data,img.width,img.height,img.format,img.type)
 tex.mapping=T.EquirectangularReflectionMapping;tex.minFilter=tex.magFilter=T.LinearFilter;tex.needsUpdate=true
 assets.set('sky',tex)
}
loadModels()
const modelSize=new Map()
function attachActor(a,p,z){
 const id=z?(p.boss||p.i%4===0?'zombie6':p.i%2===1?'zombie8':'zombie5'):(p.i%2?'swat10':'soldier8')
 const src=assets.get(id)
 if(!src||!z&&!assets.has('carbine')||id==='zombie5'&&!assets.has('zombie2'))return
 const pivot=group(a.g),rig=group(pivot),mesh=ModelTools.clone(src.scene)
 rig.add(mesh)
 const mixer=new T.AnimationMixer(mesh)
 const clip=id==='zombie8'?src.animations.find(c=>c.name===(p.i%4===1?'Walk_InPlace':'Walk1_InPlace')):src.animations[0]
 const action=mixer.clipAction(clip);action.play();mixer.update(.02)
 mesh.updateMatrixWorld(true)
 if(!modelSize.has(id)){
  const box=new T.Box3().setFromObject(mesh,true)
  modelSize.set(id,{scale:(z?1.98:id==='swat10'?1.46:1.92)/(box.max.y-box.min.y),base:box.min.y})
 }
 const {scale,base}=modelSize.get(id)
 rig.scale.setScalar(scale)
 let hip,head,spine
 mesh.traverse(o=>{if(o.isBone&&/hips|pelvis/i.test(o.name))hip=o;if(o.isBone&&/Head_0/.test(o.name))head=o;if(o.isBone&&/Spine2_/.test(o.name))spine=o})
 a.body.visible=false
 actorMotion(a,p,z,id,src,pivot,rig,mesh,mixer,hip,spine,base,scale,action)
 // Both rigs use different prefixes, but share these joint suffixes.
 if(z&&hip&&spine){
  const segments=[[hip,spine,.235]]
  mesh.traverse(bone=>{
   if(!bone.isBone)return
   const name=bone.name
   if(/Upperarm_|Thigh_|LeftArm_|RightArm_|UpLeg_/i.test(name))segments.push([bone,bone,/Thigh_/i.test(name)?.15:.13])
   else if(/Forearm_|Hand_|Palm_|Calf_|Foot_|LeftLeg_|RightLeg_/i.test(name)){
    segments.push([bone.parent,bone,/Calf_|Foot_/i.test(name)?.135:.115])
   }
  })
  const start=new T.Vector3(),end=new T.Vector3(),sample=new T.Vector3()
  a.bodyZones=(test,size)=>{
   pivot.updateWorldMatrix(true,true)
   for(const [from,to,r] of segments){
    start.setFromMatrixPosition(from.matrixWorld)
    end.setFromMatrixPosition(to.matrixWorld)
    const steps=Math.ceil(start.distanceTo(end)/(r*size))
    for(let j=0;j<=steps;j++)test(sample.lerpVectors(start,end,j/(steps||1)),r)
   }
  }
 }
 if(z&&head&&spine)a.aimPoints=()=>{
  const top=head.getWorldPosition(new T.Vector3()),chest=spine.getWorldPosition(new T.Vector3())
  top.y+=.065*(p.boss?1.6:1)
  return [top,chest]
 }
 a.release=()=>{mixer.stopAllAction();mixer.uncacheRoot(mesh);mesh.traverse(m=>{if(m.isSkinnedMesh)m.skeleton.dispose()})}
}
function placeBuildings(){
 if(!['brick7','brick4','brick5','apartment6'].every(n=>assets.has(n)))return false
 const plans=[
  ['apartment6','brick7','brick5','brick4','brick7'],
  ['brick4','brick7','apartment6','brick7','brick5'],
  ['brick7','brick5','brick7','apartment6','brick4'],
  ['brick7','brick4','brick5','brick7','apartment6']
 ]
 for(let j=0;j<4;j++){
  const row=group(world);row.rotation.y=j*Math.PI/2
  plans[j].forEach((id,i)=>{
   const m=assets.get(id).scene.clone(),g=group(row,(i-2)*14.4,0,-36.15)
   m.updateMatrixWorld(true)
   const box=new T.Box3().setFromObject(m,true)
   const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3())
   const factor=14.15/size.x
   g.add(m);g.scale.setScalar(factor)
   m.position.sub(new T.Vector3(center.x,box.min.y,box.max.z))
  })
 }
 return true
}
const props=[]
function streetProp(id,x,z,start,first){
 const fallback=group(world)
 for(const o of world.children.slice(first,-1))fallback.add(o)
 props.push({id,x,z,fallback})
 return fallback
}
function updateProps(){
 for(const p of props){
  if(!p.fallback.visible||!assets.has(p.id))continue
  const m=assets.get(p.id).scene.clone()
  const tree=p.id.startsWith('oak')
  if(p.id==='sedan3')m.rotation.y+=Math.PI/2
  const bounds=new T.Box3().setFromObject(m,true),v=bounds.getSize(new T.Vector3()),c=bounds.getCenter(new T.Vector3())
  const g=group(world,p.x,tree?.56:.014,p.z)
  if(tree)g.scale.setScalar((p.id==='oak2'?13.4:9)/v.y)
  else g.scale.set(2.3/v.x,1.91/v.y,4.75/v.z)
  m.position.sub(new T.Vector3(c.x,bounds.min.y,c.z))
  g.add(m);p.fallback.visible=false
 }
}
