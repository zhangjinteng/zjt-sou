const instant = new Set(['power','roll','heal','reload','search'])

export function createTouchInput({action,move,fire}){
  const active = new Map()
  // Older browsers send a MouseEvent after the primary finger lifts.
  const tapped = new WeakSet()

  function down(e){
    if(e.button!==0)return false
    const pad=e.target.closest('#pad'),el=pad||e.target.closest('button[data-do]')
    if(!el)return false
    const key=pad?'move':el.dataset.do
    if(!pad&&key!=='assist'){
      if(!instant.has(key))return false
      if(e.pointerType!=='touch'){tapped.delete(el);return false}
      tapped.add(el)
    }
    // Another finger on the same control must not take over its capture.
    if(active.has(e.pointerId)||[...active.values()].some(a=>a.key===key))return true
    active.set(e.pointerId,{el,key})
    el.setPointerCapture(e.pointerId)
    el.classList.add('held')
    if(key==='move')update(e)
    else if(key==='assist')fire(true)
    else action(key) // Secondary touches don't reliably generate clicks.
    return true
  }

  function update(e){
    const a=active.get(e.pointerId)
    if(!a)return false
    if(a.key==='move'){
      const r=a.el.getBoundingClientRect()
      const x=2*(e.clientX-r.left)/r.width-1,z=2*(e.clientY-r.top)/r.height-1
      const length=Math.max(1,Math.hypot(x,z))
      move({x:x/length,z:z/length})
    }
    return true
  }

  function release({pointerId}){
    const a=active.get(pointerId)
    if(!a)return false
    active.delete(pointerId)
    a.el.classList.remove('held')
    if(a.el.hasPointerCapture(pointerId))a.el.releasePointerCapture(pointerId)
    if(a.key==='move')move(null)
    if(a.key==='assist')fire(false)
    return true
  }

  function suppressClick(e){
    if(e.pointerType?e.pointerType!=='touch':e.detail===0)return false
    const el=e.target.closest('button[data-do]')
    return !!el&&tapped.delete(el)
  }

  function reset(){
    for(const pointerId of active.keys())release({pointerId})
  }
  return {down,update,release,suppressClick,reset}
}
