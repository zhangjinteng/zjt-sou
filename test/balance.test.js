import test from 'node:test'
import assert from 'node:assert/strict'
import {Raid, fresh, modes} from '../src/game.js'

for (const [rare, before, gain] of [[false,70,0], [true,70,25], [true,82,18], [true,100,0]]) {
  test(`${rare ? 'gold' : 'regular'} cache at ${before} armor reports a gain of ${gain}`, () => {
    const gains = []
    const raid = new Raid(fresh(), [], 41, (id, data) => {
      if (id === 'loot') gains.push(data.armor)
    })
    raid.p.shield = before
    raid.collect({rare})
    assert.equal(raid.p.shield, before + gain)
    assert.deepEqual(gains, [gain])
  })
}

function sample(mode, box) {
  const raid = new Raid({...fresh(), mode}, [], 41)
  // Sample the midpoint of every percentile and empty the bag between rolls.
  return Array.from({length:100}, (_, i) => {
    raid.random = () => (i + .5) / 100
    raid.collect({...box})
    return raid.bag.pop()
  })
}

const highTier = items => items.filter(item => item.tier >= 2).length
for (const [mode, {level}] of modes.entries()) {
  for (const [source, box] of [['regular caches', {rare:false}], ['guard drops', {drop:true, boss:false, rare:false}]]) {
    test(`${level} ${source} high-tier rate`, () => {
      assert.equal(highTier(sample(mode, box)), [2,4,6][mode])
    })
  }

  test(`${level} gold cache high-tier rate includes diamonds`, () => {
    const items = sample(mode, {rare:true})
    assert.equal(highTier(items), [40,50,60][mode])
    assert.equal(items.filter(item => item.name === '星海晶钻').length, [5,8,11][mode])
  })

  test(`${level} airdrops guarantee diamonds and captains guarantee crowns`, () => {
    for (const item of sample(mode, {air:true, rare:true})) assert.equal(item.name, '星海晶钻')
    for (const item of sample(mode, {drop:true, boss:true, rare:true})) assert.equal(item.name, '船长金冠')
  })
}

// Compare the actual shots and movement, independently of the lobby mode
// index. Normal starts at the former night-raid tuning.
for (const [mode, expected] of [
  {time:180, guards:29, interval:23, hp:121, captain:686, damage:18, speed:10.9, cooldown:1.15, chase:3.02, reach:13},
  {time:165, guards:35, interval:20, hp:143, captain:810, damage:21, speed:12.15, cooldown:1.07, chase:3.34, reach:13.5},
  {time:150, guards:41, interval:17, hp:164, captain:933, damage:24, speed:13.4, cooldown:.99, chase:3.66, reach:14}
].entries()) {
  test(modes[mode].level+' guard pressure and raid limits', () => {
    const run = new Raid({...fresh(), mode}, [], 41)
    assert.equal(run.left,expected.time)
    assert.equal(run.enemies.filter(e=>!e.boss).length,expected.guards)
    assert.equal(run.enemies.find(e=>e.boss).health,expected.captain)
    assert.equal(run.reinforce,expected.interval)
    run.enemies.pop()
    run.time = expected.interval
    run.step(.01,{})
    assert.equal(run.enemies.length,expected.guards+1)
    assert.equal(run.reinforce,2*expected.interval)

    // Isolate one guard and fix the health and fire-delay rolls at their midpoint.
    run.enemies.length = 0
    run.random = () => .5
    const guard = run.addEnemy(0,0)
    assert.equal(guard.health,expected.hp)
    guard.alert = 5
    guard.z = run.p.z-10
    const z = guard.z
    run.enemyStep(guard,.01)
    assert.ok(Math.abs((guard.z-z)/.01-expected.chase)<1e-8)
    guard.z = run.p.z-expected.reach-.05
    guard.fire = 0
    run.enemyStep(guard,.01)
    assert.equal(run.shots.length,0)
    guard.z = run.p.z-expected.reach+.05
    guard.fire = 0
    run.enemyStep(guard,.01)
    assert.equal(run.shots.length,1)
    assert.equal(run.shots[0].damage,expected.damage)
    assert.equal(run.shots[0].speed,expected.speed)
    assert.ok(Math.abs(guard.fire-expected.cooldown)<1e-8)
  })
}
