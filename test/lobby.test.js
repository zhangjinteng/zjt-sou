import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh, modes} from '../src/game.js'
import {dailyTasks, claimDaily} from '../src/daily.js'
import {maps} from '../src/maps.js'
import {mission} from '../src/operations.js'
import {departure, shortcuts} from '../src/lobby-ui.js'

test('the departure ticket uses the selected battlefield, timer, payout and delivery rule',()=>{
 const s=fresh()
 for(const map of maps){
   s.mapId=map.id
   const base=mission(map)
   for(const [i,mode] of modes.entries()){
     s.mode=i
     const ticket=departure(s)
     assert.equal(ticket.map.id,map.id)
     assert.equal(ticket.mode.dur,mode.dur)
     assert.equal(ticket.order.reward,Math.round(base.reward*mode.mult))
     assert.equal(ticket.order.title,base.title)
     assert.equal(ticket.order.exit,base.exit)
   }
 }
})

test('an old save defaults to the port and shows earned medals only on their map',()=>{
 const s=fresh()
 delete s.mapId
 delete s.medals
 assert.equal(departure(s).map.id,'port')
 assert.deepEqual(departure(s).stars,[false,false,false])
 s.medals={port:5,mine:3}
 assert.deepEqual(departure(s).stars,[true,false,true])
 s.mapId='mine'
 assert.deepEqual(departure(s).stars,[true,true,false])
})

test('the preparation shortcuts reflect inventory quantity and backpack upgrades',()=>{
 const s=fresh()
 s.stock[1]=3
 s.stock[2]=2
 s.bag=2
 const [store,gear]=shortcuts(s)
 assert.equal(store.info,'物资 5 件')
 assert.equal(gear.info,'背包 10 格')
})

test('the reward shortcut opens a tab with a claim and counts each reward once',()=>{
 const s=fresh(), menu=()=>shortcuts(s).find(entry=>entry.id==='tasks')
 assert.equal(menu().ready,0)
 s.wins=1
 assert.equal(menu().action,'career')
 const [task]=dailyTasks(s)
 s.daily.progress[task.id]=task.goal
 assert.equal(menu().ready,2)
 assert.equal(menu().action,'tasks')
 claimDaily(s,task.id)
 assert.equal(menu().action,'career')
 assert.equal(menu().ready,1)
 s.claimed.push(0)
 assert.equal(menu().ready,0)
 assert.equal(menu().action,'tasks')
 assert.equal(menu().info,'每日 1 / 3')
})
