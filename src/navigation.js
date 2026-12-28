import {progress} from './operations.js'
import {routeTo} from './route.js'

const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
const length=route=>route.reduce((sum,p,i)=>i?sum+distance(route[i-1],p):0,0)
const cyan='#65edff',green='#65ffba',gold='#ffcf48'

export function operationLabel(run){
 const op=run.operation
 if(!op.activated)return '激活'+op.site.name
 if(op.ready)return op.exit==null?'撤离交付委托':'从'+run.exits[op.exit].name+'撤离'
 switch(op.kind){
 case 'defend':return '守住 '+Math.ceil(op.goal-op.held)+' 秒'
 case 'cargo':return '搜取'+op.item
 case 'boss':return '击败队长'
 case 'crown':return run.elite?'拾取金冠':'击败队长取金冠'
 default:{
   const verb={kills:'击败',boxes:'搜箱',gold:'搜金箱',value:'价值'}
   return verb[op.kind]+' '+progress(run)+'/'+op.goal
 }
 }
}

function objectives(run){
 const op=run.operation
 if(op.ready)return op.exit==null?run.exits:[run.exits[op.exit]]
 if(!op.activated||op.kind==='defend')return [op.site]
 if(op.kind==='cargo')return op.cargo?[op.cargo]:[]
 if(op.kind==='crown'&&run.elite)return run.boxes.filter(b=>b.boss)
 if(['boss','crown','kills'].includes(op.kind)){
   return run.enemies.filter(e=>!e.dead&&(e.boss||op.kind==='kills'))
 }
 const unopened=run.boxes.filter(b=>!b.open)
 if(op.kind==='gold')return unopened.filter(b=>b.rare&&!b.drop&&!b.air)
 if(op.kind==='boxes')return unopened.filter(b=>!b.drop)
 return unopened
}

function label(point){
 if(point.name)return point.name
 if(point.drop)return point.boss?'金冠':'战利品'
 if(point.health)return point.boss?'队长':'守卫'
 return point.air?'空投':point.rare?'高级补给':'补给箱'
}

// Compare actual walking lengths. A target across a wall can be farther
// than another on this street. Prune once the straight line is longer.
function nearest(run,points){
 const candidates=points.map(point=>({point,d:distance(run.p,point)})).sort((a,b)=>a.d-b.d)
 let best=Infinity,result=null
 for(const {point,d} of candidates){
   if(d>=best)break
   const route=routeTo(run,point)
   if(!route.length)continue
   const meters=length(route)
   if(meters<best){
     best=meters
     const {x,z}=route.at(-1)
     const name=point===run.operation.cargo?run.operation.item:label(point)
     result={route,focus:point,meters:Math.ceil(meters),target:{x,z,name}}
   }
 }
 return result
}

export function navigate(run,mode=run.nav?.mode||'mission',pin=run.nav?.pin){
 const op=run.operation
 if(mode==='pin'&&pin){
   // A marker on a cache or the captain follows that object until consumed.
   if(pin.dead||pin.open||pin.expired)mode='mission'
   else if(pin.name)pin=[...run.boxes,...run.enemies.filter(e=>e.boss),run.drop].find(
     p=>p&&!p.open&&!p.dead&&p.x===pin.x&&p.z===pin.z)??pin
 }
 const exit=mode==='exit'||(mode==='mission'&&op.ready)
 const points=mode==='mission'?objectives(run):mode==='exit'?run.exits:mode==='pin'&&pin?[pin]:[]
 run.nav={mode,pin:mode==='pin'?pin:null,color:mode==='pin'?gold:exit?green:cyan,
   target:null,route:[],meters:0,...nearest(run,points),label:operationLabel(run),time:run.time,
   activated:op.activated,ready:op.ready}
 return run.nav
}

export function updateNavigation(run){
 const {nav,operation}=run
 if(!nav||run.time-nav.time>=.18||nav.focus?.open||nav.focus?.dead||nav.focus?.expired||
    operation.activated!==nav.activated||operation.ready!==nav.ready)navigate(run)
}
