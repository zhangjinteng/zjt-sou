import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {makeIsland} from '../src/island.js'
import {Raid, fresh, credit, dist, modes, guns, loot, heroes} from '../src/game.js'

const scene = new Scene()
const island = makeIsland(scene)

function simulate(run, seconds, input = {}) {
  for (let frame = 0; frame < Math.ceil(seconds * 60); frame++) run.step(1 / 60, input)
}

// Remove patrols only in tests that need an isolated player.
function solo(profile = fresh(), terrain = []) {
  const raid = new Raid(profile, terrain, 1447)
  raid.enemies.length = 0
  return raid
}

test('island has clear landings, non-overlapping cover and connected paths', () => {
  const {blocks} = island
  assert.ok(blocks.length > 0)
  const raid = new Raid(fresh(), blocks, 1)
  for (const spot of [raid.p, ...raid.exits]) assert.ok(raid.clear(spot.x, spot.z, 3))
  assert.ok(raid.clear(0, -19, 2))
  for (const [i, a] of blocks.entries()) {
    assert.ok(a.w > 0 && a.d > 0)
    for (const b of blocks.slice(i + 1)) {
      assert.ok(Math.abs(a.x-b.x) >= (a.w+b.w)/2 || Math.abs(a.z-b.z) >= (a.d+b.d)/2)
    }
  }
  // The navigation field is rooted at the player's landing point.
  assert.ok(raid.field.every((distance, i) => !raid.walk[i] || distance >= 0))
  const count = scene.children.length
  for (const t of [0, 0.016, 15, 301]) island.update(t)
  assert.equal(scene.children.length, count)
  scene.traverse(node => {
    if (node.isMesh) assert.ok(node.geometry.attributes.position.array.every(Number.isFinite))
  })
})

test('each difficulty generates reachable caches and guards outside the safe zones', () => {
  for (const [mode, spec] of modes.entries()) {
    for (const seed of [1, 13, 2027, 1220489]) {
      const raid = new Raid({...fresh(),mode}, island.blocks, seed)
      assert.equal(raid.enemies.length, spec.count + 1)
      assert.equal(raid.enemies.filter(e => e.boss).length, 1)
      assert.equal(raid.boxes.length,11)
      assert.ok(dist(raid.p, raid.boxes[0]) < 5)
      for (const point of [...raid.exits,...raid.boxes,...raid.enemies]) {
        assert.ok(raid.clear(point.x, point.z, .62))
        const index = Math.floor(point.x+32) + Math.floor(point.z+32)*64
        assert.ok(raid.field[index] >= 0)
      }
      for (const enemy of raid.enemies) {
        assert.ok(dist(enemy,raid.p) >= 10)
        assert.ok(raid.exits.every(exit => dist(exit, enemy) > 5))
      }
    }
  }
})

test('a nearby cache requires time and proximity and can only pay out once', () => {
  const raid = solo(fresh(), island.blocks)
  raid.interact()
  assert.equal(raid.search, null)
  const box = raid.boxes[0]
  Object.assign(raid.p,{x:box.x, z:box.z})
  raid.interact()
  simulate(raid, .2)
  assert.equal(box.open, false)
  raid.dodge(0, 1)
  simulate(raid, .8)
  assert.equal(raid.search, null)
  assert.equal(raid.bag.length, 0)
  Object.assign(raid.p,{x:box.x, z:box.z})
  const reserve = raid.p.reserve
  raid.interact()
  simulate(raid, 1.3)
  assert.ok(box.open)
  assert.equal(raid.bag.length, 1)
  assert.equal(raid.p.reserve, reserve + raid.gun.mag)
  raid.interact()
  simulate(raid, 1.3)
  assert.equal(raid.searched, 1)
  assert.equal(raid.bag.length, 1)
})

test('full backpack replaces only a lower value item and respects its size limit', () => {
  const raid = solo()
  raid.bag = Array(raid.capacity).fill(loot[0])
  raid.collect({boss:true,rare:true,drop:true})
  assert.equal(raid.bag.length,raid.capacity)
  assert.equal(raid.value,loot[0].price * (raid.capacity-1) + loot.at(-1).price)
  raid.bag = Array(raid.capacity).fill(loot.at(-1))
  raid.collect({rare:false})
  assert.equal(raid.value,loot.at(-1).price*raid.capacity)
})

