import test from 'node:test'
import assert from 'node:assert/strict'
import {createTouchInput} from '../src/touch-input.js'
import {Raid,fresh} from '../src/game.js'

function pointer(key,pointerId=1,pointerType='touch'){
  const ids=new Set(),classes=new Set()
  const target={
    dataset:{do:key},
    closest:selector=>selector===(key==='pad'?'#pad':key?'button[data-do]':'')?target:null,
    getBoundingClientRect:()=>({left:10,top:20,width:100,height:100}),
    setPointerCapture:id=>ids.add(id),
    hasPointerCapture:id=>ids.has(id),
    releasePointerCapture:id=>ids.delete(id),
    classList:{add:name=>classes.add(name),remove:name=>classes.delete(name)}
  }
  return {target,pointerId,pointerType,button:0,clientX:85,clientY:70,classes}
}

function setup(){
  const log=[],record=value=>log.push(value)
  const input=createTouchInput({move:record,action:record})
  const read=()=>{const frame={};input.readFire(frame);return frame}
  return {log,input,read}
}

test('movement, sustained fire and a third finger action coexist, even outside the pad',()=>{
  const {input,log,read}=setup()
  const pad=pointer('pad'),fire=pointer('fire',2),roll=pointer('roll',3)
  assert.ok(input.down(pad))
  assert.ok(input.down(fire))
  assert.ok(fire.target.hasPointerCapture(2))
  assert.ok(fire.classes.has('held'))
  assert.deepEqual(read(),{fire:true,single:true})
  input.down(roll);input.update(roll);input.release(roll)
  input.update({...pad,clientX:360,clientY:-230})
  assert.deepEqual(read(),{fire:true,single:false})
  assert.deepEqual(log.slice(0,2),[{x:.5,z:0},'roll'])
  const {x,z}=log[2]
  assert.ok(x>0&&x===-z&&Math.abs(Math.hypot(x,z)-1)<1e-8)
  fire.target.releasePointerCapture(2)
  assert.ok(input.release({...fire,type:'lostpointercapture'}))
  assert.equal(input.release(fire),false)
  assert.equal(fire.classes.has('held'),false)
  input.update(pad)
  input.release({...pad,type:'pointercancel'})
  assert.deepEqual(read(),{fire:false,single:false})
  assert.deepEqual(log.slice(3),[{x:.5,z:0},null])
})

test('another finger cannot steal the pad or fire, reset releases both only once',()=>{
  const {input,log,read}=setup()
  const pad=pointer('pad'),fire=pointer('fire',2,'mouse')
  for(const e of [pad,fire]){
    input.down(e)
    const other={...e,pointerId:9}
    assert.ok(input.down(other))
    input.update(other);input.release(other)
    assert.ok(e.target.hasPointerCapture(e.pointerId))
  }
  assert.ok(read().fire)
  input.reset();input.reset()
  assert.equal(read().fire,false)
  assert.deepEqual(log,[{x:.5,z:0},null])
  for(const e of [pad,fire]){
    assert.equal(e.classes.size,0)
    assert.equal(e.target.hasPointerCapture(e.pointerId),false)
    assert.equal(input.update(e),false)
  }
})

test('touch actions trigger on press without a click, filtering only the matching generated click',()=>{
  const {input,log}=setup()
  const keys=['roll','reload','heal','power','search']
  for(const key of keys){
    const e=pointer(key,2)
    assert.ok(input.down(e))
    input.update(e);input.release(e)
    assert.equal(input.suppressClick(pointer(key)),false)
    assert.equal(input.suppressClick({...e,pointerType:'',detail:0}),false)
    assert.equal(input.suppressClick({...e,pointerType:'mouse',detail:1}),false)
    assert.ok(input.suppressClick({...e,detail:1}))
    assert.equal(input.suppressClick(e),false)
  }
  assert.deepEqual(log,keys)
  const e=pointer('roll')
  input.down(e);input.release(e)
  assert.ok(input.suppressClick({target:e.target,detail:1}))
})

test('canvas, menu buttons and dragging onto fire cannot start a shot',()=>{
  const {input,log,read}=setup()
  for(const e of [pointer(null),pointer(null,1,'mouse'),pointer('bag'),pointer('map'),pointer('pause'),
    pointer('power',1,'mouse'),{...pointer('fire'),button:2}]){
    assert.equal(input.down(e),false)
    assert.equal(input.update(pointer('fire')),false)
    assert.equal(input.release(e),false)
    assert.equal(input.suppressClick(e),false)
    assert.equal(read().fire,false)
  }
  assert.deepEqual(log,[])
})

for(const type of ['mouse','touch','pen']){
  test(type+' tap fires once at 10 FPS, holding repeats and releasing stops',()=>{
    const {input,read}=setup(),e=pointer('fire',1,type)
    const r=new Raid(fresh(),[],44)
    r.enemies.length=0
    r.activate() // Even the boosted SMG must not double-fire on a tap.
    const frame=()=>r.step(.1,read())
    const up=()=>input.release({...e,type:'pointerup'})
    input.down(e);up()
    input.release({...e,type:'lostpointercapture'})
    frame();frame()
    assert.equal(r.p.ammo,r.gun.mag-1)
    input.down(e);frame()
    assert.equal(r.p.ammo,r.gun.mag-2)
    frame();frame()
    const left=r.p.ammo
    assert.ok(left<r.gun.mag-2)
    up();frame();frame()
    assert.equal(r.p.ammo,left)
  })
}

test('releasing the primary mouse button stops firing while another button is held',()=>{
  const {input,read}=setup(),e=pointer('fire',1,'mouse')
  input.down(e)
  input.update({...e,type:'pointermove',buttons:3})
  assert.ok(read().fire)
  input.update({...e,type:'pointermove',buttons:2})
  assert.equal(read().fire,false)
  assert.equal(e.target.hasPointerCapture(1),false)
})

test('cancel, lost capture and overlay resets discard pending taps before the next frame',()=>{
  const {input,read}=setup(),e=pointer('fire')
  for(const type of ['pointercancel','lostpointercapture']){
    input.down(e);input.release({...e,type})
    assert.equal(read().fire,false)
  }
  input.down(e);input.release({...e,type:'pointerup'});input.reset()
  assert.equal(read().fire,false)
  input.down(e);input.reset()
  assert.equal(read().fire,false)
})
