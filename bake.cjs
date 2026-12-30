// Run with playwright-core and Edge from the project root after changing campus geometry.
const fs=require('fs'),path=require('path'),{chromium}=require('playwright-core')
;(async()=>{
 const browser=await chromium.launch({channel:'msedge',args:['--enable-unsafe-swiftshader']})
 try{
 const page=await browser.newPage()
 await page.goto(require('url').pathToFileURL(path.resolve('web/index.html')).href)
 const data=await page.evaluate(async()=>{
  campusStart()
  const maps={}
  const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true})
  // Red/green store tangent slopes, blue stores microsurface roughness.
  for(const [key,strength,rough] of [['paint',.26,.86],['stone',.54,.74],['paving',.65,.8],['marble',.12,.33],['wood',.23,.57]]){
   const im=new Image();im.src=campusPhotos[key];await im.decode()
   const w=canvas.width=384,h=canvas.height=Math.round(384*im.height/im.width)
   ctx.drawImage(im,0,0,w,h)
   const pixels=ctx.getImageData(0,0,w,h),a=pixels.data
   const l=Float32Array.from({length:w*h},(_,i)=>(a[i*4]*.25+a[i*4+1]*.65+a[i*4+2]*.1)/255)
   for(let i=0;i<l.length;i++){
    const x=i%w,dx=l[x?i-1:i]-l[x===w-1?i:i+1],dy=l[i+w<l.length?i+w:i]-l[i>=w?i-w:i]
    a[i*4]=128+dx*strength*240;a[i*4+1]=128+dy*strength*240
    a[i*4+2]=255*Math.min(.99,rough+.24*(.5-l[i])+.25*Math.hypot(dx,dy))
   }
   ctx.putImageData(pixels,0,0);maps[key]=canvas.toDataURL('image/webp',.94)
  }
  // Project static geometry onto a horizontal probe grid, then trace diffuse
  // transport between wall patches. Store one RGB irradiance tile per floor.
  const N=96,cols=6
  if(halls.length>6||halls.some(b=>b.floors>5))throw Error("Expand the light atlas for this layout")
  canvas.width=N*cols;canvas.height=N*6
  function bake(tile,span,origin,boxes,lamps){
   const grid=new Int32Array(N*N).fill(-1),step=span/N
   const cell=v=>Math.max(0,Math.min(N-1,Math.floor(v/step)))
   for(const [x,z,w,d,color] of boxes){
    for(let y=cell(z-d/2-origin);y<=cell(z+d/2-origin);y++)
     for(let u=cell(x-w/2+span/2);u<=cell(x+w/2+span/2);u++)grid[y*N+u]=color
   }
   const rays=48,reflectance=new Uint8Array(N*N*rays*3),links=new Int32Array(N*N*rays).fill(-1)
   const direct=new Float32Array(N*N*3)
   for(let i=0;i<grid.length;i++){
    if(grid[i]>=0)continue
    const x=i%N+.5,y=Math.floor(i/N)+.5
    let sky=0
    for(let k=0;k<rays;k++){
     const angle=(k+.5)*Math.PI*2/rays,dx=Math.cos(angle),dy=Math.sin(angle)
     let prev=i
     for(let u=x,v=y;;u+=dx*.82,v+=dy*.82){
      if(u<0||v<0||u>=N||v>=N){sky++;break}
      const j=Math.floor(v)*N+Math.floor(u)
      if(grid[j]>=0){const hit=i*rays+k
       links[hit]=prev
       for(let c=0;c<3;c++)reflectance[hit*3+c]=(grid[j]>>((2-c)*8))&255
       break}
      prev=j
     }
    }
    let warm=0
    for(const [lx,lz] of lamps){
     const dx=(lx+span/2)/step-x,dy=(lz-origin)/step-y,len=Math.hypot(dx,dy)
     if(len*step>6)continue
     let visible=true
     for(let a=1;a<len;a++)if(grid[Math.floor(y+dy*a/len)*N+Math.floor(x+dx*a/len)]>=0){visible=false;break}
     if(visible)warm+=.43/(1+(len*step)**2*.37)
    }
    for(let c=0;c<3;c++)direct[i*3+c]=sky/rays*[.78,.9,1][c]+warm*[1,.84,.63][c]+(tile===0?.36:.035)
   }
   let light=direct
   for(let pass=0;pass<3;pass++){
    const next=direct.slice()
    for(let i=0;i<grid.length;i++)if(grid[i]<0){
     for(let k=0;k<rays;k++){
      const j=links[i*rays+k];if(j<0)continue
      for(let c=0;c<3;c++)next[i*3+c]+=light[j*3+c]*.63*reflectance[(i*rays+k)*3+c]/(255*rays)
     }
    }
    light=next
   }
   const out=ctx.createImageData(N,N)
   for(let i=0;i<grid.length;i++){
    for(let c=0;c<3;c++){
     let sum=0,n=0
     for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
      const j=i+y*N+x
      if(grid[j]===-1&&Math.abs(j%N-i%N)<=2){sum+=light[j*3+c];n++}
     }
     out.data[i*4+c]=Math.round(170*sum/Math.max(n,1))
    }
    out.data[i*4+3]=255
   }
   ctx.putImageData(out,tile%cols*N,Math.floor(tile/cols)*N)
  }
  const exterior=[],matrix=new T.Matrix4(),bounds=new T.Box3()
  world.updateMatrixWorld(true)
  for(const mesh of world.children.filter(o=>o.isInstancedMesh&&o.geometry===cube)){
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,matrix)
    bounds.setFromCenterAndSize(new T.Vector3(),new T.Vector3(1,1,1)).applyMatrix4(matrix)
    if(bounds.min.y>1.4||bounds.max.y<1.4)continue
    const c=bounds.getCenter(new T.Vector3()),v=bounds.getSize(new T.Vector3())
    if(Math.abs(c.x)<49&&Math.abs(c.z)<49)exterior.push([c.x,c.z,v.x,v.z,mesh.material.color.getHex()])
   }
  }
  bake(0,100,-50,exterior,[])
  for(const b of halls)for(let f=0;f<b.floors;f++){
   const boxes=[],lamps=[]
   const y=f*storey
   for(const m of b.root.children){
    if(m.isMesh&&m.material.color?.getHex()===0xfff9e8&&Math.abs(m.position.y-y-3.11)<.1)lamps.push([m.position.x,-m.position.z])
    if(!m.isInstancedMesh)continue
    for(let j=0;j<m.count;j++){
     m.getMatrixAt(j,matrix);const e=matrix.elements
     if(Math.abs(e[13]-y-1.4)<=e[5]/2)boxes.push([e[12],-e[14],e[0],e[10],new T.Color().fromArray(m.instanceColor.array,j*3).getHex()])
    }
   }
   bake(b.id*5+f,22,-3,boxes,lamps)
  }
  maps.bounce=canvas.toDataURL()
  return maps
 })
 fs.writeFileSync('web/material-data.js','const materialData='+JSON.stringify(data)+'\n')
 console.log(Object.entries(data).map(([k,v])=>[k,v.length]))
 }finally{await browser.close()}
})()
