import * as T from 'three'

// Three rail lines meet between two mesas. The dry riverbed on the western
// rim and the road along the east let players bypass the exposed junction.
const tracks=[
 [20,34,20,14,16,10,0,10,-6,4,-6,-10,-14,-18,-14,-26],
 [-6,-8,9,-8,21,-20,25,-24],
 [-2,8,-8,14,-34,14]
]
const roads=[
 [-26,14,-26,-5,-14,-17],
 [20,26,-4,26,-26,14],
 [20,23,27,7,27,-10,25,-24],
 [-14,-17,0,-24,25,-24]
]
const timber=0x774136, pine=0xc78046, rust=0xb4452c, saffron=0xffbd2b
const steel=0x344158, metal=0x738596, cream=0xffedc8
const sides=[-1,1], PI=Math.PI

function paint({rect,disc,line,random}){
 rect(0,0,70,70,0xb65a37)
 rect(0,0,64,64,0xecab64)
 for(let i=0;i<1050;i++){
   const x=random()*64-32,z=random()*64-32
   disc(x,z,.2+random()*2,i%2?0xffda83:0xcf663e,.09+random()*.18)
   if(i%5===0)rect(x,z,random()*2,.08,0xffefb3,.48)
 }
 for(const road of roads){
   for(let i=0;i<road.length-2;i+=2){
     const [a,b,x,z]=road.slice(i,i+4)
     for(let j=0;j<=52;j++){
       disc(a+(x-a)*j/52,b+(z-b)*j/52,1.4+random()*.65,0xffda87,.38)
     }
     const len=Math.hypot(x-a,z-b)
     for(const k of [-.84,.84]){
       const dx=(z-b)*k/len,dz=(a-x)*k/len
       line(a+dx,b+dz,x+dx,z+dz,.13,0xe7ad6c,.72)
     }
   }
 }
 // Paint the sleepers first, then cap them with a pair of continuous rails.
 for(const track of tracks){
   for(let i=0;i<track.length-2;i+=2){
     const [a,b,x,z]=track.slice(i,i+4),length=Math.hypot(x-a,z-b)
     const dx=(z-b)/length,dz=(a-x)/length
     for(let j=0;j<length;j+=.4){
       disc(a-dz*j,b+dx*j,1.34+random()*.23,0xb16b49,.56)
     }
     for(let j=.31;j<length;j+=.81){
       const u=a-dz*j,v=b+dx*j
       line(u-dx,v-dz,u+dx,v+dz,.23,timber,1)
       line(u-dx,v-dz-.055,u+dx,v+dz-.055,.13,pine,1)
     }
   }
   for(let i=0;i<track.length-2;i+=2){
     const [a,b,x,z]=track.slice(i,i+4),length=Math.hypot(x-a,z-b)
     for(const k of [-.62,.62]){
       const dx=(z-b)*k/length,dz=(a-x)*k/length
       line(a+dx,b+dz,x+dx,z+dz,.2,steel,1)
       line(a+dx,b+dz,x+dx,z+dz,.08,0xbcc4c3,1)
     }
   }
 }
 for(let i=0;i<8500;i++)rect(random()*68-34,random()*68-34,.09+random()*.23,.08,i%2?0xffe5a8:0x9f4135,.4)
}