test('cover blocks movement, target acquisition and rounds even at low frame rates', () => {
  const raid = solo(fresh(),[{x:0,z:21,w:7,d:.27}])
  raid.addEnemy(0,9)
  const enemy = raid.enemies[0]
  enemy.z = 18
  assert.equal(raid.target(), null)
  const health = enemy.health
  raid.fire(raid.p, Math.PI)
  raid.step(.17, {})
  assert.equal(raid.shots.length,0)
  assert.equal(enemy.health,health)
  simulate(raid, 1, {z:-1})
  assert.ok(raid.p.z > 21)
  raid.p.x = 31.45
  simulate(raid, .25, {x:1})
  assert.ok(raid.clear(raid.p.x, raid.p.z, .52))
})

test('aim, movement and nearby guards cannot fire the player weapon without the button',()=>{
  const raid=solo()
  const guard=raid.addEnemy(0,9)
  guard.z=18
  guard.frozen=5
  assert.equal(raid.target(),guard)
  simulate(raid,.4,{assist:true,aim:0,x:.1})
  assert.equal(raid.p.ammo,raid.gun.mag)
  assert.equal(raid.p.angle,0)
  raid.step(1/60,{fire:true,aim:0})
  assert.equal(raid.p.ammo,raid.gun.mag-1)
  assert.ok(raid.shots[0].dz<-.95)
  simulate(raid,.5,{aim:0})
  assert.equal(raid.p.ammo,raid.gun.mag-1)
  assert.ok(guard.health<guard.max)
})

test('each weapon can eliminate a guard, loot the drop and refill the magazine', () => {
  for (const [weapon, gun] of guns.entries()) {
    const raid = solo({...fresh(),weapon})
    raid.addEnemy(0,9)
    const guard = raid.enemies[0]
    guard.z = 18
    assert.equal(raid.target(),guard)
    simulate(raid,1,{fire:true})
    assert.equal(raid.kills,1)
    assert.ok(guard.dead)
    const drop = raid.boxes.at(-1)
    assert.ok(drop.drop)
    raid.p.z = drop.z
    raid.p.x = drop.x
    raid.interact()
    simulate(raid,.25)
    assert.ok(drop.open)
    assert.equal(raid.searched,0)
    assert.equal(raid.bag.length,1)
    const total = raid.p.ammo + raid.p.reserve
    assert.ok(raid.p.ammo < gun.mag)
    raid.reload()
    simulate(raid,gun.load+.1)
    assert.equal(raid.p.ammo,gun.mag)
    assert.equal(raid.p.ammo+raid.p.reserve,total)
  }
})

test('roll prevents damage, shield absorbs first and healing consumes one medkit', () => {
  const raid = solo()
  const {p} = raid
  const meds = p.meds, max = p.health
  raid.dodge(1,0)
  raid.hurt(p,{enemy:true, damage:300})
  assert.equal(p.health,max)
  simulate(raid,.5)
  raid.hurt(p,{enemy:true, damage:p.shield+18})
  assert.equal(p.shield,0)
  assert.equal(p.health,max-18)
  raid.heal()
  simulate(raid,1.5)
  assert.equal(p.health,max)
  assert.equal(p.meds,meds-1)
  raid.heal()
  assert.equal(p.heal,0)
})

test('both exits reset when interrupted and a win banks the extracted loot', () => {
  for (const side of [0,1]) {
    const save = {...fresh(),mode:2}
    const run = solo(save, island.blocks)
    const exit = run.exits[side]
    run.collect({rare:true})
    Object.assign(run.p, {x:exit.x,z:exit.z})
    simulate(run,2.1)
    assert.equal(run.closed,false)
    run.p.x += 3
    simulate(run,.1)
    assert.equal(run.exiting,0)
    run.p.x = exit.x
    simulate(run,3.1)
    assert.ok(run.win)
    const time = run.time
    simulate(run,1,{fire:true})
    assert.equal(run.time,time)
    const coins = save.coins
    credit(save,run)
    assert.equal(save.wins,1)
    assert.equal(save.raids,1)
    assert.equal(save.night,1)
    assert.equal(save.coins,coins+run.bounty)
    assert.equal(save.best,run.value)
    assert.equal(save.stock[run.bag[0].id],1)
  }
})

