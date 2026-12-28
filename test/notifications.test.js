import test from 'node:test'
import assert from 'node:assert/strict'
import {createNotifications} from '../src/notifications.js'

function setup(t){
 t.mock.timers.enable({apis:['setTimeout']})
 let text=''
 return {...createNotifications(value=>text=value),text:()=>text,tick:ms=>t.mock.timers.tick(ms)}
}

test('loot and airdrop are visible together and expire independently',t=>{
 const {pickup,message,text,tick}=setup(t)
 pickup({item:{name:'藏宝图',price:1200},ammo:32,med:true,armor:10})
 message('高价值空投将在 8 秒后抵达，落点已标记')
 assert.equal(text(),'藏宝图 +1,200　弹药 +32　急救包 +1　护甲 +10\n高价值空投将在 8 秒后抵达，落点已标记')
 tick(1950)
 assert.equal(text(),'藏宝图 +1,200　弹药 +32　急救包 +1　护甲 +10')
 tick(450)
 assert.equal(text(),'')
})

test('repeated pickups replace the previous line and show no bonus at full armor',t=>{
 const {pickup,message,text,tick}=setup(t)
 message('空投已落地',3000)
 pickup({ammo:7,armor:25})
 tick(800)
 pickup({note:'背包已满，保留高价物资',ammo:7,armor:0,box:{rare:true}})
 tick(1600)
 assert.equal(text(),'背包已满，保留高价物资　弹药 +7\n空投已落地')
 tick(600)
 assert.equal(text(),'背包已满，保留高价物资　弹药 +7')
 tick(200)
 assert.equal(text(),'')
})

test('clear cancels both timers before a new raid',t=>{
 const {pickup,message,clear,text,tick}=setup(t)
 pickup({ammo:24});message('急救完成')
 clear()
 assert.equal(text(),'')
 message('新对局',4200)
 tick(2400)
 assert.equal(text(),'新对局')
 tick(1800)
 assert.equal(text(),'')
})
