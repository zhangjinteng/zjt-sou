import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Raid,fresh} from '../src/game.js'
import {makeIsland} from '../src/island.js'
import {maps} from '../src/maps.js'
import {routeTo,pinAt} from '../src/route.js'

const point=({x,z})=>({x,z})

function follow(run,target){
 const path=routeTo(run,target),player=point(run.p)
 assert.deepEqual(path[0],player)
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i]
   const dx=b.x-a.x,dz=b.z-a.z,steps=Math.ceil(Math.hypot(dx,dz)/.04)
   assert.ok(steps>0)
   for(let j=1;j<=steps;j++){
     assert.ok(run.clear(a.x+dx*j/steps,a.z+dz*j/steps,.52))
     run.move(player,dx/steps,dz/steps)
   }
   assert.ok(Math.hypot(player.x-b.x,player.z-b.z)<1e-7)
 }
 return path.at(-1)
}

for(const map of maps){
 test(map.name+' routes to both exits, the boss and every cache without disturbing combat',()=>{
   const {blocks}=makeIsland(new Scene(),map)
   const run=new Raid({...fresh(),mapId:map.id},blocks,57)
   const {field,walk,queue,p}=run
   const before=structuredClone({field,walk,queue,p})
   const boss=run.enemies.find(e=>e.boss)
   for(const target of [...run.exits,boss,...run.boxes]){
     assert.deepEqual(follow(run,target),point(target))
   }
   for(const exit of run.exits){
     assert.deepEqual(pinAt(run,exit.x+.3,exit.z-.2),{...point(exit),name:exit.name})
   }
   assert.equal(pinAt(run,boss.x,boss.z).name,'队长')
   const cover=blocks[0]
   const pin=pinAt(run,cover.x,cover.z)
   assert.ok(run.clear(pin.x,pin.z,.52))
   assert.deepEqual(follow(run,pin),point(pin))
   assert.deepEqual({field:run.field,walk:run.walk,queue:run.queue,p:run.p},before)
 })
}

test('nearby active objectives take priority, spent markers are ignored',()=>{
 const run=new Raid(fresh(),[],7)
 const click=()=>pinAt(run,0,0)
 run.exits=[{x:2.8,z:0,name:'渡口'}]
 run.operation={site:{x:0,z:2,name:'信标'}}
 run.enemies=[{x:1,z:0,boss:true}]
 run.drop={x:0,z:1,air:true}
 run.boxes=[{x:.4,z:0},{x:.1,z:.1,rare:true}]
 assert.deepEqual(click(),run.exits[0])
 run.exits[0].x=2.81
 assert.deepEqual(click(),run.operation.site)
 run.operation=null
 assert.equal(click().name,'队长')
 run.enemies[0].dead=true
 assert.equal(click().name,'空投')
 run.drop.expired=true
 assert.equal(click().name,'高级补给')
 run.boxes[1].open=true
 assert.equal(click().name,'补给箱')
 run.boxes[0].open=true
 assert.deepEqual(click(),{x:0,z:0,name:'标记点'})
})

test('unreachable targets stop at the nearest connected cell, even after player moves',()=>{
 const run=new Raid(fresh(),[{x:0,z:0,w:3,d:64}],7)
 Object.assign(run.p,{x:-2.04,z:.5}) // clear player, blocked cell centre
 const target={x:12,z:.5}
 assert.deepEqual(follow(run,target),{x:-2.5,z:.5})
 Object.assign(run.p,{x:12,z:.5})
 assert.deepEqual(follow(run,{x:-10,z:.5}),{x:2.5,z:.5})
 assert.deepEqual(routeTo(run,run.p),[point(run.p)])
})

test('perimeter cover allows a narrow passage without connecting opposite edges',()=>{
 const run=new Raid(fresh(),[{x:-8,z:-29,w:6,d:3}],7)
 Object.assign(run.p,{x:-7,z:-31.1})
 const target={x:-6,z:-22}
 assert.deepEqual(follow(run,target),target)
 Object.assign(run.p,target)
 assert.deepEqual(follow(run,{x:-8,z:-31.3}),{x:-8,z:-31.3})
})

test('invalid markers are discarded and off-chart clicks remain on map',()=>{
 const run=new Raid(fresh(),[],7)
 for(const n of [NaN,Infinity,-Infinity,undefined,null,'5']){
   assert.deepEqual(routeTo(run,{x:3,z:n}),[])
   assert.equal(pinAt(run,n,2),null)
 }
 assert.deepEqual(routeTo(run,null),[])
 assert.equal(pinAt(null,1,1),null)
 const pin=pinAt(run,35,-35)
 assert.deepEqual(point(pin),{x:31.47,z:-31.47})
 assert.equal(routeTo(run,pin).length,2)
 assert.deepEqual(follow(run,pin),point(pin))
})
