// Optional raid objectives. Coordinates are in world metres, not chart pixels.
// Cargo coordinates select an existing cache, even if it moved during generation.
const briefs={
 port:    {title:'失联的航线',site:['海岸电台',-11,20],kind:'cargo',item:'航线密电',caches:[[7,0],[-11,-7]],pay:460},
 mine:    {title:'深层勘探',site:['矿脉探测仪',2,9],kind:'gold',goal:2,pay:620},
 snow:    {title:'暴雪预警',site:['气象仪',-11,4],kind:'defend',goal:6,pay:650},
 shrine:  {title:'花落成愿',site:['祈福灯',12,11],kind:'cargo',item:'樱花御守',caches:[[-7,-13],[20,-17]],pay:560},
 farm:    {title:'丰收清单',site:['谷仓秤',-11,9],kind:'boxes',goal:4,pay:420},
 ruins:   {title:'遗迹守望者',site:['水晶台',6,2],kind:'boss',pay:840},
 neon:    {title:'街机挑战赛',site:['街机',8,11],kind:'kills',goal:5,pay:520},
 orbit:   {title:'遗失的星图',site:['卫星天线',-12,-1],kind:'cargo',item:'星图芯片',caches:[[21,-1],[-10,-27]],pay:580},
 wind:    {title:'北线送电',site:['风机控制台',6,6],kind:'deliver',exit:1,pay:550},
 candy:   {title:'甜蜜大单',site:['糖果机',-12,14],kind:'value',goal:1500,pay:520},
 lava:    {title:'熔火王冠',site:['熔炉阀',6,2],kind:'crown',pay:920},
 coral:   {title:'深海育珠',site:['珍珠贝',10,4],kind:'defend',goal:8,pay:740},
 airfield:{title:'最后的航班',site:['跑道信标',-8,2],kind:'cargo',item:'飞行记录仪',caches:[[9,-13],[26,-8]],exit:1,pay:760}
}
export const scanSeconds=1.5

export function mission(map,mult=1){
 const {title,site:[name,x,z],kind,item,goal=1,exit,pay}=briefs[map.id]
 const action={
   cargo:'搜箱找回'+item,gold:'搜索 '+goal+' 个金色补给箱',defend:'圈内累计守住 '+goal+' 秒',
   boxes:'搜索 '+goal+' 个补给箱',boss:'击败队长',kills:'击败 '+goal+' 名敌人',
   value:'背包价值达到 '+goal,crown:'拾取队长掉落的金冠',deliver:'送电'
 }[kind]
 const destination=map.exits[exit]?.name
 const objective=destination?(kind==='deliver'?'':action+'，')+'从'+destination+'撤离':action
 return {title,kind,site:{x,z,name,radius:2},action,objective,goal,exit,item,reward:Math.round(pay*mult)}
}

export function createOperation(run,seed){
 const op=mission(run.map,run.spec.mult)
 const {caches}=briefs[run.map.id]
 if(caches&&run.boxes.length){
   // Vary the route without consuming the combat/loot random stream.
   const [x,z]=caches[(seed>>>0)%caches.length]
   const distance=b=>Math.hypot(x-b.x,z-b.z)
   op.cargo=run.boxes.reduce((a,b)=>distance(a)<distance(b)?a:b)
 }
 return {...op,elapsed:0,held:0,fraction:0,activated:false,ready:false,complete:false}
}

// Count actions throughout this raid, including a box or boss secured on the way in.
export function progress(run){
 const op=run.operation
 switch(op.kind){
 case 'gold':return run.boxes.reduce((n,b)=>n+(b.rare&&!b.drop&&!b.air&&b.open?1:0),0)
 case 'boxes':return run.searched
 case 'kills':return run.kills
 case 'value':return run.value
 case 'boss':return run.elite
 case 'crown':return +run.boxes.some(b=>b.boss&&b.open)
 case 'cargo':return Number(!!op.cargo?.open)
 case 'defend':return op.held
 case 'deliver':return +op.activated
 }
}

function sendPatrol(run,op){
 if(!run.enemies.length)return
 for(const side of [-1,1]){
   const guard=run.addEnemy(op.site.x+15*side,op.site.z)
   if(guard){guard.home=op.site;guard.alert=op.goal+3;guard.flank=side}
 }
}

export function updateOperation(run,dt,inside){
 const op=run.operation
 let activatedNow=false
 if(!op.activated){
   op.elapsed+=dt
   if(!inside&&op.elapsed<scanSeconds-1e-8)op.elapsed=0
   op.fraction=Math.min(1,op.elapsed/scanSeconds)
   if(op.elapsed<scanSeconds-1e-8)return
   dt=Math.max(0,op.elapsed-scanSeconds)
   op.elapsed=scanSeconds
   activatedNow=true
   op.activated=true
   op.fraction=1
   if(op.kind==='defend')sendPatrol(run,op)
 }
 if(op.kind==='defend'){
   op.held=Math.min(op.goal,op.held+dt)
   op.fraction=op.held/op.goal
 }
 if(progress(run)>=op.goal-1e-8){
   op.ready=true;op.fraction=1
   if(op.kind==='defend')op.held=op.goal
   const destination=run.exits[op.exit]?.name||'任意绿圈'
   run.emit('note','前往'+destination+'撤离，委托赏金 +'+op.reward)
 }else if(activatedNow){
   run.emit('note',op.site.name+'已激活 · '+op.action)
 }
}

export function settleOperation(run){
 const op=run.operation
 op.complete=run.win&&op.ready&&(op.exit==null||run.exit===run.exits[op.exit])
 return op.complete?op.reward:0
}
