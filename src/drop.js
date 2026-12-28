// Raid.spot applies the navigation field and terrain checks used by other
// caches. Vary the starting bearing so the centre isn't the same every raid.
function landingSite(run) {
  const angle = run.random() * 2 * Math.PI
  return run.spot(8 * Math.cos(angle), 8 * Math.sin(angle), spot =>
    Math.hypot(spot.x, spot.z) < 13 &&
    Math.hypot(spot.x - run.p.x, spot.z - run.p.z) > 7 &&
    run.clear(spot.x, spot.z, 1.35) &&
    (!run.operation || Math.hypot(spot.x-run.operation.site.x,spot.z-run.operation.site.z)>3.6) &&
    run.boxes.every(box => Math.hypot(spot.x - box.x, spot.z - box.z) > 3.8)
  )
}

function sendGuards(run, drop) {
  // Approach from the far side if the player is already camping the landing.
  // addEnemy still enforces its usual distance, terrain and separation rules.
  const dx = drop.x - run.p.x, dz = drop.z - run.p.z
  const heading = Math.atan2(dz, dx)
  const ux = Math.cos(heading), uz = Math.sin(heading)
  const back = Math.max(1, 15 - Math.hypot(dx, dz))
  for (const side of [-1, 1]) {
    const first = run.enemies.length
    run.addEnemy(drop.x + ux*back - side*uz*3, drop.z + uz*back + side*ux*3)
    const guard = run.enemies[first]
    if (guard) {
      const x = drop.x - side*uz*2, z = drop.z + side*ux*2
      guard.home = run.clear(x, z, .98) ? {x,z} : {x:drop.x,z:drop.z}
    }
  }
}

export function updateDrop(run, dt) {
  if (run.closed) return
  const drop = run.drop
  if (!drop) {
    if (run.dropDone || !run.enemies.length || (run.searched < 2 && run.time < 42)) return
    const point = landingSite(run)
    if (!point) return
    run.dropDone = true
    run.drop = {...point, eta:8, ttl:45, air:true, rare:true, open:false}
    run.emit('note', '高价值空投将在 8 秒后抵达，落点已标记')
    return
  }

  if (drop.open) {
    // Keep the opened chest for the regular lid animation.
    run.drop = null
    return
  }
  if (drop.eta > 0) {
    const remaining = drop.eta - dt
    if (remaining > 1e-8) {
      drop.eta = remaining
      return
    }
    // Only the part of this frame after touchdown counts against the timer.
    dt = Math.max(0, -remaining)
    drop.eta = 0
    run.boxes.push(drop)
    sendGuards(run, drop)
    run.emit('note', '空投已落地，45 秒内取走物资，留意守卫')
  }

  drop.ttl -= dt
  if (drop.ttl > 1e-8) return
  drop.ttl = 0
  drop.expired = true
  const index = run.boxes.indexOf(drop)
  if (index >= 0) run.boxes.splice(index, 1)
  if (run.search?.box === drop) run.search = null
  if (run.nearest === drop) run.nearest = null
  run.drop = null
  run.emit('note', '空投已回收')
}
