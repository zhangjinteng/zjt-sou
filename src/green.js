import * as T from 'three'

const sides=[-1,1],pi=Math.PI
const ink=0x283344,wood=0x804333,cream=0xffefc9,gold=0xffc240
const vermilion=0xe3412c,slate=0x344561,clay=0xb96d42
const jade=0x11cfaa,stone=0x637271,moss=0x6fa349,sand=0xdcd090

function meadow({rect,disc,random},color,dark,light){
 rect(0,0,70,70,color)
 for(let i=0;i<740;i++)disc(random()*70-35,random()*70-35,random()*2+.3,i%2?dark:light,.24)
 for(let i=0;i<2300;i++){
   const x=random()*70-35,z=random()*70-35
   rect(x,z,.15+random()*.32,.09,i%2?dark:light,.48)
 }
}

// Ground decoration beyond the boundary is deliberately non-interactive.
function horizon({box,puff,random},ground,high,low){
 box(0,-.62,0,220,1.16,220,ground)
 for(const s of sides)for(const swap of [false,true]){
   for(let j=-40;j<=40;j+=4){
     const a=s*(37+2*random()),b=j+random()
     puff(swap?a:b,0,swap?b:a,5,3+random()*4,5,random()>.56?high:low,random())
     puff(swap?a*1.18:b,0,swap?b:a*1.18,10,6+12*random(),10,low,random())
   }
   box(swap?32*s:0,.01,swap?0:32*s,swap?.16:64,.025,swap?64:.16,ink)
   for(let i=-31;i<32;i+=2)box(swap?32*s:i,.03,swap?i:32*s,swap?.18:.92,.024,swap?.92:.18,cream)
 }
}

function motes({scene,moving,random},color,fall,speed){
 const geometry=new T.BufferGeometry(),xyz=new Float32Array(470*3)
 for(let i=0;i<xyz.length;i+=3){
   xyz[i]=random()*68-34;xyz[i+1]=random()*6;xyz[i+2]=random()*68-34
 }
 const start=xyz.slice()
 geometry.setAttribute('position',new T.BufferAttribute(xyz,3))
 const points=new T.Points(geometry,new T.PointsMaterial({color,size:.095,transparent:true,opacity:.8,depthWrite:false}))
 scene.add(points)
 moving.push(t=>{
   for(let i=0;i<xyz.length;i+=3){
     xyz[i]=start[i]+Math.sin(t*1.7+i)*.5
     xyz[i+1]=fall?6-(start[i+1]+t*speed*(1+i%5*.12))%6:1.2+Math.sin(t*speed+start[i+1])
   }
   geometry.attributes.position.needsUpdate=true
 })
}

// Shrine: a broad ceremonial axis, two lateral courtyards and narrow side paths.
function shrineGround(kit){
 const {rect,disc,random}=kit
 meadow(kit,0x98bd74,0x5d9961,0xedda83)
 function path(x,z,count,cross){
   const tile=(u,v,w,d,c)=>cross?rect(x+v,z+u,d,w,c):rect(x+u,z+v,w,d,c)
   tile(0,0,4.24,count,0x8e746d)
   for(let j=0;j<count;j++)for(let i=-1;i<=1;i++)tile(i*1.29,j-count/2+.5,1.23,.94,random()>.48?0xe5cfad:0xd6bb9e)
   for(const s of sides)tile(2*s,0,.17,count,cream)
 }
 path(0,0,64,false);path(-20,0,51,false);path(19,0,54,false)
 path(-10,-14,33,true);path(0,9,54,true);path(0,-3,38,true)
 // Painted plum-blossom medallion at the crossing.
 disc(0,-3,6.1,slate);disc(0,-3,5.8,gold);disc(0,-3,5.5,0xf0cfb6)
 for(let i=0;i<5;i++){
   const a=i*pi*.4
   disc(2.58*Math.sin(a),-3+2.58*Math.cos(a),1.86,0xe7838d)
   disc(2.58*Math.sin(a),-3+2.58*Math.cos(a),1.6,0xffb8ba)
 }
 disc(0,-3,1.29,vermilion);disc(0,-3,1,gold)
 for(let i=0;i<1800;i++)rect(random()*64-32,random()*64-32,.1+random()*.15,.1,i%2?0xffdae6:0xff8eab,.85)
}

