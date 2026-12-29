import {skills,heroes,guns,loot,upgrades,bonus,cost,money} from './game.js'
import {I,badges,gunArt,mapArt} from './art.js'
import {btn,price,icon} from './widgets.js'
import {taskBoard} from './task-board.js'
import {portrait} from './portraits.js'
import {guide} from './field-guide.js'
import {battlePlan} from './battle-plan.js'

export const worth=s=>loot.reduce((v,item,i)=>v+s.stock[i]*item.price,0)
function gear(s){
 const rack=guns.map((g,i)=>{
   const selected=s.weapon===i,locked=!s.unlocked.includes(i)
   const action=selected?I('Check')+'已装备':locked?I('LockKeyhole')+'解锁 '+price(g.price):'装备'
   const specs=[['伤害',g.dmg+(g.pellets>1?'×'+g.pellets:'')],['弹匣',g.mag],['射程',g.range+' m']]
   return `<button type="button" class="arm ${selected?'equipped':''}" data-do="gun:${i}" aria-pressed="${selected}">
    <span class="arm-drawing">${gunArt(i)}</span>
    <b>${g.name}<small>${g.type}</small></b>
    <span class="arm-spec">${specs.map(([k,v])=>`<span>${k}<strong>${v}</strong></span>`).join('')}</span>
    <small>${g.hint}</small>
    <span class="arm-action">${action}</span>
   </button>`
 }).join('')
 const boosts=upgrades.map(u=>{
   const [key,name,stat,unit,,step,mark]=u
   const lv=s[key], full=lv>=4, value=bonus(u,s)
   const pips=Array.from({length:4},(_,i)=>`<i class="${i<lv?'filled':''}"></i>`).join('')
   return `<div class="boost">
    <span class="kit-badge">${I(mark)}</span>
    <div><b>${name}<em>Lv.${lv}</em></b>
     <span class="notches" aria-hidden="true">${pips}</span></div>
    <span class="next-stat">${stat} <b>${value}</b>${full?'':I('ArrowRight')+'<strong>'+(value+step)+'</strong>'}${unit}</span>
    ${full?'<span class="maxed">'+I('Check')+'已满级</span>':btn('upgrade:'+key,I('ArrowUp')+price(cost(lv)),'gold','升级'+name+'，花费 '+money(cost(lv))+' 金币')}
   </div>`
 }).join('')
 return {title:'出击整备',layout:'armory',balance:true,
   part:`<div class="rack">${rack}</div><h3>永久强化</h3><div class="boosts">${boosts}</div>`}
}

function store(s){
 const stats=[['Flag','出击',s.raids],['LogOut','成功撤离',s.wins],['Crosshair','击败守卫',s.kills],['Trophy','单局最高',s.best]]
 const total=worth(s)
 const count=s.stock.reduce((sum,n)=>n+sum,0)
 const inventory=loot.filter(item=>s.stock[item.id]).reverse().map(item=>{
   const n=s.stock[item.id]
   return btn('sell:'+item.id,
     `<span class="goods-count">×${money(n)}</span>${I(item.icon)}<b>${item.name}</b>${price(item.price)}`,
     'goods tier'+item.tier,'出售一件'+item.name+'，单价 '+money(item.price)+'，库存 '+money(n))
 }).join('')
 const stock=`<h3>库存物资 <span>${money(count)} 件</span></h3><div class="goods-grid">${inventory}</div>`
 const empty=`<div class="empty-hold">
   <div>${mapArt(0,'port','store')}${badges.store}</div>
   <b>仓库还空着</b><p>搜集物资并从绿圈撤离，就能在这里出售换金币。</p>
 </div>`
 return {title:'物资仓库',layout:'depot',balance:true,
   part:`<div class="logbook">${stats.map(([ico,k,v])=>`<div><span>${I(ico)}${k}</span><b>${money(v)}</b></div>`).join('')}</div>`+
    (count?stock:empty),
   footer:count?'<small>点物资卖一件</small>'+btn('sellall','全部出售 '+price(total),'gold'):
     btn('gear','前往整备 '+I('ArrowRight'),'gold')}
}

