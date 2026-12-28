// One search, combat and extraction assignment per local day. Different pool
// sizes give 60 combinations before a set repeats, independent of the raid RNG.
const search = [
  ['supplies', '补给巡回', '累计搜索 4 个补给箱（含空投）', 'PackageOpen', 4, 350, run => run.searched],
  ['salvage', '战场回收', '累计拾取 2 份敌人掉落的战利品', 'Backpack', 2, 350,
    run => run.boxes.filter(box => box.open && box.drop).length],
  ['rare', '寻金行动', '搜索 1 个金色高级补给箱', 'Gem', 1, 400,
    run => run.boxes.some(box => box.open && box.rare && !box.air && !box.drop)],
  ['air', '追踪空投', '搜索 1 个落地的空投箱', 'ArrowDownToLine', 1, 500,
    run => run.boxes.some(box => box.open && box.air)]
]
const combat = [
  ['guards', '清扫巡逻队', '累计击败 8 名敌人', 'Crosshair', 8, 500, run => run.kills],
  ['sentries', '打通出口', '累计击败 3 名撤离点守卫', 'Shield', 3, 550,
    run => run.enemies.filter(enemy => enemy.dead && enemy.post).length],
  ['boss', '斩首行动', '击败 1 名队长', 'Skull', 1, 750, run => run.elite]
]
const extraction = [
  ['returns', '两度归航', '成功撤离 2 次', 'Flag', 2, 600, () => 1],
  ['cargo', '仓库补货', '累计撤离带回 4 件物资', 'Package', 4, 450, run => run.bag.length],
  ['value', '高价订单', '累计撤离带回价值 1,800 的物资', 'Coins', 1800, 600, run => run.value],
  ['operation', '委托交付', '完成地图委托并成功撤离 1 次', 'ListChecks', 1, 700, run => run.operation?.complete],
  ['quick', '速战速决', '搜过补给箱并在开局 75 秒内撤离', 'Timer', 1, 650,
    run => run.searched > 0 && run.time <= 75]
]

function today(save, now) {
  // Use the local calendar date, without counting the hours in a DST day.
  const day = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  if (save.daily?.day !== day) save.daily = {day, progress:{}, claimed:[]}
  const {progress, claimed} = save.daily
  return [search, combat, extraction].map(pool => {
    const [key, title, desc, icon, goal, reward, count] = pool[((day % pool.length) + pool.length) % pool.length]
    const id = day + '-' + key
    const task = {id, title, desc, icon, progress:progress[id] || 0, goal, reward, claimed:claimed.includes(id)}
    return {task, count}
  })
}

export function dailyTasks(save, now = new Date()) {
  return today(save, now).map(entry => entry.task)
}

// Called once at settlement. Defeat and timeout count searches and combat only.
// Abandoning never earns credit, even after an objective has been reached.
export function recordDaily(save, run, now = new Date()) {
  const tasks = today(save, now)
  if (!run.closed || run.reason === '放弃') return []
  const changes = []
  for (const {task, count} of run.win ? tasks : tasks.slice(0, 2)) {
    const delta = Math.min(task.goal - task.progress, Number(count(run)) || 0)
    if (delta <= 0) continue
    task.progress += delta
    save.daily.progress[task.id] = task.progress
    changes.push({...task, delta})
  }
  return changes
}

export function claimDaily(save, id, now = new Date()) {
  const task = dailyTasks(save, now).find(entry => entry.id === id)
  if (!task || task.claimed || task.progress < task.goal) return 0
  save.daily.claimed.push(id)
  save.coins += task.reward
  return task.reward
}