function shrineScene(kit){
 const {prop,box,puff,drum,scatter,random}=kit
 function cherry(x,z){
   return prop(x,z,1.58,1.55,0,()=>{
     drum(0,.81,0,.43,1.76,wood,.61,0,.09)
     for(const s of sides)drum(.42*s,1.56,0,.21,1.28,wood,.68,0,-s*.93)
     puff(0,2.18,0,3.12,1.47,2.64,0xe05883)
     for(let i=0;i<5;i++){
       const a=i*2*pi/5+random()*.37
       puff(Math.cos(a)*.86,2.38+random()*.38,Math.sin(a)*.72,1.84,1.47,1.65,i%2?0xff97b0:0xffbad3,a)
     }
     puff(.12,2.99,0,2,1.26,1.81,0xffd3df)
   })
 }
 function lantern(x,z){
   return prop(x,z,1.31,1.31,0,()=>{
     box(0,.22,0,1.24,.44,1.24,stone)
     drum(0,.89,0,.31,1,slate,.75)
     box(0,1.27,0,1.02,.19,1.02,stone)
     box(0,1.71,0,.85,.81,.85,0xffc264)
     for(const s of sides)for(const t of sides)box(.4*s,1.69,.4*t,.12,.86,.12,slate)
     box(0,2.13,0,1.28,.15,1.28,slate)
     drum(0,2.4,0,.88,.5,stone,.22,0,0,4)
     puff(0,2.7,0,.31,.39,.31,gold)
   })
 }
 function hall(x,z,turn=0){
   prop(x,z,5.4,3.82,turn,()=>{
     box(0,.29,0,5.4,.58,3.81,stone)
     box(0,1.46,0,5.04,1.96,3.39,cream)
     for(const s of sides){
       box(1.04*s,1.43,1.76,1.94,1.86,.14,vermilion)
       box(1.05*s,1.65,1.85,1.45,.95,.09,wood)
       for(let j=0;j<5;j++)box((.48+.28*j)*s,1.68,1.9,.13,.84,.06,0xffd874)
       drum(.31*s,.95,1.88,.092,.12,gold,1,pi/2)
       for(const t of sides)drum(2.44*s,1.54,1.67*t,.22,2.06,vermilion)
       box(2.52*s,1.51,0,.16,1.75,1.86,vermilion)
       box(2.6*s,1.51,0,.12,1.21,1.56,wood)
     }
     for(let i=0;i<2;i++){
       const y=2.46+1.04*i,w=6.23-i*2.1,d=4.38-1.42*i
       box(0,y,0,w,.18,d,gold)
       for(let j=0;j<4;j++)box(0,y+.19+j*.128,0,w-j*.47,.16,d-j*.42,slate)
       box(0,y+.8,0,w-2.3,.59,d-1.68,vermilion)
       for(const s of sides)for(const t of sides)box((w/2-.17)*s,y+.21,(d/2-.15)*t,.73,.25,.49,slate,0,0,s*.48)
     }
     drum(0,4.68,0,.49,.86,gold,.04)
   })
 }
 function wall(x,z,d){
   prop(x,z,5.45,1.15,d,()=>{
     box(0,.82,0,5.43,1.64,.86,cream)
     box(0,.36,0,5.48,.72,1.11,stone)
     box(0,1.72,0,5.57,.28,1.31,slate)
     box(0,1.9,0,5.55,.22,.72,slate)
     for(const s of sides)box(2.49*s,.89,0,.32,1.8,1.04,vermilion)
   })
 }
 // Open gates have a solid base at each end, with an overhead lintel.
 for(const z of [19,4,-11,-18]){
   for(const s of sides)prop(3.31*s,z,1.3,1.3,0,()=>{
     drum(0,.35,0,.64,.7,slate)
     drum(0,2,0,.38,3.74,vermilion,.8)
     for(const y of [.77,3.39])drum(0,y,0,.39,.14,gold)
   })
   box(0,3.03,z,8.46,.25,.32,vermilion)
   box(0,3.84,z,9.02,.39,.68,vermilion)
   box(0,4.14,z,9.58,.27,.81,slate)
   box(0,3.46,z,.94,1.09,.52,gold);box(0,3.47,z+.16,.78,.89,.29,ink)
   for(const s of sides){
     box(s*4.61,4.27,z,.93,.27,.81,slate,0,0,.32*s)
     drum(s*2.44,2.94,z,.06,.61,ink)
     puff(s*2.44,2.42,z,.65,.84,.65,vermilion)
     drum(s*2.44,2,z,.19,.12,gold)
   }
 }
 hall(0,-27)
 for(const s of sides){
   hall(s*12,16,-s);hall(13*s,-20)
   for(const [x,z,t] of [[6,25,1],[7,11,0],[16,4,0],[8,-4,1],[14,-10,0],[6,-24,1],[27,0,1],[26,21,0],[25,-23,1]])wall(x*s,z,t)
   for(const [x,z] of [[3.38,26],[3.38,12],[5.8,0],[5.8,-7],[10,-14],[16,12],[24,-5],[18,22]])lantern(x*s,z)
   for(const [x,z] of [[8,20],[13,24],[8,6],[13,-3],[8,-17],[17,-26],[25,15],[27,-9],[27,28],[24,4],[12,-28]])cherry(x*s,z)
 }
 scatter(17,cherry,(x,z)=>Math.abs(x)>7&&Math.abs(Math.abs(x)-20)>2&&Math.abs(z-9)>2)
 // The western route gives up the wide gates for a stand of bamboo.
 for(const [x,z] of [[-30,-22],[-22,-22],[-29,-6],[-22,-9],[-17,-29]]){
   prop(x,z,1.46,1.42,0,()=>{
     for(let i=-1;i<=1;i++){
       const h=3.1+i*.62,u=i*.44,v=i===0?-.25:.24
       drum(u,h/2,v,.156,h,0x528638,.79,0,0,6)
       for(let y=.63;y<h;y+=.68)drum(u,y,v,.17,.09,0xc6ca63,1,0,0,6)
       for(const s of sides)puff(u+s*.25,h-.46,v,.98,.24,.41,moss,0,0,s*.63)
     }
   })
 }
 horizon(kit,0x8aa567,0xf892ae,0x436960)
 motes(kit,0xffc3db,true,.79)
}

