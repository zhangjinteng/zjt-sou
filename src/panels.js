import {skills,heroes,guns,modes,loot,upgrades,bonus,cost,money,clock} from './game.js'
import {I,badges,gunArt,mapArt} from './art.js'
import {btn,price,weather,icon} from './widgets.js'
import {maps,mapFor} from './maps.js'
import {mission,progress,scanSeconds} from './operations.js'
import {taskBoard} from './task-board.js'
import {portrait} from './portraits.js'

export {btn,price,icon}
export function tile(item,count=0,action=''){
 const body=I(item.icon)+'<b>'+item.name+'</b>'+price(item.price)+(count?'<sup>×'+count+'</sup>':'')
 return action?btn(action,body,'item tier'+item.tier,'出售一件'+item.name):'<div class="item tier'+item.tier+'">'+body+'</div>'
}
export const bagList=r=>'<div class="items">'+r.bag.map(item=>tile(item)).join('')+Array.from({length:r.capacity-r.bag.length},()=>'<div class="item empty">'+I('Plus')+'</div>').join('')+'</div>'
export const worth=s=>loot.reduce((v,item,i)=>v+s.stock[i]*item.price,0)
function gear(s){
 const locked=i=>!s.unlocked.includes(i)
 return `<div class="trio">${guns.map((g,i)=>btn('gun:'+i,
 gunArt(i)+'<b>'+g.name+' · '+g.type+'</b><small>'+g.hint+'</small><small>伤害 '+g.dmg+(g.pellets>1?' × 8':'')+'　弹匣 '+g.mag+'</small><strong>'+
 (s.weapon===i?I('Check')+'已装备':locked(i)?I('LockKeyhole')+price(g.price):'装备')+'</strong>','option gun '+(s.weapon===i?'equipped':''))).join('')}</div>
 <h3>永久强化</h3>${upgrades.map(u=>{
 const lv=s[u[0]],full=lv>=4
 return '<div class="row">'+I(u[6])+'<div><b>'+u[1]+' <em>Lv.'+lv+'</em></b><small>'+u[2]+' '+bonus(u,s)+(!full?' → '+(bonus(u,s)+u[5]):'')+' '+u[3]+'</small></div>'+(full?'<strong>已满级</strong>':btn('upgrade:'+u[0],I('ArrowUp')+price(cost(lv)),'gold'))+'</div>'
 }).join('')}`
}
function stats(arr){
 return '<div class="stats">'+arr.map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'
}
const guide=`<div class="steps">
 <div>${I('PackageOpen')}<b>搜物资</b><small>每图 11 箱，含 3 个金箱。靠近按 E，满包时优先保留高价物资。</small></div>
 <div>${I('Crosshair')}<b>打守卫</b><small>点右下角金色「射击」键打出一发，按住连射，松开停火。</small></div>
 <div>${I('LogOut')}<b>带货撤离</b><small>每个出口有 4 名守卫。在绿圈内坚持 3 秒，倒地或超时会丢失物资。</small></div>
 </div>
 <div class="bindings">${[['WASD','移动'],['鼠标移动','调整朝向'],['空格','翻滚避伤'],['R','换弹'],['Q','急救'],['M','战术地图'],['Tab','背包'],['Esc','暂停'],['C','主动技能'],['E','搜箱拾取'],['射击','按住连射'],['方向键','移动']].map(([key,txt])=>'<div><kbd>'+key+'</kbd>'+txt+'</div>').join('')}</div>
 <p>只有按下「射击」键才会开火。优先瞄准射程内最近的可见敌人，没有目标时朝当前方向射击。触屏可同时操作左侧摇杆。</p>
 <p>在青色圈内停留 1.5 秒激活委托。按 M 或点小地图查看目标，点地图可自定路线。委托可跳过，任一绿圈都能带货撤离。</p>
 <p>搜完两箱或开局 42 秒后，红色空投箱会送来星海晶钻。战术地图上的红色骷髅标记了队长，击败后可搜到金冠。</p>`

