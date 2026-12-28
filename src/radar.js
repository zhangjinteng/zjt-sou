import {rng, zones, dist} from './game.js'

// Map coordinates follow the walkable square exactly, with a narrow water
// border to keep the player's pointer visible even at the four corners.
const charts = new WeakMap()
const span=70, ink='#163547', sea='#198cb2', mint='#55ffc3'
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

function base(canvas,run,expanded,px){
  const img=canvas.ownerDocument.createElement('canvas')
  img.width=img.height=px
  const c=img.getContext('2d'), {dot,rect,path,text}=pen(c)
  c.scale(px/span,px/span);c.translate(35,35)
  c.lineJoin='round';c.lineCap='round'
  const rnd=rng(4904)
  rect(0,0,70,70,sea)
  for(let i=0;i<100;i++)rect(70*rnd()-35,70*rnd()-35,.6+1.6*rnd(),.2,'#92ebf280')
  for(const [r,color] of [[33.85,'#68dcdd'],[33.25,'#fff7cf'],[32.85,'#e7c780'],[31.65,'#68aa60']]){
    c.beginPath();c.roundRect(-r,-r,2*r,2*r,3);c.fillStyle=color;c.fill()
  }
  for(let i=0;i<310;i++)dot(60*rnd()-30,60*rnd()-30,.3+rnd()*2.2,rnd()<.5?'#43955666':'#b5d85e66')
  for(const route of [[-18,-2,-18,-14,-26,-26],[-18,-14,-4,-18],[-15,2,-18,15,-27,26],
    [-18,15,-2,24],[-1,20,10,14],[2,26,24,27]])path(route,null,'#d6c380',2.7)
  for(const [x,z,w,d] of [[19.5,-18,24,27],[17.5,15,21,21],[0,-21,14,17]]){
    rect(x,z,w,d,'#758f8b')
    rect(x,z,w-.65,d-.65,'#94aaa1')
    for(let i=2;i<w-1;i+=3)rect(x-w/2+i,z,.1,d,'#c7d8b573')
    for(let i=2;i<d-1;i+=3)rect(x,z-d/2+i,w,.1,'#c7d8b573')
  }
  for(const [r,col] of [[6.08,'#c4c4a7'],[5.48,'#657f87']]){
    rect(0,0,64,r,col);rect(0,0,r,64,col)
  }
  for(let i=5;i<32;i+=2.6)for(const sign of [-1,1]){
    rect(sign*i,0,1.35,.18,'#f5df95');rect(0,sign*i,.18,1.35,'#f5df95')
  }
  dot(0,-19,4.26,'#627a82','#d5d8af',.3)
  dot(0,-19,3.45,null,'#dfc66e',.18)
  for(const {x,z,w,d} of run.blocks){
    if(w<1.7 && d<1.7){
      dot(x,z+.28,1.06,'#315f46')
      dot(x,z,.94,'#418550')
      dot(x-.21,z-.23,.59,'#78b853')
    }else{
      rect(x,z+.18,w,d,'#334f55')
      const color=w===5.5||d===5.5?'#ba7652':Math.max(w,d)>4.5?'#bc9465':'#526865'
      rect(x,z,w,d,color)
      if(d>.75)rect(x,z-d*.38,w,.18,'#ffffff57')
      if(w>3.5&&d>2)rect(x,z,w,.24,'#463c3778')
    }
  }
  for(let i=-24;i<=24;i+=8){
    rect(i,0,.08,64,'#ecffff44');rect(0,i,64,.08,'#ecffff44')
  }
  if(expanded){
    // Shift place names off the centre of landmarks and busy loot positions.
    const offsets=[[0,2.5],[0,7],[0,6],[-1,3.5],[0,2],[0,.4],[0,3.7]]
    zones.forEach(([name,x,z],i)=>text(x+offsets[i][0],z+offsets[i][1],name,2.05))
    for(const exit of run.exits)text(exit.x<0?-21.7:24.1,exit.z<0?-30.2:22.5,exit.name,2.02,mint)
  }
  const s=expanded?1:1.45
  path([-s,-34.5+s,0,-34.5,s,-34.5+s],null,'#ffffff',.4*s)
  text(0,-34.5+2.6*s,'N',1.8*s,'white')
  const dim=c.createRadialGradient(0,0,22,0,0,46)
  dim.addColorStop(0,'#00204400');dim.addColorStop(1,'#00204440')
  rect(0,0,70,70,dim)
  return {img,blocks:run.blocks,px}
}

export function radar(canvas,run,expanded=false){
  const px=expanded?900:320
  if(canvas.width!==px||canvas.height!==px)canvas.width=canvas.height=px
  let chart=charts.get(canvas)
  if(!chart||chart.px!==px||chart.blocks!==run.blocks){
    chart=base(canvas,run,expanded,px)
    charts.set(canvas,chart)
  }
  const c=canvas.getContext('2d'),{dot,path,rect}=pen(c)
  c.save()
  c.drawImage(chart.img,0,0)
  c.scale(px/span,px/span);c.translate(35,35)
  c.lineJoin='round';c.lineCap='round'
  const {p,time}=run, scale=expanded?.62:1, wave=.5-.5*Math.cos(time*4)
  function mark({x,z}){
    c.save();c.translate(x,z);c.scale(scale,scale)
  }
  dot(p.x,p.z,14,'#9afaff12','#b2ffff6b',expanded?.12:.25)
  c.save();c.translate(p.x,p.z);c.rotate(Math.PI-p.angle)
  const cone=c.createLinearGradient(0,0,0,-11)
  cone.addColorStop(0,'#00daffb3');cone.addColorStop(1,'#92faff00')
  path([0,0,-6.5,-11,6.5,-11],cone)
  c.restore()
  for(const box of run.boxes)if(!box.open){
    mark(box)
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
  for(const e of run.enemies){
    if(e.dead||(!e.boss&&dist(p,e)>14))continue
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
  mark(p)
  c.rotate(Math.PI-p.angle)
  const arrow=[0,-3.27,2.49,2.19,0,1.11,-2.49,2.19]
  path(arrow,'#05baff',ink,1.44)
  path(arrow,'#05baff','#fff',.59)
  c.restore()
  c.restore()
}