// Farm lanes wrap around long parallel rows with an open diagonal shortcut.
const fields=[[-21,3,15,18],[0,4,17,13],[21,-1,15,13],[-5,-16,10,14],[3,24,18,9]]
function farmGround(kit){
 const {disc,rect,line,random}=kit
 meadow(kit,0xa9bd57,0x83a355,0xe4db78)
 for(const [x,z,w,d] of fields){
   rect(x,z,w+.5,d+.5,0xb27038);rect(x,z,w,d,0xf3b943)
   for(let j=-w/2+.33;j<w/2;j+=.64){
     rect(x+j,z,.16,d,0xd58429)
     for(let k=-d/2+.3;k<d/2;k+=.47)rect(x+j+.28,z+k,.28,.32,random()>.25?0xffdc68:0xe69d3d)
   }
 }
 for(const lane of [[-31,16,26,16,26,29],[-24,30,-24,16,16,-16,26,-16],[11,15,11,-26,-16,-26,-16,-14,-28,-14],[-11,16,-11,-16,-20,-16]]){
   for(let i=2;i<lane.length;i+=2){
     const [x,z,u,v]=lane.slice(i-2,i+2),len=Math.hypot(x-u,z-v),a=(u-x)/len,b=(v-z)/len
     for(let j=0;j<=len;j+=.48)disc(x+j*a,z+j*b,1.74+.22*random(),0xe9b670,.9)
     for(const s of sides)line(x+b*s,z-a*s,u+b*s,v-a*s,.19,0xa45827,.28)
   }
 }
}

