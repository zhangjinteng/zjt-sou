export const isFullscreen=doc=>!!(doc.fullscreenElement||doc.webkitFullscreenElement)

export async function toggleFullscreen(doc,message){
 const exit=isFullscreen(doc)
 const target=exit?doc:doc.documentElement
 const action=exit
   ? doc.exitFullscreen||doc.webkitExitFullscreen
   : target.requestFullscreen||target.webkitRequestFullscreen
 if(!action)return message('当前浏览器不支持网页全屏')
 try{
   await action.call(target)
 }catch{
   message(exit?'未能退出全屏，请使用系统返回键或 Esc':'未能进入全屏，请检查浏览器权限')
 }
}
