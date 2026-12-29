import {money,clock} from './game.js'
import {I} from './art.js'
import {btn,price,icon} from './widgets.js'
import {progress,scanSeconds} from './operations.js'
import {dockDialog} from './dock.js'

export {btn,price,icon}
function tile(item){
 return '<div class="item tier'+item.tier+'">'+I(item.icon)+'<b>'+item.name+'</b>'+price(item.price)+'</div>'
}
export const bagList=r=>'<div class="items">'+r.bag.map(item=>tile(item)).join('')+Array.from({length:r.capacity-r.bag.length},()=>'<div class="item empty">'+I('Plus')+'</div>').join('')+'</div>'
function stats(arr){
 return '<div class="stats">'+arr.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'
}
export function routePanel(r){
 const {mode,target,meters}=r.nav
 const names={mission:'委托路线',exit:'撤离路线',pin:'自定路线',off:'引导已关闭'}
 return `<div class="route-target" aria-live="polite">${I('Navigation')}${names[mode]}
   ${target?'<strong>'+target.name+' · '+meters+' 米</strong>':''}</div>
   <div class="route-buttons">${[['mission','跟随委托'],['exit','就近撤离'],['off','关闭引导']].map(([key,title])=>btn('route:'+key,title,mode===key?'chosen':'')).join('')}</div>`
}
function tacticalMap(r){
 const op=r.operation
 const amount=progress(r)
 const count=op.goal>1?' '+(op.kind==='defend'?Math.floor(amount):money(Math.min(amount,op.goal)))+'/'+money(op.goal):''
 const steps=[op.site.name+' · 圈内停留 '+scanSeconds+' 秒']
 if(op.kind!=='deliver')steps.push(op.action+count)
 steps.push((r.exits[op.exit]?.name||'任意绿圈')+'撤离 · 3 秒')
 const active=!op.activated?0:op.ready?steps.length-1:1
 return `<div class="chart">
   <canvas id="bigmap" aria-label="点选地图设置导航标记"></canvas>
   <div class="legend"><span>自己</span><span>撤离</span><span>物资</span><span>守卫</span><span>空投</span><span>委托</span></div>
   </div>
   <div class="field-notes">
   <div class="objective-card">
     <div class="between"><b>${I('Target')}${op.title}</b>${price(op.reward)}</div>
     <ol>${steps.map((text,i)=>`<li class="${i<active?'done':i===active?'now':''}"><span>${i<active?I('Check'):i+1}</span>${text}</li>`).join('')}</ol>
     <small>可跳过委托，任一出口都能带回物资。</small>
   </div>
   <div id="route-panel">${routePanel(r)}</div>
   <small class="pin-tip">${I('MapPin')}点地图标记位置，路线会绕开障碍。</small>
   ${btn('close',I('Play')+'继续行动','gold')}</div>`
}
function debrief(r){
 const op=r.operation
 const outcome=op.complete?'已交付 · 赏金含委托 +'+money(op.reward):
   op.ready&&r.win?'需从'+r.exits[op.exit].name+'撤离':op.ready?'未撤离，委托未交付':'委托未完成'
 const stars=['成功撤离','完成委托','击败队长'].filter((_,i)=>r.newMedals&(1<<i))
 const daily=r.dailyChanges?.map(t=>t.title+' '+(t.progress>=t.goal?'可领取':money(t.progress)+'/'+money(t.goal)))
 return `<div class="debrief">
   <b>${I('Target')}${op.title} · ${outcome}</b>
   ${stars.length?'<div>'+I('Star')+'新星章 · '+stars.join(' / ')+'</div>':''}
   ${daily?.length?'<div>'+I('ListChecks')+'每日 · '+daily.join('　')+'</div>':''}</div>`
}
export function dialog(id,s,r,touch=false){
 let title,part,footer='',narrow=false
 switch(id){
 default:return dockDialog(id,s,touch)
 case 'bag':
   title='战术背包';part='<div class="between"><b>容量 '+r.bag.length+' / '+r.capacity+'</b><b>物资价值 '+price(r.value)+'</b></div>'+bagList(r)+'<p>背包满时会自动替换价值最低的物资。安全撤离后才能带回仓库。</p>';footer=btn('close','继续行动','gold');break
 case 'map':
   title='战术地图 · '+r.map.name;part=tacticalMap(r);break
 case 'pause':
   title='行动暂停';narrow=true
   part='<div class="stack">'+btn('close',I('Play')+'继续行动','gold')+btn('guide',I('CircleHelp')+'行动指南','plain')+btn('settings',I('Settings')+'游戏设置','plain')+btn('leave','放弃本局','quiet')+'</div>';break
 case 'leave':title='确认放弃？';narrow=true;part='<p>放弃后会损失本局物资，仓库和装备不受影响。</p>';footer=btn('quit','放弃本局','plain')+btn('close','继续行动','gold');break
 case 'end':
   title=r.win?'撤离成功！':r.reason==='超时'?'撤离超时':r.reason==='放弃'?'行动终止':'行动失败'
   part='<div class="outcome">'+I(r.win?'Trophy':'Shield')+(r.win?'战利品已入库　赏金 +'+price(r.bounty):'本局物资遗失，已解锁的装备保留')+'</div>'+stats([['行动用时',clock(r.time)],['击败守卫',r.kills],['搜索箱子',r.searched],[r.win?'带回价值':'损失价值',money(r.value)]])
   part+=debrief(r)
   if(r.bag.length)part+='<div class="items '+(r.win?'':'lost')+'">'+r.bag.map(item=>tile(item)).join('')+'</div>'
   else part+='<p>下次试试搜索金色补给箱，或挑战'+r.map.bossZone+'的队长。</p>'
   footer=btn('home',I('House')+'返回大厅','plain')+btn('start',I('RotateCcw')+'再次行动','gold');break
 }
 const layout=narrow?'small':id==='map'?'tactical':''
 return `<div class="shade"><section role="dialog" aria-label="${title}" class="sheet ${layout}"><header><h2>${title}</h2>${id==='end'?'':icon('close','X','关闭')}</header><article>${part}</article>${footer?'<footer>'+footer+'</footer>':''}</section></div>`
}
