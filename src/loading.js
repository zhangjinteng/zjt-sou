const nextFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve))

// The HTML bundle has already arrived. Weights describe completed startup
// stages, not bytes downloaded. Yield at each stage so the loader can paint.
export async function loadLobby({create,assemble,draw,report,frame=nextFrame}){
 report(35,'正在搭建潮汐前哨…')
 await frame()
 create()
 report(70,'正在整备队员…')
 await frame()
 assemble()
 report(85,'正在绘制大厅…')
 await frame()
 draw()
 await frame()
 report(100,'准备就绪')
}

export async function showLoading(create,assemble,draw){
 const splash=document.getElementById('boot')
 const track=document.getElementById('boot-track')
 const step=document.getElementById('boot-step')
 const value=document.getElementById('boot-value')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 function report(percent,label){
   step.textContent=label
   track.setAttribute('aria-valuenow',percent)
   value.textContent=percent+'%'
   track.firstElementChild.style.width=value.textContent
 }
 try{
   await loadLobby({create,assemble,draw,report})
   if(!reduced&&splash.animate){
     await splash.animate([{opacity:1},{opacity:0}],{delay:160,duration:180,fill:'forwards'}).finished.catch(()=>{})
   }
   splash.remove()
   document.getElementById('game').removeAttribute('inert')
   return true
 }catch(error){
   console.error(error)
   track.hidden=true
   value.textContent=''
   step.textContent='无法启动 3D 场景，请使用支持 WebGL 2 的浏览器并开启硬件加速。'
   const retry=document.getElementById('boot-retry')
   retry.hidden=false
   retry.onclick=()=>location.reload()
   return false
 }
}
