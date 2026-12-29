import {updateDrop} from './drop.js'
import {mapFor} from './maps.js'
import {recordDaily} from './daily.js'
import {createOperation,settleOperation,updateOperation} from './operations.js'
export const skills=[
 {name:'疾速爆发',icon:'Zap',hint:'5 秒内移速和射速提升 45%',duration:5,cd:20,color:0xffab29},
 {name:'冰霜脉冲',icon:'Waves',hint:'冻结周围 10 米的守卫 4 秒，消除来弹',duration:4,cd:22,color:0x8beeff},
 {name:'铁壁护罩',icon:'Shield',hint:'展开护罩，5 秒内免疫伤害',duration:5,cd:24,color:0x33ffbe}
]
export const heroes=[
 {kind:'fox',name:'赤狐 · 阿栗',skill:'疾行',hint:'移动速度 +12%',hp:110,speed:6.15,cd:2.2},
 {kind:'rabbit',name:'雪兔 · 糖糖',skill:'轻跃',hint:'翻滚冷却缩短 40%',hp:105,speed:5.5,cd:1.32},
 {kind:'cat',name:'灰猫 · 布丁',skill:'强韧',hint:'最大生命 +35',hp:145,speed:5.5,cd:2.2}
]
export const guns=[
 {name:'蜂鸟',type:'冲锋枪',hint:'轻巧速射，近距离压制',mag:32,dmg:16,rpm:660,pellets:1,spread:.055,range:15,load:1.3,price:0},
 {name:'雷鼓',type:'霰弹枪',hint:'每次打出 8 枚弹丸',mag:7,dmg:19,rpm:110,pellets:8,spread:.23,range:10,load:1.65,price:1600},
 {name:'极光',type:'突击步枪',hint:'精准点射，远距离作战',mag:24,dmg:34,rpm:410,pellets:1,spread:.018,range:23,load:1.55,price:3800}
]
// Threat 2 is the original night raid. Keep save slots, lighting and loot
// keyed by mode, independently of the combat curve.
export const modes=[
 {sky:'晴昼',level:'普通',dur:180,mult:1,threat:2,count:29,sentries:4,reinforceEvery:23,high:.02,gold:.40,diamond:.05},
 {sky:'落日',level:'困难',dur:165,mult:1.6,threat:3,count:35,sentries:4,reinforceEvery:20,high:.04,gold:.50,diamond:.08},
 {sky:'夜袭',level:'危险',dur:150,mult:2.3,threat:4,count:41,sentries:4,reinforceEvery:17,high:.06,gold:.60,diamond:.11}
]
export const loot=[
 ['工具钳',95,'Wrench'],['压缩饼干',120,'Cookie'],['锂电池',185,'BatteryCharging'],
 ['单筒望远镜',260,'Telescope'],['巡航罗盘',350,'Compass'],['信号接收器',460,'Radio'],
 ['战术芯片',680,'Cpu'],['珍珠贝',950,'Shell'],['藏宝图',1200,'Map'],
 ['星海晶钻',2000,'Gem'],['船长金冠',3200,'Crown']
].map(([name,price,icon],id)=>({name,price,icon,id,tier:id<3?0:id<6?1:id<9?2:3}))
export const contracts=[
 ['初次归航','成功撤离 1 次','wins',1,600,'Flag'],
 ['物资猎手','搜索 6 个补给箱','boxes',6,850,'PackageOpen'],
 ['清剿行动','击败 10 名守卫','kills',10,1100,'Crosshair'],
 ['悬赏令','在任意战场击败队长','boss',1,1600,'Skull'],
 ['满载而归','单次带回价值 3,000 的物资','best',3000,1600,'Trophy'],
 ['金牌特勤','在夜袭难度成功撤离 2 次','night',2,3000,'MoonStar']
]
export const upgrades=[
 ['bag','探险背包','容量','格',6,2,'Backpack'],
 ['armor','防护背心','初始护甲','点',25,15,'ShieldPlus'],
 ['med','急救腰包','初始急救包','个',2,1,'BriefcaseMedical']
]
export const bonus=(u,s)=>u[4]+s[u[0]]*u[5]
export const cost=lv=>[650,1450,2900,5200][lv]
export function fresh(){
 return {coins:1200,hero:0,weapon:0,mode:0,mapId:'port',unlocked:[0],stock:loot.map(()=>0),claimed:[],bag:0,armor:0,med:0,
   wins:0,boxes:0,kills:0,boss:0,best:0,night:0,raids:0,medals:{},sound:true,quality:1,shake:true,fps:false}
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const clamp=(v,min,max)=>Math.min(max,Math.max(min,v))
const digits=new Intl.NumberFormat('en-US',{maximumFractionDigits:0})
export const money=n=>digits.format(n)
export const clock=t=>[Math.floor(Math.ceil(t)/60),Math.ceil(t)%60].map(n=>String(n).padStart(2,'0')).join(':')
export function credit(save,run){
 if(!run.closed||run.credited)return
 run.credited=true
 run.dailyChanges=recordDaily(save,run)
 save.raids++;save.boxes+=run.searched;save.kills+=run.kills;save.boss+=run.elite
 if(run.win){
   save.medals??={}
   const {medals}=save,id=run.map.id
   const earned=1|(run.operation.complete?2:0)|(run.elite?4:0)
   run.newMedals=earned&~medals[id]
   medals[id]|=earned
   save.wins++;if(run.mode===2)save.night++
   save.best=Math.max(save.best,run.value)
   for(const item of run.bag)save.stock[item.id]++
   save.coins+=run.bounty
 }
}
export function rng(seed){
 return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
}
const cell=(x,z)=>Math.floor(x+32)+Math.floor(z+32)*64
const EPS=1e-9, exitRadius=2.35, exitSeconds=3

// On entry or exit, intersect the movement segment with the circle. Interpolating
// the two distances alone loses time when approaching the boundary at an angle.
function timeInCircle(dt,startX,startZ,p,zone,radius,endsInside){
 const x=startX-zone.x,z=startZ-zone.z
 const c=x*x+z*z-radius**2,startsInside=c<0
 if(startsInside===endsInside)return startsInside?dt:0
 const dx=p.x-startX,dz=p.z-startZ
 const a=dx*dx+dz*dz,b=x*dx+z*dz
 if(!a)return 0
 const root=Math.sqrt(Math.max(0,b*b-a*c))
 const crossing=clamp((-b+(startsInside?root:-root))/a,0,1)
 return dt*(startsInside?crossing:1-crossing)
}

export class Raid {
 constructor(profile,blocks,seed=Date.now(),emit=()=>{}){
  this.emit=emit; this.random=rng(seed);this.blocks=blocks; this.mode=profile.mode
  this.spec=modes[this.mode];this.ability=skills[profile.hero];this.hero=heroes[profile.hero];this.gun=guns[profile.weapon]
  const map=this.map=mapFor(profile.mapId)
  this.p={x:map.spawn[0],z:map.spawn[1],angle:Math.PI,power:0,cool:0,health:this.hero.hp,shield:bonus(upgrades[1],profile),meds:bonus(upgrades[2],profile),
   ammo:this.gun.mag,reserve:this.gun.mag*4,roll:0,cd:0,reload:0,heal:0,hit:0,fire:0,move:0,flash:0}
  this.capacity=bonus(upgrades[0],profile);this.bag=[];this.kills=0;this.elite=0;this.searched=0;this.time=0
  this.search=null;this.closed=false;this.exiting=0;this.exit=null;this.shots=[];this.boxes=[];this.enemies=[];this.bounty=0
  // A sentry warning belongs to this raid, never to the shared map.
  this.exits=map.exits.map(exit=>({...exit,warned:false}))
  this.walk=new Uint8Array(4096);this.field=new Int16Array(4096);this.queue=new Int16Array(4096)
  for(let i=0;i<4096;i++)this.walk[i]=+this.clear((i%64)-31.5,Math.floor(i/64)-31.5,.62)
  this.repath()
  // Keep one quick tutorial cache within sight of spawn, then distribute by sector.
  this.spawnBox(...map.first,false)
  for(const cache of map.caches)this.spawnBox(...cache)
  this.operation=createOperation(this,seed)
  this.addEnemy(...map.boss,true)
  this.addEnemy(...map.patrol)
  for(const exit of this.exits){
   for(const [j,[x,z]] of exit.posts.slice(0,this.spec.sentries).entries()){
    const guard=this.addEnemy(x,z)
    if(guard){guard.post=exit;guard.flank=j%2?1:-1}
   }
  }
  for(let i=this.enemies.length;i<=this.spec.count;i++)this.addEnemy()
  this.reinforce=this.spec.reinforceEvery;this.nearest=this.boxes[0];this.targetExit=this.closestExit()
 }
 closestExit(){return dist(this.p,this.exits[0])<dist(this.p,this.exits[1])?this.exits[0]:this.exits[1]}
 get value(){return this.bag.reduce((v,i)=>v+i.price,0)}
 get left(){return this.spec.dur-this.time}
 get zone(){
  let name, d=Infinity
  for(const [id,x,z] of this.map.zones){const dis=Math.hypot(x-this.p.x,z-this.p.z);if(dis<d){d=dis;name=id}}
  return name
 }
 clear(x,z,r){
  if(Math.abs(x)>32-r||Math.abs(z)>32-r)return false
  for(const b of this.blocks)if(Math.abs(b.x-x)<b.w/2+r&&Math.abs(b.z-z)<b.d/2+r)return false
  return true
 }
 visible(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,steps=Math.ceil(Math.hypot(dx,dz)*2.5)
  for(let i=1;i<steps;i++)if(!this.clear(a.x+dx*i/steps,a.z+dz*i/steps,.07))return false
  return true
 }
 move(a,dx,dz,r=.52){
  if(this.clear(a.x+dx,a.z,r))a.x+=dx
  if(this.clear(a.x,a.z+dz,r))a.z+=dz
 }
 repath(){
  const {queue,field,walk,p}=this
  field.fill(-1);const n=cell(p.x,p.z);field[n]=0;queue[0]=n
  let count=1
  for(let i=0;i<count;i++){
   const a=queue[i]
   for(const step of [-64,64,-1,1]){
    const b=a+step
    if(walk[b]&&field[b]===-1){field[b]=field[a]+1;queue[count++]=b}
   }
  }
 }
 spot(x,z,valid){
  for(let i=0;i<240;i++){
   const a=i===0&&x!=null?{x,z}:i<90&&x!=null?{x:x+(this.random()-.5)*(3+i*.13),z:z+(this.random()-.5)*(3+i*.13)}:{x:this.random()*59-29.5,z:this.random()*59-29.5}
   if(this.clear(a.x,a.z,.98)&&this.field[cell(a.x,a.z)]>=0&&valid(a))return a
  }
 }
 spawnBox(x,z,rare){
  const point=this.spot(x,z,a=>this.boxes.every(b=>dist(a,b)>3.8)&&this.exits.every(e=>dist(a,e)>3.5)&&dist(this.p,a)>2)
  if(point)this.boxes.push({...point,rare,open:false})
 }
 addEnemy(x,z,boss=false){
  const minDistance=this.time?14:x==null?15:10
  const point=this.spot(x,z,a=>dist(a,this.p)>minDistance&&this.exits.every(e=>dist(e,a)>5)&&this.enemies.every(e=>e.dead||dist(e,a)>3))
  if(!point)return
  const health=Math.round((boss?440:65+this.random()*25)*(1+this.spec.threat*.28))
  const guard={...point,home:point,health,max:health,boss,angle:this.random()*6,phase:this.random()*10,fire:.75,move:0,flash:0,hit:0,alert:0,flank:0}
  this.enemies.push(guard)
  return guard
 }
 activate(){
  const p=this.p
  if(this.closed||p.cool)return
  p.cool=this.ability.cd;p.power=this.ability.duration
  if(this.hero.kind==='rabbit'){
    this.pulse={x:p.x,z:p.z}
    for(const e of this.enemies)if(!e.dead&&dist(e,p)<=10)e.frozen=p.power
    this.shots=this.shots.filter(b=>!b.enemy||dist(b,p)>10)
  }
  this.emit('power',this.ability)
 }
 get boosted(){return this.hero.kind==='fox'&&this.p.power>0}
 reload(){
  const p=this.p
  if(p.roll||p.heal||p.reload||this.search||p.ammo===this.gun.mag)return
  if(!p.reserve){this.emit('note','弹药耗尽，搜索补给箱');return}
  p.reload=this.gun.load;this.emit('reload')
 }
 heal(){
  const p=this.p
  if(p.heal||p.roll||this.search)return
  if(!p.meds||p.health===this.hero.hp){this.emit('note',p.meds?'生命值已满':'急救包用完了');return}
  p.reload=0;p.heal=1.35;this.emit('heal')
 }
 dodge(x,z){
  const p=this.p
  if(p.cd)return
  const len=Math.hypot(x,z)
  p.roll=.38;p.cd=this.hero.cd;p.axis=len?[x/len,z/len]:[Math.sin(p.angle),Math.cos(p.angle)]
  p.heal=0;p.reload=0;this.search=null;this.emit('roll')
 }
 interact(){
  if(this.search||this.p.roll)return
  const box=this.closestBox()
  if(!box){this.emit('note','靠近发光的箱子再搜索');return}
  this.p.reload=0;this.p.heal=0
  this.search={box,elapsed:0,dur:box.drop?.2:box.rare?1.15:.68};this.emit('search')
 }
 closestBox(){
  // Do not let a guard's drop steal the interact prompt from a marked
  // cache, or interrupt a search that is still in range and in sight.
  const focus=this.search?.box??this.nav?.focus
  let near=null,d=2.55
  for(const box of this.boxes){
   const len=dist(box,this.p)
   if(box===focus&&!box.open&&len<2.55&&this.visible(box,this.p))return box
   if(!box.open&&len<d&&this.visible(box,this.p)){near=box;d=len}
  }
  return near
 }
 rollLoot(box){
  if(box.boss)return loot[10]
  if(box.air)return loot[9]
  const roll=this.random(),{gold,diamond,high}=this.spec
  if(box.rare&&roll<diamond)return loot[9]
  const tier=roll<(box.rare?gold:high)?2:box.rare||roll<.5?1:0
  return loot[tier*3+Math.floor(this.random()*3)]
 }
 collect(box){
  box.open=true
  if(!box.drop)this.searched++
  const item=this.rollLoot(box),p=this.p
  let note=''
  if(this.bag.length===this.capacity){
   const worst=this.bag.reduce((a,b)=>a.price<b.price?a:b)
   if(item.price>worst.price){this.bag.splice(this.bag.indexOf(worst),1);note='已替换 '+worst.name+' · '}
   else note='背包已满，保留高价物资'
  }
  const taken=this.bag.length<this.capacity
  if(taken)this.bag.push(item)
  p.reserve+=this.gun.mag
  const med=box.rare||this.random()<.28
  if(med)p.meds++
  const armor=box.rare?Math.min(25,100-p.shield):0
  p.shield+=armor
  this.emit('loot',{item:taken?item:null,note,med,armor,box,ammo:this.gun.mag})
  if(!p.ammo)this.reload()
 }
 fire(a,angle,enemy=false){
  const g=this.gun,boss=a.boss
  const count=enemy?(boss?3:1):g.pellets
  a.flash=1
  for(let j=0;j<count;j++){
    const off=enemy?((j-(count-1)/2)*.16+(this.random()-.5)*.085):
     (count===1?(this.random()-.5)*g.spread:((j+this.random())/count-.5)*g.spread*2)
    const dir=angle+off,dx=Math.sin(dir),dz=Math.cos(dir)
    const speed=enemy?(boss?10.5:8.4)+this.spec.threat*1.25:32
    this.shots.push({x:a.x+dx*.45,z:a.z+dz*.45,dx,dz,speed,range:enemy?15:g.range,enemy,boss,damage:enemy?((boss?16:12)+3*this.spec.threat):g.dmg})
  }
  if(!enemy){a.ammo--;a.fire=60/g.rpm/(this.boosted?1.45:1);this.emit('fire')}
  else{a.fire=(boss?1:1.15+this.random()*.32)-this.spec.threat*.08;this.emit('enemy',a)}
 }
 hurt(a,b){
  if(b.enemy){
   if(a.roll||a.hit>.24||(a.power&&this.hero.kind==='cat'))return
   a.hit=.4
   const absorbed=Math.min(a.shield,b.damage)
   a.shield-=absorbed;a.health=Math.max(0,a.health-b.damage+absorbed)
   this.emit('hurt',a)
   if(!a.health)this.finish('倒地')
   return
  }
  if(!a.alert&&!a.frozen)this.signal(a)
  a.alert=5;a.hit=.13;a.health-=b.damage;this.emit('hit',{a,dmg:b.damage})
  if(a.health<=0){
   a.dead=true;this.kills++;if(a.boss)this.elite++
   this.boxes.push({x:a.x,z:a.z,rare:a.boss,drop:true,boss:a.boss,open:false})
   this.emit('kill',a)
  }
 }
 target(){
  let best=null,d=this.gun.range+.5
  for(const e of this.enemies){
   const range=dist(this.p,e)
   if(!e.dead&&range<d&&this.visible(this.p,e)){best=e;d=range}
  }
  return best
 }
 // Only the first contact calls for help. Responders do not relay the alert
 // and sentries stay at their own post until the player approaches.
 signal(leader){
  const allies=this.enemies.filter(e=>e!==leader&&!e.dead&&!e.boss&&!e.alert&&!e.frozen&&!e.post&&dist(leader,e)<11)
  allies.sort((a,b)=>dist(leader,a)-dist(leader,b))
  if(!allies.length)return
  const p=this.p,first=allies[0]
  const side=(p.z-leader.z)*(first.x-leader.x)-(p.x-leader.x)*(first.z-leader.z)
  first.flank=side<0?-1:1;first.alert=6
  if(allies[1]){allies[1].flank=-first.flank;allies[1].alert=6}
 }
 enemyStep(e,dt){
  if(e.frozen){
    e.frozen=Math.max(0,e.frozen-dt);e.move=0;e.flash=0;e.hit=0;e.fire=Math.max(.55,e.fire)
    return
  }
  const p=this.p,d=dist(e,p),visible=d<14&&this.visible(e,p)
  if(e.post&&dist(e.post,p)<12){
   if(!e.post.warned){
    e.post.warned=true
    this.emit('note',e.post.name+'有守卫，留意两侧！')
   }
   e.alert=5
  }else if(visible&&(d<(e.boss?13:11.5)||p.fire>0)){
   if(!e.alert)this.signal(e)
   e.alert=4.8
  }
  e.alert=Math.max(0,e.alert-dt);e.hit=Math.max(0,e.hit-dt);e.flash=Math.max(0,e.flash-dt*7)
  if(!e.alert&&!e.post)e.flank=0
  const patrol=e.post?.38:1
  let tx=e.home.x+Math.sin(this.time*.63+e.phase)*2.6*patrol,tz=e.home.z+Math.cos(this.time*.51+e.phase)*2*patrol
  if(e.alert){
   tx=p.x;tz=p.z
   if(!visible){
     let k=cell(e.x,e.z)
     const {field}=this
     for(const j of [k+1,k-1,k+64,k-64])if(field[j]>=0&&(field[k]<0||field[j]<field[k]))k=j
     tx=k%64-31.5;tz=Math.floor(k/64)-31.5
   }
  }
  const theta=Math.atan2(tx-e.x,tz-e.z),engaged=e.alert&&visible
  let dx=Math.sin(theta),dz=Math.cos(theta),speed=e.alert?(e.boss?2:2.38)+this.spec.threat*.32:.87
  e.angle+=Math.atan2(Math.sin(theta-e.angle),Math.cos(theta-e.angle))*Math.min(1,dt*10)
  if(engaged&&d<12+this.spec.threat*.5){
   e.fire-=dt
   if(e.fire<=0)this.fire(e,theta,true)
   if(e.flank){
    // Aim at the player while moving on a tangent. Close in if cover
    // blocks the lateral route, then resume circling on the assigned side.
    const forward=clamp((d-5.6)*.27,-.7,.84),side=e.flank*Math.sqrt(1-forward*forward)
    const x=dx*forward+dz*side,z=dz*forward-dx*side
    if(this.clear(e.x+x*.7,e.z+z*.7,.52)){dx=x;dz=z}
   }else if(d<6.6){
    const forward=d<3.45?-.6:0,strafe=Math.sin(this.time*1.9+e.phase)*.51
    ;[dx,dz]=[dx*forward+dz*strafe,dz*forward-dx*strafe]
   }
  }else e.fire=Math.max(e.fire,.65)
  for(const other of this.enemies){
   const dis=dist(e,other)
   if(other===e||other.dead||dis>1.6)continue
   const strength=(1.6-dis)/(dis+.01)
   dx+=(e.x-other.x)*strength;dz+=(e.z-other.z)*strength
  }
  e.move=Math.min(1,Math.hypot(dx,dz)*speed/2);this.move(e,dx*dt*speed,dz*dt*speed,e.boss?.79:.52)
 }
 finish(reason){
  if(this.closed)return
  this.closed=true;this.win=reason==='撤离';this.reason=reason
  if(this.win)this.bounty=Math.floor((180+this.kills*55+this.value*.12+this.elite*450)*this.spec.mult)+settleOperation(this)
  this.emit('end')
 }
 step(dt,input){
  // Limit each simulation step independently of the display refresh rate.
  const ticks=Math.ceil(dt*75)
  for(let i=0;i<ticks&&!this.closed;i++)this.advance(Math.min(dt/ticks,this.left),input,i===0)
 }
 advance(dt,input,first){
  if(dt<=0){this.finish('超时');return}
  this.time+=dt
  const p=this.p,g=this.gun
  const startX=p.x,startZ=p.z
  // A shot can fall between two ticks. Only the part after it counts
  // towards the next shot, including when a reload or dodge ends.
  const afterShot=dt-Math.max(p.fire,p.reload,p.heal,p.roll,this.search?this.search.dur-this.search.elapsed:0)
  if(Math.floor(this.time*4)!==Math.floor((this.time-dt)*4))this.repath()
  updateDrop(this,dt)
  if(this.time>this.reinforce){
   this.reinforce+=this.spec.reinforceEvery
   if(this.enemies.filter(e=>!e.dead).length<this.spec.count+1)this.addEnemy()
  }
  for(const prop of ['hit','flash','fire','cd','cool','power'])p[prop]=Math.max(0,p[prop]-dt*(prop==='flash'?8:1))
  const x=input.x||0,z=input.z||0,vel=Math.hypot(x,z)
  const fire=input.fire,target=fire?this.target():null
  if(target)p.angle=Math.atan2(target.x-p.x,target.z-p.z)
  else if(Number.isFinite(input.aim))p.angle=input.aim
  else if(vel)p.angle=Math.atan2(x,z)
  const rolling=Math.min(dt,p.roll)
  if(rolling){
   p.roll-=rolling
   this.move(p,p.axis[0]*rolling*11,p.axis[1]*rolling*11)
  }
  if(vel&&dt>rolling){
   const v=this.hero.speed*(this.boosted?1.45:1)*(dt-rolling)*(p.heal?.44:fire?.78:1)/Math.max(1,vel)
   this.move(p,x*v,z*v)
  }
  p.move+=(Math.min(1,vel)-p.move)*Math.min(1,dt*15)
  if(p.heal){
   p.heal=Math.max(0,p.heal-dt)
   if(!p.heal){p.meds--;p.health=Math.min(this.hero.hp,p.health+65);this.emit('note','急救完成')}
  }
  if(p.reload){
   p.reload=Math.max(0,p.reload-dt)
   if(!p.reload){
    const n=Math.min(g.mag-p.ammo,p.reserve)
    p.ammo+=n;p.reserve-=n;this.emit('loaded')
   }
  }
  this.nearest=this.closestBox()
  if(this.search){
   const s=this.search
   if(s.box!==this.nearest)this.search=null
   else if((s.elapsed+=dt)>=s.dur){this.search=null;this.collect(s.box)}
  }
  // A new press can fire once even when a slow frame spans several shots.
  if(fire&&(!input.single||first)&&afterShot>EPS&&!this.search&&!p.reload){
   if(p.ammo){
    this.fire(p,p.angle)
    p.fire-=afterShot
   }
   if(!p.ammo){
     this.reload()
     if(p.reload)p.reload-=afterShot
     if(!p.reserve)p.fire=1.6
   }
  }
  for(const e of this.enemies)if(!e.dead)this.enemyStep(e,dt)
  for(let i=this.shots.length-1;i>=0;i--){
   const b=this.shots[i],steps=Math.ceil(dt*b.speed/.32),len=b.speed*dt/steps
   let done=false
   for(let s=0;s<steps&&!done;s++){
    b.x+=b.dx*len;b.z+=b.dz*len;b.range-=len
    if(b.range<0||!this.clear(b.x,b.z,.06)){this.emit('spark',b);done=true;break}
    const hit=b.enemy?(dist(b,p)<.66?p:null):this.enemies.find(e=>!e.dead&&dist(b,e)<(e.boss?1.05:.78))
    if(hit){this.hurt(hit,b);done=true}
   }
   if(done)this.shots.splice(i,1)
   if(this.closed)return
  }
  const op=this.operation
  if(!op.ready){
   const inside=dist(p,op.site)<op.site.radius
   updateOperation(this,timeInCircle(dt,startX,startZ,p,op.site,op.site.radius,inside),inside)
  }
  this.targetExit=this.closestExit()
  this.exit=dist(p,this.targetExit)<exitRadius?this.targetExit:null
  this.exiting+=timeInCircle(dt,startX,startZ,p,this.targetExit,exitRadius,!!this.exit)
  // The step is capped at the raid deadline. An exact tie is a valid extraction.
  if(this.exiting>=exitSeconds-EPS){
   this.exiting=exitSeconds
   this.finish('撤离')
  }else{
   if(!this.exit)this.exiting=0
   if(this.left<=EPS)this.finish('超时')
  }
 }
}
