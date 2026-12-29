import test, {before, after} from 'node:test'
import assert from 'node:assert/strict'
import {dialog} from '../src/panels.js'
import {fresh, guns, heroes, skills, loot, money, modes} from '../src/game.js'
import {maps} from '../src/maps.js'
import {mission} from '../src/operations.js'
import {worth} from '../src/dock.js'

// Only Lucide's decorative SVGs need a document. The labels, costs, goals
// and control states under test all come from the real dialog templates.
before(()=>{
 globalThis.document={createElementNS:()=>({setAttribute(){},appendChild(){},outerHTML:'<svg/>'})}
})
after(()=>{delete globalThis.document})

test('each lobby dialog has one named modal, a close action and no broken content',()=>{
 for(const id of ['store','gear','hero','settings','guide','tasks','journey','career','mode']){
   const html=dialog(id,fresh())
   assert.match(html,/role="dialog" aria-modal="true" aria-label="[^"]+"/)
   assert.match(html,/data-do="close"/)
   assert.doesNotMatch(html,/undefined|NaN/)
   assert.equal(html.match(/role="dialog"/g).length,1)
 }
})

test('each map previews the selected reward, activation site, exits and captain at all three difficulty levels',()=>{
 for(const map of maps)for(const [mode,m] of modes.entries()){
   const s={...fresh(),mapId:map.id,mode}
   const job=mission(map,m.mult)
   const html=dialog('mode',s)
   assert.equal(html.match(/name="mapId"/g).length,maps.length)
   assert.equal(html.match(/name="mode"/g).length,modes.length)
   assert.equal(html.match(/ checked/g).length,2)
   for(const part of [job.site.name,job.objective,money(job.reward),map.bossZone,map.name+' · '+m.level,...map.exits.map(exit=>exit.name)])
     assert.ok(html.includes(part),part)
 }
})

test('warehouse sells by original item ID in descending value order and offers no sale on an empty save',()=>{
 const s=fresh()
 assert.doesNotMatch(dialog('store',s),/data-do="sell/)
 s.stock[2]=3
 s.stock[9]=2
 const expected=3*loot[2].price+2*loot[9].price
 const html=dialog('store',s)
 assert.equal(worth(s),expected)
 assert.deepEqual([...html.matchAll(/data-do="sell:(\d+)"/g)].map(m=>m[1]),['9','2'])
 assert.ok(html.includes(money(expected)))
 assert.ok(html.includes('库存 3'))
})

test('armory distinguishes owned, active, locked and fully upgraded equipment',()=>{
 const s={...fresh(),weapon:1,unlocked:[0,1],bag:4}
 const html=dialog('gear',s)
 assert.match(html,/data-do="gun:1" aria-pressed="true"/)
 assert.equal(html.match(/解锁/g).length,1)
 assert.ok(html.includes(money(guns[2].price)))
 assert.doesNotMatch(html,/data-do="upgrade:bag"/)
 assert.match(html,/已满级/)
 assert.match(html,/data-do="upgrade:med"/)
})

test('roster shows each operator’s real skill and roll cooldown',()=>{
 const html=dialog('hero',{...fresh(),hero:2})
 assert.match(html,/data-do="member:2"[^>]+aria-pressed="true"/)
 for(const [i,h] of heroes.entries()){
   assert.ok(html.includes(skills[i].name))
   assert.ok(html.includes(h.cd+' 秒'))
   assert.ok(html.includes('生命 '+h.hp))
 }
})

test('guide opens the appropriate input tab and settings read the saved switches',()=>{
 const s={...fresh(),quality:0,fps:true,sound:false}
 assert.match(dialog('guide',s,null,true),/id="guide-1" checked/)
 assert.match(dialog('guide',s,null,false),/id="guide-0" checked/)
 const html=dialog('settings',s)
 assert.match(html,/aria-label="显示帧率" aria-checked="true"/)
 assert.match(html,/aria-label="渲染画质" aria-checked="false"/)
 assert.match(html,/aria-label="游戏音效" aria-checked="false"/)
 assert.match(html,/流畅/)
})