function build({box,drum,puff,prop,random,blocks,scene,moving}){
 // Sandstone shelves. Low outer ledges mark the edge of the play area.
 function mesa(x,z,w,d,h){
   prop(x,z,w,d,0,()=>{
     for(const [y,height,size,color] of [
       [0,.26,1,0xa54232],[.25,.33,.88,0xd46537],[.57,.12,.82,0xffb561],
       [.68,.25,.79,0xca512d],[.92,.09,.85,0xf99349]
     ]){
       const a=w*size,b=d*size
       box(0,(y+height/2)*h,0,a,height*h,b,color)
       if(Math.max(Math.abs(x),Math.abs(z))<32)for(const s of sides){
         puff(a*.39*s,(y+height/2)*h,b*.33*s,a*.32,height*h*1.42,b*.44,color,.1*s)
       }
     }
     box(-w*.07,h*1.015,d*.1,w*.52,.042,d*.45,0xffb967,.08)
   })
 }
 function cactus(x,z,h,turn=0){
   prop(x,z,1.29,.8,turn,()=>{
     drum(0,h/2,0,.27,h,0x258759,.91,0,0,8)
     puff(0,h,0,.51,.47,.5,0x7cba4d)
     for(const s of sides){
       const y=h*(s>0?.32:.54)
       drum(.25*s,y,0,.14,.51,0x438d40,1,0,PI/2)
       drum(.49*s,y+.22,0,.158,.55,0x61a447)
       puff(.49*s,y+.49,0,.32,.29,.32,0xa5cf53)
       puff(s*.104,h+.24,0,.25,.24,.28,0xff4b6c)
     }
     for(let i=0;i<3;i++)box(.093,h*(.21+i*.25),.24,.054,.11,.068,cream,0,.27)
   })
 }
 function ore(x,z,gold=false){
   prop(x,z,2.2,1.72,0,()=>{
     puff(0,.37,0,2.46,1.22,1.99,0x64404c)
     const colors=gold?[0xffb20e,0xffdc40,0xffec89]:[0x7a47cc,0xb578ff,0xf594ff]
     for(let j=-1;j<=1;j++){
       const height=j===0?1.55:1.01,angle=j*.35
       const u=-j*.49,v=j===0?-.3:.2
       drum(u,.54+height*.39,v,.31,height,colors[j+1],.93,0,angle,5)
       drum(u-.5*(height+.39)*Math.sin(angle),.54+height*.39+.5*(height+.39)*Math.cos(angle),v,
         .29,.39,gold?0xffed89:0xf2c6ff,0,0,angle,5)
     }
   })
 }
 function cart(x,z,turn=0,gold=false){
   prop(x,z,1.85,2.43,turn,()=>{
     box(0,.52,0,1.47,.22,2.32,steel)
     box(0,.99,0,1.49,.76,2.1,gold?saffron:0x198e97)
     box(0,1.37,0,1.65,.12,2.26,steel)
     for(const s of sides)for(const t of sides){
       drum(.64*s,.3,.74*t,.32,.28,steel,1,0,PI/2)
       drum(.64*s,.3,.74*t,.17,.33,metal,1,0,PI/2)
       box(.76*s,.98,.86*t,.1,.72,.15,metal)
     }
     for(let j=0;j<7;j++)puff((random()-.5)*1.17,1.43+random()*.22,(random()-.5)*1.6,.68,.63,.7,
       gold?0xffd02c:j%2?0x7042b6:0xa973f8,random())
     for(const s of sides)box(0,.97,1.062*s,.88,.26,.04,cream)
   })
 }
 function tower(x,z){
   prop(x,z,3.84,3.6,0,()=>{
     box(0,.23,0,3.84,.46,3.6,steel)
     box(0,1,0,2.9,1.15,2.5,rust)
     for(const s of sides){
       for(const t of sides){
         box(s*1.35,1.94,1.26*t,.32,3.5,.32,timber,0,-t*.13,s*.12)
         box(s*1.35,1.89,.1,.17,3.68,.17,pine,0,t*.71,s*.12)
       }
       box(0,2.09,1.21*s,3.12,.2,.32,pine)
       box(.92*s,3.92,0,.2,1.14,.29,steel)
     }
     box(0,4.54,0,2.27,.23,.23,metal)
     box(0,3.6,0,3.03,.26,2.65,saffron)
     box(0,1,1.27,1.51,.62,.08,steel)
     for(let i=-1;i<=1;i++)box(.44*i,1,1.325,.22,.44,.05,saffron,0,0,-.36)
     for(const s of sides)drum(1.18*s,3.86,1,.112,.3,0xff5a32)
   })
   const wheel=new T.Group()
   wheel.position.set(x,4.53,z+.25)
   const mat=new T.MeshLambertMaterial({color:rust})
   const rim=new T.Mesh(new T.TorusGeometry(.79,.105,6,20),mat)
   wheel.add(rim)
   const beam=new T.BoxGeometry(1.58,.105,.135)
   for(let i=0;i<4;i++){
     const spoke=new T.Mesh(beam,mat)
     spoke.rotation.z=i*PI/4
     wheel.add(spoke)
   }
   scene.add(wheel)
   moving.push(t=>wheel.rotation.z=t*.83)
 }
 function planks(x,z,turn=0){
   prop(x,z,3.8,.84,turn,()=>{
     for(let j=0;j<4;j++)box(0,.17+j*.32,0,3.71,.29,.58,j%2?pine:timber)
     for(const s of sides){
       box(1.36*s,.66,0,.18,1.32,.68,steel)
       box(1.36*s,1.42,0,.22,.21,.79,saffron)
     }
   })
 }

 // Far mesas sit below the playing plane at their bases, hiding its seam.
 box(0,-.59,0,220,1,220,0xca7142)
 for(const s of sides){
   for(let j=-32;j<=32;j+=4){
     mesa(34*s,j,3.73,3.98,.52+random()*.7)
     mesa(j,34*s,3.99,3.7,.49+random()*.74)
   }
   for(let j=-42;j<45;j+=9){
     mesa((40+random()*4)*s,j,8,9,2+random()*6)
     mesa(j,(40+random()*4)*s,9,8,2+random()*6)
   }
 }

 // Infill between the three distinct track corridors. Keep long sight lines
 // along straights and interrupt them with low carts near the switchbacks.
 for(const m of [
   [-28,-26,5,6,2.7],[-21,-23,4,7,2.3],[-25,-14,6,3,2],[-17,-9,4,4,1.5],
   [-8,-29,6,3,2.3],[-5,-19,4,3,1.7],[3,-15,7,4,2.3],[11,-28,4,5,1.8],
   [14,-18,3,7,2.6],[29,-14,3,5,2.4],[18,-6,5,4,2.1],[22,2,4,6,1.65],
   [11,1,3.5,8,2.5],[2,4,6,3,1.8],[-12,3,5,7,2.6],[-20,5,4,3,2],
   [-30,2,3,6,1.6],[-21,23,6,4,2.6],[-9,27,3,5,1.8],[-9,19,6,3,1.65],
   [0,16,4,5,2.1],[8,22,5,3,1.5],[13,24,3,6,2.4],[29,22,4,5,2.2],
   [24,30,6,2,1.2],[1,30,4,2,1.4]
 ])mesa(...m)
 tower(-14,-24);tower(25,16);tower(-20,-1)
 cart(20,17,0,true);cart(20,30);cart(8,10,1);cart(-6,-2,0,true)
 cart(-19,14,1);cart(-11,14,1,true);cart(5,-8,1)
 for(const m of [
   [25,26],[16,14,true],[29,5],[15,5],[5,-2],[24,-11,true],[9,-15],
   [5,-27,true],[-11,-14,true],[-17,-21],[-29,-19],[-16,-3,true],
   [-28,8],[-15,22],[-5,29,true],[5,18],[14,30,true]
 ])ore(...m)
 for(const m of [
   [23,9],[16,20,1],[3,23,1],[-2,23],[-15,9,1],[-22,9],[-30,22,1],
   [-18,-14],[-9,-20,1],[-3,-13],[-3,-4,1],[11,-23],[22,-29],[21,-16],[16,-1,1]
 ])planks(...m)
 for(const [x,z] of [
   [16,28],[29,29],[30,11],[18,7],[28,-3],[23,-5],[17,-27],[30,-29],[8,-29],
   [0,-19],[1,-3],[5,8],[7,27],[-3,15],[-25,28],[-18,27],[-14,16],[-17,5],
   [-29,-6],[-30,-12],[-20,-18],[-25,-21],[-18,-29],[-2,-30],[-10,-6],[-8,8]
 ])cactus(x,z,1.35+random()*1.01,random()<.5?1:0)
 for(let i=0;i<380;i++){
   const x=random()*63-31.5,z=random()*63-31.5
   if(blocks.some(b=>Math.abs(x-b.x)<b.w/2+.2&&Math.abs(z-b.z)<b.d/2+.2))continue
   if(i%4===0){
     for(let j=-1;j<2;j++)box(x+.08*j,.14,z,.071,.34,.092,0xd28537,.2,0,-j*.68)
   }else puff(x,.034,z,.26+random()*.25,.22,.31,i%3?0xbb633a:0xe48241,random())
 }
}

