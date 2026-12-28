import {dist} from './game.js'

// Cache both chart sizes with the terrain, including across repeat raids.
const charts = new WeakMap()
const span=70, ink='#163547', mint='#55ffc3', cyan='#55f4ff'
const tau=Math.PI*2
function pen(c){
  const paint=(fill,line,width)=>{
    if(fill){c.fillStyle=fill;c.fill()}
    if(line){c.strokeStyle=line;c.lineWidth=width;c.stroke()}
  }
  const dot=(x,z,r,...style)=>{
    c.beginPath();c.arc(x,z,r,0,tau);paint(...style)
  }
  const rect=(x,z,w,d,color)=>{
    c.fillStyle=color;c.fillRect(x-w/2,z-d/2,w,d)
  }
  const path=(xy,fill,line,width)=>{
    c.beginPath()
    for(let i=0;i<xy.length;i+=2)c.lineTo(xy[i],xy[i+1])
    if(fill)c.closePath()
    paint(fill,line,width)
  }
  const text=(x,z,label,h,fill='#fffada',stroke=ink)=>{
    c.textBaseline='middle';c.textAlign='center'
    c.font='900 '+h+'px "PingFang SC","Microsoft YaHei",sans-serif'
    c.lineWidth=h*.28;c.strokeStyle=stroke;c.strokeText(label,x,z)
    c.fillStyle=fill;c.fillText(label,x,z)
  }
  return {dot,rect,path,text}
}

function base(canvas,run,terrain,expanded,px){
  const img=canvas.ownerDocument.createElement('canvas')
  img.width=img.height=px
  const c=img.getContext('2d'), {dot,rect,path,text}=pen(c)
  c.scale(px/span,px/span);c.translate(35,35)
  c.lineJoin='round';c.lineCap='round'
  // The painted ground is already north-up. Sample its pixels directly so
  // tracks, footbridges and junctions stay aligned with the collision map.
  const pixels=c.createImageData(px,px)
  const source=new Uint32Array(terrain.data.buffer),out=new Uint32Array(pixels.data.buffer)
  const ratio=terrain.width/px
  for(let y=0;y<px;y++){
    const row=Math.floor((y+.5)*ratio)*terrain.width
    for(let x=0;x<px;x++)out[y*px+x]=source[row+Math.floor((x+.5)*ratio)]
  }
  c.putImageData(pixels,0,0)
  rect(0,0,70,70,'#102d463e')
  const snow=run.map.id==='snow',mine=run.map.id==='mine'
  const [cover,small,highlight]=run.map.radar??[]
  for(const {x,z,w,d} of run.blocks){
    if(w<1.7 && d<1.7){
      dot(x,z+.28,1.06,'#315f46')
      dot(x,z,.94,small??(snow?'#286184':'#418550'))
      dot(x-.21,z-.23,.59,highlight??(snow?'#eefaff':'#78b853'))
    }else{
      rect(x,z+.18,w,d,'#334f55')
      const color=cover??(mine?'#a14b34':snow?'#4c6a89':w===5.5||d===5.5?'#ba7652':Math.max(w,d)>4.5?'#bc9465':'#526865')
      rect(x,z,w,d,color)
      if(d>.75)rect(x,z-d*.38,w,.18,'#ffffff57')
      if(w>3.5&&d>2)rect(x,z,w,.24,'#463c3778')
    }
  }
  const dim=c.createRadialGradient(0,0,22,0,0,46)
  dim.addColorStop(0,'#00204400');dim.addColorStop(1,'#00204440')
  rect(0,0,70,70,dim)
  for(const s of [-1,1]){
    rect(33.5*s,0,3,70,'#102d46eb');rect(0,33.5*s,64,3,'#102d46eb')
  }
  for(let i=-32;i<=32;i+=8){
    rect(i,0,.08,64,'#ecffff44');rect(0,i,64,.08,'#ecffff44')
    if(!expanded||i===32)continue
    const n=(i+32)/8
    text(i+4,-33.45,'ABCDEFGH'[n],1.55,'#bbe7f7')
    text(-33.5,i+4,n+1,1.55,'#bbe7f7')
    for(const s of [-1,1]){
      rect(i,32.42*s,.14,.84,'#a4d5e7')
      rect(32.42*s,i,.84,.14,'#a4d5e7')
    }
  }
  if(expanded){
    path([-30,33,-30,33.65,-22,33.65,-22,33],null,'#bbe7f7',.23)
    text(-19.9,33.5,'8m',1.5,'#bbe7f7')
    path([-.8,-32.6,0,-34.55,.8,-32.6,0,-33.05],'#fff')
  }else{
    path([-1.45,-32.95,0,-34.4,1.45,-32.95],null,'#fff',.54)
  }
  return img
}

