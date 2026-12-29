import {heroes, skills, guns, modes, upgrades, bonus, clock, money} from './game.js'
import {maps, mapFor} from './maps.js'
import {mission} from './operations.js'
import {taskGroups} from './task-board.js'
import {I, logo, badges, gunArt, mapArt} from './art.js'
import {portrait} from './portraits.js'
import {btn, price, icon, weather} from './widgets.js'

export function adjacentMap(id,step){
 return maps[(maps.indexOf(mapFor(id))+step+maps.length)%maps.length]
}

export function departure(s){
 const map=mapFor(s.mapId), mode=modes[s.mode]
 const stars=[1,2,4].map(bit=>!!(s.medals?.[map.id]&bit))
 return {map,mode,stars,order:mission(map,mode.mult)}
}

export function shortcuts(s){
 const {daily,dailyReady,careerReady}=taskGroups(s)
 const ready=dailyReady+careerReady
 const done=daily.filter(t=>t.progress>=t.goal).length
 return [
   {id:'store',name:'仓库',info:'物资 '+money(s.stock.reduce((a,b)=>a+b,0))+' 件'},
   {id:'gear',name:'整备',info:'背包 '+bonus(upgrades[0],s)+' 格'},
   {id:'tasks',name:'任务',info:ready?'可领奖励':'每日 '+done+' / '+daily.length,ready,
     action:careerReady&&!dailyReady?'career':'tasks'}
 ]
}

export function crew(s){
 const hero=heroes[s.hero], skill=skills[s.hero]
 const faces=heroes.map((h,i)=>`<button type="button" data-do="member:${i}"
   class="crew-swap ${h.kind}" aria-pressed="${s.hero===i}" aria-label="选择${h.name}" title="${h.name} · ${skills[i].name}">
   ${portrait(h.kind)}${i===s.hero?'<i>'+I('Check')+'</i>':''}</button>`).join('')
 const name=`<b>${hero.name}${I('ChevronRight')}</b>
   <small>${I(skill.icon)}${skill.name}<span>${I('Heart')}${hero.hp}</span></small>`
 return `<div class="chooser" role="group" aria-label="选择队员">
   ${faces}
   ${btn('hero',name,'identity','队员特长，'+hero.name+'，'+hero.hint+'，'+skill.name+'，生命 '+hero.hp)}
 </div>`
}

function loadout(s){
 const gun=guns[s.weapon]
 const stats=upgrades.map(u=>{
   const value=bonus(u,s)
   return {icon:u[6],label:u[2]+' '+value+' '+u[3],value}
 })
 const weapon=`<span class="weapon">${gunArt(s.weapon)}
    <b>${gun.name}<small>${gun.type}</small></b>${I('RefreshCw')}</span>
   <span class="kit">${stats.map(v=>'<span title="'+v.label+'">'+I(v.icon)+v.value+'</span>').join('')}</span>`
 return btn('gear',weapon,'loadout','更换武器，当前为'+gun.name+'，'+stats.map(v=>v.label).join('，'))
}

export function dispatch(s){
 const {map,mode,stars,order}=departure(s)
 const number=String(maps.indexOf(map)+1).padStart(2,'0')
 const postcard=`${mapArt(s.mode,map.id,'lobby')}
   <span class="maplabel">
     <span class="map-index">${I('Map')}${number} / ${maps.length}</span>
     <b>${map.name}</b>
     <span class="ticket-stars" aria-hidden="true">
       ${stars.map(lit=>'<i class="'+(lit?'lit':'')+'">'+I('Star')+'</i>').join('')}
     </span>
   </span>
   <span class="map-edit">换图${I('ChevronRight')}</span>`
 const job=`<b>${I('Target')}<em>委托</em>${order.title}</b>${price(order.reward)}
   <small>${order.objective}</small>${I('ChevronRight')}`
 return `<section class="deploy" aria-label="出击计划">
   <div class="ticket">
     <div class="chart">
       ${btn('mode',postcard,'destination','选择战场，'+map.name+'，'+mode.sky+'，'+mode.level+'，本图星章 '+stars.filter(Boolean).length+' / 3')}
       <div class="map-turn">
         ${btn('field:-1',I('ChevronLeft'),'','上一张地图，'+adjacentMap(map.id,-1).name+' (A)')}
         ${btn('field:1',I('ChevronRight'),'','下一张地图，'+adjacentMap(map.id,1).name+' (D)')}
       </div>
     </div>
     <div class="mission-facts">
       <span>${I('Clock3')}${clock(mode.dur)}</span>
       <span>${I('Skull')}${mode.count} 名守卫</span>
       <span>赏金 ×${mode.mult}</span>
     </div>
     <div class="conditions" role="group" aria-label="快速切换难度">
       ${modes.map((m,i)=>`<button type="button" data-do="difficulty:${i}" aria-pressed="${i===s.mode}"
         aria-label="${m.sky} · ${m.level}" title="${m.sky} · ${m.level} · ${m.count} 名守卫">${weather(i)}${m.level}</button>`).join('')}
     </div>
     ${btn('journey',job,'dispatch-order','查看战场委托，'+order.title+'，'+order.objective+'，赏金 '+money(order.reward))}
   </div>
   ${btn('start',I('Crosshair')+'开始行动'+I('ChevronsRight'),'launch','开始行动')}
 </section>`
}

export function lobby(s){
 return `<div class="harbor">
 <div class="brand" aria-label="尾巴行动">${logo}
   <div class="wordmark"><h1>尾巴<span>行动</span></h1><div class="sublogo"><b></b>TAIL OPS<b></b></div></div>
 </div>
 <div class="tools">
   ${btn('store',price(s.coins)+'<b>'+I('Plus')+'</b>','wealth','仓库与金币')}
   ${icon('guide','CircleHelp','玩法指南')}${icon('sound',s.sound?'Volume2':'VolumeX',s.sound?'关闭音效':'开启音效')}
   ${icon('settings','Settings','设置')}${btn('fullscreen','','round')}
 </div>
 <nav class="menu" aria-label="行动准备">${shortcuts(s).map(({id,action,name,info,ready})=>
   btn(action||id,badges[id]+'<span>'+name+'<small>'+info+'</small></span>'+I('ChevronRight')+(ready?'<i>'+ready+'</i>':''),'stickerbtn',name+'，'+(ready?ready+' 项奖励可领':info))
 ).join('')}</nav>
 ${loadout(s)}
 ${crew(s)}
 ${dispatch(s)}
 </div>`
}
