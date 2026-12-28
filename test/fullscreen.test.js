import test from 'node:test'
import assert from 'node:assert/strict'
import {isFullscreen,toggleFullscreen} from '../src/fullscreen.js'

for(const prefix of ['','webkit']){
 test((prefix||'standard')+' fullscreen uses the page and follows browser exits',async()=>{
   const element=prefix?'webkitFullscreenElement':'fullscreenElement'
   const doc={
     documentElement:{
       [prefix?'webkitRequestFullscreen':'requestFullscreen'](){doc[element]=this}
     },
     [prefix?'webkitExitFullscreen':'exitFullscreen'](){this[element]=null}
   }
   assert.equal(isFullscreen(doc),false)
   const entering=toggleFullscreen(doc,assert.fail)
   assert.equal(doc[element],doc.documentElement)
   await entering
   assert.equal(isFullscreen(doc),true)
   await toggleFullscreen(doc,assert.fail)
   assert.equal(isFullscreen(doc),false)
   await toggleFullscreen(doc,assert.fail)
   doc[element]=null // User exited with Esc or a system gesture.
   assert.equal(isFullscreen(doc),false)
 })
}

test('unavailable and denied requests provide feedback without a false active state',async()=>{
 const doc={documentElement:{}},notes=[]
 const notify=text=>notes.push(text)
 await toggleFullscreen(doc,notify)
 assert.match(notes[0],/不支持/)
 doc.documentElement.requestFullscreen=async()=>{throw new Error('not granted')}
 await toggleFullscreen(doc,notify)
 assert.match(notes[1],/未能进入/)
 assert.equal(isFullscreen(doc),false)
})
