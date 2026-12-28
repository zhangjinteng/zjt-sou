import * as T from 'three'

const both=[-1,1],pi=Math.PI,white=0xfffaf0,navy=0x263453,steel=0x637499
const cyan=0x59f8ff,pink=0xff479a,gold=0xffbc31,orange=0xf36431,teal=0x007e88

export const tech=[
 {
  id:'neon',name:'霓虹街区',hint:'穿街走巷，抢占中路',
  spawn:[0,26],first:[-2,23],patrol:[0,13],boss:[0,-4],bossZone:'电音广场',
  zones:[
   ['南街口',0,26,0,4],['美食巷',-13,20,-2,3],['车站',18,22,1,3],
   ['电音广场',0,-4,0,5],['街机城',-20,0,2,1],['电玩街',20,-5,1,0],
   ['霓虹大厦',-9,-23,1,-3],['北市集',17,-21,2,-3]
  ],
  exits:[{x:-24,z:-19,name:'西站',label:[-25,-24]},{x:25,z:10,name:'东天桥',label:[26,15]}],
  caches:[
   [8,25,false],[-13,27,false],[-23,24,false],[-21,14,false],[13,14,false],
   [22,22,false],[27,0,false],[9,3,false],[4,9,false],[-8,8,false],
   [-22,5,false],[-29,-7,false],[22,-14,false],[10,-27,false],[-2,-10,true],
   [4,-3,true],[-14,-14,true],[-17,-24,true],[0,-24,true],[14,-12,true]
  ],
  paint:paintCity,build:city,radar:['#964572','#008199','#66f3ff']
 },
 {
  id:'orbit',name:'星环基地',hint:'沿环道绕袭发射井',
  spawn:[-24,14],first:[-21,12],patrol:[-18,2],boss:[5,-4],bossZone:'发射井',
  zones:[
   ['货运台',-24,14,-1,4],['指挥舱',-19,-15,0,-5],['发射井',5,-4,-4,6],
   ['月岩谷',12,-24,4,-2],['观测台',23,-6,0,1],['南环路',2,21,3,1],
   ['陨石带',-14,23,1,4]
  ],
  exits:[{x:0,z:-26,name:'北接驳站',label:[-7,-30]},{x:25,z:18,name:'回收舱',label:[25,23]}],
  caches:[
   [-24,24,false],[-14,19,false],[-4,26,false],[13,27,false],[18,15,false],
   [-28,2,false],[-15,7,false],[-19,-7,false],[-25,-22,false],[-10,-27,false],
   [8,-29,false],[24,-18,false],[16,-14,false],[25,2,false],[-7,-6,true],
   [0,8,true],[8,5,true],[6,-11,true],[-12,-17,true],[21,-1,true]
  ],
  paint:paintMoon,build:moon,radar:['#56508b','#9a532a','#ffc559']
 },
 {
  id:'wind',name:'风车电站',hint:'循风机穿越光伏阵列',
  spawn:[24,20],first:[21,18],patrol:[12,15],boss:[-12,-8],bossZone:'升压站',
  zones:[
   ['花田',24,20,1,4],['日光坡',16,4,2,1],['东丘陵',18,-18,4,-5],
   ['风车岭',0,0,2,-6],['升压站',-12,-8,-3,-5],['集电场',-22,-21,0,-4],
   ['光伏园',-18,11,0,-4],['检修营',-1,22,0,3]
  ],
  exits:[{x:-25,z:20,name:'西山口',label:[-25,25]},{x:7,z:-25,name:'北岗亭',label:[6,-30]}],
  caches:[
   [23,11,false],[26,-1,false],[13,23,false],[1,17,false],[-12,23,false],
   [-18,13,false],[-22,3,false],[-6,7,false],[7,10,false],[2,3,false],
   [15,-8,false],[27,-21,false],[-14,-25,false],[-29,-10,false],[-19,-8,true],
   [-10,-4,true],[-8,-14,true],[1,-17,true],[10,-18,true],[-26,-21,true]
  ],
  paint:paintWind,build:wind,radar:['#2a6486','#32755b','#ebd337']
 }
]

