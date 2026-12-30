// Courtyard wind and finishes based on the December campus walk.
const campusWind={nets:[],crowns:[],fans:[],speed:1,lamps:[]}
function roofline(g,name,H,L,x,piece){
 const title={'NW WING':'ENGINEERING SCIENCES BLOCK',WEST:'ARCHITECTURE BLOCK','NE WING':'DIVISION OF ELECTRICAL SCIENCES',EAST:'LECTURE HALLS'}[name]
 if(title)tag(g,title,x,H-.8,1.55,13,1.27,'#15365c','#fff').material.map.anisotropy=8
 if(!['WEST','NW WING'].includes(name))return
 for(let k=-L/2;k<=L/2;k+=4){
  piece(g,k,H+1,-.4,.42,2.2,.46,0x948d80)
  for(const s of [-1,1])piece(g,k+s*.13,H+2.6,-.4,.033,1.35,.034,0x594c42)
 }
 piece(g,0,H+1.74,-.38,L,.35,.55,0x918f88)
 const geo=new T.PlaneGeometry(L,2,L*3,6)
 const net=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x009985,transparent:true,opacity:.68,side:T.DoubleSide,depthWrite:false}))
 const holder=group(world,g.position.x,H,g.position.z);holder.rotation.y=g.rotation.y;holder.add(net)
 campusWind.nets.push(geo.attributes.position)
}
function royalPalm(x,z,h){
 const trunk=part(world,x,h/2,z,1,h,1,0x988675,new T.CylinderGeometry(.17,.33,1,15,24))
 obstacles.push([x,z,.3]);block(x,h/2,z,.49,h,.49)
 const bark=trunk.material.clone()
 bark.onBeforeCompile=s=>{s.vertexShader='varying float ring;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nring=position.y;')
 s.fragmentShader='varying float ring;\n'+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb*=mix(vec3(.82+.14*sin(260.*ring)),vec3(.43,.67,.19),smoothstep(.26,.33,ring));')}
 trunk.material=bark
 const points=[],colors=[],c=new T.Color()
 function tri(a,b,d){points.push(...a,...b,...d);for(let i=0;i<3;i++)colors.push(c.r,c.g,c.b)}
 for(let j=0;j<19;j++){
  const a=j*2.4+x,cs=Math.cos(a),sn=Math.sin(a),length=3.2-j*.072
  function pt(t,w=0,drop=0){
   const r=t*length
   return [r*cs-sn*w,(1.4+j*.12)*t-3.65*t*t*(1-j*.038)-drop,r*sn+cs*w]
  }
  for(let k=0;k<36;k++){
   const t=k/36,w=.43*Math.sin(Math.PI*t)**.55
   c.setHex(0x748837);tri(pt(t,-.025),pt(t,.025),pt(t+.058))
   for(const s of [-1,1]){
    c.setHSL(.21+.028*Math.sin(j),.51,.19+.12*Math.random()+.06*t)
    const tip=pt(t+w*.31,w*s,w*(.5+Math.random()*.58))
    tri(pt(t),pt(t+.036),tip);tri(pt(t+.036),tip,pt(t+w*.31+.014,w*s,w*.84))
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const crown=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 crown.position.set(x,h,z);crown.castShadow=true;world.add(crown);campusWind.crowns.push(crown);palmSites.push({trunk,crown,x,z,h})
}
function ceilingFan(root,x,y,z){
 const hub=group(root,x,y,z)
 for(let j=0;j<3;j++){
  const arm=group(hub);arm.rotation.y=j*2*Math.PI/3
  part(arm,.4,0,0,.69,.025,.115,0xa39f92).rotation.x=.14
 }
 campusWind.fans.push(hub)
}
function portico(entry,apex,piece){
 tag(entry,'APEX BLOCK',0,5.16,6.46,3.45,.46,'#dfd7c5','#1a2232')
 tag(apex,'Devotion to Enlightenment',0,2.78,1.16,4.3,.51,'#232857','#ffffff')
 for(let j=0;j<4;j++){
  const r=1.2+j*1.14,y=4.77-j*.064
  const lip=piece(entry,0,y,0,1,1,1,0xe6dac8,new T.TorusGeometry(r,.055,8,80))
  lip.rotation.x=Math.PI/2
  const ring=part(entry,0,y-.031,0,1,1,1,0xffebbe,new T.TorusGeometry(r-.05,.023,6,84),false)
  ring.rotation.x=Math.PI/2;campusWind.lamps.push(ring)
  for(let k=0;k<12;k++){
   const a=k*Math.PI/6
   piece(entry,(r+.35)*Math.cos(a),4.84,(r+.35)*Math.sin(a),.145,.043,.145,0x786d63,cylinder)
  }
 }
 for(const s of [-1,1]){
  for(let j=0;j<16;j++)piece(entry,2.68*s,.095,1+j*.51,.34,.19,.51,j%2?0x252426:0xe6ae4f)
  for(let j=0;j<6;j++)piece(entry,3.2*s,.5,-6+j*.87,.045,1,.045,0xadb2b4,cylinder)
  for(let j=0;j<3;j++)piece(entry,3.2*s,.44+j*.28,-3.825,.045,.045,4.47,0xadb2b4)
 }
 const tile=document.createElement('canvas');tile.width=tile.height=512
 const c=tile.getContext('2d')
 c.translate(256,256)
 for(let j=0;j<16;j++){
  c.rotate(Math.PI/8)
  for(let k=0;k<3;k++){
   c.beginPath();c.ellipse(180-k*56,0,58-k*8,31-k*6,0,0,Math.PI*2)
   c.fillStyle=['#942769','#dd4980','#f69024'][k];c.fill();c.strokeStyle='#fff1da';c.lineWidth=4;c.stroke()
  }
 }
 const map=new T.CanvasTexture(tile);map.colorSpace=T.SRGBColorSpace
 const flower=new T.Mesh(new T.PlaneGeometry(2,2),new T.MeshStandardMaterial({map,alphaTest:.4}))
 flower.rotation.x=-Math.PI/2;flower.position.set(-1,.022,1.7);entry.add(flower)
}
let marble
function corridorDetails(b,y,f,box,root){
 const w=b.width
 if(!marble)marble=surface('marble',3,1,.32,1.85,.004)
 const floor=new T.Mesh(new T.PlaneGeometry(w*2-.3,3.52),marble.clone())
 if(f)floor.material=surface('tile',4,1,.24,3.1,.004)
 floor.material.onBeforeCompile=shader=>{
  shader.uniforms.courtView={value:photoMap('atrium')}
  shader.uniforms.openSide={value:f&&b.name==='APEX'?1:0}
  shader.uniforms.span={value:w}
  shader.vertexShader='varying vec3 eyeRay; varying vec2 floorPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfloorPos=position.xy; vec3 ray=(modelMatrix*vec4(position,1.)).xyz-cameraPosition; eyeRay=ray*mat3(modelMatrix);')
  shader.fragmentShader='uniform sampler2D courtView; uniform float openSide,span; varying vec3 eyeRay; varying vec2 floorPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float edge=1.-smoothstep(1.1,1.76,abs(floorPos.y));
   float grid=min(fract(floorPos.x*1.45),fract(floorPos.y*1.45));
   diffuseColor.rgb*=(.67+.33*edge)*(.77+.23*smoothstep(.0,.018,grid));
   // Mirror a ray into the photographed gallery plane and filter for polished stone.
   vec3 r=normalize(eyeRay)*vec3(1.,1.,-1.);
   float travel=max(0.,(1.74-floorPos.y)/max(.001,r.y));
   float hitY=travel*r.z;
   vec2 glass=vec2((floorPos.x+travel*r.x)*1.5/span+.5,(hitY-.2)/2.96);
   float mask=openSide*smoothstep(.01,.17,r.y)*smoothstep(.32,1.,hitY)*(1.-smoothstep(2.7,3.35,hitY));
   vec3 reflected=texture2D(courtView,glass,2.9).rgb;
   float endRay=(span-.18-sign(r.x)*floorPos.x)/max(abs(r.x),.001);
   float endLight=exp(-2.*pow(abs(floorPos.y+r.y*endRay-.23),2.)-2.*pow(abs(endRay*r.z-1.76),2.));
   vec2 ceiling=floorPos+3.11*r.xy/max(.02,r.z);
   float strip=exp(-1.8*pow(min(abs(ceiling.x),abs(abs(ceiling.x)-4.7)),2.)-6.*pow(abs(ceiling.y-.12),2.));
   float daylight=openSide*exp(-.62*(1.76-floorPos.y))*(.78+.22*cos(2.9*floorPos.x));
   diffuseColor.rgb*=.72+daylight+.26*exp(-.55*abs(abs(floorPos.x)-4.7));
   diffuseColor.rgb+=mask*reflected*.47+vec3(.19,.23,.28)*endLight+vec3(.16,.14,.11)*strip;
  `)
 }
 floor.position.set(0,y+.012,-1.97);floor.rotation.x=-Math.PI/2;root.add(floor)
 for(let x=-w+1;x<w;x+=1.5)box(x,y+3.08,1.86,.13,.23,3.34,0xebe2d4)
 for(const d of [.52,1.87,3.18])box(0,y+3.08,d,w*2,.23,.12,0xebe2d4)
 box(0,y+2.91,2.93,w*2,.065,.18,0x716f6d)
 for(let x=-w+1;x<w;x+=1.5)box(x,y+3.02,2.93,.025,.26,.025,0x414146)
 if(b.name==='APEX'){
  if(f===1){
   const sign=tag(root,'MASTER OF COMPUTER APPLICATIONS',-3,y+2.48,-1.88,2.64,.43,'#241d40','#fffbef')
   sign.rotation.y=Math.PI/2
  }
  for(const s of [-1,1]){
   part(root,s*3.11,y+1.53,-.54,.35,3.06,.35,0xe6bea9,cylinder)
   part(root,s*3.11,y+.14,-.54,.39,.28,.39,0x383739,cylinder)
   part(root,s*3.47,y+.96,-3.21,.18,.5,.18,0xae201c,cylinder)
   box(s*3.47,y+1.27,3.21,.16,.1,.1,0x181920)
  }
 }
}
function animateCampus(t,dt,room){
 const wind=.58+.24*Math.sin(t*.81)+.18*Math.sin(t*1.78)
 for(const p of campusWind.nets){
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),u=Math.floor(i/(p.count/7))/6
   const slack=Math.abs(Math.sin(x*Math.PI/4)),gust=wind*Math.sin(3*t+x*1.3+u*3)
   p.setY(i,3.05-1.54*u+slack*(-.58+.16*gust))
   p.setZ(i,-.38+u*1.68+slack*(.3*gust+.06*Math.sin(8*x+t)))
  }
  p.needsUpdate=true
 }
 for(const palm of campusWind.crowns){
  palm.rotation.z=wind*(.09+.055*Math.sin(2*t+palm.position.x))
  palm.rotation.x=.045*Math.sin(t*1.37+palm.position.z)
 }
 const powered=room||!powerLost(match)
 campusWind.speed+=((powered?1:0)-campusWind.speed)*(1-Math.exp(-dt*.95))
 for(const fan of campusWind.fans)if(fan.parent.visible)fan.rotation.y+=dt*campusWind.speed*(6+.15*fan.position.x)
 for(const light of campusWind.lamps)light.visible=powered
 const sun=world.children.find(o=>o.isDirectionalLight)
 sun.intensity*=.93+.07*Math.sin(.19*t)
}

