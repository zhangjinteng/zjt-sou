import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh, modes} from '../src/game.js'
import {maps} from '../src/maps.js'
import {mission} from '../src/operations.js'
import {missionLog, rewardSummary, taskGroups} from '../src/task-board.js'

test('completed tasks stay counted after claiming, only unpaid rewards enter the payable amount', () => {
  const save = {...fresh(), wins:3, kills:10, claimed:[0]}
  const {career} = taskGroups(save)
  const {completed, available, total} = rewardSummary(career)
  assert.equal(completed, 2)
  assert.equal(available, career[2].reward)
  assert.equal(total, career.reduce((sum, task) => sum + task.reward, 0))
  save.claimed.push(2)
  assert.deepEqual(rewardSummary(taskGroups(save).career), {completed:2, available:0, total})
})

test('the mission log keeps the active map first and distinguishes partial stars from a complete map', () => {
  const save = {...fresh(), mapId:'airfield', mode:2, medals:{port:7, mine:1, airfield:5}}
  const {entries, earned, total, complete} = missionLog(save)
  assert.equal(entries.length, maps.length)
  assert.equal(new Set(entries.map(entry => entry.map.id)).size, maps.length)
  assert.equal(earned, 6)
  assert.equal(total, 3 * maps.length)
  assert.equal(complete, 1)
  assert.equal(entries.find(entry => entry.complete).map.id, 'port')
  assert.equal(entries[0].current, true)
  assert.equal(entries[0].map.id, 'airfield')
  assert.deepEqual(entries[0].stars, [true, false, true])
  for (const {map, job} of entries) {
    assert.equal(job.reward, Math.round(mission(map).reward * modes[save.mode].mult))
    if (job.exit != null) assert.ok(map.exits[job.exit].name)
  }
})

test('mission filters count all maps even on older saves and when every star is lit', () => {
  const save = {mode:0}
  const missing = missionLog(save)
  assert.equal(missing.entries[0].map.id, 'port')
  assert.equal(missing.complete, 0)
  assert.equal(missing.earned, 0)
  save.medals = Object.fromEntries(maps.map(map => [map.id, 7]))
  const full = missionLog(save)
  assert.equal(full.complete, maps.length)
  assert.equal(full.earned, full.total)
})
