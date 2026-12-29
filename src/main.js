import {Raid,modes,heroes,loot,guns,contracts,cost,fresh,credit,clamp,clock,money} from './game.js'
import {I,coin} from './art.js'
import {lobby,crew,dispatch,adjacentMap} from './lobby-ui.js'
import {dialog,btn,icon,routePanel} from './panels.js'
import {worth,settingValue} from './dock.js'
import {draftPlan,updatePlan} from './battle-plan.js'
import {claimDaily} from './daily.js'
import {navigate,updateNavigation} from './navigation.js'
import {pinAt} from './route.js'
import {mapFor} from './maps.js'
import {View} from './render.js'
import {Sound} from './sound.js'
import {radar} from './radar.js'
import {touchIcon as T} from './touch-icons.js'
import {createTouchInput} from './touch-input.js'
import {createControls} from './input.js'
import {createNotifications} from './notifications.js'
import {isFullscreen,toggleFullscreen} from './fullscreen.js'
import {showLoading} from './loading.js'

const $=id=>document.getElementById(id)
const game=$('game'),ui=$('ui'),panel=$('dialog'),world=$('world'),overlay=document.createElement('canvas')
$('motion').append(overlay)
const meter=document.createElement('output')
meter.className='meter';meter.hidden=true;game.append(meter)
let sampling=0,frames=0
const key='tail-ops:profile:v1',s=fresh(),audio=new Sound()
try{Object.assign(s,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const persist=()=>{try{localStorage.setItem(key,JSON.stringify(s))}catch{}}
const sound=id=>{if(s.sound)audio.play(id,s.weapon)}
if(matchMedia('(pointer:coarse)').matches||new URLSearchParams(location.search).get('touch')==='1')document.body.classList.add('touch')
let view,run,modal='',drag,mouse,last=0,radarTime=-1,ready=false,started=false
const controls=createControls(),{pressed,input}=controls
let stick=null
const touch=createTouchInput({
 action:key=>{sound('click');doAction(key)},
 move:v=>{
   stick=v
   const knob=$('knob')
   if(knob)knob.style.transform=v?'translate('+v.x*72+'%,'+v.z*72+'%)':''
 }
})
const {message,pickup,clear:clearMessages}=createNotifications(text=>{
 $('toast').textContent=text
 $('toast').className=text?'shown':''
})
function clearInput(from,to){
 touch.reset();controls.reset(from,to)
 mouse=drag=null
}
let opener,dirtyLobby=false,backdrop
function show(id='',action=''){
 const previous=modal
 clearInput(modal,id)
 if(id==='map')navigate(run)
 const article=panel.querySelector('article')
 const y=modal===id?article?.scrollTop:0
 const html=id?dialog(id,s,run,document.body.classList.contains('touch')):''
 const orders=['tasks','journey','career']
 const retab=orders.includes(id)&&orders.includes(modal)
 // Keep the window mounted across purchases and tab changes.
 if(id&&panel.querySelector('.dock')&&(modal===id||retab)){
   const template=document.createElement('template')
   template.innerHTML=html
   const next=template.content
   article.replaceChildren(...next.querySelector('article').childNodes)
   article.scrollTop=y
   panel.querySelector('header .price')?.replaceWith(next.querySelector('header .price'))
   panel.querySelector('footer')?.replaceWith(next.querySelector('footer'))
 }else panel.innerHTML=html
 modal=id
 ui.inert=!!id
 game.classList.toggle('obscured',!!id)
 if(!id){
   if(dirtyLobby&&!run)renderLobby()
   dirtyLobby=false
   if(previous&&!run)ui.querySelectorAll('button')[opener]?.focus({preventScroll:true})
   opener=undefined
   return
 }
 const sheet=panel.querySelector('.dock')
 if(sheet){
   const focus=action&&sheet.querySelector('[data-do="'+action+'"]')
   const target=focus||(retab&&sheet.querySelector('nav .current'))||sheet
   target.focus({preventScroll:true})
   if(id==='mode')sheet.querySelector('[name="mapId"]:checked').parentElement.scrollIntoView({block:'nearest'})
 }
 if(id==='map')radar($('bigmap'),run,view.island.terrain,true)
}
function cycleFocus(e){
 const sheet=panel.querySelector('.dock')
 if(!sheet)return
 const items=[...sheet.querySelectorAll('button:enabled,input:checked:enabled')].filter(el=>el.getClientRects().length)
 const first=items[0],last=items.at(-1),current=document.activeElement
 if(current===sheet||!sheet.contains(current)||current===(e.shiftKey?first:last)){
   e.preventDefault()
   const target=e.shiftKey?last:first
   target?.focus()
 }
}
// Keep the paused map open while adjusting a route. Do not reset held keys.
function setRoute(mode,pin){
 navigate(run,mode,pin)
 $('route-panel').innerHTML=routePanel(run)
 radar($('bigmap'),run,view.island.terrain,true)
 radarTime=-1
}
panel.addEventListener('click',e=>{
 if(modal!=='map'||e.target.id!=='bigmap')return
 const rect=e.target.getBoundingClientRect()
 const pin=pinAt(run,(e.clientX-rect.left)/rect.width*70-35,(e.clientY-rect.top)/rect.height*70-35)
 if(pin){setRoute('pin',pin);sound('click')}
})
panel.addEventListener('change',e=>{
 if(modal==='mode'){sound('click');updatePlan(panel,e.target)}
})
function dismiss(){
 show(run&&['guide','settings','leave'].includes(modal)?'pause':'')
}
function syncFullscreen(){
 const button=ui.querySelector('[data-do="fullscreen"]')
 if(!button)return
 const active=isFullscreen(document)
 button.title=active?'退出全屏':'进入全屏'
 button.setAttribute('aria-label',button.title)
 button.innerHTML=I(active?'Minimize':'Maximize')
}
document.addEventListener('fullscreenchange',syncFullscreen)
document.addEventListener('webkitfullscreenchange',syncFullscreen)
function renderLobby(change){
 const previous=document.activeElement?.dataset.do
 if(change==='field'||change==='difficulty')ui.querySelector('.deploy').outerHTML=dispatch(s)
 else if(['prev','next','member'].includes(change))ui.querySelector('.chooser').outerHTML=crew(s)
 else{
   ui.innerHTML=lobby(s)
   syncFullscreen()
 }
 if(previous)ui.querySelector('[data-do="'+previous+'"]')?.focus({preventScroll:true})
}
function home(){
 if(run)view.homeAgain()
 run=null;ready=false;show();clearMessages();game.className='';renderLobby()
}
function event(id,data){
 view.event(id,data)
 if(id==='end'){
   credit(s,run);persist();clearMessages();sound(run.win?'win':'lose');show('end');return
 }
 if(id==='note')return message(data)
 if(id==='power')message(data.name+' · '+data.hint,1600)
 if(id==='loot')pickup(data)
 if(id==='kill'&&data.boss)message('队长已击败！记得拾取金冠')
 sound(id)
}
function start(){
 show();clearMessages();ready=false;game.className='playing'
 const map=mapFor(s.mapId)
 ui.innerHTML='<div class="loading">'+I('Crosshair')+'正在前往'+map.name+'…</div>'
 requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(run)view.homeAgain()
   run=new Raid(s,view.prepare(map),Date.now(),event)
   navigate(run)
   view.start(run);radarTime=-1;ready=true;hud()
   view.render(0);hudUpdate();last=sampling=performance.now();frames=0;meter.textContent='';sound('start')
   message('搜发光箱，进绿圈 3 秒撤离 · 可选委托在青色圈内激活',4200)
 }))
}
function hud(){
 ui.innerHTML=`<div id="hurt"></div>
 <div class="vital glass"><div class="status"><b>${run.hero.name}</b><span>${I('Shield')}<span id="armor"></span></span></div>
 <div class="health"><i id="hp"></i><b id="hptext"></b></div>
 <div class="counts"><span>${I('Skull')}<b id="kills"></b></span><span>${I('BriefcaseMedical')}<b id="meds"></b></span><span>${coin}<b id="value"></b></span></div>
 ${btn('map',I('Target')+'<b id="assignment"></b>'+I('ChevronRight'),'tracker','查看战场委托')}</div>
 <div class="timer glass">${I('Clock3')}<b id="clock"></b><small id="zone"></small></div>
 <div class="minitools">${icon('pause','Pause','暂停')}${btn('map','<canvas id="mini"></canvas><span>'+I('Maximize')+'</span>','radar','战术地图')}</div>
 <div class="gearhud">${btn('bag',T('bag')+I('Backpack')+'<b id="capacity"></b>','glass','背包')}
 ${btn('reload',T(['smg','shotgun','rifle'][s.weapon])+'<div><small>'+run.gun.name+' · '+run.gun.type+'</small><b id="ammo"></b></div>'+I('RefreshCw'),'glass ammo','点击弹药换弹')}</div>
 <div class="hints glass"><kbd>WASD</kbd>移动 <kbd>射击</kbd>点按单发，按住连射 <kbd>E</kbd>搜索 <kbd>R</kbd>换弹 <kbd>Q</kbd>治疗 <kbd>C</kbd>技能 <kbd>空格</kbd>翻滚 <kbd>M</kbd>地图</div>
 <div id="actions"><div id="bar" class="glass"><b id="progress"></b><div><i id="fill"></i></div></div>
 ${btn('search',T('search')+'<kbd>E</kbd>'+I('PackageOpen')+'<b id="searchlabel">搜索</b>','gold','搜索')}</div>
 <div class="pad" id="pad" aria-label="移动摇杆"><i></i><i></i><i></i><i></i><i id="knob"></i></div>
 <div class="fight">
 ${btn('power',T(run.hero.kind)+I(run.ability.icon)+'<kbd>C</kbd><b id="powercd"></b><small>'+run.ability.name+'</small>','round skill',run.ability.name)}
 ${btn('heal',T('heal')+I('BriefcaseMedical')+'<kbd>Q</kbd><b id="medcount"></b>','round heal','急救')}
 ${btn('roll',T('roll')+I('Zap')+'<kbd>空格</kbd><b id="cd"></b><small>翻滚</small>','round roll','翻滚')}
 ${btn('reload',T('reload')+'<small>换弹</small>','round reload-key','换弹')}
 ${btn('fire',T('fire')+I('Crosshair')+'<small>射击</small>','round fire','射击')}</div>`
}
const set=(id,text)=>{const el=$(id);if(el.textContent!==String(text))el.textContent=text}
function hudUpdate(){
 const r=run,p=r.p
 updateNavigation(r)
 set('assignment',r.nav.label)
 set('clock',clock(Math.max(0,r.left)));$('clock').classList.toggle('rush',r.left<31);set('zone',r.zone)
 set('kills',r.kills);set('meds',p.meds);set('medcount',p.meds);set('value',money(r.value));set('armor',p.shield)
 $('hp').style.width=(100*p.health/r.hero.hp)+'%';set('hptext',p.health+' / '+r.hero.hp)
 $('hurt').style.opacity=p.hit*1.75
 set('capacity',r.bag.length+' / '+r.capacity);set('ammo',p.ammo+' / '+p.reserve);set('cd',p.cd?p.cd.toFixed(1):'')
 set('powercd',p.power?Math.ceil(p.power):p.cool?Math.ceil(p.cool):'')
 $('powercd').parentElement.classList.toggle('active',!!p.power)
 const op=r.operation,wrongExit=op.ready&&op.exit!=null&&r.exit!==r.exits[op.exit]
 const [msg,k]=r.exit?[(wrongExit?'此处撤离无委托奖':'正在撤离')+' · '+Math.ceil(3-r.exiting)+' 秒',r.exiting/3]
  :r.search?['搜索中',r.search.elapsed/r.search.dur]:p.heal?['急救中',1-p.heal/1.35]:p.reload?['换弹中',1-p.reload/r.gun.load]
  :!op.activated&&op.elapsed?['激活'+op.site.name,op.fraction]
  :op.activated&&op.kind==='defend'&&!op.ready?[Math.hypot(p.x-op.site.x,p.z-op.site.z)<=op.site.radius?'正在守点':'返回青圈继续守点',op.fraction]
  :['',0]
 $('bar').hidden=!msg;set('progress',msg);$('fill').style.width=k*100+'%'
 const box=r.nearest
 ui.querySelector('[data-do="search"]').hidden=!box||!!r.search
 if(box)set('searchlabel',op.activated&&box===op.cargo?'搜取'+op.item:box.drop?'拾取战利品':box.air?'搜索空投':box.rare?'搜索高级补给':'搜索补给箱')
 if(r.time-radarTime>.076){radar($('mini'),r,view.island.terrain);radarTime=r.time}
}
function transact(n){
 if(s.coins<n){message('还差 '+money(n-s.coins)+' 金币，可在仓库出售物资');return false}
 s.coins-=n;sound('buy');return true
}
function doAction(action){
 const [id,arg]=action.split(':'),i=Number(arg)
 if(id==='start')return start()
 if(id==='home')return home()
 if(id==='fullscreen')return toggleFullscreen(document,message)
 if(id==='close')return dismiss()
 if(id==='quit')return run.finish('放弃')
 if(id==='route')return setRoute(arg)
 if(['hero','gear','store','tasks','journey','career','guide','settings','mode','map','pause','bag','leave'].includes(id))return show(id)
 if(id==='search')return run.interact()
 if(id==='reload')return run.reload()
 if(id==='roll'){controls.move(stick,true);return run.dodge(input.x,input.z)}
 if(id==='power')return run.activate()
 if(id==='heal')return run.heal()
 if(id==='shuffle'){
   const choices=panel.querySelectorAll('[name="mapId"]:not(:checked)')
   const pick=choices[Math.floor(Math.random()*choices.length)]
   pick.checked=true
   updatePlan(panel,pick)
   pick.parentElement.scrollIntoView({block:'nearest'})
   return
 }
 switch(id){
 case 'claimday':{
   const reward=claimDaily(s,arg)
   if(reward){sound('buy');message('已领取 '+money(reward)+' 金币')}
   else message('请查看今天的任务进度')
   break}
 case 'pickmap':
   s.mapId=mapFor(arg).id
   show();message('已选用'+mapFor(arg).name);break
 case 'field':
   s.mapId=adjacentMap(s.mapId,i).id
   break
 case 'sound':s.sound=!s.sound;if(s.sound)sound('click');break
 case 'toggle':{
   s[arg]=+!s[arg]
   if(arg==='fps'){sampling=performance.now();frames=0;meter.textContent=''}
   if(arg==='quality'){view.resize();view.render(0)}
   if(arg==='sound'&&s.sound)sound('click')
   const control=panel.querySelector('[data-do="'+action+'"]')
   control.setAttribute('aria-checked',!!s[arg])
   control.querySelector('strong').textContent=settingValue(arg,s[arg])
   break}
 case 'difficulty':
   if(!modes[i]||s.mode===i)return
   s.mode=i
   break
 case 'confirmplan':
   Object.assign(s,draftPlan(panel))
   show();break
 case 'next':case 'prev':case 'member':
   s.hero=id==='member'?i:(s.hero+(id==='next'?1:heroes.length-1))%heroes.length
   sound('hero');view.select();show();break
 case 'sell':if(s.stock[i]>0){s.stock[i]--;s.coins+=loot[i].price;sound('buy');message(loot[i].name+'  +'+money(loot[i].price)+' 金币')}break
 case 'sellall':s.coins+=worth(s);s.stock.fill(0);sound('buy');message('全部物资已出售');break
 case 'gun':
   if(!s.unlocked.includes(i)){if(!transact(guns[i].price))return;s.unlocked.push(i)}
   s.weapon=i;view.select();message('已装备'+guns[i].name);break
 case 'upgrade':if(s[arg]<4&&transact(cost(s[arg])))s[arg]++;else return;message('强化成功 · Lv.'+s[arg]);break
 case 'claim':{
   const c=contracts[i]
   if(s[c[2]]>=c[3]&&!s.claimed.includes(i)){
     s.coins+=c[4];s.claimed.push(i);sound('buy');message('已领取 '+money(c[4])+' 金币')
   }break}
 }
 persist()
 if(modal){
   if(!run)dirtyLobby=true
   if(id!=='toggle')show(modal,action)
 }else if(!run)renderLobby(id)
}
document.addEventListener('contextmenu',e=>e.preventDefault())
document.addEventListener('pointerdown',e=>{
 if(!started)return
 backdrop=e.target.classList.contains('shade')&&e.button===0?e.target:null
 audio.unlock()
 if(e.pointerType==='touch'&&!document.body.classList.contains('touch')){
   document.body.classList.add('touch');view.navLayout=null
 }
 if(modal||e.button!==0)return
 if(ready&&touch.down(e))return
 if(e.target!==world||run)return
 world.setPointerCapture(e.pointerId)
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,angle:view.angle,moved:false}
})
document.addEventListener('pointermove',e=>{
 if(modal)return
 if(drag?.id===e.pointerId){
   if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>6)drag.moved=true
   if(drag.moved)view.angle=drag.angle+(e.clientX-drag.x)*.013
 }
 if(touch.update(e))return
 if(ready&&e.target===world&&e.pointerType==='mouse')mouse=[e.clientX,e.clientY]
})
function release(e){
 if(e.target!==backdrop||e.type==='pointercancel')backdrop=null
 if(drag?.id===e.pointerId){
   if(e.type==='pointerup'&&!modal&&!drag.moved&&view.greet(e.clientX,e.clientY))sound('hero')
   drag=null
 }
 touch.release(e)
}
document.addEventListener('pointerup',release)
document.addEventListener('pointercancel',release)
document.addEventListener('lostpointercapture',release)
document.addEventListener('click',e=>{
 if(touch.suppressClick(e))return
 const button=e.target.closest('button'),a=button?.dataset.do
 if(a==='fire')return // Pointer capture owns this button, including its release.
 if(a){
   if(!run&&!modal)opener=[...ui.querySelectorAll('button')].indexOf(button)
   sound('click');doAction(a)
 }else if(e.target===backdrop&&modal!=='end')dismiss()
 backdrop=null
})
document.addEventListener('keydown',e=>{
 if(!started)return
 if(e.altKey||e.ctrlKey||e.metaKey)return
 const k=e.code
 if(modal&&k==='Tab')cycleFocus(e)
 if(modal&&e.repeat&&e.key==='Enter')e.preventDefault()
 if((ready&&!modal&&['Space','Tab','ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(k))||modal==='bag'&&k==='Tab')e.preventDefault()
 if(e.repeat)return
 audio.unlock()
 if(modal){
   controls.down(k,modal)
   if(modal!=='end'&&(k==='Escape'||modal==='bag'&&k==='Tab'||modal==='map'&&k==='KeyM'))dismiss()
   return
 }
 if(!run){
   if(game.classList.contains('playing'))return // The selected map is already loading.
   if(k==='ArrowLeft')doAction('prev')
   if(k==='ArrowRight')doAction('next')
   if(k==='KeyA')doAction('field:-1')
   if(k==='KeyD')doAction('field:1')
   return
 }
 if(!ready)return
 controls.down(k)
 const a={Escape:'pause',KeyM:'map',Tab:'bag',KeyE:'search',KeyR:'reload',KeyC:'power',KeyQ:'heal',Space:'roll'}[k]
 if(a)doAction(a)
})
document.addEventListener('keyup',e=>controls.up(e.code))
function suspend(){clearInput();if(ready&&!modal)show('pause')}
window.addEventListener('blur',suspend)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()})
window.addEventListener('resize',()=>{
 if(!view)return
 view.resize();view.render(0)
 if(modal==='map')radar($('bigmap'),run,view.island.terrain,true)
})
let lastBackdrop=0
function tick(time){
 requestAnimationFrame(tick)
 // The harbor behind a dialog is blurred. Keep its animation but spare the GPU.
 if(!run&&modal&&time-lastBackdrop<1000/15)return
 lastBackdrop=time
 const dt=clamp((time-last)/1000,0,.1);last=time
 meter.hidden=!s.fps||!!modal
 if(document.hidden||modal&&run){sampling=time;frames=0;return}
 if(s.fps){
   frames++
   if(time-sampling>=900){
     meter.textContent=Math.round(frames*1000/(time-sampling))+' FPS'
     sampling=time;frames=0
   }
 }
 if(ready){
   controls.move(stick)
   if(dt)touch.readFire(input)
   input.aim=mouse?view.aim(...mouse):undefined
   run.step(dt,input)
   if(dt)pressed.clear()
   hudUpdate()
 }
 view.render(dt)
}
showLoading(()=>{view=new View(world,overlay,s)},home,()=>view.render(0)).then(ok=>{
 if(!ok)return
 started=true
 last=sampling=performance.now()
 requestAnimationFrame(tick)
})