function farmScene(kit){
 const {prop,box,puff,drum,scatter,random,scene,moving}=kit
 function mill(x,z){
   prop(x,z,4,4,0,()=>{
     drum(0,2.13,0,2,4.26,cream,.62)
     for(let i=0;i<4;i++)drum(0,.39+i*1.22,0,2.02-i*.21,.21,wood)
     drum(0,4.66,0,1.88,1.74,vermilion,0)
     box(0,.86,1.9,.94,1.72,.17,wood)
     const rotor=new T.Group(),geo=new T.BoxGeometry()
     const blade=(w,h,d,c)=>{
       const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}))
       mesh.scale.set(w,h,d);rotor.add(mesh);return mesh
     }
     for(let i=0;i<4;i++){
       const a=i*pi/2
       const spar=blade(.15,2.69,.14,wood),sail=blade(.72,1.71,.1,cream)
       spar.rotation.z=sail.rotation.z=a
       spar.position.set(-1.32*Math.sin(a),1.32*Math.cos(a),0)
       sail.position.set(-1.76*Math.sin(a),1.76*Math.cos(a),.08)
     }
     blade(.51,.51,.4,gold)
     rotor.position.set(x,3.43,z+1.92);scene.add(rotor)
     moving.push(t=>rotor.rotation.z=t*.85)
   })
 }
 function barn(x,z,turn=0){
   prop(x,z,5.48,4,turn,()=>{
     box(0,1.09,0,5.45,2.18,3.96,vermilion)
     for(let i=0;i<6;i++)box(0,2.26+.22*i,0,5.38-.88*i,.24,3.96,vermilion)
     for(const s of sides){
       box(1.42*s,2.79,0,3.37,.19,4.62,ink,0,0,-.467*s)
       for(const k of sides){
         box(2.63*s,1.06,1.96*k,.21,2.2,.19,cream)
         box(1.42*s,2.79,2.21*k,3.39,.23,.22,cream,0,0,-.467*s)
       }
       box(2.76*s,1.27,0,.13,1.14,1.77,cream);box(2.83*s,1.27,0,.09,.89,1.5,slate)
       box(2.88*s,1.27,0,.08,1,.13,cream)
       box(1.13*s,1.04,2.07,.18,2.02,.12,cream)
     }
     box(0,.99,2.03,2.11,1.98,.14,wood);box(0,2.02,2.14,3,.21,.12,cream)
     for(const s of sides)box(0,1,2.16,2.67,.14,.11,cream,0,0,s*.72)
     box(0,2.68,2,.67,.62,.11,cream);box(0,2.68,2.07,.48,.43,.11,ink)
     box(0,3.56,0,.21,.19,4.62,cream)
   })
 }
 function tractor(x,z,t){
   prop(x,z,2.35,3.77,t,()=>{
     box(0,.76,0,1.56,1.18,3.55,0x29975a);box(0,1.73,-.93,1.53,1.54,1.71,0x559faa)
     box(0,2.44,-.93,1.92,.21,1.94,cream)
     box(0,.79,1.8,1.17,.83,.1,ink)
     for(let j=-2;j<=2;j++)box(.17*j,.78,1.86,.07,.69,.09,stone)
     for(const s of sides){
       box(.72*s,1.9,-.1,.11,1.13,.15,ink);box(.61*s,1.16,1.87,.29,.29,.19,gold)
       for(const [v,r] of [[-1.05,.78],[1.21,.51]]){
         drum(.94*s,r,v,r,.52,ink,1,0,pi/2)
         drum(1.19*s,r,v,r*.57,.11,gold,1,0,pi/2)
       }
     }
     drum(.51,1.79,.88,.11,.92,ink)
   })
 }
 function hay(x,z,t){
   return prop(x,z,2.43,1.58,t,()=>{
     drum(0,.79,0,.79,2.38,0xf2a527,1,0,pi/2)
     for(const s of sides){
       drum(.69*s,.79,0,.81,.12,wood,1,0,pi/2)
       drum(1.19*s,.79,0,.64,.04,0xffde86,1,0,pi/2)
       drum(1.22*s,.79,0,.41,.03,clay,1,0,pi/2)
       drum(1.25*s,.79,0,.33,.04,gold,1,0,pi/2)
     }
   })
 }
 function apple(x,z){
   return prop(x,z,1.55,1.55,0,()=>{
     drum(0,.82,0,.28,1.62,wood,.63)
     puff(0,1.86,0,2.76,2.12,2.77,0x448038)
     puff(.25,2.39,0,2.16,1.86,2.31,moss)
     for(let i=0;i<7;i++)puff(Math.sin(i)*1.07,2.07+random()*.53,Math.cos(i)*1.07,.46,.47,.46,vermilion)
   })
 }
 mill(16,-22);mill(-17,4)
 barn(-24,13);barn(-23,-20,1);barn(25,-22);barn(1,-9);barn(19,24)
 tractor(-16,21,3);tractor(16,-10,1);tractor(5,11,3);tractor(-4,-25,1)
 for(const [x,z] of [[-27,-27],[-5,-16],[25,-11],[3,24],[18,3]]){
   prop(x,z,2.9,2.9,0,()=>{
     drum(0,1.73,0,1.45,3.46,0xc4ccd2)
     for(let j=0;j<5;j++)drum(0,j*.74+.35,0,1.49,.12,slate)
     drum(0,3.93,0,1.66,1.14,vermilion,.21)
     for(const s of sides)box(.34*s,1.74,1.46,.076,3.41,.085,ink)
     for(let j=0;j<9;j++)box(0,.27+j*.38,1.46,.68,.076,.08,ink)
   })
 }
 for(const [x,z,w,d] of fields){
   for(const s of sides)for(const t of sides)hay(x+s*(w/2-1.6),z+t*(d/2-1.5),t<0?1:0)
   for(let i=0;i<64;i++){
     const u=x+(random()-.5)*w,v=z+(random()-.5)*d
     for(const s of sides)box(u+.06*s,.18,v,.08,.42,.09,gold,0,0,-s*.41)
   }
 }
 for(const x of [-29,-23,-17,-11])for(const z of [26,30])apple(x,z)
 scatter(26,apple,(x,z)=>Math.abs(z-16)>2&&Math.abs(x-11)>2&&Math.abs(x*.8+z+3)>3)
 scatter(10,(x,z,i)=>hay(x,z,i%2))
 horizon(kit,0xacc574,0xc9b730,0x7fa637)
}

