// Photo-based courtyard. Units are game metres, not survey coordinates.
function buildMSRIT(){
 let seed=742
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const stone=0x74777b,cream=0xecd6bf,ivory=0xfff1dc,base=0x505359,coal=0x222831
 const batches=new Map(),facade=new T.Group()
 world.add(facade)
 function piece(g,x,y,z,w,h,d,color,geo=cube){
  const m=part(g,x,y,z,w,h,d,typeof color==='number'?color:0xffffff,geo)
  if(typeof color!=='number')m.material=color
  return m
 }
 function unit(x,z,angle=0){
  const g=group(facade,x,0,z);g.rotation.y=angle;return g
 }
 // A low skyline behind the campus, visible from the helicopter.
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24,dist=75+rand()*14
  const g=unit(Math.sin(a)*dist,Math.cos(a)*dist,a)
  const h=6+rand()*17
  const width=8+rand()*7
  if(i%8===3){skylineSites.push({g,h});continue}
  piece(g,0,h/2,0,width,h,10,0xb0b4b4)
  piece(g,0,h+.85,0,5,1.7,6,0x98a5a8)
 }
 const slab=surface('stone',1,5,.82,1.08,.024)
 const wall=surface('paint',5,6,.89,1,.012)
 wall.color.setHex(0xffecea)
 const plinth=surface('stone',2,2,.74,.46,.02)
 const panes=surface('blue',2,1,.22,1.28)
 panes.metalness=.21
 const glazing=surface('windows',1,1,.29,2.1)
 function ground(x,z,w,d,color,level,unused,angle=0){
  const mat=surface('paving',w/1.28,d/2.15,.91,1,.02)
  mat.color.setHex(color)
  mat.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 pavement;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npavement=(modelMatrix*vec4(position,1.)).xyz;')
   shader.fragmentShader='varying vec3 pavement;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec2 q=pavement.xz;
    float edge=max(abs(q.x),abs(q.y));
    float shaded=smoothstep(24.,39.,edge);
    float portico=1.-smoothstep(4.,7.,length(q-vec2(0.,-30.)));
    float plinth=1.-smoothstep(1.,4.,length(q-vec2(0.,-20.3)));
    diffuseColor.rgb*=1.-.31*shaded-.28*portico-.38*plinth;
   `)
  }
  const mesh=new T.Mesh(new T.PlaneGeometry(w,d),mat)
  mesh.position.set(x,level,z);mesh.rotation.set(-Math.PI/2,angle,0,'YXZ');mesh.receiveShadow=true;world.add(mesh)
 }
 ground(0,0,165,165,0xd0bcad,-.015)
 ground(0,3,53,49,0xf1f4f3,.001)
 ground(0,3,1.15,49,0xbc7967,.005)
 ground(0,3,53,1.15,0xbc7967,.009)
 for(const s of [-1,1]){
  ground(s*26.7,3,.36,50,0xf0c8ae,.014)
  ground(0,3+24.7*s,53.75,.38,0xf0c8ae,.014)
 }
 function glass(g,x,y,z,w,h,n,m){
  piece(g,x,y,z,w,h,.19,panes)
  for(let i=0;i<=n;i++)piece(g,x-w/2+i*w/n,y,z+.105,.04,h,.055,0x263e53)
  for(let i=0;i<=m;i++)piece(g,x,y-h/2+i*h/m,z+.105,w,.039,.055,0x344b61)
 }
 function windows(g,x,y,z,w,h){
  if(Math.sin(87*x+13*y)>-.35)windowSites.push({g,x,y,z,w,h})
  for(const side of [-1,1])piece(g,x+side*(w/2+.08),y,z+.23,.12,h+.18,.49,0xb6ada1)
  piece(g,x,y+h/2+.14,z+.42,w+.37,.085,.86,ivory).rotation.x=.09
  piece(g,x,y,z,w+.2,h+.16,.18,glazing)
  for(let i=0;i<4;i++){
   const dx=x+w*((i+.5)/4-.5)
   if(i===1&&rand()<.32)piece(g,dx,y,z+.098,w/4-.035,h,.06,pickShade())
   piece(g,dx-w/8,y,z+.14,.046,h,.057,0xb9a697)
  }
  piece(g,x,y-h/2-.04,z+.16,w+.25,.1,.37,0xcabab0)
  piece(g,x,y+h/2+.07,z+.16,w+.23,.12,.4,0x9e8f83)
 }
 const pickShade=()=>[0x514345,0x28282e,0x38404b,0x795d54,0x253342,0x523e37][Math.floor(rand()*6)]
 function wing(g,bays,floors,bridge,name){
  const L=bays*4,H=floors*3.38+(name==="SOUTH"?-.17:.92)
  if(bridge)roofline(g,name,H,L,-L/2+(bridge+1.5)*4,piece)
  if(!bridge)piece(g,0,H/2,-6.6,L,H,12,wall)
  else{
   const x=-L/2+(bridge+1.5)*4
   hall(g,x,floors,name,10)
   piece(g,0,H/2,-12.64,L,H,.15,wall)
   for(const side of [-1,1]){
    const span=L/2-side*x-1.68
    piece(g,x+side*(span/2+1.68),H/2,-.05,span,H,.6,wall)
    piece(g,x+side*(span/2+1.68),2.9,-.55,span,5.8,.22,plinth)
    piece(g,side*(L/2-.09),H/2,-6.47,.18,H,12.4,wall)
   }
   piece(g,x,(H+2.6)/2,-.05,3.37,H-2.6,.61,wall)
  }
  if(name!=="SOUTH")piece(g,0,H,-6.4,L+.45,.34,12.7,ivory)
  piece(g,0,H+.34,-.43,L,.52,.24,cream)
  for(let i=0;i<bays;i++){
   const x=-L/2+2+i*4
   if(bridge&&i>=bridge&&i<bridge+3)continue
   for(let j=0;j<floors;j++)windows(g,x,1.62+j*3.38,.36,2.85,j?1.45:1.22)
  }
  for(let i=0;i<=bays;i+=3){
   const x=-L/2+4*i
   if(bridge&&i>=bridge&&i<=bridge+3)continue
   piece(g,x,H/2,-.14,1.18,H+.43,.86,slab)
   for(let j=0;j<floors;j++)piece(g,x,2.99+j*3.38,.31,1.2,.126,.045,coal)
  }
  if(bridge){
   for(const i of [bridge-2,bridge+4]){
    const x=-L/2+4*i
    piece(g,x,H/2,.02,1.32,H+.54,.86,slab)
    for(let j=0;j<floors;j++)piece(g,x,2.99+j*3.38,.49,1.33,.115,.1,coal)
   }
  }
  for(const y of [H-.82,6.42]){
   piece(g,0,y,.01,L,.93,.62,slab)
   piece(g,0,y-.49,.3,L,.12,.15,coal)
  }
  for(let i=0;i<bays/3;i++){
   if(name==="SOUTH"&&Math.abs(-L/2+6+i*12)<15)continue
   piece(g,-L/2+6+i*12,H+.88,-6,5,1.62,4,0xc2b4a4)
   piece(g,-L/2+6+i*12,H+1.72,-6,5.34,.14,4.3,ivory)
  }
  if(bridge){
   const x=-L/2+(bridge+1.5)*4
   piece(g,x,4.72,.45,11.1,3.54,.68,0x232930)
   for(let k=-3;k<=3;k++){
    if(Math.abs(k)<2)continue
    piece(g,x+k*1.27,2.53,.84,1.22,3.62,.08,0x22313c)
    piece(g,x+k*1.27-.63,2.53,.92,.053,3.67,.08,0x94959a)
    piece(g,x+k*1.27,3.72,.94,1.27,.052,.07,0x94959a)
    if(k===0||k===1)piece(g,x+.65+(k-.5)*.28,1.98,1.01,.04,.6,.04,ivory)
   }
   for(const sign of [-1,1]){
    piece(g,x+sign*4.86,3.13,1.24,.42,6.28,.46,slab)
    piece(g,x+sign*3.89,1.55,1.35,.057,.063,1.34,0xc7c4bb)
    for(const post of [1,1.94])piece(g,x+sign*3.89,.89,post,.064,1.4,.065,0xa69d87)
   }
   piece(g,x,4.57,1.22,9.4,.17,1.5,base)
   glass(g,x,(H+6.1)/2,.65,11.24,H-7.8,10,7)
   piece(g,x,6.6,.62,12,.49,2.8,ivory)
   for(const s of [-1,1])piece(g,x+s*5.83,H/2,.46,.61,H,1.78,wall)
   piece(g,x,.006,1.38,7.9,.012,1.5,slab)
  }
 }
 // The two academic blocks open out from the glazed central entrance.
 for(const s of [-1,1]){
  const theta=-s*.335
  wing(unit(s*(7.7+15.95*Math.cos(theta)),-38+16*Math.sin(.335),theta),8,5,3,s<0?'NW WING':'NE WING')
  wing(unit(s*39,3,-s*Math.PI/2),16,s>0?4:5,6,s<0?'WEST':'EAST')
 }
 wing(unit(0,39,Math.PI),19,4,9,'SOUTH')
 const apex=unit(0,-38)
 hall(apex,0,5,'APEX',7.6)
 piece(apex,0,17.21,-7,16.3,.4,13.6,wall)
 piece(apex,0,10.4,.08,14,14.8,.5,0x242631)
 for(const s of [-1,1]){
  piece(apex,s*4.4,1.51,.08,5.44,3.02,.5,0x242631)
  piece(apex,s*7.92,8.65,-7,.45,17.3,13.6,wall)
 }
 glass(apex,0,11.3,.41,13.1,10.3,11,8)
 for(const s of [-1,1]){
  piece(apex,7.08*s,8.6,.5,1.04,17.2,1.65,wall)
  piece(apex,s*4.6,10.9,.72,1.57,4.45,.53,slab)
  for(let i=1;i<5;i++)piece(apex,s*(.52+1.2*i),2.18,.38,1.08,4.32,.12,0x263d44)
 }
 piece(apex,0,17,.57,15.4,1,1.4,ivory)
 const tower=unit(0,-50.35,Math.PI/4)
 piece(tower,0,22.58,0,19,10.84,19,wall)
 for(let i=0;i<4;i++){
  const side=group(tower);side.rotation.y=i*Math.PI/2
  glass(side,0,22.6,9.57,15.5,9.35,12,7)
  piece(side,0,28.1,9.45,19.4,.44,.62,ivory)
 }
 for(let i=-4;i<=4;i++)piece(apex,i*1.37,16.15,1.55,.19,.26,2.3,slab)
 for(const s of [-1,1]){
  const addon=unit(s*16,-52)
  wing(addon,3,6,0)
 }
 const roof=piece(apex,0,8.15,3.41,1,1,1,0x524e64,new T.CylinderGeometry(.12,7.65,4.65,4))
 roof.geometry.rotateY(Math.PI/4);roof.scale.z=.54
 piece(apex,0,5.8,3.65,11.4,.55,6.7,ivory)
 // Octagonal portico, drum and shallow dome
 const entry=unit(0,-30)
 for(const [y,r,h,c] of [[5.1,6.93,.48,cream],[5.41,7.08,.16,ivory],[5.71,6.58,.52,cream],[6,6.75,.16,ivory]]){
  piece(entry,0,y,0,1,1,1,c,new T.CylinderGeometry(r,r,h,8)).rotation.y=Math.PI/8
 }
 const dome=piece(entry,0,6.09,0,5.02,1.56,5.02,ivory,new T.SphereGeometry(1,40,15,0,Math.PI*2,0,Math.PI/2))
 for(let j=0;j<8;j++){
  const a=(j+.5)*Math.PI/4,x=5.93*Math.sin(a),z=5.93*Math.cos(a)
  piece(entry,x,2.45,z,.47,4.9,.47,ivory,cylinder)
  piece(entry,x,.3,z,.74,.6,.74,0xb2a292,cylinder)
  piece(entry,x,4.7,z,.72,.35,.72,ivory,cylinder)
  obstacles.push([x,z-30,.33]);block(x,2.45,z-30,.47,4.9,.47)
 }
 const sign=document.createElement('canvas');sign.width=1024;sign.height=260
 const c=sign.getContext('2d');c.fillStyle='#faf6f2';c.fillRect(0,0,1024,260)
 c.fillStyle='#222849';c.font='bold 118px Arial';c.fillText('RAMAIAH',255,136,725)
 c.font='bold 48px Arial';c.fillText('INSTITUTE OF TECHNOLOGY',255,202,720)
 c.lineWidth=12;c.lineCap='round'
 for(let i=0;i<6;i++){c.beginPath();c.strokeStyle=i<3?'#c14345':'#87315b';c.moveTo(65+i*12,162+i*12);c.quadraticCurveTo(62+i*14,55+i*18,198,42+i*24);c.stroke()}
 const tex=new T.CanvasTexture(sign);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8
 const board=new T.Mesh(new T.PlaneGeometry(9.7,2.46),new T.MeshBasicMaterial({map:tex}))
 board.position.set(0,14.45,1.1);apex.add(board)

 // Founder memorial. Four polished ribs meet above a circular stone dais.
 const memorial=unit(0,-20.3)
 const black=new T.MeshStandardMaterial({color:0x171b20,metalness:.44,roughness:.24})
 const gold=new T.MeshStandardMaterial({color:0xe3a33b,metalness:.58,roughness:.34})
 const ball=new T.SphereGeometry(1,18,14)
 function oval(x,y,z,w,h,d,m=gold){return piece(memorial,x,y,z,w,h,d,m,ball)}
 function rod(a,b,r,m=gold,top=r){
  const v=new T.Vector3(...a),u=new T.Vector3(...b),delta=u.clone().sub(v)
  const mesh=piece(memorial,...v.lerp(u,.5).toArray(),1,1,1,m,new T.CylinderGeometry(top,r,delta.length(),14))
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());return mesh
 }
 for(let i=0;i<3;i++){
  piece(memorial,0,.072+.144*i,0,6.32-i*.44,.14,6.32-i*.44,black,new T.CylinderGeometry(.5,.5,1,56))
  piece(memorial,0,.144+.144*i,0,6.32-i*.44,.027,6.32-i*.44,ivory,new T.CylinderGeometry(.5,.5,1,56))
 }
 for(const [y,w,h] of [[.55,1.62,.22],[.99,1.37,.74],[1.47,1.63,.22],[1.64,1.34,.15]])piece(memorial,0,y,0,w,h,w,black)
 tag(memorial,'Dr. M. S. RAMAIAH',0,1.03,.692,1.14,.22,'#222223','#ffda89')
 for(const s of [-1,1]){
  oval(.18*s,1.8,.056,.16,.114,.253)
  rod([s*.18,1.83,0],[s*.16,3.04,0],.147,gold,.178)
  rod([s*.37,3.89,0],[s*.49,2.99,.028],.123,gold,.089)
  oval(.495*s,2.92,.04,.09,.163,.085)
  oval(.207*s,4.34,.004,.043,.078,.052)
 }
 rod([0,2.91,0],[0,3.88,0],.37,gold,.405).scale.z=.68
 oval(0,3.87,0,.45,.19,.24);oval(0,4.04,0,.14,.18,.146)
 oval(0,4.34,0,.217,.283,.222);oval(0,4.23,.049,.18,.166,.181)
 oval(0,4.315,.207,.041,.073,.056)
 for(const s of [-1,1])oval(.082*s,4.39,.2,.067,.018,.017)
 for(let i=0;i<44;i++){
  const u=i/43
  oval(-.225*Math.cos(Math.PI*u),3.99-1.59*Math.sin(Math.PI*u),.13+.16*Math.sin(Math.PI*u),.066,.081,.069,[0xe3a41b,0xa2181b,0xffe9af,0x486828][Math.floor(i/3)%4])
 }
 for(let i=0;i<4;i++){
  const g=group(memorial);g.rotation.y=Math.PI/4+i*Math.PI/2
  const seg=32,points=[]
  for(let j=0;j<=seg;j++){
   const u=j/seg
   points.push(new T.Vector3(0,.12+5.72*Math.sin(u*1.36)/Math.sin(1.36),2.9*(1-u**1.95)))
  }
  for(let j=0;j<seg;j++){
   const p=points[j],q=points[j+1],v=q.clone().sub(p)
   const rib=piece(g,...q.clone().lerp(p,.5).toArray(),.47,v.length()+.02,.16,black)
   rib.rotation.x=Math.atan2(v.z,v.y)
  }
  const x=Math.sin(g.rotation.y)*2.87,z=Math.cos(g.rotation.y)*2.87-20.3
  block(x,1.38,z,.43,2.74,.43);obstacles.push([x,z,.29])
 }
 for(let i=0;i<8;i++)oval(0,3.11+.095*i,.271,.013,.013,.01,0xb67e22)
 for(const s of [-1,1]){
  oval(.09*s,4.356,.207,.035,.012,.012,0x865926)
  oval(.37*s,3.87,0,.124,.118,.124)
  rod([s*.04,3.75,.273],[s*.126,4,.179],.019)
 }
 oval(0,4.235,.224,.061,.009,.009,0x946427)
 const halo=new T.Mesh(new T.TorusGeometry(1.61,.034,8,64),black)
 halo.rotation.x=Math.PI/2;halo.position.y=4.92;memorial.add(halo)
 block(0,1,-20.3,1.46,2,1.46);obstacles.push([0,-20.3,1.04])
 piece(apex,0,4.28,.78,5,2.57,.19,surface('transom',1,1,.33,1.65))
 for(const s of [-1,1]){
  piece(apex,s*4.78,2.78,.64,4.5,5.56,.22,slab)
  for(const y of [.13,2.65,4.4])piece(apex,s*4.78,y,.77,4.5,.09,.09,coal)
  windows(apex,s*5.6,1.55,.78,1.45,1.7)
  piece(apex,s*3.2,1.56,.8,1,2,.09,ivory)
  tag(apex,s>0?'APEX BLOCK':'RAMAIAH',s*3.2,2.45,.86,1,.22,'#242149')
  for(let j=0;j<18;j++)piece(apex,s*3.2,2.22-j*.089,.856,.66+rand()*.23,.022,.01,base)
 }
 portico(entry,apex,piece)
 // Planters stay inside the non-walkable strip along the building fronts.
 for(const b of halls){
  if(b.roof||b.name==='APEX')continue
  const row=unit(b.x,b.z,Math.atan2(b.s,b.c))
  for(const side of [-1,1]){
   piece(row,side*10,.24,.8,8,.48,.76,0x984f3b)
   piece(row,side*10,.48,.8,8.1,.07,.8,0xdbc4b7)
   for(let i=0;i<130;i++){
    const x=side*(6.2+rand()*7.6),h=.25+rand()*.6
    const leaf=piece(row,x,.55+h*.24,.64+rand()*.37,.24,h,.24,[0x28482a,0x43682c,0x638336,0x395b30][i%4],roundGeo)
    leaf.rotation.z=rand()-.5
    if(i%7===0)piece(row,x,.61+h*.57,.9,.13,.13,.13,0xc84778,roundGeo)
   }
  }
 }
 // Batch the repeated architectural parts by material and geometry.
 facade.updateMatrixWorld(true)
 facade.traverse(o=>{
  if(!o.isMesh)return
  const key=o.geometry.uuid+o.material.uuid
  if(!batches.has(key))batches.set(key,[])
  batches.get(key).push(o)
 })
 for(const list of batches.values()){
  if(list.length<2)continue
  const mesh=new T.InstancedMesh(list[0].geometry,list[0].material,list.length)
  list.forEach((o,i)=>{mesh.setMatrixAt(i,o.matrixWorld);o.removeFromParent()})
  mesh.castShadow=mesh.receiveShadow=true;world.add(mesh)
 }
 // Planted walkways, matching the trees on the right of the entrance.
 for(const [x,z] of [[10,-25],[14,-23],[20,-24],[29,-16],[31,-6],[31,8],[29,21],[-30,-17],[-31,3],[-31,18],[-20,30],[-12,31],[16,31],[23,30]]){
  if(x>0&&z<25||x===-31){royalPalm(x,z,6.1+rand()*2);continue}
  const first=world.children.length
  part(world,x,2.5,z,.42,5,.42,0x65513e,cylinder)
  part(world,x,6,z,6,6,6,0x4d7347,roundGeo)
  streetProp(x>0?'oak2':'oak0',x,z,0,first)
  obstacles.push([x,z,.68]);block(x,2.2,z,.6,4.4,.6)
  part(world,x,.23,z,2,.44,2,0xa5907b,cylinder)
 }
 for(const s of [-1,1]){
  for(const k of [13,23]){
   const x=s*k,z=-25
   part(world,x,2,z,.09,4,.09,0x555b61,cylinder)
   for(const b of [-1,1]){
    part(world,x+b*.4,4,z,.84,.066,.066,0x555b61).rotation.z=b*.18
    part(world,x+b*.77,4.16,z,.24,.16,.24,0xfff4de,ball)
   }
  }
 }
 for(let i=0;i<10;i++){
  const x=(i<5?-1:1)*(3.8+(i%5)*.69)
  part(world,x,.26,-23.45,1,1,1,0x9a5039,new T.CylinderGeometry(.31,.225,.52,12))
  part(world,x,.8,-23.45,.31,.48+rand()*.3,.31,0x436342,ball)
 }
}
