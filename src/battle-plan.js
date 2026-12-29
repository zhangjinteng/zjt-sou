import {modes, clock} from './game.js'
import {maps, mapFor} from './maps.js'
import {mission, scanSeconds} from './operations.js'
import {I, mapArt} from './art.js'
import {price, weather, btn} from './widgets.js'

function choice(name,value,checked,label,body){
 return `<label><input type="radio" name="${name}" value="${value}" aria-label="${label}" ${checked?'checked':''}>
   <span class="plan-card">${body}<i>${I('Check')}</i></span></label>`
}

function briefing(map,mode){
 const op=mission(map,modes[mode].mult)
 return `<div class="scenery">${mapArt(mode,map.id,'route')}
    <b>${map.name}</b><span>${map.hint}</span>
   </div>
   <div class="plan-info">
    <b>${I('Target')}${op.title}${price(op.reward)}</b>
    <p>在${op.site.name}停留 ${scanSeconds} 秒，${op.objective}</p>
    <div>${I('LogOut')}<strong>撤离点</strong>${map.exits.map(exit=>exit.name).join(' / ')}</div>
    <div>${I('Skull')}<strong>队长驻地</strong>${map.bossZone}</div>
   </div>`
}

export function battlePlan(s){
 const selected=mapFor(s.mapId)
 const options=maps.map(map=>{
   const bits=s.medals?.[map.id]||0
   const stars=[1,2,4].map(bit=>bits&bit?'★':'☆').join('')
   return choice('mapId',map.id,map===selected,map.name,
     '<span class="terrain-art">'+mapArt(s.mode,map.id,'picker')+'</span><b>'+map.name+'</b><span class="plan-stars" aria-hidden="true">'+stars+'</span>')
 })
 return {
   title:'选择战场', layout:'atlas',
   extra:btn('shuffle',I('RefreshCw')+'随机选图','shuffle'),
   part:`<div class="terrains" role="radiogroup" aria-label="地图">${options.join('')}
     <div class="star-key">${I('Star')}<span>成功撤离、完成委托、击败队长并撤离<br>各得一枚星章，可分局收集</span></div>
    </div>
    <div class="plan-side">
     <div class="briefing" aria-live="polite">${briefing(selected,s.mode)}</div>
     <div class="difficulties" role="radiogroup" aria-label="行动难度">
       ${modes.map((m,i)=>choice('mode',i,i===s.mode,m.sky+' · '+m.level,
         `<b>${weather(i)}${m.level}</b><span>${m.sky} · ${clock(m.dur)}</span>
          <span>${m.count} 名守卫</span><strong>赏金 ×${m.mult}</strong>`)).join('')}
     </div>
    </div>`,
   footer:`<b class="itinerary">${I('MapPin')}<span>${selected.name} · ${modes[s.mode].level}</span></b>`+
    btn('confirmplan','确认选择'+I('Check'),'gold')
 }
}

// The picker is a draft. Only confirmation copies these two radio values to the save.
export function draftPlan(panel){
 return {mapId:panel.querySelector('[name="mapId"]:checked').value,
   mode:Number(panel.querySelector('[name="mode"]:checked').value)}
}
export function updatePlan(panel,input){
 const {mapId,mode}=draftPlan(panel)
 const map=mapFor(mapId)
 if(input.name==='mode'){
   for(const radio of panel.querySelectorAll('[name="mapId"]')){
     radio.parentElement.querySelector('.mapart').outerHTML=mapArt(mode,radio.value,'picker')
   }
 }
 panel.querySelector('.briefing').innerHTML=briefing(map,mode)
 panel.querySelector('.itinerary span').textContent=map.name+' · '+modes[mode].level
}
