import {I, mapArt} from './art.js'
import {contracts, modes, money} from './game.js'
import {maps, mapFor} from './maps.js'
import {btn, price} from './widgets.js'
import {dailyTasks} from './daily.js'
import {mission, scanSeconds} from './operations.js'

const badges = ['成功撤离', '完成委托', '击败队长并撤离']
const ready = task => !task.claimed && task.progress >= task.goal

function assignments(tasks, daily) {
  const completed = tasks.filter(task => task.progress >= task.goal).length
  const note = daily
    ? '本地零点刷新，请及时领奖。倒地或超时仍计搜索和击败，放弃不计。'
    : '跨局累计，进度不重置。每项奖励只能领取一次。'
  return `<div class="order-note">
    <b>${I('CircleCheck')}完成 ${completed} / ${tasks.length}</b>
    <span>${note}</span>
  </div>` + tasks.map(task => {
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
  }).join('')
}

function journey(s) {
  const selected = mapFor(s.mapId)
  const ordered = [selected, ...maps.filter(map => map !== selected)]
  const mode = modes[s.mode]
  const earned = (map, i) => (s.medals?.[map.id] || 0) & (1 << i)
  const count = maps.reduce((n, map) => n + badges.filter((_, i) => earned(map, i)).length, 0)
  return `<div class="order-note">
    <b class="order-total">${I('Star')}全图 ${count} / ${maps.length * badges.length}</b>
    <span>星章可分局点亮。${mode.level}难度委托赏金在撤离后自动到账。</span>
  </div>` + ordered.map(map => {
    const job = mission(map, mode.mult)
    const current = map === selected
    const stars = badges.map((label, i) => {
      const lit = earned(map, i)
      const text = (lit ? '已点亮 · ' : '待点亮 · ') + label
      return `<span role="img" class="${lit ? 'lit' : ''}" aria-label="${text}" title="${text}">${I('Star')}${label}</span>`
    }).join('')
    return `<section class="order-mission ${current ? 'selected' : ''}">
      ${mapArt(s.mode, map.id, 'journey')}
      <b class="order-title">${map.name} · ${job.title}</b>
      ${price(job.reward)}
      <div class="order-route">在${job.site.name}停留 ${scanSeconds} 秒 → ${job.objective}${job.exit == null ? ' → 撤离' : ''}</div>
      <div class="order-stars">${stars}</div>
      ${btn('pickmap:'+map.id, current ? I('Check')+'已选' : '选用', current ? 'green' : 'plain', '选用'+map.name)}
    </section>`
  }).join('')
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
