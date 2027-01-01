const {chromium}=require('playwright-core')
const url=process.env.GAME_URL||'https://campus-siege.vercel.app/'
;(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge',args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling','--disable-renderer-backgrounding']})
try{
for(const mobileHost of [false,true]){
console.log('mobileHost',mobileHost)
const d=await b.newPage({viewport:{width:960,height:540}}),m=await b.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true})
const both=[d,m], [h,g]=mobileHost?[m,d]:both
const act=(p,id)=>p===m?p.tap('#'+id):p.click('#'+id)
const all=fn=>Promise.all(both.map(fn))
try{
await all(async p=>{
 p.setDefaultTimeout(45000)
 p.on('pageerror',e=>console.log('error',e.message))
 p.on('console',msg=>{if(msg.type()==='error')console.log(msg.text().slice(0,100))})
 await p.goto(url)
 await act(p,'start')
 await p.fill('#name',p===d?'Laptop':'Phone')
})
await act(h,'create')
await h.waitForFunction(()=>phase==='lobby')
await act(g,'join')
await g.fill('#pin',await h.innerText('#code'))
await act(g,'connect')
await all(p=>p.waitForFunction(()=>phase==='lobby'&&members[1]))
console.log('joined')
await act(h,'launch')
await all(p=>p.waitForFunction(()=>!$('lecture').hidden&&$('lecture').currentTime>.15&&match.intro>39))
await act(h,'skip')
await all(p=>p.waitForFunction(()=>$('lecture').currentTime>=9.9&&match.intro<=39&&match.intro>12))
await act(h,'skip')
await all(p=>p.waitForFunction(()=>$('lecture').hidden&&match.intro>0&&match.intro<=12))
await act(h,'skip')
await all(p=>p.waitForFunction(()=>phase==='arena'&&match.heroes.length===2&&!match.intro))
await d.bringToFront()
await act(d,'deployReady')
await all(p=>p.waitForFunction(()=>match.heroes.some(h=>h.ready)))
await m.waitForTimeout(750)
await all(p=>p.evaluate(()=>{if(match.left!==300||match.foes.length)throw Error('Premature start')}))
await act(m,'deployReady')
await all(p=>p.waitForFunction(()=>match.left<300&&!match.waiting))
console.log('playing')
 // Drop signaling only. The active data channel should keep working.
 await h.evaluate(()=>peer.disconnect())
 await h.waitForFunction(()=>peer?.open&&phase==='arena'&&clients.size===1)
 console.log('signaling restored')
await d.bringToFront()
await d.mouse.click(430,260)
await d.keyboard.down('w');await d.keyboard.down('Space')
await m.waitForFunction(()=>match.heroes.some(x=>x.name==='Laptop'&&x.shots>0&&x.z< -3.7))
await d.keyboard.up('w');await d.keyboard.up('Space')
console.log('laptop synced')
await m.bringToFront()
const c=await m.context().newCDPSession(m)
const a={id:1,x:55,y:265},f={id:2,x:780,y:288}
for(const pts of [[a],[a,f]])await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:pts})
await d.waitForFunction(()=>match.heroes.some(x=>x.name==='Phone'&&x.shots>0&&x.z< -3.7))
await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
console.log('phone synced')
await g.waitForFunction(()=>match.left<294&&link.open)
console.log('ok')
}catch(e){process.exitCode=1;console.log(e.message,await all(p=>p.evaluate(()=>[phase,$('message').textContent,seat,peer?.disconnected,link?.open,match?.heroes?.map(x=>[x.name,x.z,x.shots])])))}
finally{await all(p=>p.context().close())}
}
}finally{await b.close()}
})()
