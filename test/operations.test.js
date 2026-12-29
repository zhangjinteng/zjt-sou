import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {Raid, fresh, credit, dist, modes} from '../src/game.js'
import {makeIsland} from '../src/island.js'
import {maps} from '../src/maps.js'
import {navigate, updateNavigation} from '../src/navigation.js'
import {mission, progress, scanSeconds} from '../src/operations.js'
import {pinAt} from '../src/route.js'

// Drive the same inputs as the touch controls. No teleporting, removing
// guards, forced loot, damage overrides or direct grants of mission credit.
function play(run){
 const {p,operation:op}=run
 for(let frame=0;frame<30*60&&!run.closed;frame++){
   if(frame%4===0)navigate(run)
   const {target,route}=run.nav
   assert.ok(target,run.nav.label)
   const step=route[1]||target,d=dist(p,step)
   const stop=dist(p,target)<(op.ready?1.3:!op.activated||op.kind==='defend'?1.1:1.65)
   const fight=['boss','kills','crown'].includes(op.kind)&&op.activated&&!op.ready&&target.name!=='金冠'
   const enemy=run.target()
   if(!p.cool&&p.health<=105)run.activate()
   if(!p.heal&&p.health<87&&p.meds&&!run.search)run.heal()
   const loot=op.activated&&!op.ready&&!fight&&op.kind!=='defend'&&run.nearest&&dist(run.nearest,target)<.3
   if(!p.reload&&!p.heal&&!run.search&&loot&&run.visible(p,target))run.interact()
   if(!enemy&&!run.search&&!p.heal&&!p.reload&&p.ammo<14)run.reload()
   const wait=run.search||stop||(fight&&enemy&&dist(p,enemy)<8)||d<.065
   const fire=!!enemy
   run.step(1/30,wait?{fire}:{fire,x:(step.x-p.x)/d,z:(step.z-p.z)/d})
 }
 assert.equal(run.reason,'撤离',run.map.name+' · '+run.nav.label)
 assert.ok(run.kills>0&&op.activated&&op.ready&&op.complete)
}

for(const map of maps){
 test(map.name+' has a clear site, a playable commission and a single payout',()=>{
   const {blocks}=makeIsland(new Scene(),map)
   // Take the same unlocked rifle and upgraded vest into every commission.
   const save={...fresh(),mapId:map.id,hero:2,weapon:2,unlocked:[0,2],armor:4}
   for(const [mode,spec] of modes.entries()){
     const run=new Raid({...save,mode},blocks,106)
     const {site,reward}=run.operation
     assert.ok(run.clear(site.x,site.z,site.radius))
     assert.ok(run.boxes.every(box=>dist(box,site)>site.radius+1))
     assert.equal(navigate(run).target.name,site.name)
     assert.equal(reward,Math.round(mission(map).reward*spec.mult))
     if(mode!==0)continue
     play(run)
     assert.equal(run.bounty,Math.floor(180+run.kills*55+run.value*.12+run.elite*450)+reward)
     const balance=save.coins
     credit(save,run)
     credit(save,run)
     assert.equal(save.coins,balance+run.bounty)
     assert.equal(save.raids,1)
     assert.equal(save.medals[map.id],run.elite?7:3)
   }
 })
}

function solo(mapId,mode=0){
 const run=new Raid({...fresh(),mapId,mode},[],5)
 run.enemies.length=0
 return run
}
function stay(run,point,seconds){
 Object.assign(run.p,{x:point.x,z:point.z})
 run.step(seconds,{})
}

test('interrupted activation restarts, defence pauses instead of resetting',()=>{
 for(const fps of [15,30,60,120]){
   const r=solo('snow'),op=r.operation
   const wait=seconds=>{for(let i=0;i<seconds*fps;i++)r.step(1/fps,{})}
   stay(r,op.site,1)
   stay(r,{x:op.site.x+3,z:op.site.z},.1)
   assert.equal(op.elapsed,0)
   stay(r,op.site,scanSeconds-.05)
   assert.equal(op.activated,false)
   r.step(.05,{});wait(2)
   assert.ok(op.activated)
   stay(r,{x:op.site.x+3,z:op.site.z},1)
   assert.ok(Math.abs(progress(r)-2)<1e-7)
   stay(r,op.site,0);wait(op.goal-2)
   assert.ok(op.ready&&!op.complete)
   assert.equal(op.fraction,1)
 }
})

