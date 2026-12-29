import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,DirectionalLight,HemisphereLight} from 'three'
import {makeLobby} from '../src/lobby.js'
import {fresh, modes} from '../src/game.js'
import {dailyTasks, claimDaily} from '../src/daily.js'
import {maps} from '../src/maps.js'
import {mission} from '../src/operations.js'
import {adjacentMap, departure, shortcuts} from '../src/lobby-ui.js'

test('quick map arrows wrap, preserve the chosen difficulty and include the required exit',()=>{
 const s={...fresh(),mode:2}
 assert.equal(adjacentMap(undefined,-1),maps.at(-1))
 for(const map of maps){
   const next=adjacentMap(map.id,1)
   assert.equal(adjacentMap(next.id,-1),map)
   s.mapId=next.id
   const view=departure(s)
   assert.equal(view.mode,modes[2])
   assert.equal(view.map,next)
   if(view.order.exit!=null)assert.ok(view.order.objective.includes(next.exits[view.order.exit].name))
 }
 assert.equal(s.mapId,maps[0].id)
})

test('harbor loads the saved time, blends from the current light and respects reduced motion',()=>{
 const scene=new Scene(),sun=new DirectionalLight(),hemi=new HemisphereLight()
 const harbor=makeLobby(scene,{sun,hemi},2)
 const stars=scene.getObjectByName('海上星空')
 assert.equal(stars.visible,true)
 assert.equal(stars.material.opacity,1)
 const night=sun.color.clone()
 harbor.update(1,0)
 harbor.update(1.25,0)
 assert.equal(stars.material.opacity,.5)
 const midway=sun.color.clone()
 assert.ok(!midway.equals(night))
 harbor.update(1.25,1)
 assert.ok(sun.color.equals(midway))
 harbor.update(1.75,1)
 assert.equal(stars.visible,false)
 assert.ok(!sun.color.equals(midway))
 harbor.update(1.76,2,true)
 assert.equal(stars.material.opacity,1)
 assert.equal(sun.color.getHex(),night.getHex())
})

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