function briefing(map){
 const op=mission(map)
 return `<b>${I('Target')}${op.title} · ${op.objective}</b><small>${I('Compass')}${map.hint}</small><small>${I('LogOut')}撤离点 ${map.exits.map(exit=>exit.name).join(' / ')}</small>`
}
function battlePlan(s){
 const selected=mapFor(s.mapId)
 const choice=(name,value,checked,label,body)=>`<label>
   <input type="radio" name="${name}" value="${value}" aria-label="${label}" ${checked?'checked':''}>
   <span class="plan-card">${body}<i>${I('Check')}</i></span></label>`
 return `<div class="trio terrains" role="radiogroup" aria-label="地图">
   ${maps.map(map=>choice('mapId',map.id,map===selected,map.name,
     mapArt(s.mode,map.id,'picker')+'<b>'+map.name+'</b>'+mapStars(s.medals?.[map.id]))).join('')}
   <div class="briefing" aria-live="polite">${briefing(selected)}</div>
   </div>
   <div class="threat">
   <h3>行动难度</h3>
   <div class="trio difficulties" role="radiogroup" aria-label="行动难度">
   ${modes.map((m,i)=>choice('mode',i,i===s.mode,m.sky+' · '+m.level,
     '<b>'+weather(i)+m.sky+'<em class="level d'+i+'">'+m.level+'</em></b><small>'+clock(m.dur)+' · '+m.count+' 名守卫</small><strong>赏金 ×'+m.mult+'</strong>')).join('')}
   </div></div>`
}

export function updatePlan(panel,input){
 if(input.name==='mode'){
   for(const radio of panel.querySelectorAll('[name="mapId"]')){
     radio.parentElement.querySelector('.mapart').outerHTML=mapArt(Number(input.value),radio.value,'picker')
   }
 }else if(input.name==='mapId'){
   const map=mapFor(input.value)
   panel.querySelector('#boss-zone').textContent=map.bossZone
   panel.querySelector('.briefing').innerHTML=briefing(map)
 }
}
function mapStars(bits){
 if(!bits)return ''
 return '<span class="map-stars">'+[1,2,4].map(bit=>(bits&bit)?'★':'☆').join('')+'</span>'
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
function roster(selected){
 const cards=heroes.map((hero,i)=>{
   const active=skills[i]
   return `<button type="button" data-do="member:${i}" class="crew-card ${hero.kind}" aria-pressed="${i===selected}">
     <span class="crew-poster">${portrait(hero.kind)}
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
     </span>
   </button>`
 })
 return '<div class="crew-grid">'+cards.join('')+'</div><p>按 C 或点技能按钮发动技能。轻点大厅队员打招呼，拖动可旋转。</p>'
}

export function dialog(id,s,r){
 let title,part,footer='',header='',moneyBar=false,narrow=false
 switch(id){
 case 'guide':title='行动指南';part=guide;footer=btn('close','知道了','gold');break
 case 'mode':
   title='选择战场'
   header=btn('shuffle',I('RefreshCw')+'随机选图','shuffle')
   part=battlePlan(s)
   footer='<div class="captain">'+I('Skull')+'队长驻地 <b id="boss-zone">'+mapFor(s.mapId).bossZone+'</b></div>'+btn('confirmplan','确认选择'+I('Check'),'gold');break
 case 'settings':
   title='游戏设置';narrow=true
   part=[['sound','Volume2','游戏音效'],['shake','Zap','镜头震动'],['quality','Settings2','渲染画质'],['fps','Timer','显示帧率']].map(([key,ico,name])=>'<div class="row">'+I(ico)+'<div>'+name+'</div>'+btn('toggle:'+key,key==='quality'?s[key]?'精细':'流畅':s[key]?'开启':'关闭',s[key]?'green':'plain',name+'切换')+'</div>').join('')+'<p>进度保存在当前浏览器。设备发热或帧率偏低时可切换为流畅画质。</p>';break
 case 'hero':title='选择队员';part=roster(s.hero);break
 case 'store':{
   title='物资仓库';moneyBar=true
   part=stats([['出击',s.raids],['成功撤离',s.wins],['击败守卫',s.kills],['单局最高',money(s.best)]])
   const total=worth(s)
   if(total){
     part+='<div class="items">'+loot.map((item,i)=>s.stock[i]?tile(item,s.stock[i],'sell:'+i):'').join('')+'</div>'
     footer='<small>点击物资出售一件</small>'+btn('sellall','全部出售 '+price(total),'gold')
   }else{part+='<div class="blank">'+badges.store+'<b>仓库还空着</b><small>搜到物资后，从绿色撤离点带回来吧！</small></div>';footer=btn('gear','前往整备 '+I('ArrowRight'),'gold')}
   break}
 case 'gear':title='出击整备';moneyBar=true;part=gear(s);break
 case 'tasks':case 'journey':case 'career':
   title='行动任务';moneyBar=true;part=taskBoard(id,s);break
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
 const layout=narrow?'small':id==='hero'?'roster':id==='mode'?'atlas':id==='map'?'tactical':['tasks','career','journey'].includes(id)?'orders':''
 return `<div class="shade"><section role="dialog" aria-label="${title}" class="sheet ${layout}"><header><h2>${title}</h2>${header}${moneyBar?price(s.coins):''}${id==='end'?'':icon('close','X','关闭')}</header><article>${part}</article>${footer?'<footer>'+footer+'</footer>':''}</section></div>`
}