// Ruins: a sunken circular sanctuary, accessible from four broken causeways.
// Every patch of turquoise is ankle-deep. Deep pools are outside the arena.
function ruinsGround(kit){
 const {rect,disc,random}=kit
 meadow(kit,0x5bb9af,0x318ea4,0x8fe0b6)
 for(let i=0;i<900;i++)rect(random()*68-34,random()*68-34,random()*.65+.17,.065,0xa8ffeb,.55)
 for(const [x,z,r] of [[24,14,9],[-23,22,8],[9,-26,7],[16,-8,8],[-10,23,7],[3,10,9],[-26,-23,7]]){
   disc(x,z,r+.7,0x99dbbb);disc(x,z,r,sand);disc(x,z,r-1,moss)
   for(let j=0;j<85;j++){
     const a=j*2.4,d=Math.sqrt(random())*(r-1)
     disc(x+Math.cos(a)*d,z+Math.sin(a)*d,.26+random()*.68,j%2?0x429563:0xb3c74e,.53)
   }
 }
 const slatePath=(x,z,u,v)=>{
   const count=Math.round(Math.hypot(u-x,v-z)/1.42)
   for(let j=0;j<=count;j++){
     const a=x+j*(u-x)/count,b=z+j*(v-z)/count
     for(const s of sides){
       const dx=a+(v-z)*s*.71/(count*1.42),dz=b-(u-x)*s*.71/(count*1.42)
       rect(dx,dz,1.61,1.61,stone)
       rect(dx,dz,1.39,1.39,random()>.45?0xbfc495:0xe0d4a8)
     }
   }
 }
 slatePath(24,14,16,-8);slatePath(16,-8,9,-26)
 slatePath(-13,-8,16,-8);slatePath(-13,-8,-23,22)
 slatePath(24,14,-23,22);slatePath(-13,-8,-26,-23);slatePath(9,-26,-13,-8)
 // Inlaid jade rings surround the boss arena.
 for(const [r,c] of [[14.55,0xaee3c2],[14,stone],[13.4,sand],[11.2,stone],[10.75,moss],[8.2,stone],[7.7,sand],[7,stone],[6.4,0xaec5a0],[5.8,0x69897a],[3.5,jade],[3.1,stone]])disc(-13,-8,r,c)
 for(let j=0;j<32;j++){
   const a=j*pi/16,p=Math.cos(a),q=Math.sin(a)
   disc(-13+p*12.3,-8+q*12.3,.44,stone);disc(-13+p*12.3,-8+q*12.3,.31,j%4?moss:jade)
   if(j%4===0)disc(-13+p*4.55,-8+q*4.55,.72,sand)
 }
 for(let j=0;j<4;j++){
   const a=j*pi/2
   slatePath(-13+7*Math.cos(a),-8+7*Math.sin(a),-13+14*Math.cos(a),-8+14*Math.sin(a))
 }
 for(let i=0;i<300;i++)rect(random()*64-32,random()*64-32,.24,.16,0x24484e,.19)
}
function ruinsScene(kit){
 const {box,drum,prop,puff,scatter,random,scene,moving}=kit
 const fern=0x20765c,teal=0x16535a,cap=0xa1b28a
 function pillar(x,z,h=2.5){
   return prop(x,z,1.94,1.94,0,()=>{
     box(0,.22,0,1.94,.44,1.94,stone)
     box(0,.46,0,1.68,.14,1.68,gold)
     drum(0,h*.5+.25,0,.89,h-.5,cap,1,0,0,8)
     for(const s of sides){
       box(.82*s,h*.52,0,.09,h-.78,.24,stone)
       box(0,h*.52,.82*s,.24,h-.78,.09,stone)
       box(0,h*.52,.88*s,.17,h*.34,.07,jade)
     }
     box(0,h,0,1.72,.19,1.72,gold)
     box(0,h+.24,0,2.05,.38,2.05,stone)
     box(0,h+.47,0,1.84,.14,1.84,moss)
     for(let j=0;j<3;j++){
       const x=random()-.45,d=.2+random()*.86
       box(x,h+.54-d/2,1.04,.18,d,.09,fern)
     }
   })
 }
 function idol(x,z,turn){
   prop(x,z,3.56,3.24,turn,()=>{
     box(0,.29,0,3.55,.58,3.19,teal)
     box(0,.64,0,3.22,.19,2.83,gold)
     box(0,1.21,0,2.86,1.21,2.48,stone)
     box(0,2.31,-.19,2.96,1.97,2.47,cap)
     box(0,2.22,1,2.95,.76,.16,teal)
     box(0,1.44,1.24,2.34,.68,.59,cap)
     box(0,1.65,1.57,1.23,.33,.21,teal)
     for(const s of sides){
       box(.82*s,2.31,1.11,.51,.36,.14,jade,0,0,.21*s)
       box(.94*s,2.73,1.14,1.32,.38,.31,stone,0,0,.21*s)
       box(.52*s,1.66,1.67,.24,.2,.08,ink)
       drum(.82*s,1.17,1.51,.24,.65,cream,1.2)
       box(1.42*s,2.53,-.77,.81,1.63,.86,stone,0,0,-.42*s)
       box(1.09*s,3.43,-.16,.48,.88,.62,gold,0,0,-.43*s)
     }
     box(0,3.31,-.15,2.82,.32,2.38,moss)
     box(0,2.96,1.17,.69,.69,.17,gold,0,0,pi/4)
     box(0,2.96,1.28,.47,.47,.12,jade,0,0,pi/4)
   })
 }
 function plinth(x,z){
   prop(x,z,2.66,2.66,0,()=>{
     drum(0,.23,0,1.34,.46,stone)
     drum(0,.56,0,1.17,.33,gold,.81)
     drum(0,1.08,0,.86,.71,teal,1.2)
     drum(0,1.47,0,1.22,.19,cap)
     drum(0,1.57,0,.9,.044,jade)
     const gem=new T.Mesh(new T.OctahedronGeometry(.85),new T.MeshLambertMaterial({color:jade,emissive:0x096e4a,flatShading:true}))
     gem.scale.y=1.36;gem.position.set(x,3,z);scene.add(gem)
     const orbit=new T.Mesh(new T.TorusGeometry(1.24,.083,6,24),new T.MeshLambertMaterial({color:gold}))
     orbit.rotation.x=1.19;gem.add(orbit)
     moving.push(t=>{
       gem.position.y=3.08+.21*Math.sin(t*2)
       gem.rotation.y=t*1.22
     })
   })
 }
 function fragment(x,z,t){
   prop(x,z,4.57,1.9,t,()=>{
     drum(0,.88,0,.91,4.48,cap,1,0,pi/2,8)
     for(const s of sides){
       drum(1.72*s,.88,0,1,.48,stone,1,0,pi/2,8)
       drum(1.35*s,.88,0,.95,.18,gold,1,0,pi/2,8)
     }
     puff(.36,1.71,0,2.26,.43,1.19,moss)
     puff(-.96,1.61,.34,.75,.61,.96,fern)
   })
 }
 function palm(x,z){
   return prop(x,z,1.47,1.47,0,()=>{
     puff(0,.46,0,1.67,1.42,1.72,stone)
     for(let j=0;j<7;j++){
       const a=j*.898
       puff(Math.sin(a)*.56,.98,Math.cos(a)*.56,.51,.39,1.79,j%2?fern:moss,a,-.43)
     }
     for(const s of sides)puff(.23*s,1.46,0,.45,1.12,.42,s<0?gold:0xff694f,0,0,-.4*s)
   })
 }
 plinth(-13,-14);plinth(16,-10);plinth(-8,22)
 idol(-18,-10,1);idol(-8,-10,3);idol(19,8,0);idol(-25,5,1);idol(20,-24,0)
 for(const s of sides)for(const t of sides){
   pillar(-13+7*s,-8+7*t,3.09);pillar(-13+3*s,-8+9*t,1.52);pillar(-13+9*s,-8+3*t,1.84)
   fragment(-13+6*s,-8+12*t,0);fragment(-13+12*s,-8+6*t,1)
 }
 for(const xyz of [[28,13],[21,18],[11,11],[20,2],[4,-13],[4,-4],[2,18],[-18,24],[-9,10],[1,-22],[23,-16],[26,-4],[12,-20],[-27,-27]])pillar(...xyz)
 for(const xyz of [[17,23,0],[10,21,1],[7,6,0],[24,25,1],[28,1,1],[2,26,0],[-16,12,0],[-28,12,1],[-2,-28,0],[10,-2,1],[22,-7,0],[5,-17,1],[28,-26,1]])fragment(...xyz)
 scatter(29,palm,(x,z)=>Math.hypot(x+13,z+8)>13)
 horizon(kit,0x389b92,0x378356,0x17525b);motes(kit,0xfff482,false,1.15)
}

