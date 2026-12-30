// Local coordinates: x along the building, d inward, y above the courtyard.
const halls=[],storey=3.38
function localAt(b,p){
 const x=p.x-b.x,z=p.z-b.z
 return {x:x*b.c-z*b.s,d:-x*b.s-z*b.c}
}
function globalAt(b,x,d){return {x:b.x+x*b.c-d*b.s,z:b.z-x*b.s-d*b.c}}
function hall(g,x,floors,name,width){
 const c=Math.cos(g.rotation.y),s=Math.sin(g.rotation.y)
 const b={id:halls.length+1,name,c,s,x:g.position.x+x*c,z:g.position.z-x*s,floors,width,walls:[],solids:[]}
 b.roof=name==='SOUTH'
 halls.push(b)
 const root=group(world,b.x,0,b.z);root.rotation.y=g.rotation.y;b.root=root
 const bins=new Map(),mat=new T.MeshStandardMaterial({normalMap:detailMap('marble'),envMapIntensity:.28,emissive:0x090806}),transform=new T.Object3D()
 // Local surface grain and contact shading stay consistent across instanced floors.
 mat.onBeforeCompile=shader=>{
  shader.uniforms.tileBase={value:b.id*5}
  shader.uniforms.topFloor={value:floors}
  shader.uniforms.wallDetail={value:detailMap('paint')}
  shader.uniforms.woodDetail={value:detailMap('wood')}
  shader.uniforms.halfWidth={value:width}
  shader.uniforms.gallery={value:name==='APEX'?1:0}
  shader.uniforms.plaster={value:photoMap('paint')}
  shader.uniforms.timber={value:photoMap('wood')}
  shader.uniforms.stoneFloor={value:photoMap('marble')}
  shader.vertexShader='varying vec3 roomPt; varying float upFace;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nupFace=abs(normal.y);roomPt=(instanceMatrix*vec4(transformed,1.)).xyz;')
  shader.fragmentShader='uniform float halfWidth,gallery,tileBase,topFloor; uniform sampler2D wallDetail,woodDetail; uniform sampler2D plaster,timber,stoneFloor; varying vec3 roomPt; varying float upFace;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float level=mod(roomPt.y+.02,3.38);
   float d=-roomPt.z;
   float x=abs(roomPt.x);
   float light=.81;
   // Diffuse skylight from the gallery and the three classroom window bays.
   float bay=abs(mod(d-4.02,2.56)-1.28);
   float skySide=exp(-.54*abs(halfWidth-x))*(1.-smoothstep(.79,1.28,bay))*smoothstep(3.6,4.2,d)*(1.-smoothstep(11.,12.,d));
   float front=exp(-.55*abs(d-.3))*mix(1.-smoothstep(1.,3.,x),1.,gallery*step(3.3,roomPt.y));
   float poolX=d<3.5?min(x,abs(x-4.7)):abs(x-(halfWidth+3.)*.5);
   float poolD=d<3.5?abs(d-1.85):min(abs(d-5.5),abs(d-9.7));
   float glow=exp(-.38*(poolX*poolX+poolD*poolD));
   light+=.19*glow+.52*skySide+.46*front;
   light*=.68+.32*smoothstep(.0,.45,abs(level-3.2));
   diffuseColor.rgb*=vec3(1.,.97,.91)+vec3(-.09,.04,.21)*(front+skySide);
   if(level>3.12){
    float rib=min(abs(mod(roomPt.x+halfWidth-.25,1.5)-.75),abs(d-1.87));
    light*=mix(.66+.34*smoothstep(.04,.41,rib),1.,smoothstep(3.,3.6,d));
   }
   if(level<.04){
    float edge=min(abs(d-3.44),min(abs(d-12.3),abs(d-.15)));
    if(d>3.5&&x>3.)edge=min(edge,x-3.);
    light*=.74+.26*smoothstep(.0,.55,edge);
    if(x>3.2&&d>5.1&&d<10.){
     float row=abs(mod(d-5.19,1.53)-.765);
     float col=min(abs(x-3.98),min(abs(x-6.53),abs(x-8.22)));
     light*=.73+.27*smoothstep(.27,.82,length(vec2(col*.73,row)));
    }
   }else light*=.8+.2*smoothstep(0.,.5,level);
   vec2 face=upFace>.85?roomPt.xz:vec2(roomPt.x+roomPt.z,roomPt.y);
   vec3 tint=diffuseColor.rgb;
   bool woodFace=tint.r>tint.g*2.2&&tint.r>.23&&tint.g>.08;
   bool floorFace=level<.04&&upFace>.9;
   vec2 grain=upFace>.9&&level>3.12?roomPt.xz*.33:floorFace?roomPt.xz*.34:(woodFace?face*vec2(.9,.42):face*.52);
   if(floorFace){
    vec2 uvFloor=roomPt.xz*.34;
    float seam=min(fract(uvFloor.x*3.),fract(uvFloor.y*3.));
    diffuseColor.rgb*=texture2D(stoneFloor,uvFloor).rgb*3.7*(.84+.16*smoothstep(.0,.012,seam));
   }else if(woodFace){
    diffuseColor.rgb*=texture2D(timber,face*vec2(.9,.42)).rgb*vec3(9.,22.,42.);
   }else{
    diffuseColor.rgb*=texture2D(plaster,face*.52).rgb*vec3(1.4,1.52,1.7);
   }
   if(upFace>.9&&level>3.12){
    diffuseColor.rgb=vec3(1.32,1.44,1.59)*texture2D(plaster,roomPt.xz*.33).rgb;
    light=light*.75+.83;
   }
   diffuseColor.rgb*=light;
   float tile=tileBase+clamp(floor((roomPt.y+.04)/3.38),0.,topFloor-1.);
   vec2 atlasUV=(vec2(mod(tile,6.),floor(tile/6.))+clamp((vec2(roomPt.x,-roomPt.z)+vec2(11.,3.))/22.,.006,.994))/6.;`)
  packedSurface(shader,'grain','floorFace?texture2D(normalMap,detailUV).rgb:(woodFace?texture2D(woodDetail,detailUV).rgb:texture2D(wallDetail,detailUV).rgb)')
  bakedLight(shader,'atlasUV','.77','1.65')
 }
 const outlook=surface('atrium',1,1,.55,1.45)
 outlook.emissiveMap=outlook.map
 outlook.emissive.setHex(0xc2d9f5)
 const panes=[0,1,2].map(i=>{
  const mat=outlook.clone(),map=outlook.map.clone()
  map.repeat.set(.29,.53);map.offset.set(i*.35,.41)
  map.needsUpdate=true
  mat.map=mat.emissiveMap=map
  return mat
 })
 const white=0xf8f4e7,tan=0xd9c4a6,oak=0x935c37,steel=0x393941,wine=0x741c32,trim=0x64564b
 const heights=Array.from({length:floors},(_,i)=>i*storey)
 function box(x,y,d,w,h,l,col,solid=false){
  const k=Math.max(0,Math.floor(y/storey))
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push([x,y,-d,w,h,l,col])
  if(solid){
   const bounds=[x-w/2,x+w/2,d-l/2,d+l/2,y-h/2,y+h/2]
   if(solid===true)b.walls.push(bounds)
   b.solids.push(new T.Box3(new T.Vector3(bounds[0],bounds[4],bounds[2]),new T.Vector3(bounds[1],bounds[5],bounds[3])))
  }
 }
 function label(text,x,y,d,w=1.9,h=.34,bg='#123843',fg='#ffeed5',flip=false){
  const sign=tag(root,text,x,y,-d,w,h,bg,fg)
  sign.material.side=T.FrontSide;if(flip)sign.rotation.y=Math.PI
 }
 function wall(x,y,d,w,l){
  box(x,y+1.62,d,w,3.24,l,white,true)
  box(x,y+.52,d,w+.014,1.04,l+.014,tan)
  box(x,y+1.04,d,w+.027,.05,l+.027,trim)
  box(x,y+.06,d,w+.03,.12,l+.03,0x79695e)
 }
 function lamp(x,y,d){
  box(x,y+3.17,d,1.45,.09,.32,0xa8a6a3)
  const m=part(root,x,y+3.11,-d,1.39,.034,.285,0xfffce7,cube,false)
  m.material=new T.MeshBasicMaterial({color:0xfff9e8});m.castShadow=false
 }
 function desk(x,y,d,computer){
  box(x,y+.76,d,1.33,.075,.59,oak,true)
  for(const side of [-1,1]){
   for(const dz of [-.215,.215])box(x+side*.56,y+.37,d+dz,.044,.72,.044,steel)
   box(x+side*.56,y+.12,d,.04,.04,.45,steel)
   for(const dz of [-.16,.16])box(x+side*.19,y+.23,d-.46+dz,.033,.46,.033,steel)
   box(x+side*.18,y+.62,d-.66,.031,.4,.035,steel)
  }
  box(x,y+.45,d-.46,.46,.08,.44,computer?wine:oak,true)
  box(x,y+.84,d-.67,.46,.26,.047,computer?wine:oak)
  box(x,y+.71,d-.295,1.33,.046,.025,0x653b29)
  if(computer){
   box(x,y+.91,d+.09,.08,.23,.1,steel)
   box(x,y+1.17,d+.09,.62,.39,.066,0x151925)
   box(x,y+1.17,d+.05,.55,.315,.013,0x50788e)
   box(x+.41,y+.825,d-.14,.07,.054,.112,steel)
   box(x,y+.815,d-.125,.47,.027,.15,steel)
  }
 }
 const W=width
 if(name!=='APEX')label(name+'   /   ENTRY',0,2.81,-1.06,3.32,.47,'#16393b','#bbffe0')
 for(let f=0;f<floors;f++){
  const y=heights[f],floor=f?'L'+f:'G'
  // Slabs leave a real opening over each stair, including the one below the top landing.
  function slab(x,d,w,l){box(x,y-.087,d,w,.17,l,0xd5c9b8,'floor')}
  if(!f)slab(0,5.65,W*2,13.7)
  else{
   slab(0,2,W*2,4);slab(0,11.25,W*2,2.5)
   for(const side of [-1,1])slab(side*(W+1.2)/2,7,W-1.2,6)
  }
  if(!b.roof&&f===floors-1)box(0,y+3.28,6.25,W*2,.15,12.5,white,'floor')
  wall(0,y,12.33,W*2,.22)
  if(f&&b.name==="APEX"){
   b.solids.push(new T.Box3(new T.Vector3(-W,y,0),new T.Vector3(W,y+3.3,.21)))
   box(0,y+.46,.38,W*2,.08,.18,steel,true)
   box(0,y+1,.38,W*2,.055,.08,steel)
   for(let j=-37;j<=37;j++)box(j*.2,y+.5,.38,.026,1,.027,steel)
   const vista=part(root,0,y+1.68,-.23,W*2,2.96,.04,0xffffff)
   vista.material=surface('atrium',3,1,.43,1.15)
   for(let j=-3;j<=3;j++){
    box(j*2.16,y+1.63,.28,.048,3.24,.085,steel)
   }
   vista.material.emissiveMap=vista.material.map;vista.material.emissive.setHex(0xb2cced)
  }else if(f)wall(0,y,.14,W*2,.2)
  else box(0,2.89,.14,3.6,.66,.23,white,true)
  for(let x=-Math.floor(W);x<W;x++)box(x,y+.002,2,.012,.005,3.95,0x998e7c)
  for(let d=1;d<4;d++)box(0,y+.002,d,W*2,.005,.012,0x998e7c)
  corridorDetails(b,y,f,box,root)
  lamp(0,y,2);lamp(0,y,11)
  label('←   ROOMS   →',0,y+1.64,12.195,2.05,.33)
  label(floor+'  •  '+name,0,y+2.1,12.195,2.7,.45)
  label(f?'DOWN STAIRS  ↑':'COURTYARD  ↑',0,y+2.38,.32,2.4,.34,'#1c5847','#ffffff',true)
  for(const side of [-1,1]){
   const xx=t=>side*t
   const type=(2*f+(side===1?1:0)+b.id)%4
   const title=['LECTURE HALL','CLASSROOM','COMPUTER LAB','LIBRARY'][type]
   const room=floor+(side===1?'02':'01')
   wall(xx(W),y,6.24,.2,12.35)
   if(!f)wall(xx((W+1.64)/2),y,.14,W-1.64,.21)
   wall(xx(3.02),y,7.82,.15,8.84)
   wall(xx(3.43),y,3.44,.91,.17)
   wall(xx((5.7+W)/2),y,3.44,W-5.7,.17)
   box(xx(4.8),y+2.85,3.44,1.9,.77,.19,white,true)
   for(const a of [3.9,5.69])box(xx(a),y+1.21,3.44,.12,2.46,.25,oak)
   box(xx(4.8),y+2.46,3.44,1.95,.12,.26,oak)
   label(room+'   '+title,xx(4.8),y+2.83,3.3,2.17,.37)
   box(xx(5.87),y+1.2,4.18,.09,2.4,1.38,oak)
   box(xx(5.8),y+1.16,4.66,.1,.08,.24,0xbbab84)
   lamp(xx(4.7),y,1.72);lamp(xx(2.13),y,6.8)
   for(let i=0;i<3;i++){
    box(xx(W-.12),y+1.87,5.3+2.56*i,.04,1.94,2.18,trim)
    part(root,xx(W-.15),y+1.87,-5.3-2.56*i,.025,1.78,2.02,0xd7e9ed,cube,false).material=panes[side>0?i:2-i]
    for(let a=0;a<6;a++)box(xx(W-.18),y+1.06+a*.31,5.3+2.56*i,.04,.027,2.04,0x78726e)
    for(let a=0;a<6;a++)box(xx(W-.26-.033*(a%2)),y+1.89,6.26+2.56*i-a*.074,.11,2.1,.079,a%2?wine:0x551529)
   }
   const mid=xx((W+3)/2)
   for(const d of [5.5,9.7]){
    lamp(mid,y,d)
    box(mid,y+2.96,d+1,.046,.52,.046,steel)
    box(mid,y+2.7,d+1,.24,.12,.24,0xa1a39a)
    ceilingFan(root,mid,y+2.71,-d-1)
   }
   for(let d=4;d<12;d++)box(mid,y+.002,d,W-3.2,.005,.012,0x998e7c)
   if(type===3){
    for(let r=0;r<6;r++){
     box(mid,y+.3+r*.38,11.91,W-3.45,.064,.49,oak,true)
     for(let j=0;j<(W-3.65)*11;j++)box(xx(3.36+j*.09),y+.46+r*.38,11.85,.08,.23+.06*Math.sin(j*r),.28,[wine,0x295363,0xafa172,0x344433,0xcfa271][(j*3+r)%5])
    }
   }else{
    box(mid,y+1.74,12.13,Math.min(4,W-3.5),1.67,.09,trim)
    box(mid,y+1.74,12.06,Math.min(3.85,W-3.65),1.53,.07,type===2?0xf2f2ec:0x233d34)
    box(mid,y+.96,11.98,Math.min(3.84,W-3.65),.038,.16,0xa39c89)
    box(mid+.67,y+1.01,11.97,.21,.065,.085,0x554b3c)
    for(let k=0;k<3;k++)box(mid-.53+k*.15,y+.99,11.94,.09,.02,.019,0xecead9)
    label('RAMAIAH   /   '+room,mid,y+2.79,12.12,2.29,.3)
    box(mid,y+.78,10.84,1.75,.084,.65,oak,true)
    for(const j of [-1,1])box(mid+j*.69,y+.38,10.84,.06,.75,.53,steel)
   }
   const cols=W>9?[3.98,6.53,8.22]:[3.95,6.52]
   for(const d of [6.12,7.65,9.18])for(const x of cols)desk(xx(x),y,d,type===2)
   // Corridor benches and notice boards, with pinned sheets.
   const boardX=xx(W-1.17)
   box(boardX,y+1.76,3.31,1.77,.93,.063,oak)
   box(boardX,y+1.76,3.265,1.68,.84,.034,wine)
   for(let j=0;j<4;j++)box(boardX-.58+j*.38,y+1.8-.06*(j%2),3.23,.29,.44,.02,0xeee6ce)
   for(let j=0;j<3;j++){
    const x=xx(3.13)
    box(x,y+1.75,6.5+j*1.5,.035,.94,1.17,trim)
    box(x+side*.022,y+1.75,6.5+j*1.5,.031,.84,1.08,0xe8d5b9)
    const sheet=tag(root,['COURSE PLAN','TIMETABLE','NOTICES'][j],x+side*.05,y+2.055,-6.5-j*1.5,.94,.16,'#432030','#fff8e9')
    sheet.rotation.y=side*Math.PI/2
    for(let k=0;k<8;k++){
     const len=.66+.22*Math.sin(k*4+j)
     box(x+side*.045,y+1.9-k*.066,6.5+j*1.5+side*(len-.9)*.5,.013,.014,len,0x71685e)
    }
   }
   for(let i=1;i<W-3;i++)box(xx(3+i),y+.002,7.9,.01,.005,8.7,0xa49885)
   if(W>9)label(side>0?'←   STAIRS':'STAIRS   →',xx(7),y+2.44,3.29)
   // Open-sided flights and a separate return corridor to the next flight.
   for(let j=0;j<=12;j++)box(xx(1.19),y+.53,4+j*.5,.064,1.06,.06,steel)
   box(xx(1.19),y+1.06,7,.083,.078,6.15,oak)
   box(xx(1.19),y+.18,7,.08,.13,6.15,steel)
   if(f<floors-1)label('↑  '+(f+1)+'  UP',xx(1.92),y+1.88,4.12,1.22,.32)
   if(f>0)label('↓  DOWN',xx(1.92),y+1.86,9.92,1.28,.32,'#163943','#fff7ce',true)
  }
  for(const side of [-1,1]){
   const end=side*(W-.14)
   box(end,y+1.76,1.74,.04,1.6,2,trim)
   part(root,end-side*.034,y+1.76,-1.74,.035,1.47,1.88,0xfff8de,cube,false).material=outlook
   for(let k=0;k<6;k++)box(end-side*.075,y+1.11+.25*k,1.74,.038,.024,1.91,steel)
  }
  if(b.roof||f<floors-1)for(let j=0;j<20;j++){
   const rise=(j+1)*storey/20
   box(0,y+rise-.094,4.15+j*.3,2.36,.188,.31,0xc3b5a3,'floor')
   box(0,y+rise,4.028+j*.3,2.34,.014,.044,0x514843)
   for(const side of [-1,1]){
    if(!(j%2))box(side*1.13,y+rise+.46,4.15+j*.3,.045,.92,.045,steel)
    if(j===0)part(root,side*1.13,y+storey/2+1,-7,.081,.079,Math.hypot(6,storey),oak).rotation.x=Math.atan2(storey,6)
   }
  }
  if(!f||!b.roof&&f===floors-1){
   const end=f?4:10
   box(0,y+.51,end,2.4,1.02,.11,steel,true)
   label(f?'TOP FLOOR':'STAIRS  ↑',0,y+.74,end+(f?.07:-.07),1.86,.34,'#164842','#fffad6',!!f)
  }
 }
 if(b.roof){
  const y=floors*storey
  label('ROOF  ↑',2, y-storey+1.9,4.12,1.45,.38,'#ac4517')
  box(-4,y-.17,2,76,.34,4,steel,'floor')
  box(-4,y-.17,11.4,76,.34,2.8,steel,'floor')
  for(const side of [-1,1]){
   const span=36.8-side*4
   box(side*(1.2+span/2),y-.17,7,span,.34,6,steel,'floor')
   box(side*1.19,y+.5,7,.1,1,6,steel,true)
   box(side*9.8,y+.5,6.4,.2,1,12.8,steel,true)
   box(0,y+.5,6.4+side*6.2,19.6,1,.2,steel,true)
  }
  box(0,y+.5,4,2.4,1,.1,steel,true)
  part(root,5.5,y+.025,-6.5,7.6,.05,7.6,0x244953,new T.CylinderGeometry(.5,.5,1,64))
  const ring=part(root,5.5,y+.06,-6.5,1,1,1,0xffb738,new T.RingGeometry(3,3.28,64),false)
  ring.rotation.x=-Math.PI/2
  for(const side of [-1,1])part(root,5.5+side,y+.07,-6.5,.55,.04,3.6,0xffffff)
  part(root,5.5,y+.07,-6.5,2,.04,.55,0xffffff)
  for(let j=0;j<12;j++)part(root,5.5+3.65*Math.cos(j*Math.PI/6),y+.12,-6.5+3.65*Math.sin(j*Math.PI/6),.15,.17,.15,0x49fff1,cylinder,false)
  tag(root,'RESCUE   /   ROOF ↑',0,3.85,1.6,5,.75,'#ad401a')
 }
 for(const [level,rows] of bins){
  const mesh=new T.InstancedMesh(cube,mat,rows.length)
  rows.forEach(([x,y,z,w,h,d,col],i)=>{
   transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.updateMatrix()
   mesh.setMatrixAt(i,transform.matrix);mesh.setColorAt(i,new T.Color(col))
  })
  root.add(mesh)
 }
 root.visible=false
}

// The landing at either end is shared with the level's side corridors.
// In the central lane the continuous walking surface follows the visible treads.
function floorStep(b,x,d,y){
 if(d<-.95)return Math.abs(x)<1.26&&y<.1?0:null
 if(d<.63&&(y>.1||Math.abs(x)>1.27))return null
 if(d>11.88||Math.abs(x)>b.width-.45)return null
 const center=Math.abs(x)<1.19
 let h=Math.round(y/storey)*storey
 if(d>3.75&&d<10.25&&Math.abs(Math.abs(x)-1.19)<.29)return null
 if(center&&d>=4&&d<=10){
  const frac=(d-4)/6
  const flight=Math.round(y/storey-frac)
  if(flight<0||flight>=b.floors-1+Number(b.roof))return null
  h=(flight+frac)*storey
 }
 if(Math.abs(y-h)>.24)return null
 for(const [l,r,a,z,bottom,top] of b.walls){
  if(h+.08<top&&h+1.82>bottom&&x>l-.27&&x<r+.27&&d>a-.27&&d<z+.27)return null
 }
 return h
}
function campusMove(p,from){
 const b=halls[p.hall-1]
 if(b){
  const old=localAt(b,from),now=localAt(b,p)
  let x=old.x,y=p.y||0,d=old.d
  let next=floorStep(b,now.x,d,y)
  if(next!==null){x=now.x;y=next}
  next=floorStep(b,x,now.d,y)
  if(next!==null){d=now.d;y=next}
  Object.assign(p,globalAt(b,x,d),{y})
  if(d< -1.73){p.hall=0;p.y=0}
  return
 }
 for(const h of halls){
  const l=localAt(h,p)
  if(Math.abs(l.x)<1.25&&l.d>=-1.50&&l.d<0){
   p.hall=h.id;p.y=0;return
  }
 }
 // Follow the angled facade instead of clamping every approach to a square.
 for(const h of halls){
  const l=localAt(h,p)
  if(l.d< -1.32||l.d>13)continue
  if(Math.abs(l.x)<1.26&&l.d<0)continue
  if(Math.abs(h.s)>.1&&Math.abs(h.s)<.9&&Math.abs(l.x+2)>16.3)continue
  Object.assign(p,globalAt(h,l.x,-1.32))
 }
 p.x=clamp(p.x,-37.63,37.63);p.z=clamp(p.z,-36.65,37.63)
}
function hallRay(ray){
 let distance=Infinity
 for(const b of halls){
  const o=localAt(b,ray.origin)
  const dx=ray.direction.x,dz=ray.direction.z
  const local=new T.Ray(new T.Vector3(o.x,ray.origin.y,o.d),new T.Vector3(dx*b.c-dz*b.s,ray.direction.y,-dx*b.s-dz*b.c))
  const hit=new T.Vector3()
  for(const solid of b.solids)if(local.intersectBox(solid,hit))distance=Math.min(distance,hit.distanceTo(local.origin))
 }
 return distance
}
function hallHint(p){
 const b=halls[p.hall-1]
 if(!b){
  const nearby=halls.find(h=>Math.hypot(h.x-p.x,h.z-p.z)<8)
  return nearby?nearby.name+' • Walk through the marked entry':''
 }
 const {x,d}=localAt(b,p),f=Math.round((p.y||0)/storey)
 if(b.roof&&p.y>=b.floors*storey-.01)return 'SOUTH ROOF • Turn right to the H'
 const place=Math.abs(x)>3&&d>3.44?'Room '+(f||'G')+(x>0?'02':'01'):
 Math.abs(x)<1.2&&d>4&&d<10?'Stairway':d>=10?'Use side passage to reach rooms':f?'Stairs at both ends':'Rooms left & right • Stairs ahead'
 return b.name+' / '+(f?'Level '+f:'Ground')+' / '+place
}
function visibleHalls(p){
 for(const b of halls)b.root.visible=b.roof||p?.hall===b.id||Math.hypot(p.x-b.x,p.z-b.z)<19
}

// Pursuit follows the corridor, stairs and landing rather than walking through floors.
function navigate(f,p){
 const b=halls[(f.hall||p.hall)-1]
 if(!b)return p
 const here=localAt(b,f),dest=p.hall===b.id?localAt(b,p):{x:0,d:-2.5}
 const goal=globalAt.bind(null,b)
 if(!f.hall){
  if(Math.abs(here.x)>1)return goal(0,-3)
  return goal(0,1.9)
 }
 function route(a,y){
  const floor=Math.round(y/storey)
  if(b.roof&&floor===b.floors&&Math.abs(a.x)>1.2)return {floor}
  if(a.d>3.6&&Math.abs(a.x)>3)return {floor,room:Math.sign(a.x)}
  if(a.d>4&&a.d<10&&Math.abs(a.x)<1.2)return {floor:y/storey,flight:true}
  return {floor}
 }
 const h=route(here,f.y||0),t=route(dest,p.hall===b.id?p.y||0:0)
 const {x,d}=here
 if(h.room){
  if(t.room===h.room&&t.floor===h.floor&&Math.abs(dest.d-d)<1.5)return p
  const lane=h.room*5.2
  if(d>5&&Math.abs(x-lane)>.28)return goal(lane,d)
  if(t.room===h.room&&t.floor===h.floor)return goal(lane,dest.d)
  return goal(lane,2)
 }
 if(h.flight){
  if(t.flight&&Math.abs(h.floor-t.floor)<.08)return p
  return goal(0,t.floor>h.floor?11:2)
 }
 // Approach a side passage from its own end, clear of the stair rail.
 if(t.floor===h.floor&&!t.room&&dest.d>3.68){
  if(d>=10&&d<10.25&&Math.abs(x)<1.19)return goal(0,11)
  const lane=b.roof&&t.floor===b.floors?dest.x:dest.x<0?-2.05:2.05
  if(d>=10.25){
   if(dest.d>=10.25)return p
   return Math.abs(x-lane)>.25?goal(lane,11):p
  }
  if(d<=3.68)return Math.abs(x-lane)>.25?goal(lane,2):goal(lane,dest.d)
  if(x*lane>0)return goal(lane,dest.d)
 }
 const side=x<0?-2.05:2.05
 if(d>3.68&&d<10.25&&Math.abs(x)>1.2)return goal(side,t.floor<h.floor?11:2.06)
 if(d>=10&&d<10.25&&Math.abs(x)<1.19)return goal(0,t.floor<h.floor?3:11)
 if(d>=10.25){
  if(t.floor<h.floor)return Math.abs(x)>.35?goal(0,11):goal(0,3)
  return Math.abs(x-side)>.3?goal(side,11):goal(side,2)
 }
 if(t.floor<h.floor)return Math.abs(x-side)>.28?goal(side,2):goal(side,11)
 if(t.floor>h.floor)return Math.abs(x)>.3?goal(0,2):goal(0,10.8)
 if(t.room)return Math.abs(x-t.room*5.2)>.24?goal(t.room*5.2,2):goal(t.room*5.2,dest.d)
 if(p.hall!==b.id)return Math.abs(x)>.5?goal(0,2):goal(0,-3)
 return p
}
function canBite(f,p){
 if(!f.hall&&!p.hall)return true
 const a=new T.Vector3(f.x,1+(f.y||0),f.z),v=new T.Vector3(p.x,1+(p.y||0),p.z).sub(a)
 const d=v.length()
 return d<.05||hallRay(new T.Ray(a,v.normalize()))>=d
}
