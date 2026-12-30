const ctx=$('sky').getContext('2d')
function scene(){if($("sky").hidden)return
 const h=300,w=Math.round(innerWidth/innerHeight*h),c=ctx
 if(c.canvas.width!==w){c.canvas.width=w;c.canvas.height=h}
 const t=performance.now()/1000
 let seed=21
 function rand(n){seed=seed*16807%2147483647;return Math.floor(seed/2147483647*n)}
 function r(x,y,a,b,color){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))}
 const g=c.createLinearGradient(0,0,0,230)
 ;['#24203b','#8c3752','#ff6943','#ffae5c','#381f37'].forEach((v,i)=>g.addColorStop(i/4,v))
 r(0,0,w,h,g)
 const sun=w*.755
 for(let i=-46;i<=46;i++){
  const d=Math.sqrt(46**2-i*i)
  if(i<19||i%6)r(sun-d,99+i,d*2,1,'#ffdd83')
 }
 for(let i=0;i<90;i++)r((rand(w+90)+t*2)%(w+90)-90,rand(145),rand(95),1+rand(4),'#6a234133')
 for(let layer=0;layer<3;layer++){
  for(let x=-10;x<w;){
   let a=10+rand(26),y=118+layer*23+rand(65),ink=['#a84948','#652d42','#301e35'][layer]
   r(x,y,a,260-y,ink);r(x+4,y-5,a/2,6,ink);r(x+6,y-rand(26),1,30,ink)
   for(let j=3;j<a-3;j+=5)for(let k=y+4;k<222;k+=7)if(rand(6)<2)r(x+j,k,2,3,'#ff955567')
   x+=a+rand(5)
  }
 }
 const dark='#151221'
 // Rescue helicopter
 c.save();c.translate(sun+Math.sin(t*.3)*10,84+Math.sin(t*2)*2);c.rotate(-.09)
 r(-16,-4,28,9,dark);r(-13,-7,22,14,dark);r(-19,-1,5,5,dark)
 r(-9,-10,14,4,dark);r(-3,-13,2,5,dark)
 const blade=22+Math.cos(t*26)*12;r(-blade,-14,blade*2,1,dark)
 r(9,-3,30,3,dark);r(34,-9,4,9,dark);r(31,-6,10,1,dark)
 r(-13,-4,6,4,'#faad5d');r(-5,-4,4,4,'#cf6749')
 r(-10,6,2,4,dark);r(6,6,2,4,dark);r(-15,10,27,1,dark)
 if(Math.sin(t*5)>0)r(37,-10,2,2,'#fff5cb')
 c.restore()
 r(0,225,w,80,dark)
 for(let i=0;i<200;i++)r(rand(w),227+rand(72),rand(22),1,'#2c1b2a')
 for(let x=6;x<w;x+=88){
  r(x,145,3,83,dark);r(x-6,151,16,2,dark)
  for(let q=0;q<88;q++)r(x+q,147+Math.sin(q/88*Math.PI)*11,1,1,dark)
 }
 function figure(x,y,size,z,n){
  c.save();c.translate(Math.round(x),Math.round(y));c.scale(size,size)
  const bob=Math.round(Math.sin(t*4+n)),coat=z?'#271829':'#43616a'
  r(-4,-12,3,12,dark);r(2,-12,3,11+bob,dark)
  r(-5,-22+bob,10,13,dark);r(-4,-21+bob,8,10,coat)
  r(-4,-30+bob,9,9,dark);r(-3,-28+bob,7,6,z?'#573343':'#bc7961')
  if(z){r(-4,-26+bob,3,1,'#ff5236');r(-13,-20+bob,12,3,dark);r(-14,-20+bob,3,3,'#905046')}
  else{r(-5,-31+bob,10,4,coat);r(-5,-28+bob,12,2,dark);r(0,-20+bob,16,3,dark);r(5,-18+bob,3,5,dark);r(-5,-17,3,3,'#ec965e')}
  c.restore()
 }
 if(running){
  const y=innerWidth<650?131:148
  r(0,y,w,8,dark)
  for(const p of alive())figure(w*(.07+.085*p.i),y,1,false,p.i)
  for(let x=w*.41;x<w*.48;x+=4)r(x,y-wall*.19,3,wall*.19,'#764038')
  for(let i=0;i<Math.min(14,horde.length);i++)figure(w*(.56+i*.034)+Math.sin(t+i)*4,y,horde[i].d>5?1.55:1,true,i)
  if(flash>Date.now())r(w*.32,y-18,w*.3,2,'#fff2a8')
  if(blackout)r(0,0,w,h,'#02011299')
 }else{
  for(let i=0;i<18;i++)figure(w*.46+rand(w*.6),233+rand(26),1+rand(2),true,i)
  figure(w*.67,302,3.6,false,0)
  for(let x=0;x<w;x+=5)r(x,291-rand(12),6,27,'#0e0c15')
 }
 for(let i=0;i<70;i++)r((rand(w)+t*4)%w,285-(rand(225)+t*(6+i%7))%225,1,2,'#ffae64')
}
scene();setInterval(scene,50)