test('timeout and defeat end the run without depositing loot or paying a bounty', () => {
  for (const reason of ['超时','倒地']) {
    const save = fresh(), run = solo(save)
    const start = save.coins
    run.collect({rare:true})
    if (reason==='超时') run.time = run.spec.dur-.01
    else run.hurt(run.p,{enemy:true, damage:999})
    simulate(run,.5)
    run.finish('撤离')
    assert.equal(run.reason,reason)
    assert.equal(run.win,false)
    credit(save,run)
    assert.equal(save.wins,0)
    assert.equal(save.raids,1)
    assert.equal(save.coins,start)
    assert.ok(save.stock.every(n => n===0))
  }
})

test('heroes retain their own stats and upgrades modify only the intended starting supplies', () => {
  for (const [hero, spec] of heroes.entries()) {
    const base = solo({...fresh(), hero})
    const upgraded = solo({...fresh(), hero, armor:2, med:1, bag:1})
    assert.equal(upgraded.p.health,spec.hp)
    assert.equal(upgraded.p.shield,base.p.shield+30)
    assert.equal(upgraded.p.meds,base.p.meds+1)
    assert.equal(upgraded.capacity,base.capacity+2)
    upgraded.dodge(0,0)
    assert.equal(upgraded.p.cd,spec.cd)
    assert.ok(upgraded.p.axis.every(Number.isFinite))
  }
})

test('a player can physically walk from spawn to either exit along the navigation grid', () => {
  for (const side of [0,1]) {
    const run = solo(fresh(),island.blocks)
    run.reinforce = Infinity
    const {x,z} = run.exits[side]
    // Trace one shortest path backwards before the dynamic field is updated.
    let cell = Math.floor(z+32)*64 + Math.floor(x+32)
    assert.ok(run.field[cell] > 0)
    const path = []
    while (true) {
      path.push({x:cell%64-31.5,z:Math.floor(cell/64)-31.5})
      if (!run.field[cell]) break
      const next = [-1,1,64,-64].map(delta => cell+delta)
        .find(candidate => run.field[candidate] === run.field[cell]-1)
      assert.notEqual(next,undefined)
      cell = next
    }
    for (const waypoint of path.reverse()) {
      const length = dist(run.p,waypoint)
      const input = {x:(waypoint.x-run.p.x)/length,z:(waypoint.z-run.p.z)/length}
      const duration = length/run.hero.speed
      const frames = Math.ceil(duration*60)
      for (let i=0;i<frames;i++) run.step(duration/frames,input)
      assert.ok(dist(run.p,waypoint)<.01)
    }
    simulate(run,3.1)
    assert.equal(run.win,true)
  }
})

test('defeating the captain awards the crown only after collecting and extracting', () => {
  const save = fresh()
  const run = solo(save)
  run.addEnemy(0,9,true)
  const captain = run.enemies[0]
  captain.z=18
  // At 686 HP the captain now takes more than one starter magazine.
  simulate(run,6,{fire:true})
  assert.equal(run.elite,1)
  const drop = run.boxes.at(-1)
  assert.ok(drop.boss && drop.drop)
  assert.equal(run.bag.length,0)
  Object.assign(run.p,{x:drop.x,z:drop.z})
  run.interact()
  simulate(run,.3)
  assert.equal(run.bag[0],loot.at(-1))
  assert.equal(save.stock.at(-1),0)
  Object.assign(run.p,run.exits[0])
  simulate(run,3.1)
  credit(save,run)
  assert.equal(save.boss,1)
  assert.equal(save.stock.at(-1),1)
})
test('fox overdrive increases movement and fire rates, then cools down', () => {
  const normal = solo(), fast = solo()
  fast.activate()
  simulate(normal, 1, {x:1, fire:true})
  simulate(fast, 1, {x:1, fire:true})
  assert.ok(fast.p.x > normal.p.x*1.4)
  assert.ok(fast.p.ammo < normal.p.ammo)
  simulate(fast, 4.1)
  fast.activate()
  assert.equal(fast.p.power,0)
  simulate(fast,15)
  fast.activate()
  assert.ok(fast.p.power>0)
})
test('rabbit pulse erases nearby hostile rounds and freezes nearby guards only', () => {
  const run=solo({...fresh(),hero:1})
  run.addEnemy(0,9)
  run.addEnemy(8,-8)
  const guard=run.enemies[0]
  guard.z=19
  run.fire(guard,0,true)
  run.fire(run.p,1)
  run.activate()
  assert.equal(run.shots.length,1)
  assert.equal(run.shots[0].enemy,false)
  simulate(run,2)
  assert.ok(guard.frozen)
  assert.equal(run.enemies[1].frozen,undefined)
  assert.equal(guard.z,19)
  simulate(run,2.2)
  assert.equal(guard.frozen,0)
})
test('cat shield blocks damage for five seconds including projectiles',()=>{
  const run=solo({...fresh(),hero:2})
  run.activate()
  const max=run.p.health
  run.hurt(run.p,{enemy:true,damage:100})
  assert.equal(run.p.health,max)
  simulate(run,5.1)
  run.hurt(run.p,{enemy:true,damage:100})
  assert.ok(run.p.health<max)
})
test('dry firing cannot flood notifications and a fresh cache restores fire',()=>{
  let notes=0
  const run=solo()
  run.emit=id=>{if(id==='note')notes++}
  run.p.reserve=run.p.ammo=0
  simulate(run,1,{fire:true})
  assert.equal(notes,1)
  run.collect({rare:false})
  simulate(run,1.6)
  assert.equal(run.p.ammo,run.gun.mag)
})

