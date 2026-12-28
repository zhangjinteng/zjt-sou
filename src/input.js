const directions = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowDown','ArrowRight']
const overlay = id => id === 'map' || id === 'bag'

export function createControls(){
  const keys = new Set(), pressed = new Set()
  const input = {x:0,z:0,assist:false,fire:false,aim:undefined}

  function down(code,modal=''){
    if(!modal){
      // Keep the latest tap if two different directions both end before a tick.
      if(directions.includes(code))for(const key of directions)if(!keys.has(key))pressed.delete(key)
      keys.add(code)
      pressed.add(code)
    }else if(overlay(modal) && directions.includes(code)){
      // A tap wholly inside an overlay must not move the player on return.
      keys.add(code)
    }
  }
  function reset(from,to){
    if((from === '' && overlay(to)) || (overlay(from) && to === '')){
      for(const key of keys)if(!directions.includes(key))keys.delete(key)
    }else keys.clear()
    pressed.clear()
    Object.assign(input,{x:0,z:0,assist:false,fire:false,aim:undefined})
  }
  const held = (...codes) => +codes.some(code=>keys.has(code)||pressed.has(code))
  const physical = (...codes) => +codes.some(code=>keys.has(code))
  function move(stick,rolling=false){
    // Prefer the live direction over an earlier tap buffered in this frame.
    const axis = rolling && directions.some(code=>keys.has(code)) ? physical : held
    input.x=stick?stick.x:axis('KeyD','ArrowRight')-axis('KeyA','ArrowLeft')
    input.z=stick?stick.z:axis('KeyS','ArrowDown')-axis('KeyW','ArrowUp')
  }
  return {input,pressed,held,down,up:code=>keys.delete(code),reset,move}
}