function trail(c,p,nav,scale,time){
  if(nav.route.length<2)return
  c.save()
  c.beginPath();c.moveTo(p.x,p.z)
  for(let i=1;i<nav.route.length;i++){
    const {x,z}=nav.route[i]
    c.lineTo(x,z)
  }
  // A dark keyline keeps the route legible over both snow and jungle.
  c.strokeStyle='#052b41ed';c.lineWidth=1.92*scale;c.stroke()
  c.strokeStyle=nav.color;c.lineWidth=1.05*scale;c.stroke()
  c.setLineDash([.8,5.2]);c.lineDashOffset=-time*4
  c.strokeStyle='#fff';c.lineWidth=.6*scale;c.stroke()
  c.restore()
}

// Labels are laid out only on the paused chart, where space around the
// current target, player, route and unopened caches changes from raid to raid.
function labels(c,run,nav,foes){
  const {text}=pen(c),space=[]
  const compact=c.canvas.clientWidth>0&&c.canvas.clientWidth<390
  const reserve=({x,z},w,h=w,weight=12)=>space.push({x,z,w,h,weight})
  reserve(run.p,2.35)
  for(const foe of foes)reserve(foe,foe.boss?2:1.25)
  for(const box of run.boxes)if(!box.open)reserve(box,.95,.95,1)
  for(const exit of run.exits)reserve(exit,2.1)
  if(run.drop&&!run.drop.open)reserve(run.drop,2.2)
  const site=run.operation?.site
  if(site)reserve(site,2.15)
  if(nav){
    reserve(nav.target,2.5)
    for(let i=1;i<nav.route.length;i++){
      const a=nav.route[i-1],b=nav.route[i],steps=Math.ceil(dist(a,b))
      for(let j=1;j<=steps;j++)reserve({x:a.x+(b.x-a.x)*j/steps,z:a.z+(b.z-a.z)*j/steps},.75,.75,2)
    }
  }
  function caption(x,z,name,color,selected=false){
    const h=selected?(compact?2.6:2.1):(compact?2.36:2.02)
    c.font='900 '+h+'px "PingFang SC","Microsoft YaHei",sans-serif'
    const w=c.measureText(name).width/2+(selected?1.15:.36),d=h/2+(selected?.72:.27)
    const offset=d+3
    const candidates=selected||color===cyan?
      [[0,-offset],[0,offset],[w+3,0],[-w-3,0],[w*.7,-offset],[-w*.7,-offset],[w*.7,offset],[-w*.7,offset]]:
      [[0,0],[0,-2.8],[0,2.8],[-2.8,0],[2.8,0],[-2.8,-2.8],[2.8,2.8],[2.8,-2.8],[-2.8,2.8],
        [-w-1,0],[w+1,0],[0,-4.5],[0,4.5]]
    let best,score=Infinity
    for(const [dx,dz] of candidates){
      const point={x:Math.max(w-31.8,Math.min(31.8-w,x+dx)),z:z+dz}
      if(Math.abs(point.z)+d>31.9)continue
      let hits=0
      for(const item of space)if(Math.abs(point.x-item.x)<w+item.w&&Math.abs(point.z-item.z)<d+item.h)hits+=item.weight
      if(hits<score){best=point;score=hits}
      if(!hits)break
    }
    if(!best||(!color&&score>0))return
    reserve(best,w,d)
    if(selected){
      c.beginPath();c.roundRect(best.x-w,best.z-d,w*2,d*2,1)
      c.fillStyle='#09253df5';c.fill()
      c.strokeStyle=color;c.lineWidth=.22;c.stroke()
    }
    text(best.x,best.z,name,h,color)
  }
  const chosen=p=>nav&&dist(nav.target,p)<.1
  if(nav)caption(nav.target.x,nav.target.z,nav.target.name+'  '+nav.meters+'m',nav.color,true)
  if(site&&!chosen(site))caption(site.x,site.z,site.name,cyan)
  for(const exit of run.exits)if(!chosen(exit))caption(...exit.label,exit.name,mint)
  for(const [name,x,z,dx,dz] of run.map.zones)caption(x+dx,z+dz,name)
}

