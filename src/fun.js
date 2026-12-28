import * as T from 'three'

const pi=Math.PI, sides=[-1,1]
const cream=0xfff4d6,berry=0xd33766,rose=0xff93b4,mint=0x63dcc7,cocoa=0x713245,
      sugar=[berry,mint,0xffbb3b,0x9056ce,0x549eea]
const basalt=0x4e4159,coal=0x30283e,brick=0x93514c,iron=0x766580,ember=0xff6929,gold=0xffb241
const sea=0x116cac,deep=0x184971,shell=0xff8266,foam=0xeafff3,sand=0xffcd86

function edge({rect},base,mark){
 for(const s of sides){
  rect(32*s,0,.24,64,base);rect(0,32*s,64,.24,base)
  for(let k=-31;k<32;k+=2){
   rect(32*s,k,.26,1,mark);rect(k,32*s,1,.26,mark)
  }
 }
}

// Cross the exposed centre or circle around it on the biscuit raceway.
function icing(kit){
 const {rect,disc,line,random}=kit
 rect(0,0,70,70,0xefadb1)
 for(let i=0;i<650;i++){
  disc(random()*70-35,random()*70-35,.24+random()*2,i%2?cream:rose,.29)
 }
 for(const [r,c] of [[23.9,berry],[23.65,cream],[23,0xd08c60],[18,cream],[17.45,berry],[17.2,0xffc4b0]])disc(0,0,r,c)
 for(let j=0;j<120;j++){
  const a=j*pi/60,x=Math.cos(a),z=Math.sin(a)
  if(j%2)disc(20.5*x,20.5*z,.23,cream)
  for(const r of [17.45,23.65])disc(r*x,r*z,.46,j%2?cream:berry)
 }
 for(const [x,z,w,d] of [[0,0,42,3.3],[0,0,3.3,42],[-19,14,26,3.3],[19,-14,26,3.3]]){
  rect(x,z,w+.68,d+.68,cream)
  rect(x,z,w,d,mint)
 }
 for(const [r,c] of [[9.6,cream],[9.2,berry],[8.65,0xe97b9c],[5.6,cream],[5.1,0xf9bc76]])disc(0,0,r,c)
 for(let i=0;i<1050;i++){
  const x=random()*64-32,z=random()*64-32,a=random()*pi
  if(Math.abs(Math.hypot(x,z)-20.5)<3)continue
  line(x,z,x+.32*Math.cos(a),z+.32*Math.sin(a),.094,i%3?sugar[i%5]:cream,.8)
 }
 edge(kit,cream,berry)
}