export const green=[
 {
   id:'shrine',name:'樱花神社',hint:'穿过鸟居，绕行石灯庭院',
   spawn:[0,26],first:[1,23],patrol:[0,12],boss:[0,-21],bossZone:'祈福殿',
   zones:[['南参道',0,26,0,3],['绘马堂',-13,17,-2,0],['茶屋',15,16,0,2],['花纹庭',0,-3,0,0],['石灯院',21,-6,1,0],['祈福殿',0,-21,0,-5],['竹林',-19,-21,0,-3]],
   exits:[{x:-26,z:-14,name:'竹林小径',label:[-25,-10]},{x:26,z:9,name:'花见台',label:[26,13]}],
   caches:[
     [-5,16,false],[16,26,false],[-18,26,false],[-11,9,false],[20,6,false],[-25,1,false],[27,-5,false],[-21,14,false],[5,8,false],[-10,1,false],
     [14,-6,false],[20,-17,false],[-22,-15,false],[-27,-27,false],[-7,-13,true],[2,-15,true],[6,-19,true],[12,-26,true],[-14,-24,true],[2,0,true]
   ],
   paint:shrineGround,build:shrineScene,radar:['#a73d2e','#cf5381','#ffd3e8']
 },
 {
   id:'farm',name:'麦穗农庄',hint:'沿麦田穿插，借草垛突围',
   spawn:[-24,21],first:[-21,19],patrol:[-11,17],boss:[15,-16],bossZone:'风车坊',
   zones:[['南果园',-24,22,1,2],['磨坊田',-19,4,-2,-2],['红仓库',-22,-18,0,1],['谷仓',-1,-10,0,1],['麦浪坡',0,4,0,0],['风车坊',15,-16,2,-6],['牧场',14,21,0,3]],
   exits:[{x:-16,z:-25,name:'北粮站',label:[-16,-29]},{x:24,z:16,name:'牧场门',label:[24,20]}],
   caches:[
     [-18,15,false],[-11,23,false],[-4,18,false],[9,14,false],[27,9,false],[15,6,false],[-19,-1,false],[-28,-10,false],[-11,2,false],[5,5,false],
     [23,26,false],[6,26,false],[-22,-12,false],[22,-6,false],[-13,-19,true],[4,-18,true],[10,-13,true],[17,-26,true],[23,-16,true],[5,-4,true]
   ],
   paint:farmGround,build:farmScene,radar:['#9d4732','#356637','#a7c95a']
 },
 {
   id:'ruins',name:'翡翠遗迹',hint:'踏浅滩抄近路，绕石环夺宝',
   spawn:[24,14],first:[21,12],patrol:[12,12],boss:[-13,-8],bossZone:'玉龙坛',
   zones:[['东石滩',24,14,0,3],['祭桥',1,15,0,1],['浮光洲',-9,21,2,4],['绿影池',-23,7,1,0],['玉龙坛',-13,-8,0,4],['古石阵',-20,-23,0,-2],['日晷台',16,-9,2,-1]],
   exits:[{x:-25,z:22,name:'南渡口',label:[-25,26]},{x:9,z:-26,name:'天梯',label:[9,-30]}],
   caches:[
     [26,21,false],[14,19,false],[15,7,false],[24,0,false],[5,12,false],[-4,17,false],[-14,20,false],[-28,7,false],[-12,8,false],[-2,2,false],
     [28,-11,false],[11,-17,false],[16,-19,false],[2,21,false],[-13,-1,true],[-18,-6,true],[-9,-7,true],[-3,-18,true],[-25,-10,true],[12,-9,true]
   ],
   paint:ruinsGround,build:ruinsScene,radar:['#526b67','#267960','#81f2b3']
 }
]