const preferences=[
 ['sound','Volume2','游戏音效','开火、拾取和界面提示音'],
 ['shake','Zap','镜头震动','开火与受击时的画面反馈'],
 ['quality','Settings2','渲染画质','流畅模式降低分辨率和阴影开销'],
 ['fps','Timer','显示帧率','实时查看每秒画面帧数']
]
export function settingValue(key,on){
 return key==='quality'?on?'精细':'流畅':on?'开启':'关闭'
}
function settings(s){
 return {title:'游戏设置',layout:'preferences',
   part:preferences.map(([key,ico,name,hint])=>`<button type="button" data-do="toggle:${key}" class="preference"
     role="switch" aria-label="${name}" aria-checked="${!!s[key]}" aria-describedby="hint-${key}">
     <span class="kit-badge">${I(ico)}</span>
     <span><b>${name}</b><small id="hint-${key}">${hint}</small></span>
     <strong>${settingValue(key,s[key])}</strong><i aria-hidden="true"></i>
   </button>`).join('')+'<p>'+I('CircleCheck')+'设置和游戏进度自动保存在当前浏览器</p>'}
}

function roster(selected){
 const cards=heroes.map((hero,i)=>{
   const active=skills[i]
   return `<button type="button" data-do="member:${i}" class="crew-card ${hero.kind}" aria-pressed="${i===selected}">
     <span class="crew-poster">${portrait(hero.kind)}
       <span class="crew-class">${I(active.icon)}${['突击','控制','防御'][i]}</span>
       ${i===selected?'<span class="crew-check">'+I('Check')+'已选</span>':''}
     </span>
     <span class="crew-info">
       <b>${hero.name}<span role="img" aria-label="生命 ${hero.hp}">${I('Heart')}${hero.hp}</span></b>
       <span class="crew-trait">
         <strong><em>主动</em>${active.name}<span role="img" aria-label="冷却 ${active.cd} 秒">${I('Clock3')}${active.cd} 秒</span></strong>
         ${active.hint}
       </span>
       <span class="crew-trait">
         <strong><em>被动</em>${hero.skill}</strong>${hero.hint}
       </span>
       <span class="crew-roll">${I('RotateCcw')}翻滚冷却 <b>${hero.cd} 秒</b></span>
     </span>
   </button>`
 })
 return '<div class="crew-grid">'+cards.join('')+'</div><p>点击卡片选用队员，战斗中按 C 或点技能键发动主动技能。</p>'
}

function page(id,s,touch){
 switch(id){
 case 'store':return store(s)
 case 'gear':return gear(s)
 case 'guide':return guide(touch)
 case 'settings':return settings(s)
 case 'hero':return {title:'选择队员',layout:'roster',part:roster(s.hero)}
 case 'mode':return battlePlan(s)
 case 'tasks':case 'journey':case 'career':
   return {title:'行动任务',layout:'orders',balance:true,part:taskBoard(id,s)}
 }
}

export function dockDialog(id,s,touch){
 const {layout,title,part,footer,extra,balance}=page(id,s,touch)
 const symbols={atlas:'Map',manual:'CircleHelp',preferences:'Settings'}
 const badge=layout==='roster'?portrait(heroes[s.hero].kind):
   layout==='orders'?badges.tasks:badges[id]||I(symbols[layout])
 return `<div class="shade pier">
   <section class="sheet dock ${layout}" role="dialog" aria-modal="true" aria-label="${title}" tabindex="-1">
    <header>
     <span class="dock-symbol" aria-hidden="true">${badge}</span>
     <h2>${title}</h2>
     ${extra||''}${balance?price(s.coins):''}${icon('close','X','关闭')}
    </header>
    <article>${part}</article>
    ${footer?'<footer>'+footer+'</footer>':''}
   </section>
 </div>`
}
