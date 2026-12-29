import test from 'node:test'
import assert from 'node:assert/strict'
import {createControls} from '../src/input.js'

function direction(c,roll=false){
  c.move(null,roll)
  return [c.input.x,c.input.z]
}

for(const panel of ['map','bag']){
  test(panel+' retains held movement but never resumes firing',()=>{
    const c=createControls()
    c.down('KeyW');c.down('KeyD');c.down('KeyF')
    c.input.fire=true;c.input.single=true
    c.reset('',panel)
    c.down('KeyF',panel)
    c.reset(panel,'')
    assert.deepEqual(direction(c),[1,-1])
    assert.equal(c.input.fire,false)
    assert.equal(c.input.single,false)
    assert.equal(c.held('KeyF','fire'),0)
    c.up('KeyW');c.up('KeyD')
    assert.deepEqual(direction(c),[0,0])
  })

  test(panel+' tracks changes and releases without replaying taps',()=>{
    const c=createControls()
    c.down('KeyW')
    c.reset('',panel)
    c.up('KeyW')
    c.down('KeyS',panel);c.up('KeyS')
    c.down('ArrowLeft',panel)
    c.reset(panel,'')
    assert.deepEqual(direction(c),[-1,0])
    c.up('ArrowLeft')
    assert.deepEqual(direction(c),[0,0])
  })
}

test('keyboard input never triggers or buffers a shot',()=>{
  const c=createControls()
  for(const k of ['KeyF','Enter','Space','fire']){
    c.down(k)
    assert.equal(c.held(k),0)
    assert.equal(c.input.fire,false)
    assert.equal(c.input.single,false)
  }
})

test('pause and focus loss clear all live and buffered input',()=>{
  const c=createControls()
  c.down('KeyW');c.down('KeyF')
  c.reset('','pause');c.down('KeyD','pause');c.reset('pause','')
  assert.deepEqual(direction(c),[0,0])
  assert.equal(c.held('KeyF'),0)
  c.down('KeyA');c.reset('','map')
  c.down('KeyD','map');c.up('KeyA')
  c.reset()
  c.reset('map','')
  assert.deepEqual(direction(c),[0,0])
})

test('a roll uses live directions instead of an earlier tap in the same frame',()=>{
  const c=createControls()
  c.down('KeyW');c.up('KeyW');c.down('KeyD')
  assert.deepEqual(direction(c,true),[1,0])
  c.down('ArrowDown')
  assert.deepEqual(direction(c,true),[1,1])
  c.down('KeyA')
  assert.deepEqual(direction(c,true),[0,1])
})

test('a short tap still supplies one movement frame and a roll direction',()=>{
  const c=createControls()
  c.down('KeyW');c.up('KeyW')
  assert.deepEqual(direction(c),[0,-1])
  assert.deepEqual(direction(c,true),[0,-1])
  c.pressed.clear()
  assert.deepEqual(direction(c),[0,0])
})

test('two completed taps in one frame roll in the last direction',()=>{
  const c=createControls()
  c.down('KeyW');c.up('KeyW')
  c.down('KeyD');c.up('KeyD')
  assert.deepEqual(direction(c,true),[1,0])
})