test('sentries cover both exits before approach, warn once and stay dead after clearing', () => {
  for (const [mode, spec] of modes.entries()) {
    for (const seed of [1, 95, 2027]) {
      const messages = []
      const run = new Raid({...fresh(),mode}, island.blocks, seed, (id,text) => {
        if(id==='note') messages.push(text)
      })
      assert.ok(run.enemies.slice(2+2*spec.sentries).every(e => dist(e,run.p)>15))
      const count = run.enemies.length
      for (const exit of run.exits) {
        const guards = run.enemies.filter(e=>e.post===exit)
        assert.equal(guards.length,4)
        assert.ok(guards.every(e=>dist(e.home,exit)>5 && dist(e.home,exit)<8 && !e.alert))
        assert.ok(guards.some(e=>e.flank===-1) && guards.some(e=>e.flank===1))
        const approach = () => {
          Object.assign(run.p,{x:exit.x,z:exit.z})
          run.repath()
          run.step(.1,{})
          assert.equal(run.enemies.length,count)
          assert.equal(messages.filter(text=>text.includes(exit.name)).length,1)
          Object.assign(run.p,{x:0,z:24})
          run.step(.1,{})
        }
        approach()
        assert.ok(guards.every(e=>e.alert))
        approach()
        for (const guard of guards) run.hurt(guard,{damage:guard.health})
        approach()
        assert.ok(guards.every(e=>e.dead))
      }
    }
  }
})

test('nearby guards take opposite flanks without relaying contact to the whole island', () => {
  const run = solo()
  for(const x of [0,-4,4,8,-13])run.addEnemy(x,10)
  const [lead,left,right,reserve,distant] = run.enemies
  run.hurt(lead,{damage:1})
  assert.ok(left.alert && right.alert)
  assert.equal(left.flank,-right.flank)
  assert.equal(reserve.alert,0)
  assert.equal(distant.alert,0)
  run.p.z=16
  for (const ally of [left,right]) run.enemyStep(ally,.1)
  assert.ok(left.x < -4 && right.x > 4)
  assert.equal(reserve.alert,0)
  assert.equal(distant.alert,0)
})

test('alerted sentries cannot fire through cover or during a freeze', () => {
  const run = solo()
  const guard = run.addEnemy(0,10)
  run.p.z=18
  run.blocks.push({x:0,z:14,w:5,d:1})
  guard.alert=5
  guard.fire=.01
  run.enemyStep(guard,.1)
  assert.equal(run.shots.length,0)
  run.blocks.length=0
  guard.frozen=.5
  const x=guard.x,z=guard.z
  run.enemyStep(guard,.2)
  assert.equal(guard.x,x)
  assert.equal(guard.z,z)
  assert.equal(run.shots.length,0)
  simulate(run,1.1)
  assert.ok(run.shots.some(s=>s.enemy))
})
