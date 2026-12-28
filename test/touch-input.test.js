import test from 'node:test'
import assert from 'node:assert/strict'
import {createTouchInput} from '../src/touch-input.js'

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
  return {log,input:createTouchInput({move:record,fire:record,action:record})}
}

test('movement, sustained fire and a third finger action coexist, even outside the pad',()=>{
  const {input,log}=setup()
  const pad=pointer('pad'),fire=pointer('assist',2),roll=pointer('roll',3)
  assert.ok(input.down(pad))
  assert.ok(input.down(fire))
  assert.ok(fire.target.hasPointerCapture(2))
  assert.ok(fire.classes.has('held'))
  input.down(roll);input.update(roll);input.release(roll)
  input.update({...pad,clientX:360,clientY:-230})
  assert.deepEqual(log.slice(0,3),[{x:.5,z:0},true,'roll'])
  const {x,z}=log[3]
  assert.ok(x>0&&x===-z&&Math.abs(Math.hypot(x,z)-1)<1e-8)
  fire.target.releasePointerCapture(2)
  assert.ok(input.release({...fire,type:'lostpointercapture'}))
  assert.equal(input.release(fire),false)
  assert.equal(fire.classes.has('held'),false)
  input.update(pad)
  input.release({...pad,type:'pointercancel'})
  assert.deepEqual(log.slice(4),[false,{x:.5,z:0},null])
})

test('another finger cannot steal the pad or fire, reset releases both only once',()=>{
  const {input,log}=setup()
  const pad=pointer('pad'),fire=pointer('assist',2,'mouse')
  for(const e of [pad,fire]){
    input.down(e)
    const other={...e,pointerId:9}
    assert.ok(input.down(other))
    input.update(other);input.release(other)
    assert.ok(e.target.hasPointerCapture(e.pointerId))
  }
  input.reset();input.reset()
  assert.deepEqual(log,[{x:.5,z:0},true,null,false])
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

test('canvas, menu buttons and ordinary mouse clicks stay with their original handlers',()=>{
  const {input,log}=setup()
  for(const e of [pointer(null),pointer('bag'),pointer('map'),pointer('pause'),
    pointer('power',1,'mouse'),{...pointer('assist'),button:2}]){
    assert.equal(input.down(e),false)
    assert.equal(input.update(e),false)
    assert.equal(input.release(e),false)
    assert.equal(input.suppressClick(e),false)
  }
  assert.deepEqual(log,[])
})
