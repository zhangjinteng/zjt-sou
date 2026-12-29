import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3, Vector3} from 'three'
import {heroes, guns} from '../src/game.js'
import {createOperator} from '../src/operators.js'

function meshes(root){
  const parts=[]
  root.traverse(node=>{if(node.isMesh)parts.push(node)})
  return parts
}

test('lobby heroes and all field operators have finite, indexed geometry',()=>{
  const squad=heroes.map(({kind},i)=>[kind,i%guns.length])
  const enemies=[['bot',0],['sentry',0],['boss',2]]
  for(const lobby of [true,false]){
    for(const [kind,gun] of lobby?squad:[...squad,...enemies]){
      const {root,animate}=createOperator(kind,gun,lobby)
      animate(.25,{move:1,shoot:.5})
      root.updateMatrixWorld()
      const parts=meshes(root)
      assert.ok(parts.length,kind)
      for(const {geometry,matrixWorld} of parts){
        const {attributes,index}=geometry
        const count=attributes.position.count
        assert.ok(matrixWorld.elements.every(Number.isFinite),kind)
        for(const name of ['position','normal','color']){
          assert.equal(attributes[name].count,count,kind)
          assert.ok(attributes[name].array.every(Number.isFinite),kind+' '+name)
        }
        assert.ok(index.count>0&&index.count%3===0,kind)
        assert.ok(index.array.every(i=>i<count),kind)
      }
    }
  }
})

test('live operators share rendering resources but animate independently',()=>{
  const a=createOperator('bot'),b=createOperator('bot')
  const other=meshes(b.root)
  for(const [i,part] of meshes(a.root).entries()){
    assert.notEqual(part,other[i])
    assert.equal(part.geometry,other[i].geometry)
    assert.equal(part.material,other[i].material)
  }
  const idle=b.muzzle.getWorldPosition(new Vector3())
  const start=a.muzzle.getWorldPosition(new Vector3())
  a.animate(.5,{move:1,reload:.5})
  assert.ok(a.muzzle.getWorldPosition(new Vector3()).distanceTo(start)>.05)
  assert.deepEqual(b.muzzle.getWorldPosition(new Vector3()),idle)
})

test('changing weapons reuses the crew body without changing another instance',()=>{
  for(const lobby of [true,false]){
    const {root}=createOperator('fox',0,lobby)
    const head=meshes(root.getObjectByName('head'))[0].geometry
    const weapon=meshes(root.getObjectByName('weapon'))[0].geometry
    const next=createOperator('fox',1,lobby)
    assert.equal(meshes(next.root.getObjectByName('head'))[0].geometry,head)
    assert.notEqual(meshes(next.root.getObjectByName('weapon'))[0].geometry,weapon)
    assert.equal(meshes(root.getObjectByName('weapon'))[0].geometry,weapon)
  }
})

test('the sentry has a distinct guard helmet and faces forward on alert',()=>{
  const sentry=createOperator('sentry')
  const helmet=op=>meshes(op.root.getObjectByName('head'))[0].geometry.attributes.position.array
  const guard=helmet(sentry)
  assert.equal(sentry.root.getObjectByName('tail'),undefined)
  for(const other of [createOperator('bot'),createOperator('boss',2)]){
    const shape=helmet(other)
    assert.ok(guard.length!==shape.length||guard.some((v,i)=>v!==shape[i]))
  }
  sentry.animate(.5,{alert:true})
  assert.equal(sentry.root.getObjectByName('head').rotation.y,0)
})

test('fox winks, rabbit hops twice and cat nods, then each greeting settles back to idle',()=>{
  for(const [i,{kind}] of heroes.entries()){
    const {root,animate}=createOperator(kind,i%guns.length,true)
    const part=name=>root.getObjectByName(name)
    // Hold the breathing clock fixed so only the greeting changes.
    const pose=()=>{
      root.updateMatrixWorld()
      return meshes(root).flatMap(mesh=>mesh.matrixWorld.toArray())
    }
    animate(1,{greet:0})
    const idle=pose()
    animate(1,{greet:.37})
    if(kind==='fox')assert.ok(part('wink').scale.y<.3&&part('eyes').scale.y>.9)
    if(kind==='cat')assert.ok(part('head').rotation.x>.1&&part('eyes').scale.y<.3)
    if(kind==='rabbit'){
      const pivot=part('pivot')
      assert.ok(pivot.position.y>1.05)
      animate(1,{greet:.48})
      assert.ok(pivot.position.y<1.01)
      animate(1,{greet:.63})
      assert.ok(pivot.position.y>1.05)
    }
    animate(1,{greet:1})
    assert.ok(pose().every((v,j)=>Math.abs(v-idle[j])<1e-6),kind)
  }
})

test('each field weapon returns to forward aim with the flash at its barrel after a roll',()=>{
  for(const [gun,{name}] of guns.entries()){
    const {kind}=heroes[gun%heroes.length]
    const {root,muzzle,animate}=createOperator(kind,gun)
    const pivot=root.getObjectByName('pivot')
    const rest=pivot.position.clone()
    animate(.19,{roll:.5,move:1})
    assert.ok(Math.cos(pivot.rotation.x)<0)
    animate(.38)
    assert.ok(pivot.position.distanceTo(rest)<1e-6)
    assert.ok(Math.abs(pivot.rotation.x)<1e-6)
    const tip=muzzle.getWorldPosition(new Vector3())
    const barrel=new Box3().setFromObject(root.getObjectByName('weapon'),true)
    assert.ok(tip.z>1&&tip.z>=barrel.max.z&&tip.z-barrel.max.z<.05,name)
  }
})
