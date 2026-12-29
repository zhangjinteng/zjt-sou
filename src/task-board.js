import {I, mapArt} from './art.js'
import {contracts, modes, money} from './game.js'
import {maps, mapFor} from './maps.js'
import {btn, price} from './widgets.js'
import {dailyTasks} from './daily.js'
import {mission, scanSeconds} from './operations.js'

const badges = [['撤离', '成功撤离'], ['委托', '完成委托'], ['击败队长', '击败队长并撤离']]
const ready = task => !task.claimed && task.progress >= task.goal

export function rewardSummary(tasks) {
  const completed = tasks.filter(task => task.progress >= task.goal).length
  const available = tasks.filter(ready).reduce((sum, task) => sum + task.reward, 0)
  const total = tasks.reduce((sum, task) => sum + task.reward, 0)
  return {completed, available, total}
}

function assignments(tasks, daily) {
  const {completed, available, total} = rewardSummary(tasks)
  const payout = available ? '可领取' : tasks.every(task => task.claimed) ? '已领完' : '总奖励'
  const note = daily
    ? '本地零点刷新。倒地或超时仍计搜索和击败，放弃不计。'
    : '跨局保留进度，每项奖励可领取一次。'
  return `<div class="order-note">
    <b>${I('CircleCheck')}完成 ${completed} / ${tasks.length}</b>
    <strong class="${available ? 'ready' : ''}">${payout}${price(available || total)}</strong>
    <span>${note}</span>
  </div>
  <div class="order-list ${daily ? '' : 'career-list'}">` + tasks.map(task => {
    const {title, desc, icon, reward, goal, claimed} = task
    const progress = Math.min(task.progress, goal)
    const cmd = (daily ? 'claimday:' : 'claim:') + task.id
    const status = claimed ? `<em>${I('Check')}已领取</em>`
      : ready(task) ? btn(cmd, '领取', 'gold', '领取'+title+'奖励') : '<span>进行中</span>'
    return `<section class="order-row ${claimed ? 'collected' : ready(task) ? 'payable' : ''}">
      <div class="order-stamp">${I(icon)}</div>
      <div class="order-info">
        <b>${title}</b>
        <div>${desc}</div>
        <div class="order-counter">
          <div class="order-track" role="progressbar" aria-label="${title}" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="${goal}">
            <div style="width:${progress / goal * 100}%"></div>
          </div>
          <strong>${money(progress)} / ${money(goal)}</strong>
        </div>
      </div>
      <div class="order-payout">${price(reward)}${status}</div>
    </section>`
  }).join('') + '</div>'
}

export function missionLog(s) {
  const selected = mapFor(s.mapId)
  const ordered = [selected, ...maps.filter(map => map !== selected)]
  const mode = modes[s.mode]
  const entries = ordered.map(map => {
    const stars = badges.map((_, i) => !!(s.medals?.[map.id] & (1 << i)))
    return {map, job:mission(map, mode.mult), current:map === selected, stars, complete:stars.every(Boolean)}
  })
  const earned = entries.reduce((sum, entry) => sum + entry.stars.filter(Boolean).length, 0)
  return {entries, mode, earned, total:entries.length * badges.length, complete:entries.filter(entry => entry.complete).length}
}

function journey(s) {
  const {entries, mode, earned, total, complete} = missionLog(s)
  // Filters are local to the open board. Only the pickmap button changes the save.
  const filters = [['all','全部',entries.length], ['missing','待集齐',entries.length-complete], ['full','已集齐',complete]]
  return `<div class="order-note">
    <b class="order-total">${I('Star')}星章 ${earned} / ${total}</b>
    <strong>${mode.level} · 赏金 ×${mode.mult}</strong>
    <span>在青圈停留 ${scanSeconds} 秒激活委托。撤离后结算赏金，星章可分局点亮。</span>
  </div>
  <div class="order-filters" role="radiogroup" aria-label="按星章筛选战场">
    ${filters.map(([id,label,count]) => `<label>
      <input type="radio" name="medals" value="${id}" ${id === 'all' ? 'checked' : ''} ${count ? '' : 'disabled'}>
      <span>${label} ${count}</span>
    </label>`).join('')}
  </div>
  <div class="order-list mission-list">` + entries.map(({map, job, current, stars, complete}) => {
    const stamps = badges.map(([name, label], i) => {
      const text = (stars[i] ? '已点亮 · ' : '待点亮 · ') + label
      return `<span role="img" class="${stars[i] ? 'lit' : ''}" aria-label="${text}" title="${text}">${I('Star')}${name}</span>`
    }).join('')
    const target = job.kind === 'deliver' ? '' : `<span>${job.action}</span>`
    const exit = job.exit == null ? '任意出口' : '从'+map.exits[job.exit].name
    return `<section class="order-mission ${current ? 'selected' : ''}" data-stars="${complete ? 'full' : 'missing'}">
      ${mapArt(s.mode, map.id, 'journey')}
      <div class="order-title"><b>${map.name}</b>${job.title}</div>
      ${price(job.reward)}
      <div class="order-route"><span>${job.site.name}</span>${target}<span class="${job.exit == null ? '' : 'required'}">${exit}撤离</span></div>
      <div class="order-stars">${stamps}</div>
      ${btn('pickmap:'+map.id, current ? I('Check')+'已选' : '选用', current ? 'green' : 'plain', '选用'+map.name)}
    </section>`
  }).join('') + '</div>'
}

export function taskGroups(s) {
  const daily = dailyTasks(s)
  const career = contracts.map(([title, desc, key, goal, reward, icon], i) =>
    ({id:i, title, desc, progress:s[key], goal, reward, icon, claimed:s.claimed.includes(i)}))
  return {daily, career, dailyReady:daily.filter(ready).length, careerReady:career.filter(ready).length}
}

export function taskBoard(id, s) {
  const {daily, career, dailyReady, careerReady} = taskGroups(s)
  const tabs = [
    ['tasks', 'Clock3', '每日任务', dailyReady],
    ['journey', 'Map', '战场委托', 0],
    ['career', 'Medal', '成长任务', careerReady]
  ]
  const nav = tabs.map(([cmd, icon, name, count]) =>
    btn(cmd, I(icon) + name + (count ? `<strong>${count}</strong>` : ''), id === cmd ? 'current' : '',
      name + (id === cmd ? '，当前页' : '') + (count ? '，'+count+' 项可领取' : ''))).join('')
  return `<div class="task-board">
    <nav aria-label="任务分类">${nav}</nav>
    ${id === 'journey' ? journey(s) : assignments(id === 'career' ? career : daily, id === 'tasks')}
  </div>`
}