export function radar(canvas,run,terrain,expanded=false){
  const px=expanded?900:320
  if(canvas.width!==px||canvas.height!==px)canvas.width=canvas.height=px
  if(!charts.has(terrain))charts.set(terrain,{})
  const sizes=charts.get(terrain)
  const chart=sizes[px]??(sizes[px]=base(canvas,run,terrain,expanded,px))
  const c=canvas.getContext('2d'),{dot,path,rect}=pen(c)
  c.save()
  c.drawImage(chart,0,0)
  c.scale(px/span,px/span);c.translate(35,35)
  c.lineJoin='round';c.lineCap='round'
  const {p,time,operation}=run, scale=expanded?.62:1, wave=.5-.5*Math.cos(time*4)
  const nav=run.nav?.mode!=='off'&&run.nav?.target?run.nav:null
  function mark({x,z}){
    c.save();c.translate(x,z);c.scale(scale,scale)
  }
  c.save();c.beginPath();c.rect(-32,-32,64,64);c.clip()
  dot(p.x,p.z,14,'#9afaff12','#b2ffff6b',expanded?.12:.25)
  c.translate(p.x,p.z);c.rotate(Math.PI-p.angle)
  const cone=c.createLinearGradient(0,0,0,-11)
  cone.addColorStop(0,'#00daffb3');cone.addColorStop(1,'#92faff00')
  path([0,0,-6.5,-11,6.5,-11],cone)
  c.restore()
  if(nav)trail(c,p,nav,scale,time)
  for(const box of run.boxes)if(!box.open&&!box.air){
    mark(box)
    if(operation?.activated&&box===operation.cargo)dot(0,0,1.95,ink,cyan,.5)
    dot(0,0,box.rare?1.38:1.12,box.rare?'#ffbb1e':'#ffe969','#674527',.45)
    if(box.rare)dot(0,0,.57,'#fffad6')
    c.restore()
  }
  if(run.drop&&!run.drop.open){
    mark(run.drop)
    dot(0,0,3.35+wave,'#f8434244','#fff4be',.42)
    rect(0,0,4.6,4.6,ink);rect(0,0,3.9,3.9,'#fd4b2a')
    rect(0,0,.85,3.9,'#fff');rect(0,0,3.9,.85,'#fff')
    c.restore()
  }
  for(const exit of run.exits){
    dot(exit.x,exit.z,2.35+wave*.85,'#38edbc42','#a5ffdc',.33*scale)
    mark(exit)
    dot(0,0,2.42,mint,'#0c5345',.58)
    for(const y of [-1.32,.09])path([-1.13,y+.96,0,y,1.13,y+.96],null,'#074537',.76)
    c.restore()
  }
  if(operation?.site){
    const {site,activated,fraction}=operation
    dot(site.x,site.z,site.radius,'#45eeff31',cyan,.24*scale)
    mark(site)
    path([0,-3,3,0,0,3,-3,0],cyan,ink,.54)
    if(activated&&operation.kind==='defend'&&!operation.ready){
      path([0,-1.7,1.26,-1.16,1.05,.6,0,1.56,-1.05,.6,-1.26,-1.16],ink)
    }else if(activated)path([-1.22,0,-.34,.88,1.26,-.86],null,ink,.68)
    else{
      dot(0,-.48,.61,ink)
      rect(0,.72,.59,1.72,ink)
      for(const side of [-1,1])path([side*1.16,-1.12,side*1.48,-.48,side*1.16,.18],null,ink,.4)
    }
    if(fraction>0&&fraction<1){
      dot(0,0,3.34,null,ink,.76)
      c.beginPath();c.arc(0,0,3.34,-tau/4,tau*(fraction-.25))
      c.lineWidth=.44;c.strokeStyle='#fff';c.stroke()
    }
    c.restore()
  }
  const foes=run.enemies.filter(e=>!e.dead&&(e.boss||dist(p,e)<=14))
  for(const e of foes){
    mark(e)
    if(e.boss){
      dot(0,0,2.84,'#bd2c3e','#ffedb9',.45)
      dot(0,-.3,1.76,'#fff4d8')
      rect(0,1.1,1.91,1.29,'#fff4d8')
      for(const sign of [-1,1])dot(sign*.75,-.18,.46,'#632632')
    }else{
      dot(0,0,1.54,'#ff374f','#751834',.51)
      dot(-.29,-.39,.5,'#ffccc8')
    }
    c.restore()
  }
  if(nav){
    mark(nav.target)
    const r=3.65+wave*.38
    for(let i=0;i<4;i++){
      c.rotate(tau/4)
      const bracket=[r-1.85,-r,r,-r,r,1.85-r]
      path(bracket,null,ink,1.23)
      path(bracket,null,nav.color,.7)
    }
    const tracked=item=>item&&!item.open&&dist(nav.target,item)<.3
    if(!tracked(operation?.site)&&!tracked(run.drop)&&!run.exits.some(tracked)&&
      !run.boxes.some(tracked)&&!foes.some(tracked))dot(0,0,1.1,nav.color,ink,.52)
    c.restore()
  }
  if(expanded)labels(c,run,nav,foes)
  mark(p)
  c.rotate(Math.PI-p.angle)
  const arrow=[0,-3.27,2.49,2.19,0,1.11,-2.49,2.19]
  path(arrow,'#05baff',ink,1.44)
  path(arrow,'#05baff','#fff',.59)
  c.restore()
  c.restore()
}
