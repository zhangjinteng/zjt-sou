import test from 'node:test'
import assert from 'node:assert/strict'
import {dailyTasks, recordDaily, claimDaily} from '../src/daily.js'

const win = {
  closed:true, reason:'撤离', win:true, searched:5, kills:9, elite:1, time:75,
  operation:{activated:true, complete:true}, bag:[{}, {}, {}, {}], value:2500,
  boxes:[{open:true, rare:true}, {open:true, air:true, rare:true}, {open:true, drop:true}, {open:true, drop:true}],
  enemies:Array.from({length:4}, () => ({dead:true, post:{}}))
}
const dates = Array.from({length:60}, (_, i) => new Date(2026, 2, 1+i, 12))
const dayFor = key => dates.find(date => dailyTasks({}, date).some(task => task.id.endsWith('-'+key)))

test('local days rotate three separate objectives, stable from midnight through 23:59', () => {
  const save = {coins:1200, claimed:[0,2], wins:7}
  const sets = new Set()
  for (const date of dates) {
    const start = new Date(date), end = new Date(date)
    start.setHours(0,0,0,0)
    end.setHours(23,59,59,999)
    const tasks = dailyTasks(save, start)
    assert.equal(tasks.length, 3)
    assert.equal(new Set(tasks.map(task => task.id)).size, 3)
    assert.ok(tasks.every(task => !task.id.includes(':') && task.reward > 0 && !task.claimed && !task.progress))
    assert.deepEqual(dailyTasks({}, end), tasks)
    sets.add(tasks.map(task => task.title).join('/'))
  }
  assert.equal(sets.size, 60)
  assert.deepEqual(save.claimed, [0,2])
  assert.equal(save.wins, 7)
  assert.equal(save.coins, 1200)
})

test('all variants can be completed, capped, saved and paid out exactly once', () => {
  for (const date of dates) {
    let save = {coins:1200, claimed:[1]}
    const tasks = dailyTasks(save, date)
    assert.equal(claimDaily(save, tasks[0].id, date), 0)
    assert.equal(claimDaily(save, 'invalid', date), 0)
    const changes = recordDaily(save, win, date)
    assert.equal(changes.length, 3)
    assert.ok(changes.every(row => row.delta === row.progress && row.progress <= row.goal))
    recordDaily(save, win, date)
    assert.deepEqual(recordDaily(save, win, date), [])
    assert.equal(save.coins, 1200)
    for (const task of dailyTasks(save, date)) {
      assert.equal(task.progress, task.goal)
      assert.equal(claimDaily(save, task.id, date), task.reward)
      save = JSON.parse(JSON.stringify(save))
      assert.equal(claimDaily(save, task.id, date), 0)
    }
    assert.ok(dailyTasks(save, date).every(task => task.claimed))
    assert.deepEqual(save.claimed, [1])
    assert.equal(save.coins, 1200 + tasks.reduce((sum, task) => sum + task.reward, 0))
  }
})

test('on rollover both progress and claims reset, stale IDs cannot claim even the same assignment', () => {
  const save = {coins:0}
  const [first, second] = recordDaily(save, win, dates[0])
  assert.equal(claimDaily(save, first.id, dates[0]), first.reward)
  assert.equal(claimDaily(save, second.id, dates[1]), 0)
  assert.ok(dailyTasks(save, dates[1]).every(task => !task.progress && !task.claimed))
  const [repeat] = recordDaily(save, win, dates[4])
  assert.equal(repeat.title, first.title)
  assert.notEqual(repeat.id, first.id)
  assert.equal(claimDaily(save, first.id, dates[4]), 0)
  assert.equal(claimDaily(save, repeat.id, dates[4]), first.reward)
})

test('abandoned and active raids grant nothing, losses credit search and combat only', () => {
  for (const date of dates) {
    const save = {}
    assert.deepEqual(recordDaily(save, {...win, closed:false}, date), [])
    assert.deepEqual(recordDaily(save, {...win, win:false, reason:'放弃'}, date), [])
    for (const reason of ['倒地','超时']) {
      const changes = recordDaily({}, {...win, win:false, reason}, date)
      assert.deepEqual(changes.map(row => row.id), dailyTasks(save, date).slice(0,2).map(task => task.id))
    }
  }
})

test('only matching boxes, sentries and completed operations count', () => {
  const wrong = {...win, boxes:[{open:true, drop:true, rare:true}, {open:true, air:true, rare:true}, {open:false, rare:true}],
    enemies:[{dead:true}, {post:{}}], operation:{activated:true, complete:false}}
  for (const key of ['rare', 'sentries', 'operation']) {
    assert.ok(recordDaily({}, wrong, dayFor(key)).every(row => !row.id.endsWith('-'+key)))
  }
  const date = dayFor('guards'), save = {}
  const guards = kills => recordDaily(save, {...win, kills}, date).find(row => row.id.endsWith('-guards'))
  assert.equal(guards(5).delta, 5)
  assert.equal(guards(4).delta, 3)
  assert.equal(guards(1), undefined)
})

test('quick extraction requires both the search and the time limit', () => {
  const date = dayFor('quick')
  const quick = run => recordDaily({}, run, date).some(task => task.id.endsWith('-quick'))
  assert.ok(!quick({...win, searched:0}))
  assert.ok(!quick({...win, time:75.01}))
  assert.ok(quick(win))
})