test('early cargo counts, and the designated exit only gates the bonus',()=>{
 for(const index of [0,1]){
   const r=solo('airfield',2),op=r.operation
   r.collect(op.cargo)
   assert.ok(!op.ready)
   stay(r,op.site,scanSeconds)
   assert.ok(op.ready)
   assert.equal(navigate(r).target.name,r.exits[1].name)
   stay(r,r.exits[index],3.1)
   assert.ok(r.win)
   assert.equal(op.complete,index===1)
   const save=fresh()
   credit(save,r)
   assert.equal(save.stock[r.bag[0].id],1)
   assert.equal(r.bounty,Math.floor((180+r.value*.12)*2.3)+(index?op.reward:0))
 }
})

test('death, timeout or quitting loses even a ready commission',()=>{
 for(const reason of ['倒地','超时','放弃']){
   const r=solo('wind'),s=fresh()
   stay(r,r.operation.site,scanSeconds)
   assert.ok(r.operation.ready)
   r.finish(reason)
   credit(s,r)
   assert.equal(r.operation.complete,false)
   assert.equal(s.coins,fresh().coins)
   assert.deepEqual(s.medals,{})
 }
})

test('legacy saves earn independent stars across raids without clearing old rewards',()=>{
 const s=fresh()
 delete s.medals
 s.claimed=[1]
 for(const [i,expected] of [1,2,4,0].entries()){
   const r=solo('port')
   if(i===1){r.collect(r.operation.cargo);stay(r,r.operation.site,scanSeconds)}
   if(i===2)r.elite=1
   stay(r,r.exits[0],3.1)
   credit(s,r)
   assert.equal(r.newMedals,expected)
 }
 assert.equal(s.medals.port,7)
 assert.deepEqual(s.claimed,[1])
})

test('airdrop and boss drops do not count as gold caches',()=>{
 const r=solo('mine')
 r.boxes.push({air:true,rare:true,open:true},{drop:true,rare:true,open:true})
 stay(r,r.operation.site,scanSeconds)
 assert.equal(progress(r),0)
 assert.equal(navigate(r).target.name,'高级补给')
})

test('an overlapping guard drop cannot steal a marked cache or interrupt its search',()=>{
 const r=solo('port'),op=r.operation
 stay(r,op.site,scanSeconds)
 navigate(r)
 const drop={x:op.cargo.x+1.5,z:op.cargo.z,drop:true,open:false}
 r.boxes.unshift(drop)
 stay(r,drop,.1)
 assert.equal(r.nearest,op.cargo)
 r.interact()
 navigate(r,'off')
 r.step(1.3,{})
 assert.ok(op.ready&&op.cargo.open&&!drop.open)
})

test('manual marks follow the captain and revert to the mission when a target disappears',()=>{
 const r=new Raid(fresh(),[],9)
 const captain=r.enemies.find(e=>e.boss)
 navigate(r,'pin',pinAt(r,captain.x,captain.z))
 captain.x+=1
 navigate(r)
 assert.equal(r.nav.target.x,captain.x)
 captain.dead=true
 updateNavigation(r)
 assert.equal(r.nav.mode,'mission')
 assert.equal(r.nav.target.name,r.operation.site.name)
})

test('the two intel routes on each recovery map have different accessible caches',()=>{
 for(const map of maps.filter(m=>mission(m).kind==='cargo')){
   const {blocks}=makeIsland(new Scene(),map)
   const [a,b]=[106,107].map(seed=>new Raid({...fresh(),mapId:map.id},blocks,seed))
   assert.ok(dist(a.operation.cargo,b.operation.cargo)>10)
   for(const r of [a,b]){
     assert.ok(r.boxes.includes(r.operation.cargo))
     assert.ok(dist(r.operation.site,r.operation.cargo)>14)
   }
 }
})

test('route modes and refresh leave AI and combat state alone',()=>{
 const r=solo('port')
 const field=r.field.slice()
 const pin=pinAt(r,r.boxes[0].x,r.boxes[0].z)
 assert.deepEqual(navigate(r,'pin',pin).target,pin)
 stay(r,r.operation.site,scanSeconds)
 updateNavigation(r)
 assert.deepEqual(r.nav.target,pin)
 assert.equal(navigate(r,'mission').target.name,r.operation.item)
 assert.ok(r.exits.some(e=>navigate(r,'exit').target.name===e.name))
 assert.equal(navigate(r,'off').target,null)
 assert.equal(r.nav.route.length,0)
 assert.equal(r.time.toFixed(3),scanSeconds.toFixed(3))
 const after=r.field.slice()
 assert.notDeepEqual(after,field) // The physics steps updated the AI from its starting cell.
 for(const mode of ['exit','mission','off'])navigate(r,mode)
 assert.deepEqual(r.field,after)
})
