import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {makeIsland} from '../src/island.js'
import {fresh, Raid, dist} from '../src/game.js'
import {updateDrop} from '../src/drop.js'

const {blocks} = makeIsland(new Scene())

function setup(seed = 9282) {
  const messages = []
  const run = new Raid(fresh(), blocks, seed, (name, message) => {
    if (name === 'note') messages.push(message)
  })
  return {run, messages}
}

test('second search announces one central, reachable airdrop before it can be looted', () => {
  for (const seed of [5, 31, 219, 4297, 10001]) {
    const {run, messages} = setup(seed)
    run.time = 11
    run.searched = 1
    updateDrop(run, .01)
    assert.ok(!run.drop)
    run.searched++
    updateDrop(run, .01)
    const box = run.drop
    assert.ok(box.air && box.rare && !box.open)
    assert.equal(box.eta, 8)
    assert.equal(box.ttl, 45)
    assert.ok(Math.hypot(box.x,box.z) <= 13)
    assert.ok(run.field[Math.floor(box.x+32) + Math.floor(box.z+32)*64] >= 0)
    assert.ok(run.clear(box.x,box.z,1.35))
    assert.ok(run.boxes.every(b => dist(b,box)>3.8))
    updateDrop(run, 7.99)
    assert.equal(run.drop, box)
    assert.ok(box.eta > 0)
    assert.ok(!run.boxes.includes(box))
    assert.equal(messages.length,1)
  }
})

test('42 seconds also triggers the event, and guards spawn safely even on a camped landing', () => {
  const {run,messages} = setup()
  run.time = 41.99
  updateDrop(run, .01)
  assert.ok(!run.drop)
  run.time = 42
  updateDrop(run, .01)
  const box = run.drop
  const before = run.enemies.length
  run.p.x = box.x
  run.p.z = box.z
  run.repath()
  assert.equal(run.closestBox(), null)
  for (let i = 0; i < 480; i++) updateDrop(run, 1/60)
  assert.equal(box.eta, 0)
  assert.ok(Math.abs(box.ttl-45)<1e-7)
  assert.equal(run.closestBox(),box)
  assert.equal(run.enemies.length,before+2)
  for (const guard of run.enemies.slice(before)) {
    assert.ok(dist(run.p,guard)>14)
    assert.ok(dist(box,guard.home)<2.1)
    assert.ok(run.clear(guard.x,guard.z,.98))
  }
  updateDrop(run,.4)
  assert.equal(run.boxes.filter(b => b===box).length,1)
  assert.equal(run.enemies.length,before+2)
  assert.equal(messages.length,2)
})

test('expiration accounts for the touchdown frame and cancels only an expired search', () => {
  for (const other of [true,false]) {
    const {run,messages} = setup()
    const ordinary = run.boxes.slice()
    run.time = 60
    updateDrop(run, .1)
    const box = run.drop
    updateDrop(run, 8.75)
    assert.equal(box.ttl, 44.25)
    const active = other ? ordinary[0] : box
    run.search = {box:active}
    run.nearest = active
    updateDrop(run, 44.25)
    assert.equal(run.drop,null)
    assert.ok(box.expired)
    assert.equal(run.search?.box ?? null, other ? active : null)
    assert.equal(run.nearest, other ? active : null)
    assert.deepEqual(run.boxes,ordinary)
    updateDrop(run, 4)
    assert.equal(run.drop,null)
    assert.equal(messages.length,3)
  }
})

test('loot stops the marker, preserves the opened chest and precludes a second announcement', () => {
  const {run,messages} = setup()
  run.time = 15
  run.searched = 2
  updateDrop(run,.1)
  updateDrop(run,8)
  const box = run.drop
  run.collect(box)
  updateDrop(run,.1)
  assert.equal(run.drop,null)
  assert.ok(box.open && run.boxes.includes(box))
  run.time = 80
  updateDrop(run,65)
  assert.equal(run.drop,null)
  assert.equal(messages.length,2)
})

test('closed raids and empty practice rounds do not start airdrops', () => {
  for (const ended of [true,false]) {
    const {run,messages} = setup()
    if (ended) run.finish('撤离')
    else run.enemies.length = 0
    run.time = 55
    updateDrop(run,.2)
    assert.ok(!run.drop)
    assert.equal(messages.length,0)
  }
})

test('Raid.step integrates the timed landing with ordinary searching and the guaranteed diamond', () => {
  const {run} = setup()
  run.time = 41.99
  for (const enemy of run.enemies) enemy.dead = true
  run.reinforce = Infinity
  run.step(.02,{})
  const box = run.drop
  run.p.x = box.x
  run.p.z = box.z
  for (let i = 0; i < 481; i++) run.step(1/60,{})
  run.interact()
  assert.equal(run.search.box,box)
  for (let i = 0; i < 75; i++) run.step(1/60,{})
  assert.equal(run.bag.length,1)
  assert.equal(run.bag[0].name,'星海晶钻')
  assert.equal(run.drop,null)
  assert.ok(box.open)
})
