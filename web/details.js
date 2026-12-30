// Articulated survivors, body armor, helmets, goggles and field gear
const oval=new T.SphereGeometry(.5,16,12)
const taper=new T.CylinderGeometry(.52,.39,1,12)
function avatar(zombie,i,boss){
 const g=group(world),body=group(g),legs=[],arms=[]
 const suit=zombie?(boss?0x803527:0x4f5041):[0x746047,0x33575a,0x384963,0x684555][i]
 const skin=zombie?0x819172:[0xad6b49,0x9a5936,0x6e4233,0xca8e67][i]
 const vest=0x343c38,boot=0x222323,trim=0x191e21
 const form=(p,x,y,z,w,h,d,c)=>part(p,x,y,z,w,h,d,c,oval)
 const limb=(p,x,y,z,w,h,d,c)=>part(p,x,y,z,w,h,d,c,taper)
 const joint=(p,start,end,r,c)=>{
  const a=new T.Vector3(...start),b=new T.Vector3(...end),v=b.clone().sub(a)
  const m=limb(p,...a.lerp(b,.5).toArray(),r,v.length(),r,c)
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
 }
 form(body,0,.95,0,.4,.27,.29,suit)
 limb(body,0,1.26,0,.52,.57,.31,suit)
 form(body,0,1.49,0,.55,.18,.31,suit)
 part(body,0,1.02,0,.398,.09,.296,trim)
 limb(body,0,1.61,0,.16,.2,.16,skin)
 const head=group(body,0,1.79,.025)
 form(head,0,0,0,.291,.361,.307,skin)
 form(head,0,-.065,.041,.24,.218,.236,skin)
 form(head,0,-.022,.152,.049,.096,.048,skin)
 if(zombie){
  head.rotation.z=.22
  form(head,0,-.087,.146,.107,.04,.018,0x481718)
  for(let j=0;j<5;j++)form(body,.1*Math.cos(i+j),1.46-.072*j,.15,.078,.086,.026,0x662f26)
 }else{
  form(head,0,-.074,.07,.27,.177,.245,trim)
  form(head,0,.024,.105,.313,.129,.176,0x101a20)
  form(head,0,.13,-.012,.361,.239,.391,suit)
  part(head,0,.085,.083,.34,.032,.267,vest)
  part(head,0,.153,.159,.069,.084,.034,trim)
  part(head,0,.152,.178,.041,.05,.015,0x61605c)
  part(body,0,1.315,.114,.397,.372,.128,vest)
  part(body,0,1.29,-.156,.388,.484,.193,vest)
  for(let k=-1;k<=1;k++){
   part(body,k*.119,1.213,.197,.106,.176,.073,0x4d5548)
   part(body,k*.119,1.25,.24,.107,.065,.023,vest)
   part(body,k*.119,1.26,.254,.022,.018,.008,trim)
  }
  for(let k=0;k<3;k++)part(body,0,1.338+.044*k,.19,.34,.019,.018,0x242c29)
  part(body,0,1.412,.204,.125,.052,.01,palette[i])
 }
 for(const s of [-1,1]){
  form(head,s*.145,0,0,.043,.081,.05,skin)
  if(zombie)form(head,s*.06,.025,.152,.062,.025,.015,0xfe6126)
  else{
   form(head,s*.075,.028,.159,.134,.076,.07,0x486879)
   form(head,s*.07,.042,.19,.08,.008,.01,0xb0c7c3)
   form(head,s*.165,.005,-.015,.067,.166,.125,trim)
   part(body,s*.153,1.492,.087,.07,.154,.134,vest)
  }
  const leg=group(body,s*.106,.925,0);legs.push(leg)
  leg.rotation.z=s*.09
  limb(leg,0,-.204,0,.198,.411,.205,suit)
  form(leg,0,-.405,.02,.169,.191,.179,suit)
  limb(leg,0,-.61,0,.149,.37,.17,suit)
  form(leg,0,-.775,.037,.168,.157,.298,boot)
  form(leg,0,-.81,.049,.17,.082,.291,trim)
  if(!zombie){
   form(leg,0,-.411,.093,.153,.161,.083,0x252c30)
   part(leg,s*.084,-.244,0,.066,.174,.143,vest)
   part(leg,s*.092,-.195,0,.065,.05,.15,trim)
   for(let j=0;j<3;j++)part(leg,0,-.718-j*.012,.089+j*.012,.101,.009,.014,0x55504b)
  }
  const shoulder=[s*.256,1.49,0],elbow=[s*.315,zombie?1.41:1.192,zombie?.31:.113]
  const palm=zombie?[s*.238,1.394,.596]:[s===1?.106:-.02,1.252,s===1?.326:.517]
  form(body,...shoulder,.19,.201,.2,suit)
  joint(body,shoulder,elbow,.164,suit)
  form(body,...elbow,.144,.144,.144,suit)
  joint(body,elbow,palm,.132,zombie?skin:suit)
  form(body,...palm,.132,.142,.139,zombie?skin:boot)
  if(!zombie)part(body,s*.336,1.425,.018,.022,.091,.094,palette[i])
 }
 const rifle=group(body,.094,1.328,.317)
 rifle.rotation.y=-.29;rifle.rotation.x=.12
 if(!zombie){
  part(rifle,0,0,0,.081,.096,.455,boot)
  part(rifle,0,0,.235,.06,.075,.27,vest)
  part(rifle,0,0,.428,.037,.039,.204,trim)
  part(rifle,0,.075,.036,.048,.069,.093,trim)
  part(rifle,0,-.091,.06,.053,.15,.072,trim)
 }
 const muzzle=part(rifle,0,0,.57,.113,.12,.17,0xffc142,roundGeo,false)
 if(boss)g.scale.setScalar(1.6)
 const label=zombie?null:tag(g,'',0,2.3,0,1.4,.3)
 g.traverse(m=>{if(m.isMesh&&m.material.isMeshStandardMaterial)m.castShadow=true})
 g.visible=false
 return {g,body,legs,arms,muzzle,label}
}
function architecture(legacy){
 let seed=901
 function r(){seed=seed*16807%2147483647;return seed/2147483647}
 function material(type){
  const c=document.createElement('canvas');c.width=c.height=1024
  const a=c.getContext('2d')
  function rect(x,y,w,h,col){a.fillStyle=col;a.fillRect(x,y,w,h)}
  if(type===3){
   rect(0,0,1024,1024,'#44464a')
   for(let j=0;j<36;j++){
    a.strokeStyle='#16191c66';a.lineWidth=.4+r()*2;a.beginPath()
    let x=r()*1024,y=r()*1024
    for(let i=0;i<8;i++){a.lineTo(x,y);x+=r()*56-24;y+=r()*28}
    a.stroke()
   }
  }else{
   rect(0,0,1024,1024,'#807872')
   for(let y=0;y<1024;y+=8)for(let x=(y%16?-16:0);x<1024;x+=32){
    const value=75+r()*24
    rect(x,y,31,7,'rgb('+[ [value*1.57,value,value*.78],[value*1.62,value*1.54,value*1.42],[value*.85,value,value*1.14] ][type]+')')
   }
   for(let y=0;y<1024;y+=256){
    rect(0,y,1024,16,'#4439378a');rect(0,y,1024,6,'#c2b3a5')
    for(let x=32;x<1024;x+=256){
     rect(x-10,y+31,212,190,'#453e3a');rect(x-5,y+36,202,180,'#aaa18e')
     const g=a.createLinearGradient(0,y+40,0,y+210)
     const hot=r()<.19
     g.addColorStop(0,hot?'#e6ad6f':'#738394');g.addColorStop(1,hot?'#754636':'#202e39')
     rect(x,y+41,192,170,g)
     for(let j=0;j<7;j++)rect(x+j*30,y+145+r()*38,26,29,'#14222f33')
     rect(x,y+41,192,20+r()*48,'#151f2a70')
     for(let j=1;j<=2;j++)rect(x+64*j,y+41,6,170,'#263442')
     rect(x,y+92,192,6,'#2a3743');rect(x-13,y+215,218,11,'#c3bcb3');rect(x-13,y+226,218,14,'#20182966')
    }
   }
  }
  const raw=a.getImageData(0,0,1024,1024)
  for(let i=0;i<raw.data.length;i+=4){const grain=(r()-.5)*(type===3?45:16);for(let j=0;j<3;j++)raw.data[i+j]+=grain}
  a.putImageData(raw,0,0)
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  if(type===3)tex.repeat.set(11,11)
  return new T.MeshStandardMaterial({map:tex})
 }
 const styles=[0,1,2,3].map(material)
 const road=new T.Mesh(new T.PlaneGeometry(72,72),styles[3]);road.rotation.x=-Math.PI/2;road.position.y=0;road.receiveShadow=true;world.add(road)
 for(let j=0;j<4;j++)for(let i=-2;i<=2;i++){
  const building=group(legacy);building.rotation.y=j*Math.PI/2
  const x=i*16,ht=12+3*((j+2*i+6)%4)
  const mat=styles[(j+i+3)%3].clone()
  mat.map=mat.map.clone();mat.map.repeat.set(1,(ht-3)/12);mat.map.needsUpdate=true
  const face=new T.Mesh(new T.PlaneGeometry(15.8,ht-3),mat);face.position.set(x,(ht+3)/2,-36.56);face.receiveShadow=true;building.add(face)
  part(building,x,ht,-36.55,16,.36,.6,0x5a5354)
  part(building,x,1.54,-36.45,15.8,3,.14,0x20303d)
  for(let k=-7;k<=7;k+=2)part(building,x+k,1.57,-36.27,.11,3.16,.23,0x999793)
  for(const side of [-1,1]){
   part(building,x+side*7.79,ht/2,-36.4,.31,ht,.47,0x877e75)
   part(building,x+side*.13,1.3,-36.2,.055,.59,.14,0xb8a584)
  }
  part(building,x,2.53,-36.24,15.7,.13,.18,0x8c827b)
  if(j!==0&&Math.abs(i)<2)tag(building,['','CITY CLINIC','EAST HALL','UNION MARKET'][j],x,3.96,-35.83,8,1.3)
 }
}
