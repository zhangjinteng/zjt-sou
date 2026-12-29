import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Raid, dist, fresh, modes} from '../src/game.js'
import {makeIsland} from '../src/island.js'
import {maps, mapFor} from '../src/maps.js'
import {mapArt} from '../src/art.js'
import {updateDrop} from '../src/drop.js'

const cell=({x,z})=>Math.floor(x+32)+64*Math.floor(z+32)

// Follow the navigation field with real movement and collision handling.
function walkTo(run,target){
 run.repath()
 const route=[]
 let k=cell(target)
 assert.ok(run.field[k]>=0)
 while(run.field[k]>0){
   route.push(k)
   k=[k-1,k+1,k-64,k+64].find(n=>run.field[n]===run.field[k]-1)
   assert.notEqual(k,undefined)
 }
 for(const n of [...route,k].reverse()){
   const x=n%64-31.5-run.p.x,z=Math.floor(n/64)-31.5-run.p.z
   const length=Math.hypot(x,z)
   if(length)run.step(length/run.hero.speed,{x:x/length,z:z/length})
   assert.equal(cell(run.p),n)
 }
}

test('legacy profiles and unknown map IDs fall back to the port',()=>{
 const profile=fresh()
 delete profile.mapId
 assert.equal(new Raid(profile,[],1).map.id,'port')
 assert.equal(mapFor('unknown').id,'port')
})

test('all 13 maps have distinct previews in each lighting mode',()=>{
 const ids=['port','mine','snow','shrine','farm','ruins','neon','orbit','wind','candy','lava','coral','airfield']
 assert.equal(maps.length,ids.length)
 assert.deepEqual(new Set(maps.map(m=>m.id)),new Set(ids))
 for(const mode of modes.keys()){
   const cards=maps.map(m=>mapArt(mode,m.id).replaceAll('sky-preview-'+m.id,'sky'))
   assert.ok(cards.every(svg=>!svg.includes('undefined')))
   assert.equal(new Set(cards).size,maps.length)
 }
})

for(const map of maps){
 const {blocks}=makeIsland(new Scene(),map)
 const profile={...fresh(),mapId:map.id}

 test(map.name+' has connected terrain, safe landings and reachable objectives at every difficulty',()=>{
   for(const [i,a] of blocks.entries())for(const b of blocks.slice(i+1)){
     assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2||Math.abs(a.z-b.z)>=(a.d+b.d)/2)
   }
   for(const [mode,spec] of modes.entries())for(const seed of [5,39,2027]){
     const run=new Raid({...profile,mode},blocks,seed)
     assert.equal(run.map,map)
     assert.deepEqual([run.p.x,run.p.z],map.spawn)
     assert.ok(run.field.every((d,i)=>!run.walk[i]||d>=0))
     const first=run.boxes[0]
     assert.deepEqual([first.x,first.z],map.first)
     assert.ok(!first.rare && dist(first,run.p)<5 && run.visible(run.p,first))
     assert.equal(map.caches.length,10)
     assert.equal(run.boxes.length,11)
     assert.equal(run.boxes.filter(box=>box.rare).length,3)
     for(const [i,box] of run.boxes.entries()){
       assert.ok(run.boxes.slice(i+1).every(other=>dist(box,other)>3.8))
       assert.ok(run.exits.every(exit=>dist(box,exit)>3.5))
     }
     assert.equal(run.exits.length,2)
     assert.equal(run.enemies.length,spec.count+1)
     for(const point of [...run.boxes,...run.exits,...run.enemies]){
       assert.ok(run.clear(point.x,point.z,.62)&&run.field[cell(point)]>=0)
     }
     for(const exit of run.exits){
       assert.ok(run.clear(exit.x,exit.z,2.35))
       const guards=run.enemies.filter(g=>g.post===exit)
       assert.equal(guards.length,spec.sentries)
       assert.ok(guards.every(g=>dist(g,exit)>5&&dist(g,exit)<10))
     }
     const boss=run.enemies.find(g=>g.boss)
     assert.deepEqual([boss.x,boss.z],map.boss)
     Object.assign(run.p,{x:boss.x,z:boss.z})
     assert.equal(run.zone,map.bossZone)
   }
 })

 test(map.name+' keeps the airdrop reachable and clear of static caches',()=>{
   for(const seed of [5,39,2027]){
     const run=new Raid(profile,blocks,seed)
     run.searched=2
     updateDrop(run,.01)
     const drop=run.drop
     assert.ok(drop&&run.clear(drop.x,drop.z,1.35)&&run.field[cell(drop)]>=0)
     assert.ok(run.boxes.every(box=>dist(box,drop)>3.8))
     updateDrop(run,8)
     assert.ok(run.boxes.includes(drop))
   }
 })

 test(map.name+' can collect the first cache and walk out through either exit',()=>{
   for(const index of [0,1]){
     const run=new Raid(profile,blocks,57)
     run.enemies.length=0
     walkTo(run,run.boxes[0])
     run.interact()
     run.step(1,{})
     assert.equal(run.bag.length,1)
     walkTo(run,run.exits[index])
     run.step(3,{})
     assert.ok(run.win)
     assert.equal(run.exit,run.exits[index])
   }
 })

 test(map.name+' warns again in the next raid on the same terrain',()=>{
   for(let i=0;i<2;i++){
     const notes=[]
     const run=new Raid(profile,blocks,11,(id,text)=>{if(id==='note')notes.push(text)})
     const {x,z,name}=run.exits[0]
     Object.assign(run.p,{x,z})
     run.step(.1,{})
     assert.equal(notes.filter(note=>note.includes(name)).length,1)
   }
 })
}
