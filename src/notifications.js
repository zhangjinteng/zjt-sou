import {money} from './game.js'

export function createNotifications(render){
 const rows={},timers={}
 const paint=()=>render([rows.loot,rows.note].filter(Boolean).join('\n'))
 function set(key,text,duration){
   clearTimeout(timers[key])
   rows[key]=text
   timers[key]=setTimeout(()=>{rows[key]='';paint()},duration)
   paint()
 }
 return {
   message:(text,duration=1950)=>set('note',text,duration),
   pickup({note='',item,ammo,med,armor}){
     const parts=[note+(item?item.name+' +'+money(item.price):''),'弹药 +'+ammo]
     if(med)parts.push('急救包 +1')
     if(armor>0)parts.push('护甲 +'+armor)
     set('loot',parts.filter(Boolean).join('　'),2400)
   },
   clear(){
     clearTimeout(timers.loot);clearTimeout(timers.note)
     rows.loot=rows.note=''
     paint()
   }
 }
}