export const mine={
 id:'mine',name:'赤砂矿场',hint:'沿矿轨突进，绕岩柱伏击',
 spawn:[20,24],first:[22,21],patrol:[12,12],boss:[-14,-17],bossZone:'主矿井',
 zones:[['主矿井',-14,-17,-1,-7],['淘金镇',-20,-1,0,0],['岩柱谷',4,-16,-1,1],
   ['东矿道',21,-13,1,4],['岔轨口',-3,6,4,-2],['紫晶峡',14,1,1,0],
   ['废料场',-12,22,2,-3],['南站台',20,23,-1,5]],
 exits:[
   {x:25,z:-24,name:'北坡缆车',posts:[[19,-24],[25,-18],[30,-27],[18,-29]],label:[24,-30]},
   {x:-26,z:14,name:'西线货站',posts:[[-20,17],[-24,7],[-30,10],[-28,20]],label:[-25,18]}
 ],
 caches:[
   [22,27,false],[12,18,false],[3,27,false],[4,13,false],[-6,22,false],[-17,17,false],
   [-27,25,false],[-24,4,false],[-27,-10,false],[-23,-28,true],[-12,-20,true],
   [-8,-11,true],[-13,-4,false],[-3,2,true],[7,-5,false],[12,7,false],[25,4,false],
   [24,-15,true],[9,-21,false],[2,-24,true]
 ],
 routes:[...tracks,...roads],paint,build
}
