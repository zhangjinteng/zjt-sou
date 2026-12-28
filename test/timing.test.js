import test from 'node:test'
import assert from 'node:assert/strict'
import {Raid, fresh} from '../src/game.js'

function solo() {
  const run = new Raid(fresh(), [], 1447)
  run.enemies.length = 0
  run.reinforce = Infinity
  return run
}

function play(run, fps, seconds, input = {}) {
  for (let i = 0; i < fps * seconds; i++) run.step(1 / fps, input)
}

for (const fps of [30, 60, 75, 90, 120]) {
  for (const [boost, shots] of [[false, 55], [true, 80]]) {
    test(`${fps} FPS: five seconds of ${boost ? 'boosted' : 'normal'} continuous SMG fire`, () => {
      const run = solo()
      // Pool the starting ammo into one magazine to isolate cadence from reloads.
      const total = run.p.ammo + run.p.reserve
      run.gun = {...run.gun, mag:total}
      run.p.ammo = total
      run.p.reserve = 0
      if (boost) run.activate()
      play(run, fps, 5, {fire:true})
      assert.equal(total - run.p.ammo, shots)
    })
  }

  test(`${fps} FPS: a 0.38 s roll covers 4.18 m`, () => {
    const run = solo()
    const start = run.p.x
    run.dodge(1, 0)
    play(run, fps, 1)
    assert.equal(run.p.roll, 0)
    assert.equal(Number((run.p.x - start).toFixed(6)), 4.18)
  })

  for (const [left, reason] of [[3.01, '撤离'], [3, '撤离'], [2.99, '超时']]) {
    test(`${fps} FPS: entering extraction with ${left} s left gives ${reason}`, () => {
      const run = solo()
      const {x, z} = run.exits[1]
      Object.assign(run.p, {x, z})
      run.time = run.spec.dur - left
      play(run, fps, 4)
      assert.equal(run.reason, reason)
    })
  }
}

test('continuous fire carries the first and last partial reload ticks across frame rates', () => {
  for (const fps of [15, 24, 30, 60, 75, 90, 120, 144]) {
    const run = solo()
    play(run, fps, 10, {fire:true})
    // 84 rounds fired with two automatic magazine changes.
    assert.deepEqual([run.p.ammo, run.p.reserve], [12, 64])
    play(run, fps, 1)
    play(run, fps, 1 / fps, {fire:true})
    assert.equal(run.p.ammo, 11)
  }
})

test('walking resumes for the remaining part of the final roll tick', () => {
  for (const fps of [15, 60, 75, 144]) {
    const run = solo()
    run.dodge(1, 0)
    play(run, fps, 1, {z:-1})
    assert.ok(Math.abs(run.p.x - 4.18) < 1e-8)
    assert.ok(Math.abs(run.p.z - (24 - .62 * run.hero.speed)) < 1e-8)
  }
})

test('an angled approach counts only the actual time inside the extraction circle', () => {
  for (const fps of [24, 30, 60, 75, 90, 120, 144]) {
    for (const remaining of [2.999, 3]) {
      const run = solo()
      const {x, z} = run.exits[0]
      // Cross the boundary 0.504 s into the approach, between frame boundaries.
      run.p.x = x + Math.sqrt(2.35**2 - 1.9**2) + run.hero.speed * .504
      run.p.z = z + 1.9
      run.time = run.spec.dur - remaining - .504
      play(run, fps, .6, {x:-1})
      play(run, fps, 4)
      assert.equal(run.reason, remaining === 3 ? '撤离' : '超时')
    }
  }
})