function sweets({prop,box,puff,drum,random,scatter,scene,moving}){
 function pastry(x,z,r){
  prop(x,z,r*1.9,r*1.9,0,()=>{
   for(let i=0;i<3;i++){
    const y=.61+i*1.08,size=r*(1-i*.29)
    drum(0,y,0,size,1.22,i===1?mint:0xe58257,1,0,0,18)
    drum(0,y-.06,0,size+.022,.22,cream,1,0,0,18)
    drum(0,y+.5,0,size+.09,.26,i===1?cream:rose,1,0,0,18)
    for(let j=0;j<18;j++){
     const a=j*pi/9,u=Math.sin(a)*size,v=Math.cos(a)*size
     puff(u,y+.37,v,.46,j%2?.56:.85,.45,i===1?cream:rose)
     if(j%2===0){
      puff(u*.88,y+.7,v*.88,.41,.41,.41,cream)
      puff(u*.88,y+.93,v*.88,.32,.4,.32,berry)
     }
    }
   }
   for(const s of [-1,0,1]){
    const h=s?3.83:4.08
    drum(s*.54,h,0,.14,2*(h-3.38),sugar[1+s])
    drum(s*.54,h*2-3.22,0,.18,.48,gold,0)
   }
  })
 }
 function shop(x,z,t,accent){
  prop(x,z,4.5,3.5,t,()=>{
   box(0,1.1,0,4.48,2.2,3.48,0xb96742)
   box(0,2.23,0,4.66,.23,3.74,cocoa)
   box(0,2.42,0,4.78,.25,3.79,cream)
   for(const s of sides){
    for(const v of sides)for(let i=0;i<7;i++)
     drum(s*2.14,.16+i*.32,v*1.69,.18,.32,i%2?cream:berry,1,0,0,6)
    box(2.25*s,1.24,0,.09,1.12,1.75,cream)
    box(2.31*s,1.24,0,.08,.92,1.54,accent)
    box(2.37*s,1.24,0,.06,1.04,.13,cream)
    box(0,1.18,1.76*s,3.79,1.42,.13,cocoa)
    box(0,.52,1.91*s,3.85,.16,.55,cream)
    for(let i=-3;i<=3;i++){
     puff(i*.5,.81,1.89*s,.43,.47,.33,sugar[(i+3)%5])
     box(i*.51,1.96,s*1.97,.51,.18,.86,i%2?cream:accent,0,s*.43)
    }
   }
   // Iced roof sign with a pinched wrapper at either end.
   puff(0,2.91,0,2.36,1.32,1.44,accent)
   for(const s of sides)drum(1.34*s,2.9,0,.68,.78,accent,.18,0,s*pi/2)
   drum(0,2.91,0,.67,.33,cream,1,0,pi/2)
  })
 }
 function wafer(x,z,t){
  return prop(x,z,3.5,1.48,t,()=>{
   box(0,.58,0,3.5,1.16,1.46,cocoa)
   for(let j=0;j<3;j++)box(0,.24+j*.37,0,3.51,.17,1.47,0xf2b461)
   for(let i=0;i<5;i++)for(const s of sides)box((i-2)*.68,1.21,s*.35,.62,.22,.6,0x934434)
  })
 }
 function lolly(x,z,t,c){
  return prop(x,z,1.45,1.25,t,()=>{
   drum(0,.96,0,.16,1.92,cream,1,0,0,6)
   drum(0,.25,0,.64,.5,mint,.78,0,0,7)
   for(const s of sides)puff(s*.32,1,0,.8,.32,.48,mint,0,0,s*.57)
   drum(0,2,0,.83,.45,c,1,pi/2,0,14)
   for(let i=0;i<17;i++){
    const a=i*.6,r=.04+i*.039
    box(r*Math.cos(a),2+r*Math.sin(a),0,.16,r*.63+.06,.5,cream,0,0,a)
   }
  })
 }
 function macaron(x,z,t,c){
  return prop(x,z,1.8,1.8,t,()=>{
   for(let j=0;j<2;j++){
    const y=.51+j*.93
    drum(0,y,0,.87,.29,cream,1,0,0,8)
    for(const s of sides)drum(0,y+.274*s,0,s<0?.71:.94,.36,j?rose:c,s<0?1.31:.76,0,0,8)
   }
  })
 }
 pastry(0,-1,3.15)
 for(const [x,z,t,c] of [[-25,8,1,mint],[-15,24,0,berry],[-15,-26,0,mint],[4,-27,0,berry],
  [10,-9,0,mint],[26,-6,3,berry],[26,10,3,mint],[7,26,0,berry],[-10,-5,0,rose]])shop(x,z,t,c)
 for(const p of [[-26,21,1],[-14,10,0],[-7,14,1],[-4,26,0],[4,12,0],[12,8,1],[18,12,1],
  [26,29,0],[28,0,1],[11,-4,1],[17,-21,1],[5,-14,0],[-7,-10,1],[-25,-15,0],[-15,-8,0],
  [-27,-1,1],[-10,3,1],[-21,27,0],[-5,-27,1],[28,-14,1]])wafer(...p)
 for(const [x,z] of [[-29,13],[-20,19],[-16,5],[-4,5],[4,5],[-5,-6],[5,-6],[15,3],
    [10,-15],[11,21],[-21,-21],[-8,-16],[20,-4],[29,18]])lolly(x,z,0,berry)
 scatter(35,(x,z,i)=>i%3===0?lolly(x,z,i%2,sugar[i%5]):macaron(x,z,0,sugar[i%5]),
   (x,z)=>Math.abs(Math.hypot(x,z)-20.5)>1.65&&Math.hypot(x,z)>6)
 box(0,-.55,0,180,1,180,rose)
 for(const s of sides)for(let i=-32;i<34;i+=4){
  puff(i,.39,35*s,5,2+random()*4,5,cream)
  puff(35*s,.4,i,5,2+random()*4,5,i%8?cream:mint)
 }
 // A single batch of slowly tumbling sugar confetti around the cake.
 const geo=new T.BufferGeometry(),pts=[],tints=[]
 for(let i=0;i<64;i++){
  pts.push(random()*15-7.5,random()*6,random()*15-7.5)
  tints.push(...new T.Color(sugar[i%5]).toArray())
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 const bits=new T.Points(geo,new T.PointsMaterial({size:.13,vertexColors:true}))
 scene.add(bits)
 moving.push(t=>{
  bits.rotation.y=t*.16
  const p=geo.attributes.position
  for(let j=1;j<pts.length;j+=3)p.array[j]=6-(t*1.12+pts[j])%6
  p.needsUpdate=true
 })
}

// A fortified foundry with two staggered defensive lines. The lava fissures
// have metal braces across them and are flush with the playable floor.
function caldera(kit){
 const {rect,disc,line,random}=kit
 rect(0,0,70,70,0x493543)
 for(let x=-34;x<35;x+=2)for(let z=-34;z<35;z+=2)
  rect(x,z,1.95,1.95,random()<.5?0x766172:0x685467)
 for(let j=0;j<500;j++)disc(random()*70-35,random()*70-35,random()*1.6,brick,.2)
 for(const path of [[-33,-7,-21,-7,-11,4,16,4,26,15,34,15],[7,-34,7,-25,13,-19,13,-10,5,-2,5,4],
   [-32,24,-20,24,-12,16,-12,5],[18,34,18,26,24,20,24,13]]){
  for(let j=0;j<path.length-2;j+=2){
   const [x,z,u,v]=path.slice(j,j+4),n=Math.ceil(Math.hypot(u-x,v-z)*3)
   for(const [r,c] of [[1.23,coal],[.98,0xcd312a],[.67,ember],[.39,gold]])for(let k=0;k<=n;k++)
    disc(x+(u-x)*k/n,z+(v-z)*k/n,r+random()*.22,c)
   for(let k=0;k<=n;k+=4){
    const a=x+(u-x)*k/n,b=z+(v-z)*k/n,dx=(v-z)*4.2/n,dz=(x-u)*4.2/n
    line(a+dx,b+dz,a-dx,b-dz,.22,coal,1)
    line(a+dx,b+dz,a-dx,b-dz,.093,iron,1)
   }
  }
 }
 for(const [x,z,w,d] of [[0,10,64,4],[-4,0,4,64],[-6,-17,38,4],[22,18,4,28]]){
  rect(x,z,w+.25,d+.25,gold,.64);rect(x,z,w,d,basalt)
  for(let i=1;i<Math.max(w,d);i+=2)rect(x+(w>d?i-w/2:0),z+(w<d?i-d/2:0),w>d?.91:.14,w>d?.14:.91,gold,.84)
 }
 for(const [r,c] of [[7.2,coal],[6.64,ember],[6.32,iron],[5.81,basalt],[4.24,gold],[3.98,coal]])disc(-10,-17,r,c)
 for(let i=0;i<20;i++){
  const a=i*pi/10
  disc(-10+5.07*Math.sin(a),-17+5.07*Math.cos(a),.21,ember)
 }
 edge(kit,coal,gold)
}

function fortress({prop,drum,puff,box,scatter,random,scene,moving}){
 const vents=[]
 function forge(x,z){
  prop(x,z,4.55,4.55,0,()=>{
   drum(0,1,0,2.5,2,coal,.77,0,0,8)
   drum(0,2.3,0,2,.68,brick,.68,0,0,8)
   drum(0,2.98,0,1.26,.9,coal,1.17)
   drum(0,3.44,0,1.55,.24,iron)
   drum(0,3.6,0,1.26,.1,ember)
   drum(0,3.67,0,.98,.07,gold)
   for(let j=0;j<8;j++){
    const a=j*pi/4,u=Math.sin(a),v=Math.cos(a)
    box(2.14*u,1,2.14*v,.56,1.87,.31,brick,a,-.23)
    box(2.31*u,1.16,2.31*v,.19,1.34,.12,gold,a,-.23)
    box(1.4*u,3.61,1.4*v,.49,.37,.39,coal,a)
   }
   vents.push([x,z])
  })
 }
 function tower(x,z){
  return prop(x,z,3.2,3.2,0,()=>{
   box(0,1.47,0,3.12,2.94,3.12,brick)
   for(const h of [.28,1.09,2.41,2.97])box(0,h,0,3.34,h===.28?.54:.22,3.34,basalt)
   for(const s of sides){
    for(const t of sides)box(1.34*s,3.47,1.34*t,.74,.86,.74,iron)
    for(const j of [-1,0,1]){
     box(j*.94,1.76,1.58*s,.18,.89,.1,ember)
     box(1.58*s,1.76,j*.94,.1,.89,.18,ember)
    }
   }
   drum(0,3.22,0,.94,.24,coal)
   drum(0,3.57,0,.77,.52,ember,.55)
   drum(0,4.03,0,.47,.91,gold,.06)
  })
 }
 function wall(x,z,t){
  return prop(x,z,5.21,1.33,t,()=>{
   box(0,.92,0,5.21,1.84,1.33,coal)
   for(let i=-2;i<=2;i++){
    box(i,.73,0,.93,1.26,1.38,i%2?iron:basalt)
    box(i,1.97,0,.68,.53,1.32,basalt)
    for(const s of sides)box(i,1.57,.68*s,.84,.1,.06,i%2?ember:gold)
   }
  })
 }
 function obsidian(x,z,t){
  return prop(x,z,2.14,1.76,t,()=>{
   puff(0,.42,0,2.5,1.54,2.1,coal)
   for(const s of [-1,0,1]){
    const h=s?1.16:1.95
    drum(s*.51,.48+h/2,0,.35,h,s?0x66508e:0xa75579,.85,0,-s*.24,5)
    drum(s*.72,.79+h,0,.31,.63,s?0xcc5371:ember,0,0,-s*.24,5)
   }
  })
 }
 function slag(x,z){
  return prop(x,z,1.58,1.58,0,()=>{
   drum(0,.74,0,.63,1.48,iron,1.23,0,0,8)
   for(const h of [.24,.85,1.38])drum(0,h,0,.68+.09*h,.16,coal,1,0,0,8)
   drum(0,1.49,0,.61,.09,ember)
   puff(.13,1.59,-.08,.76,.28,.78,gold)
   for(const s of sides)box(.81*s,1,0,.23,.32,.46,coal)
  })
 }
 forge(-10,-24);forge(16,17);forge(-20,17);forge(25,-18)
 for(const p of [[-20,-24],[-20,-11],[1,-24],[1,-11],[-24,5],[-14,5],[10,5],[25,5],[-14,25],[4,23],[27,25]])tower(...p)
 for(const p of [[-15,-11,0],[-6,-11,0],[-20,-17,1],[1,-17,1],[-4,-24,0],[-25,-23,1],
  [13,-14,1],[20,-9,0],[10,-21,1],[18,-1,0],[9,-6,0],[-12,-2,0],[0,-4,1],[-29,-10,1],[-19,5,0],
  [-7,5,0],[4,5,0],[19,5,0],[28,11,1],[-26,16,1],[-13,15,1],[-9,23,0],[1,17,0],[10,15,1],
  [17,28,0],[27,18,1],[-21,27,0],[10,23,0]])wall(...p)
 for(const p of [[13,22],[18,12],[-7,17],[-23,10],[11,-27],[-14,-16],[5,-2],[-18,-1],[17,-8]])slag(...p)
 scatter(34,(x,z,i)=>i%3?obsidian(x,z,i%2):slag(x,z),(x,z)=>Math.abs(x+4)>1.55&&Math.abs(z-10)>1.55)
 box(0,-.58,0,180,1,180,ember)
 for(let i=-36;i<=36;i+=4)for(const s of sides){
  for(const [x,z] of [[i,s*35],[s*35,i]]){
   const h=1+random()*4
   drum(x,h/2,z,2.92,h,coal,.83,0,0,6)
   drum(x,h,z,2.44,.18,basalt,1,0,0,6)
  }
 }
 const geo=new T.BufferGeometry(),points=[]
 for(const [x,z] of vents)for(let j=0;j<32;j++)
  points.push(x+random()*1.44-.72,random()*2.63,z+random()*1.44-.72)
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 const sparks=new T.Points(geo,new T.PointsMaterial({color:0xffd24c,size:.088}))
 sparks.position.y=3.52;scene.add(sparks)
 moving.push(t=>{
  const pos=geo.attributes.position
  for(let j=1;j<points.length;j+=3)pos.array[j]=(points[j]+t*(1.43+j%4*.16))%2.63
  pos.needsUpdate=true
 })
}

// The canal is ankle deep and passable throughout. Cross at one of the
// three boardwalks for cover or wade along the open shallows to flank.
const canal=z=>3.4*Math.sin(.16*z)
const bridges=[-18,2,19]
function lagoon(kit){
 const {rect,disc,line,random}=kit
 rect(0,0,70,70,0xffdc97)
 for(let j=0;j<780;j++)disc(random()*70-35,random()*70-35,.4+random()*1.65,j%2?cream:0xe9aa78,.36)
 for(const [x,z,w,d] of [[-18,0,3.3,64],[17,0,3.3,64],[-23,-4,18,2.66],[25,12,16,2.66],
   ...bridges.map(z=>[0,z,37.5,3.1])]){
  rect(x,z,w+.42,d+.42,0xd59565);rect(x,z,w,d,0xffefce)
  for(let i=0;i<Math.max(w,d);i++)rect(x+(w>d?i+.5-w/2:0),z+(w<d?i+.5-d/2:0),w>d?.94:w,w>d?d:.94,0xe6be91,.68)
 }
 // Scanline bands avoid overpainting the middle of the river many times.
 for(let j=0;j<700;j++){
  const z=(j+.5)/10-35,x=canal(z),ripple=random()*.28+.18*Math.sin(j*.24)
  rect(x,z,14.4+ripple,.1,foam)
  rect(x,z,13.4+ripple,.1,0x8ee5d2)
  rect(x,z,11.8+ripple,.1,0x51c7cd)
  rect(x,z,8+ripple,.1,0x42b3cb)
 }
 for(let j=0;j<540;j++){
  const z=random()*68-34,x=canal(z)+11*random()-5.5
  line(x,z,x+.3+random()*.4,z-.14,.08,foam,.43)
  if(j%7===0)disc(x,z+.3,.11,foam,.64)
 }
 for(const z of bridges){
  const x=canal(z)
  rect(x,z,17.22,3.16,deep)
  for(let j=-16;j<=16;j++){
   rect(x+j*.52,z,.48,3.06,random()<.42?0xc4794c:0xe3985b)
   for(const s of sides)disc(x+j*.52,z+1.21*s,.065,deep)
  }
 }
 for(let i=0;i<78;i++){
  const x=random()*62-31,z=random()*62-31
  if(Math.abs(x-canal(z))<8)continue
  const color=i%2?shell:cream
  for(let j=0;j<5;j++){
   const a=i+j*.4*pi
   line(x,z,x+.37*Math.cos(a),z+.37*Math.sin(a),.14,color,.79)
  }
  disc(x,z,.11,cream)
 }
 edge(kit,foam,sea)
}

function coralCity({prop,box,drum,puff,scatter,random,moving,scene}){
 function villa(x,z,t,c){
  prop(x,z,4.26,3.68,t,()=>{
   box(0,1.2,0,4.25,2.4,3.68,0xfff6d6)
   box(0,.23,0,4.32,.46,3.73,c)
   box(0,2.36,0,4.44,.22,3.89,c)
   box(0,2.51,0,4.49,.15,3.91,foam)
   drum(0,2.81,0,1.67,.52,c)
   puff(0,3.09,0,3.46,1.93,3.39,c)
   drum(0,4.12,0,.14,.51,gold)
   puff(0,4.33,0,.43,.44,.43,gold)
   box(0,.78,1.86,.96,1.59,.11,deep)
   drum(0,1.55,1.87,.48,.12,deep,1,pi/2)
   puff(.28,.81,1.94,.14,.14,.14,gold)
   for(const s of sides){
    for(const v of sides){
     drum(1.31*s,1.38,1.86*v,.47,.13,c,1,pi/2)
     drum(1.31*s,1.38,1.94*v,.32,.09,0x7ed8ed,1,pi/2)
     box(1.31*s,1.38,1.99*v,.08,.68,.07,foam)
    }
    for(const k of [-1,0,1]){
     box(2.16*s,1.23,k*.87,.13,1.04,.56,deep)
     box(2.22*s,.67,k*.87,.28,.14,.73,c)
    }
    box(1.35*s,.86,1.93,.96,.21,.24,c)
   }
  })
 }
 function oyster(x,z){
  prop(x,z,4.46,3.36,0,()=>{
   drum(0,.38,0,1.93,.76,deep,.97)
   drum(0,.76,0,1.92,.22,gold)
   for(let i=-4;i<=4;i++){
    const angle=i*.35,u=Math.sin(angle),v=Math.cos(angle)
    puff(u*1.24,1.03,v*.93,1.22,.6,2.19,i%2?shell:0xffb3b6,angle,-.15)
    puff(u*1.18,1.41+v*1.17,-.91-.4*v,1.04,2.92,.79,i%2?0xffaa9a:shell,0,-.29,-angle*.74)
   }
   const pearl=new T.Mesh(new T.IcosahedronGeometry(.83,2),new T.MeshPhongMaterial({color:foam,emissive:0x477585,shininess:68}))
   pearl.position.set(x,2.11,z+.68);pearl.castShadow=true
   scene.add(pearl)
   moving.push(t=>pearl.position.y=2.11+.22*Math.cos(2*t))
  })
 }
 function reef(x,z,t,c){
  return prop(x,z,1.98,1.68,t,()=>{
   puff(0,.39,0,2.3,1.28,1.94,0x458ea1)
   puff(.37,.44,.51,1.31,.97,.93,0x6fd9ba)
   drum(0,1.38,0,.2,1.93,c,.72,0,0,6)
   for(const s of sides){
    const h=1.12+.21*s
    drum(.41*s,h,0,.16,1.16,c,.8,0,-s*.87,6)
    drum(.83*s,h+.72,0,.15,.76,c,.76,0,-s*.07,6)
    drum(.56*s,h+.94,0,.11,.84,c,.92,0,s*.56,6)
    puff(.83*s,h+1.08,0,.26,.32,.29,c)
    puff(.37*s,h+1.26,0,.24,.29,.22,c)
    drum(.83*s,.88,.57,.24,.83,sand,.79,0,0,6)
    drum(.83*s,1.3,.57,.12,.04,deep,1,0,0,6)
   }
   puff(0,2.34,0,.32,.35,.32,c)
  })
 }
 function boat(x,z,t){
  return prop(x,z,4.28,1.61,t,()=>{
   box(0,.53,0,3.43,.78,1.56,sea)
   for(const s of sides){
    box(1.82*s,.55,0,.62,.8,1.29,sea,0,0,-s*.35)
    box(0,.71,.799*s,3.56,.16,.04,foam)
    box(0,1.02,.755*s,4.4,.19,.14,shell)
    drum(1.09*s,.71,.87,.35,.19,deep,1,pi/2)
    drum(1.09*s,.71,.87,.19,.2,foam,1,pi/2)
   }
   box(0,.97,0,3.75,.13,1.44,sand)
   box(.29,1.49,0,1.34,.97,1.08,cream)
   box(.29,1.68,0,1.37,.41,1.11,deep)
   box(.29,2.03,0,1.61,.15,1.33,shell)
   drum(.65,2.33,0,.062,.65,deep)
   box(.94,2.54,0,.6,.31,.08,gold)
  })
 }
 function buoy(x,z){
  return prop(x,z,1.46,1.46,0,()=>{
   drum(0,.37,0,.75,.74,deep,.8)
   for(let j=0;j<4;j++)drum(0,.86+j*.31,0,.62-j*.1,.33,j%2?foam:0xf8563c,.81)
   drum(0,2.03,0,.4,.16,deep)
   puff(0,2.27,0,.56,.61,.54,gold)
  })
 }
 oyster(-19,-8)
 for(const [x,z,t,c] of [[9,23,0,sea],[21,21,0,shell],[26,11,3,sea],[12,9,0,sea],
  [23,-4,0,shell],[15,-23,1,sea],[26,-25,0,sea],[-11,-24,0,shell],[-12,-12,0,sea],
  [-25,-8,0,shell],[-26,8,1,sea],[-14,14,0,sea],[-10,25,0,shell],[-23,25,1,sea]])villa(x,z,t,c)
 for(const z of bridges)for(const s of sides)for(const t of sides)buoy(canal(z)+s*5.8,z+t*2.35)
 for(const p of [[0,27,0],[2,13,1],[-4,7,0],[-2,-6,1],[-7,-12,0],[5,-24,1],[-25,-16,0],
  [-21,11,1],[21,7,0],[13,-6,1]])boat(...p)
 for(const [x,z] of [[19,27],[8,29],[26,18],[14,4],[-25,-1],[-19,6],[-7,-4],[-14,-3],[-12,6],[12,-14]])reef(x,z,0,shell)
 scatter(36,(x,z,i)=>i%4?reef(x,z,i%2,[shell,0xfa6690,0x955bc0][i%3]):buoy(x,z),
  (x,z)=>Math.abs(x-canal(z))>6.8&&bridges.every(b=>Math.abs(z-b)>1.8))
 box(0,-.53,0,180,1,180,0x2dbbc7)
 for(let i=-32;i<33;i+=4)for(const s of sides){
  for(const [x,z] of [[i,s*35],[s*35,i]]){
   puff(x,.24,z,4.34,1+random()*2,3.65,0x3298a0)
   puff(x,.51,z,4.24,.69,3.74,foam)
   if(i%8)for(const v of sides)
    drum(x+v*.45,1.33,z,.39,v<0?2.83:2.04,shell,.78,0,-v*.46,6)
  }
 }
}

export const fun=[
 {
  id:'candy',name:'糖霜乐园',hint:'绕饼干环道，抢蛋糕广场',
  spawn:[-25,14],first:[-23,11],patrol:[-13,14],boss:[0,5],bossZone:'蛋糕广场',
  zones:[['果冻屋',-20,-18,0,-3],['糖果街',0,-20,0,-4],['汽水摊',22,-10,1,0],
    ['巧克力巷',-18,-1,-2,-2],['蛋糕广场',0,5,0,-7],['冰沙铺',22,8,2,1],
    ['甜甜圈道',-23,15,0,4],['奶油工坊',0,24,0,4]],
  exits:[{x:23,z:-24,name:'薄荷站',label:[23,-29]},{x:20,z:22,name:'布丁码头',label:[20,27]}],
  caches:[[-28,5,false],[-16,14,false],[-24,26,false],[-9,21,false],[1,14,false],
    [7,21,false],[15,17,false],[23,14,false],[25,-1,false],[15,-10,true],
    [16,-26,true],[-1,-18,true],[-13,-21,false],[-23,-12,false],[-11,-1,true],
    [-6,6,true],[7,2,true],[12,12,false],[0,-9,false],[-21,-27,false]],
  radar:['#a54968','#bf596b','#ffe498'],paint:icing,build:sweets
 },
 {
  id:'lava',name:'熔岩堡垒',hint:'顺炉道穿越双重城防',
  spawn:[22,24],first:[19,22],patrol:[22,10],boss:[-10,-17],bossZone:'火山熔炉',
  zones:[['黑石岭',-23,-21,-1,3],['火山熔炉',-10,-17,0,-6],['铸铁坊',24,-17,0,0],
    ['内城门',-5,-5,0,-1],['余烬沟',13,1,2,0],['焚风塔',-21,17,-1,3],
    ['外城门',1,14,1,3],['锻造营',22,23,0,5]],
  exits:[{x:-25,z:-2,name:'西城吊桥',label:[-25,2]},{x:15,z:-25,name:'北坡驿站',label:[15,-30]}],
  caches:[[30,23,false],[21,17,false],[13,26,false],[5,17,false],[-6,25,false],
    [-18,22,false],[-24,13,false],[-13,9,false],[7,10,false],[26,1,false],
    [29,-13,true],[16,-16,true],[4,-16,true],[-6,-18,true],[-15,-20,true],
    [-10,-5,true],[-16,-3,false],[5,-6,false],[-26,-14,false],[3,-28,false]],
  radar:['#985557','#ae553d','#ffb245'],paint:caldera,build:fortress
 },
 {
  id:'coral',name:'珊瑚水城',hint:'沿浅滩迂回，借渔船掩护',
  spawn:[15,26],first:[13,23],patrol:[2,25],boss:[-19,-3],bossZone:'珍珠殿',
  zones:[['水晶礁',-12,-21,0,-4],['贝壳湾',11,-20,0,-4],['珍珠殿',-19,-3,0,-5],
    ['浮标桥',1,2,0,4],['海风集市',21,5,2,-1],['橘帆村',-20,21,0,5],
    ['蓝顶街',16,24,2,4]],
  exits:[{x:-25,z:-24,name:'潮汐港',label:[-25,-29]},{x:24,z:-13,name:'东礁码头',label:[24,-18]}],
  caches:[[23,26,false],[5,27,false],[-8,21,false],[-19,18,false],[-27,25,false],
    [-15,9,false],[-22,2,true],[-14,-6,true],[-21,-13,true],[-9,-18,false],
    [-6,-27,false],[0,-14,true],[8,-19,true],[24,-8,false],[14,-1,false],
    [22,14,false],[9,17,false],[2,2,true],[-2,12,false],[14,-10,false]],
  radar:['#315e9e','#d25c75','#ffc989'],paint:lagoon,build:coralCity
 }
]
