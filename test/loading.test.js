import test from 'node:test'
import assert from 'node:assert/strict'
import {loadLobby} from '../src/loading.js'

test('startup yields between stages and only reaches 100 after the first lobby frame',async()=>{
 const events=[]
 await loadLobby({
   create:()=>events.push('view'),
   assemble:()=>events.push('home'),
   draw:()=>events.push('draw'),
   report:percent=>events.push(percent),
   frame:()=>events.push('frame')
 })
 assert.deepEqual(events,[35,'frame','view',70,'frame','home',85,'frame','draw','frame',100])
})

for(const phase of ['create','assemble','draw']){
 test('a failed '+phase+' step never reports a ready lobby',async()=>{
   const progress=[]
   const noop=()=>{}
   await assert.rejects(loadLobby({
     create:noop,assemble:noop,draw:noop,frame:noop,
     [phase]:()=>{throw new Error(phase)},
     report:percent=>progress.push(percent)
   }),{message:phase})
   assert.ok(!progress.includes(100))
 })
}
