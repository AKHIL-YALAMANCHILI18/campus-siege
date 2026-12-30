(() => {
 const phone = matchMedia('(pointer:coarse)')
 const root = document.documentElement
 const button = $('expand')
 let pending = false
 function update(){
  button.hidden = !phone.matches || !!document.fullscreenElement || !root.requestFullscreen

 }
 async function enter(){
  if(!phone.matches || pending) return
  pending = true
  try {
   if(!document.fullscreenElement && root.requestFullscreen)
    await root.requestFullscreen({navigationUI:'hide'})
   await screen.orientation?.lock?.('landscape')
  } catch {
   // Some devices only support manual rotation or standalone mode.
  } finally {
   pending = false
   update()
  }
 }
 for(const id of ['start','expand','launch','connect','create','solo'])
  $(id).addEventListener('click', enter, true)
 document.addEventListener('fullscreenchange',update)
 phone.addEventListener('change',update)
 update()
})()
