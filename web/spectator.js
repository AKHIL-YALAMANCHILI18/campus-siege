const watch={id:null,active:false}
function switchView(step){
 if(!watch.active||!engaged())return
 const alive=match.heroes.filter(h=>h.hp>0)
 if(alive.length<2)return
 const i=alive.findIndex(h=>h.i===watch.id)
 watch.id=alive[(i+step+alive.length)%alive.length].i
}
$('watchPrev').onclick=()=>switchView(-1)
$('watchNext').onclick=()=>switchView(1)
addEventListener('keydown',e=>{
 if(!watch.active||!engaged()||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return
 const step=({q:-1,e:1,arrowleft:-1,arrowright:1})[e.key.toLowerCase()]
 if(step){e.preventDefault();switchView(step)}
})
function selectView(room,me){
 const active=!room&&!match.intro&&!match.outro&&me&&!me.hp&&!fallingView()
 const alive=active?match.heroes.filter(h=>h.hp>0):[]
 const target=alive.find(h=>h.i===watch.id)||alive[0]
 if(!target){
  if(watch.active){
   $('arena').classList.remove('watching')
   $('watchBar').hidden=true
   watch.active=false;watch.id=null
  }
  return me
 }
 if(!watch.active){
  watch.active=true
  unlock()
  $('arena').classList.add('watching')
  $('watchBar').hidden=false
  $('cross').style.visibility=''
 }
 if(watch.id!==target.i){
  impactView.seq=target.impact?.seq||0
  impactView.hit=null
 }
 watch.id=target.i
 const title='SPECTATING  '+(alive.indexOf(target)+1)+' / '+alive.length
 if($('watchCount').textContent!==title)$('watchCount').textContent=title
 if($('watchName').textContent!==target.name)$('watchName').textContent=target.name
 $('watchPrev').disabled=$('watchNext').disabled=alive.length<2
 return target
}

