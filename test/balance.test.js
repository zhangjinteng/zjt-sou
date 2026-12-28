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
