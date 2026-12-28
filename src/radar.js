import {dist} from './game.js'

// Cache both chart sizes with the terrain, including across repeat raids.
const charts = new WeakMap()
const span=70, ink='#163547', mint='#55ffc3'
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
  for(const s of [-1,1]){
    rect(33.5*s,0,3,70,'#102d4659');rect(0,33.5*s,64,3,'#102d4659')
  }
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
  for(let i=-24;i<=24;i+=8){
    rect(i,0,.08,64,'#ecffff44');rect(0,i,64,.08,'#ecffff44')
  }
  if(expanded){
    // Shift place names off the centre of landmarks and busy loot positions.
    for(const [name,x,z,dx,dz] of run.map.zones)text(x+dx,z+dz,name,2.05)
    for(const exit of run.exits)text(...exit.label,exit.name,2.02,mint)
  }
  const s=expanded?1:1.45
  path([-s,-34.5+s,0,-34.5,s,-34.5+s],null,'#ffffff',.4*s)
  text(0,-34.5+2.6*s,'N',1.8*s,'white')
  const dim=c.createRadialGradient(0,0,22,0,0,46)
  dim.addColorStop(0,'#00204400');dim.addColorStop(1,'#00204440')
  rect(0,0,70,70,dim)
  return img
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
