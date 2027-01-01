// Each browser plays its own mix from synchronized game state.
const gameAudio=(()=>{
 const clips={}, voices=new Set(), previous=new Map()
 let arrivalSound,lectureSound,ctx,master,music,fx,echo,theme,flyby,mode='',nextGrowl=0,landing=false
 const prefs={music:23,fx:76,mute:false}
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('campus.audio.v1')||'{}'))}catch{}
 const sources=location.protocol==='file:'?new Promise((ok,fail)=>{
  const script=document.createElement('script');script.src='../local-audio.js'
  script.onload=ok;script.onerror=fail;document.head.append(script)
 }):Promise.resolve()
 async function decode(n){
  await sources
  const bytes=window.localClips?Uint8Array.from(atob(localClips[n]),c=>c.charCodeAt(0)).buffer:await fetch('audio/'+n+'.mp3').then(r=>r.arrayBuffer())
  clips[n]=await ctx.decodeAudioData(bytes)
 }
 function volume(){
  $('sound').textContent=prefs.mute?'Muted':'Audio'
  $('mute').textContent=prefs.mute?'Unmute':'Mute all'
  for(const k of ['music','fx']){
   $(k+'Level').value=prefs[k];$(k+'Value').textContent=prefs[k]+'%'
  }
  if(ctx){
   const set=(node,v)=>node.gain.setTargetAtTime(v,ctx.currentTime,.025)
   set(master,prefs.mute||document.hidden?0:.85)
   set(fx,prefs.fx/100);set(music,prefs.music/100*(mode==='arena'?.48:.72))
  }
  try{localStorage.setItem('campus.audio.v1',JSON.stringify(prefs))}catch{}
 }
 function activate(){
  if(!ctx){
   ctx=new AudioContext()
   const limiter=ctx.createDynamicsCompressor()
   limiter.threshold.value=-9;limiter.ratio.value=6;limiter.attack.value=.003
   limiter.connect(ctx.destination)
   master=ctx.createGain();master.connect(limiter)
   echo=ctx.createDelay(.5);echo.delayTime.value=.095
   const damp=ctx.createBiquadFilter(),reflection=ctx.createGain()
   damp.frequency.value=2700;reflection.gain.value=.24
   echo.connect(damp).connect(reflection);reflection.connect(echo)
   fx=ctx.createGain();reflection.connect(fx);music=ctx.createGain();fx.connect(master);music.connect(master);volume()
   decode("arrival").catch(()=>{})
   decode("class").catch(()=>{})
   Promise.all(['shot','rotor','reload','growl','score'].map(decode)).then(startTheme).catch(()=>{$('audioInfo').textContent='Some sounds could not load.'})
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{})
 }
 function play(n,gain,pan=0,rate=1,offset=0,loop=false){
  if(!ctx||!clips[n]||offset>=clips[n].duration)return
  const source=ctx.createBufferSource(),amp=ctx.createGain(),stereo=ctx.createStereoPanner()
  source.buffer=clips[n];source.playbackRate.value=rate;source.loop=loop
  amp.gain.value=gain;stereo.pan.value=Math.max(-1,Math.min(1,pan))
  source.connect(amp).connect(stereo).connect(n==='score'?music:fx)
  if(n==='shot')stereo.connect(echo)
  const voice={source,amp,n}
  voices.add(voice);source.onended=()=>{voices.delete(voice);source.disconnect();amp.disconnect();stereo.disconnect()}
  source.start(0,offset)
  return voice
 }
 function fade(v){
  if(!v||!voices.has(v))return
  v.amp.gain.setTargetAtTime(0,ctx.currentTime,.04);v.source.stop(ctx.currentTime+.22)
 }
 function startTheme(){
  if(!theme&&mode&&mode!=='intro')theme=play('score',1,0,1,0,true)
 }
 function screen(id){
  mode=id;previous.clear();nextGrowl=0;landing=false
  for(const v of voices)if(v!==theme)fade(v)
  arrivalSound=null;lectureSound=null;flyby=null
  if(id==='intro'){fade(theme);theme=null}else startTheme()
  volume()
 }
 function spatial(p,listener){
  const x=p.x-listener.x,z=p.z-listener.z,d=Math.hypot(x,z)
  return {d,pan:(x*Math.cos(yaw)-z*Math.sin(yaw))/Math.max(1,d)}
 }
 function update(){
  if(mode!=='arena')return
  if(!ctx)return
  if(match.intro>39){
   if(!arrivalSound)arrivalSound=play('arrival',.95,0,1,49-match.intro)
   return
  }
  if(arrivalSound){fade(arrivalSound);arrivalSound=null}
  if(match.intro>12){
   if(!lectureSound)lectureSound=play('class',.95,0,1,39-match.intro)
   // Carry the recorded rotor into the live loop without a volume jump.
   if(match.intro<13&&!flyby){
    flyby=play('rotor',0,0,1,0,true)
    if(flyby){
     flyby.amp.gain.setValueAtTime(0,ctx.currentTime)
     flyby.amp.gain.linearRampToValueAtTime(2.5,ctx.currentTime+match.intro-12+.18)
    }
   }
   return
  }
  if(lectureSound){fade(lectureSound);lectureSound=null}
  if(match.intro>0){
   if(!flyby)flyby=play('rotor',2.5,0,1,12-match.intro, true)
   return
  }
  if(flyby&&match.left<296){fade(flyby);flyby=null}
  const me=match.heroes.find(p=>p.i===seat&&p.hp)||match.heroes.find(p=>p.hp)||match.heroes[0]
  if(match.left<12&&!landing){landing=true;play('rotor',1.25,0,1,0,true)}
  for(const p of match.heroes){
   const last=previous.get(p.i)||{},loc=spatial(p,me),local=p===me
   if((p.shots||0)>(last.shots||0))play('shot',local?.94:.53/(1+loc.d*.13),loc.pan,.955+Math.random()*.09)
   if(p.reload>0&&!last.reload)play('reload',local?1.12:.36/(1+loc.d*.15),loc.pan)
   previous.set(p.i,{shots:p.shots,reload:p.reload})
  }
  if(ctx.currentTime>=nextGrowl&&match.foes.length){
   const nearest=match.foes.reduce((a,b)=>distance(a,me)<distance(b,me)?a:b)
   const {pan,d}=spatial(nearest,me)
   if(d<19){
    play('growl',.52+1.65*(1-d/19)**2,pan,nearest.boss?.73:.88+Math.random()*.28)
    nextGrowl=ctx.currentTime+2.4+d*.14+Math.random()
   }
  }
 }
 addEventListener('pointerdown',activate,{capture:true})
 addEventListener('keydown',e=>{
  activate()
  if(!e.repeat&&e.key.toLowerCase()==='m'&&e.target.tagName!=='INPUT')$('mute').click()
 },true)
 document.addEventListener('visibilitychange',volume)
 $('sound').onclick=()=>{$('mixer').showModal();keys={};firing=zoom=false}
 $('mute').onclick=()=>{prefs.mute=!prefs.mute;volume()}
 $('doneAudio').onclick=()=>$('mixer').close()
 for(const k of ['music','fx'])$(k+'Level').oninput=e=>{prefs[k]=Number(e.target.value);volume()}
 volume()
 return {update,screen,play,ready:()=>Object.keys(clips),active:()=>Array.from(voices,v=>v.n)}
})()
