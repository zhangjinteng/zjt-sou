import {heroes, skills, guns, modes, upgrades, bonus, clock, money} from './game.js'
import {mapFor} from './maps.js'
import {mission} from './operations.js'
import {taskGroups} from './task-board.js'
import {I, logo, badges, gunArt, mapArt} from './art.js'
import {portrait} from './portraits.js'
import {btn, price, icon, weather} from './widgets.js'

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

function crew(s){
 const hero=heroes[s.hero], skill=skills[s.hero]
 function neighbor(offset){
   const other=heroes[(s.hero+offset+heroes.length)%heroes.length]
   const prev=offset<0
   return btn(prev?'prev':'next', portrait(other.kind)+I(prev?'ChevronLeft':'ChevronRight'),
     'crew-swap '+other.kind, (prev?'上一位队员':'下一位队员')+'，'+other.name)
 }
 return `<div class="chooser" role="group" aria-label="选择队员">
   ${neighbor(-1)}
   ${btn('hero','<b>'+hero.name+'</b><small>'+I(skill.icon)+skill.name+'<span>'+I('Heart')+hero.hp+'</span></small>','identity','队员特长，'+hero.name+'，'+hero.hint)}
   ${neighbor(1)}
 </div>`
}

function dispatch(s){
 const {map,mode,stars,order}=departure(s)
 const postcard=`${mapArt(s.mode,map.id)}
   <span class="maplabel"><b>${I('MapPin')}${map.name}</b>
     <small>${I('Clock3')}${clock(mode.dur)}<span>赏金 ×${mode.mult}</span></small>
   </span>
   <span class="map-edit">换图${I('ChevronRight')}</span>`
 const job=`<span class="order-tag">${I('Target')}委托</span>
   <b>${order.title}</b>${price(order.reward)}${I('ChevronRight')}`
 return `<section class="deploy" aria-label="出击计划">
   <div class="ticket">
     ${btn('mode',postcard,'destination','选择战场，'+map.name+'，'+mode.sky+'，'+mode.level)}
     <div class="conditions" role="group" aria-label="快速切换难度">
       ${modes.map((m,i)=>`<button type="button" data-do="difficulty:${i}" aria-pressed="${i===s.mode}"
         aria-label="${m.sky} · ${m.level}" title="${m.sky} · ${m.level} · ${m.count} 名守卫">${weather(i)}${m.level}</button>`).join('')}
     </div>
     ${btn('journey',job,'dispatch-order','查看战场委托，'+order.title+'，赏金 '+money(order.reward))}
     <span class="ticket-stars" role="img" aria-label="本图星章 ${stars.filter(Boolean).length} / 3">
       ${stars.map(lit=>'<i class="'+(lit?'lit':'')+'">'+I('Star')+'</i>').join('')}
     </span>
   </div>
   ${btn('start',I('Crosshair')+'开始行动'+I('ChevronsRight'),'launch','开始行动')}
 </section>`
}

export function lobby(s){
 const gun=guns[s.weapon]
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
   btn(action||id,badges[id]+'<span>'+name+'<small>'+info+'</small></span>'+(ready?'<i>'+ready+'</i>':''),'stickerbtn',name+'，'+(ready?ready+' 项奖励可领':info))
 ).join('')}</nav>
 ${btn('gear',gunArt(s.weapon)+'<b>'+gun.name+'<small>'+gun.type+'</small></b><i>'+I('RefreshCw')+'</i>','loadout','更换武器，当前为'+gun.name)}
 ${crew(s)}
 ${dispatch(s)}
 </div>`
}