// Combine the three blades in one mesh so only the hub rotates each frame.
function rotor({scene,moving},x,y,z,rate){
 const blades=[]
 for(let j=0;j<3;j++){
  const a=j*2*pi/3
  const blade=new T.Shape()
  for(const [u,v] of [[.09,.12],[.22,.76],[.02,1.91],[-.14,1.91],[-.17,.43],[-.09,.12]]){
   const dx=u*Math.cos(a)-v*Math.sin(a),dy=v*Math.cos(a)+u*Math.sin(a)
   if(v===.12&&u>0)blade.moveTo(dx,dy)
   else blade.lineTo(dx,dy)
  }
  blade.closePath()
  blades.push(blade)
 }
 const geometry=new T.ExtrudeGeometry(blades,{depth:.09,bevelEnabled:false})
 const p=geometry.attributes.position,colors=[]
 const base=new T.Color(white),tip=new T.Color(orange)
 for(let j=0;j<p.count;j++){
  const c=Math.hypot(p.getX(j),p.getY(j))>1.8?tip:base
  colors.push(c.r,c.g,c.b)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const material=new T.MeshLambertMaterial({vertexColors:true})
 const hub=new T.Mesh(geometry,material)
 hub.position.set(x,y,z);hub.castShadow=true;scene.add(hub)
 moving.push(t=>{hub.rotation.z=rate*t+x})
}

// Five broad avenues surround four alleys and a circular dance floor.
const avenues=[-21,0,21],crossings=[-14,14]
function paintCity({rect,disc}){
 rect(0,0,70,70,0x775e9a)
 for(let i=-34;i<=34;i+=2){
  rect(i,0,.07,70,navy,.55);rect(0,i,70,.07,navy,.55)
 }
 for(const cross of [true,false]){
  const stamp=(u,v,w,h,c)=>cross?rect(v,u,h,w,c):rect(u,v,w,h,c)
  for(const n of cross?crossings:avenues){
   stamp(n,0,7.5,70,0x41406b)
   for(const s of both)stamp(n+3.4*s,0,.16,70,s>0?cyan:pink)
   stamp(n,0,5.9,70,0x34334f)
   for(let v=-30;v<=30;v+=3)stamp(n,v,.14,1.48,gold)
  }
 }
 for(const x of avenues)for(const z of crossings){
  rect(x,z,7.5,7.5,0x34334f)
  for(const s of both)for(let i=-2;i<=2;i++){
   rect(x+4*s,z+i,.98,.45,white,.87)
   rect(x+i,z+4*s,.45,.98,white,.87)
  }
 }
 for(const [r,c] of [[7,navy],[6.63,cyan],[6.45,0x403973],[5.14,pink],[4.97,0x463161]])disc(0,-4,r,c)
 for(let i=-4;i<=4;i++)rect(i*.85,-4,.53,1+Math.cos(i*2.65)+2,i%2?pink:cyan)
 for(const s of both)for(let j=-31;j<=31;j+=2){
  rect(32*s,j,.21,1.68,cyan);rect(j,s*32,1.68,.21,pink)
 }
}

function city({box,drum,puff,prop,random,scatter}){
 const glass=0x294077,violet=0x563577
 function shop(x,z,turn,cat){
  const trim=cat?pink:gold
  prop(x,z,5.3,3.9,turn,()=>{
   box(0,1.09,0,5.25,2.18,3.89,violet)
   box(0,1.09,1.95,4.94,1.9,.07,glass)
   for(const s of both){
    box(s*1.59,1.07,1.99,1.75,.96,.06,cyan)
    box(s*1.59,1.07,2.02,.11,1.04,.07,navy)
    box(s*.69,1,2,.09,1.99,.14,trim)
    box(s*2.62,1.39,0,.12,.72,3.39,glass)
    box(s*2.66,1.36,0,.08,.08,3.47,trim)
   }
   box(0,2.19,0,5.58,.32,4.13,navy)
   box(0,2.31,0,5.62,.08,4.18,trim)
   box(0,2.4,0,5.32,.1,3.91,glass)
   for(let i=-4;i<=4;i++)box(i*.6,1.99,2.07,.59,.15,.46,i%2?white:trim,0,.4)
   if(cat){
    // A plush cat on each arcade.
    puff(0,3,0,2.23,1.65,1.65,white)
    for(const s of both){
     drum(.64*s,3.68,0,.36,.7,pink,0,0,-s*.3,4)
     puff(.39*s,3.24,.67,.21,.32,.13,navy)
     puff(.59*s,3.05,.64,.3,.16,.12,pink)
    }
    puff(0,3.13,.78,.19,.13,.16,pink)
   }else{
    for(const [y,r,h,c] of [[2.55,1.12,.17,gold],[2.69,1.22,.12,0x75cd49],[2.87,1.13,.26,0x893e4b],[3.05,1.18,.14,orange]])drum(0,y,0,r,h,c)
    puff(0,3.21,0,2.55,.86,2.55,gold)
    for(let i=0;i<6;i++)puff(.58*Math.sin(i),3.57,.54*Math.cos(i),.19,.1,.1,white)
   }
  })
 }
 function taxi(x,z,turn){
  prop(x,z,2.02,3.77,turn,()=>{
   box(0,.58,0,2,.78,3.77,gold);box(0,1.22,-.19,1.88,.71,2.36,glass)
   box(0,1.62,-.23,1.87,.14,2.19,gold);box(0,1.85,-.23,.9,.34,.39,white)
   for(const s of both){
    box(.68*s,.65,1.9,.48,.27,.08,white)
    box(.97*s,1.18,-.3,.14,.8,.13,gold)
    for(const t of both)drum(.98*s,.38,t*1.1,.38,.16,navy,1,0,pi/2)
   }
  })
 }
 function machine(x,z,i){
  const c=i%2?pink:cyan
  return prop(x,z,1.43,1.06,i%4,()=>{
   if(i%3===0){
    box(0,.35,0,1.43,.7,1.06,navy)
    box(0,.64,0,1.45,.12,1.07,c)
    drum(0,1.3,0,.13,1.4,glass)
    drum(0,2.01,0,.48,.21,navy)
    puff(0,2.41,0,1.14,.97,1.14,c)
    drum(0,2.87,0,.47,.13,navy)
    return
   }
   box(0,1,0,1.43,2,1.04,glass)
   box(0,1.86,.55,1.27,.16,.09,c);box(0,1.29,.54,1.18,.88,.08,navy)
   box(0,.43,.53,.9,.27,.09,navy)
   for(let j=0;j<6;j++)box((j%3-1)*.35,1.11+.39*(j%2),.59,.2,.29,.05,[gold,pink,cyan][j%3])
  })
 }
 function speaker(x,z,turn){
  prop(x,z,2.2,1.51,turn,()=>{
   box(0,1,0,2.2,2,1.5,navy)
   for(const s of both)for(const h of [.54,1.5]){
    drum(.51*s,h,.78,.43,.1,s<0?pink:cyan,1,pi/2)
    drum(.51*s,h,.84,.35,.12,violet,1,pi/2)
    drum(.51*s,h,.91,.18,.07,navy,1,pi/2)
   }
  })
 }
 for(const s of both){
  for(const t of both){
   shop(9*s,21*t,t===1?0:2,s===t)
   shop(27*s,26*t,s<0?1:3,s!==t)
   shop(13*s,6*t,s<0?1:3,t===-1)
   speaker(5*s,-4+t*4,s<0?1:3)
   taxi(19*s,t*6,t===1?0:2)
   taxi(9*s,15*t,s)
   taxi(28*s,4*t,t)
   taxi(5*s,28*t,t)
   machine(15*s,25*t,s+t)
   machine(6*s,7*t,s)
  }
  shop(s*11,-1,0,s>0)
  for(let i=-30;i<=30;i+=6){
   const h=5+random()*8,light=i%4?cyan:pink
   for(const swap of [0,1]){
    const x=swap?i:39*s,z=swap?39*s:i
    box(x,h/2,z,5.65,h,5.66,glass)
    for(let j=1;j<h;j+=1.22)box(x,j,z,5.7,.42,5.73,j%2<1?light:violet)
   }
  }
 }
 scatter(40,machine,(x,z)=>Math.hypot(x,z+4)>6.4&&Math.abs(x)>3)
 box(0,-.55,0,180,1,180,navy)
}

// Concentric traces form an orbital interchange, with narrow approach lanes
// leading to the central launch tower.
function paintMoon({disc,line,rect,random}){
 const lunar=0x9285b7
 rect(0,0,70,70,lunar)
 for(let i=0;i<155;i++){
  const x=random()*70-35,z=random()*70-35,r=.38+random()*2.54
  disc(x,z,r,0xe3cbff,.57);disc(x,z-.2*r,.92*r,0x66558d,.76)
  disc(x+.12*r,z-.02*r,.74*r,0xb2a0c7,.76)
 }
 for(const r of [23,11]){
  for(const [d,c] of [[2.65,navy],[2.46,cyan],[2.21,steel],[-2.2,cyan],[-2.46,navy],[-2.65,lunar]])disc(0,0,r+d,c)
  for(let i=0;i<r*2;i++){
   const a=i*pi/r,b=a+1.48/r
   line(r*Math.sin(a),r*Math.cos(a),r*Math.sin(b),r*Math.cos(b),.16,white)
  }
 }
 for(let i=0;i<6;i++){
  const a=pi*i/3
  for(let j=0;j<30;j++){
   const x=j*Math.sin(a),z=j*Math.cos(a)
   disc(x,z,1.9,0xa5a4bf)
   for(const s of both)disc(x+1.45*s*Math.cos(a),z-1.45*s*Math.sin(a),.13,gold)
  }
 }
 for(const [r,c] of [[7.1,navy],[6.66,orange],[6,white],[5.7,steel],[3.4,navy]])disc(0,0,r,c)
 for(const s of both){
  rect(s*32,0,.23,65,cyan);rect(0,s*32,65,.23,cyan)
 }
}

function moon({box,drum,puff,prop,scatter,random}){
 const shell=0xedeaff,quartz=0x975fec
 function rocket(x,z){
  prop(x,z,3.62,3.62,0,()=>{
   drum(0,.31,0,1.84,.62,navy)
   drum(0,.63,0,1.81,.12,cyan)
   drum(0,1.08,0,.73,.91,steel,.65)
   drum(0,2.33,0,.81,2.16,white)
   drum(0,1.78,0,.84,.23,orange)
   drum(0,3.94,0,.84,1.13,orange,0)
   drum(0,2.71,.77,.39,.19,navy,1,pi/2)
   drum(0,2.71,.9,.28,.08,cyan,1,pi/2)
   for(const s of both){
    drum(s*.98,1.44,0,.36,1.57,orange)
    drum(s*.98,2.49,0,.36,.56,white,0)
    box(1.18*s,1.33,0,.46,1.44,.16,pink,0,0,.6*s)
   }
  })
 }
 function dome(x,z,turn){
  prop(x,z,4.28,4.28,turn,()=>{
   drum(0,.36,0,2.13,.72,navy)
   drum(0,1.11,0,2.08,.88,shell,.96)
   drum(0,1.29,0,2.12,.22,cyan)
   puff(0,1.5,0,4.49,3.07,4.49,0x90bbfe)
   for(let i=0;i<8;i++)box(1.91*Math.sin(i*pi/4),1.16,1.91*Math.cos(i*pi/4),.22,1.45,.46,steel,i*pi/4)
   box(0,1.02,1.96,1.21,2,.58,navy);box(0,.9,2.27,.9,1.75,.09,orange)
   box(0,1.28,2.34,.64,.43,.1,cyan)
   drum(0,2.9,0,.68,.18,white)
   drum(0,3.27,0,.06,.71,navy);puff(0,3.61,0,.28,.28,.28,pink)
  })
 }
 function buggy(x,z,turn){
  prop(x,z,2.38,3.19,turn,()=>{
   box(0,.68,0,1.84,.77,3.15,shell)
   box(0,1.33,.13,1.74,.69,1.75,navy);box(0,1.79,.12,1.91,.22,1.9,orange)
   for(const s of both){
    for(const t of [-1,0,1]){
     drum(s*.97,.43,t,.43,.46,navy,1,0,pi/2)
     drum(s*1.23,.43,t,.22,.11,steel,1,0,pi/2)
    }
    box(s*.53,.72,1.59,.48,.27,.1,cyan)
   }
   drum(.58,2.34,-.48,.036,.96,white);puff(.58,2.79,-.48,.24,.24,.24,gold)
  })
 }
 function oxygen(x,z,i){
  return prop(x,z,1.44,1.44,0,()=>{
   drum(0,.79,0,.71,1.58,shell)
   for(const h of [.18,1.42])drum(0,h,0,.74,.21,i%2?orange:teal)
   drum(0,1.67,0,.41,.18,steel);box(0,.85,.71,.72,.41,.15,navy)
   box(0,.85,.81,.48,.14,.07,cyan)
  })
 }
 function geode(x,z,i){
  return prop(x,z,2,1.85,0,()=>{
   puff(0,.49,0,2.46,1.58,2.04,0x554779)
   for(const s of both){
    drum(s*.43,1.13,0,.34,1.53,i%2?quartz:0x447ac7,.9,0,-s*.33,5)
    drum(s*.74,2.03,0,.34,.52,i%2?pink:cyan,0,0,-s*.33,5)
   }
  })
 }
 rocket(0,0);rocket(-22,-17);rocket(17,23)
 for(let i=0;i<6;i++){
  const a=pi*(i+.5)/3
  dome(Math.round(17*Math.sin(a)),Math.round(17*Math.cos(a)),Math.round(a*2/pi)+2)
  buggy(Math.round(8*Math.sin(a)),Math.round(8*Math.cos(a)),i%4)
 }
 for(const s of both)for(const t of both){
  dome(26*s,6*t,s<0?1:3)
  buggy(s*11,t*24,s)
  geode(s*21,t*26,1);geode(s*28,t*23,0)
  oxygen(s*4,t*16,1);oxygen(s*17,t*8,0)
 }
 scatter(27,geode,(x,z)=>Math.hypot(x,z)>13)
 scatter(21,oxygen)
 // Floating asteroid fragments and stars beyond the station perimeter.
 box(0,-5.5,0,240,.4,240,0x1b143e)
 for(let j=0;j<270;j++){
  const x=random()*100-50,z=random()*100-50
  if(Math.max(Math.abs(x),Math.abs(z))<35.5)continue
  if(j%4)puff(x,-3,z,.16,.16,.16,white)
  else puff(x,-2,z,2.88,2.82,2.92,0x66567f)
 }
}

const ridges=[[-26,-24],[-17,-16],[-8,-8],[1,0],[10,8],[18,15],[28,24]]
function paintWind({rect,line,disc,random}){
 rect(0,0,70,70,0x94cc74)
 for(let i=0;i<840;i++)disc(70*random()-35,70*random()-35,random()*2.32+.25,i%2?0xe2e952:0x378e72,.27)
 for(const [x,z] of [[-13,11],[20,-11]]){
  rect(x,z,18,19,0x449474,.86)
  for(let j=-8;j<=8;j+=2)rect(x,z+j,17,.19,white,.39)
 }
 for(const path of [
  [[-32,-24],[-10,-5],[16,18],[30,29]],
  [[-32,20],[2,20],[14,12],[23,2],[23,-26]],
  [[-25,18],[-25,-2],[-5,-2],[7,-15],[7,-32]]
 ]){
  for(let i=1;i<path.length;i++){
   const [x,z]=path[i-1],[u,v]=path[i]
   const steps=Math.ceil(Math.hypot(u-x,v-z)*2)
   for(let j=0;j<=steps;j++)disc(x+(u-x)*j/steps,z+(v-z)*j/steps,2.06+random()*.37,0xeac082,.78)
   for(const s of both){
    const dx=(v-z)*s*1.58/steps,dz=(x-u)*s*1.58/steps
    line(x+dx,z+dz,u+dx,v+dz,.21,0xba754f,.48)
   }
  }
 }
 for(const [x,z] of ridges){
  disc(x,z,2.18,white);disc(x,z,1.93,teal)
  disc(x,z,1.64,0xa5a8a1)
 }
 for(const s of both){
  rect(s*32,0,.23,65,white);rect(0,s*32,65,.23,white)
 }
}

function wind(kit){
 const {box,drum,puff,prop,scatter,random}=kit
 function turbine(x,z){
  prop(x,z,2.3,2.3,0,()=>{
   drum(0,.45,0,1.17,.91,steel,.79);drum(0,.91,0,.88,.17,orange)
   drum(0,2.46,0,.57,3.1,white,.59)
   drum(0,1.42,0,.57,.15,teal);box(0,4,0,.88,.83,1.44,white)
   drum(0,4,.81,.34,.68,teal,1,pi/2)
   drum(0,4,1.22,.26,.2,gold,.44,pi/2)
   rotor(kit,x,4,z+.95,.91+random()*.45)
  })
 }
 function panels(x,z){
  prop(x,z,5.64,2.72,0,()=>{
   for(const s of both){
    box(s*1.82,.71,0,.19,1.37,.21,steel)
    box(s*1.82,.19,0,.6,.38,2.44,white)
   }
   box(0,1.23,0,5.64,.18,2.98,white,0,.48)
   for(let i=-3;i<=3;i++)for(const j of [-1,0,1]){
    box(i*.79,1.34-.45*j,.851*j,.73,.07,.89,(i+j)%2?0x4056b6:0x336dd3,0,.48)
   }
  })
 }
 function substation(x,z,turn){
  prop(x,z,4.35,3.26,turn,()=>{
   box(0,1.14,0,4.35,2.28,3.26,white)
   box(0,1.67,0,4.39,.47,3.32,teal)
   box(0,2.39,0,4.6,.3,3.53,orange)
   box(0,1,1.71,1.36,2,.23,navy)
   for(const s of both){
    for(let j=0;j<5;j++)box(1.44*s,.58+j*.17,1.67,.88,.089,.1,steel)
    drum(1.37*s,2.94,-.38,.12,.87,navy)
    for(let j=0;j<3;j++)drum(1.37*s,2.76+j*.23,-.38,.33,.11,cyan,.62)
   }
   box(0,2.6,0,1.37,.11,1.37,navy,pi/4)
   for(const s of both)box(.12*s,2.68,-.29*s,.42,.11,.75,gold,-.43)
  })
 }
 function cable(x,z,i){
  return prop(x,z,1.57,1.57,0,()=>{
   drum(0,.62,0,.68,1.08,i%2?teal:orange)
   for(const h of [.11,1.2])drum(0,h,0,.79,.21,0xc48445)
   for(let j=0;j<4;j++)drum(0,.31+j*.22,0,.7,.043,navy)
   drum(0,1.31,0,.22,.04,navy)
  })
 }
 function flowers(x,z,i){
  return prop(x,z,2.21,1.61,i%2,()=>{
   box(0,.57,0,2.21,1.14,1.61,0x337456)
   for(let j=-1;j<=1;j++){
    const h=j===0?1.9:1.57
    puff(.71*j,1,0,1.3,.87,1.76,0x65ae49)
    drum(.66*j,1.27,0,.06,1.02,0x418451)
    drum(.66*j,h,0,.35,.19,gold,1,pi/3)
    drum(.66*j,h+.06,.09,.22,.13,0x834537,1,pi/3)
   }
  })
 }
 for(const [x,z] of ridges)turbine(x,z)
 for(const s of both){
  for(const i of [-6,0,6]){
   panels(-13+4.4*s,10+i);panels(19+4.4*s,-11+i)
  }
  substation(-13+5*s,-22,0);substation(3+5*s,26,2)
  substation(-26,-9+4*s,1);substation(2+5*s,-10,0)
  for(const i of [-1,0,1]){
   cable(-11+6*s,-7+4*i,i);cable(15+5*s,16+5*i,i)
   flowers(22+6*s,22+5*i,i);flowers(-15+5*s,25+4*i,i)
  }
 }
 scatter(26,flowers);scatter(17,cable)
 box(0,-.52,0,180,.96,180,0x83ba6c)
 for(const s of both)for(let j=-47;j<48;j+=6){
  for(const swap of [0,1]){
   const u=(40+random()*6)*s
   puff(swap?u:j,-1,swap?j:u,16,6+random()*6,16,j%3?0x7dba60:0x4e9664)
  }
 }
}
