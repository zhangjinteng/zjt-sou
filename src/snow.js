import * as T from 'three'

// The straight crossing on Mirror Lake is exposed. Both banks have cover.
const routes=[
 [-12,30,-12,9,-17,3,-21.4,1,-21.4,-6,-26,-9,-26,-14],
 [-12,13,4,13,4,2,4,-13,19,-13],
 [-12,2,20.5,2,21,3.5,27.5,3.5,27.5,13,25,16,25,22],
 [-12,25,-8,26.5,8,25,15,22,25,22],
 [-26,-14,-19,-14,-19,-22,-14,-24,4,-25,10,-21,14,-24,19,-21,19,-9,20.5,-2,20.5,2],
 [-12,10,-12,-14,4,-14]
]
export const snow={
 id:'snow',name:'霜松哨站',hint:'横穿冰湖或沿松林迂回',
 spawn:[-12,25],first:[-10,22],patrol:[-12,11],boss:[19,-9],bossZone:'索道总站',
 zones:[
  ['风雪垭口',-20,-19,3,1],['冰晶岭',1,-23,0,-1],['索道总站',19,-10,3,-5],
  ['雾松林',-17,0,0,4],['镜湖',4,2,0,3.5],['雪橇场',20,10,-2,2],
  ['松果镇',-12,24,-1,4],['伐木营',8,21,-2,-3]
 ],
 exits:[
  {x:-26,z:-14,name:'西山隘口',posts:[[-26,-7],[-19,-13],[-21,-20],[-30,-20]],label:[-25,-10]},
  {x:25,z:22,name:'救援坪',posts:[[18,22],[25,15],[29,27],[22,29]],label:[25,26]}
 ],
 caches:[
  [-23,26,false],[-15,15,false],[-4,12,false],[0,25,false],[10,23,false],
  [15,15,false],[28,10,false],[20,4,false],[-25,8,false],[-28,-2,false],
  [-14,-4,false],[-12,-15,true],[-23,-26,false],[-4,-27,true],[6,-17,false],
  [19,-25,true],[28,-13,true],[15,-8,true],[4,2,true],[1,-7,false]
 ],
 routes,paint,build
}

const white=0xf6fdff,ice=0xb4daf1,steel=0x415475,dark=0x243655
const timber=0x93472b,oak=0xd88b4b,red=0xe23c38,gold=0xffbe39
const sides=[-1,1],pi=Math.PI

function paint({rect,disc,line,random}){
 rect(0,0,70,70,0xc8dff3)
 for(let i=0;i<920;i++)disc(random()*70-35,random()*70-35,.3+random()*2.3,
   i%2?0x9cc1e2:white,.12+random()*.24)
 // Packed snow trails, with parallel ski marks.
 for(const path of routes){
  for(let j=2;j<path.length;j+=2){
   const [x,z,u,v]=path.slice(j-2,j+2)
   const length=Math.hypot(x-u,z-v),dx=(v-z)/length,dz=(x-u)/length
   for(let i=0;i<=length*2;i++)disc(x-dz*i/2,z+dx*i/2,1.5+random()*.43,0x99b3ca,.36)
   for(const s of sides)line(x+s*.7*dx,z+s*.7*dz,u+s*.7*dx,v+s*.7*dz,.09,0x6f98b5,.45)
  }
 }
 for(const [r,c] of [[11.6,white],[11.1,0x6ea4cf],[10.6,0x85cced],[9.6,0x68b9e3],[8.8,0x63b0dd]])disc(4,2,r,c)
 for(let i=0;i<120;i++){
  const a=i*2.4,r=9.4*Math.sqrt(random()),x=4+r*Math.cos(a),z=2+r*Math.sin(a)
  line(x,z,x+.85,z-.53,.1,white,.25)
  if(i%6===0)line(x+.85,z-.53,x+1.19,z-.43,.065,white,.6)
 }
 // Planks sit flush with the lake so players can freely move out onto the ice.
 for(const cross of [false,true]){
  const plank=(u,v,w,d,c)=>cross?rect(4+u,2+v,w,d,c):rect(4+v,2+u,d,w,c)
  plank(0,0,23.9,2.66,0x526078)
  for(let i=-26;i<=26;i++){
   plank(i*.45,0,.399,2.5,random()>.4?0xcb9664:0xb17e5a)
   for(const s of sides)plank(i*.45,s*.98,.11,.11,steel)
  }
 }
 disc(25,22,4.5,0x7895ad);disc(25,22,4.05,white);disc(25,22,3.79,0x65869e)
 for(const sign of sides)rect(25+sign,22,.54,3.5,white)
 rect(25,22,2,.54,white)
 for(const s of sides){
  rect(32*s,0,.14,64,steel,.52);rect(0,32*s,64,.14,steel,.52)
  for(let j=-31;j<32;j+=2){
   rect(32*s,j,.22,.9,red);rect(j,32*s,.9,.22,red)
  }
 }
}

function build({box,drum,puff,prop,random,scene,moving}){
 function fir(x,z,k=1){
  prop(x,z,1.48*k,1.48*k,0,()=>{
   drum(0,.47*k,0,.27*k,.95*k,timber,.72,0,0,7)
   for(let i=0;i<3;i++){
    const r=(1.22-.22*i)*k,y=(1.28+.69*i)*k
    drum(0,y,0,r,1.65*k,i===0?0x155260:0x20746e,0,0,0,8)
    drum(0,y+.2*k,0,r*.89,1.55*k,i===2?white:0xe2f4ff,0,0,0,8)
   }
  })
 }
 function boulder(x,z,w=2.9,d=2.6){
  prop(x,z,w,d,0,()=>{
   puff(0,.57,0,w*1.18,1.9,d*1.08,0x637da2,.12)
   puff(0,1.1,0,w*1.13,.94,d*1.06,white,.12)
   puff(.3*w,.43,.29*d,.54*w,1.16,.49*d,0x89a4c7,.21)
   puff(.3*w,.83,.29*d,.5*w,.48,.46*d,ice,.23)
  })
 }
 function cabin(x,z,turn,paint=red){
  prop(x,z,4.6,3.7,turn,()=>{
   box(0,1,0,4.58,2,3.67,timber)
   for(let i=0;i<8;i++)box(0,.17+i*.25,0,4.64,.226,3.73,i%2?oak:0xc17542)
   for(let j=0;j<6;j++)box(0,2+j*.21,0,4.4-j*.73,.222,3.68,timber)
   for(const s of sides){
    // Snow-capped gables and warm mullioned windows.
    box(s*1.25,2.55,0,2.98,.25,4.34,paint,0,0,-s*.52)
    box(s*1.25,2.72,0,2.84,.17,4.14,white,0,0,-s*.52)
    for(const t of sides){
     box(2.22*s,1,1.82*t,.23,2,.24,timber)
     box(s*1.37,1.18,t*1.88,1.13,1.1,.12,timber)
     box(s*1.37,1.18,t*1.96,.95,.88,.07,0xffde7e)
     box(s*1.37,1.18,t*2,.073,.88,.064,timber)
     box(s*1.37,1.18,t*2,.95,.083,.064,timber)
     box(s*1.37,.64,t*1.95,1.2,.12,.34,white)
    }
    box(2.34*s,1.14,0,.06,.82,1.26,0xffcc70)
    box(2.38*s,1.14,0,.06,.84,.08,timber)
   }
   box(0,1,1.94,1.15,2,.19,dark)
   box(0,.94,2.05,.93,1.88,.09,paint)
   box(.28,.92,2.12,.12,.12,.12,gold)
   box(0,3.39,0,.28,.22,4.26,white)
   box(.99,3.14,-.9,.51,1.35,.53,steel)
   box(.99,3.78,-.9,.68,.18,.71,white)
   // Mountain rescue badge on the roof.
   box(-1.38,2.73,.2,1.45,.08,1.45,paint,0,0,.52)
   for(const s of sides)box(-1.41,2.8,.2,s<0?.33:1.12,.08,s<0?1.12:.33,white,0,0,.52)
  })
 }
 function logs(x,z,turn=0){
  prop(x,z,3.9,1.44,turn,()=>{
   for(const [h,v] of [[.36,-.36],[.36,.36],[.96,0]]){
    drum(0,h,v,.355,3.84,timber,1,0,pi/2)
    drum(0,h,v,.26,3.9,oak,1,0,pi/2)
   }
   box(0,1.29,0,3.74,.11,.56,white)
   for(const s of sides)box(s*1.17,.67,0,.14,1.35,1.4,steel)
  })
 }
 function snowman(x,z){
  prop(x,z,1.5,1.45,0,()=>{
   puff(0,.62,0,1.58,1.58,1.58,white)
   puff(0,1.58,0,1.36,1.31,1.36,white)
   drum(0,1.11,0,.61,.22,red)
   box(.31,.87,.64,.25,.65,.13,red,0,-.3,-.28)
   drum(0,2.07,0,.71,.105,dark)
   drum(0,2.36,0,.44,.53,dark)
   drum(0,2.21,0,.45,.14,red)
   puff(0,2.66,0,.66,.18,.7,white)
   for(const s of sides){
    puff(.25*s,1.65,.57,.17,.19,.155,dark)
    box(.8*s,1,0,.085,.95,.085,timber,0,0,-s*.86)
   }
   drum(0,1.49,.8,.14,.55,0xff7426,0,pi/2,0,8)
   for(const y of [.54,.83])puff(0,y,.73,.14,.14,.14,dark)
  })
 }
 // Little gondola shuttles above the pass. Only its towers obstruct the player.
 for(const x of [-17,0,22]){
  prop(x,-16,1.82,1.8,0,()=>{
   box(0,.61,0,1.82,1.22,1.8,steel)
   box(0,1.17,0,1.89,.15,1.84,white)
   drum(0,2.82,0,.38,3.4,red,.62)
   for(const y of [1.6,2.5,3.4])drum(0,y,0,.41-.043*(y-1),.25,white)
   box(0,4.45,0,1.82,.32,1.21,dark)
   for(const s of sides)drum(.61*s,4.53,.8,.31,.63,steel,1,pi/2)
   box(0,4.73,0,1.86,.24,1.26,white)
  })
 }
 box(2.5,4.46,-14.93,40,.068,.068,dark)
 const car=new T.Group()
 scene.add(car)
 const cube=new T.BoxGeometry()
 function piece(x,y,z,w,h,d,color){
  const part=new T.Mesh(cube,new T.MeshLambertMaterial({color}))
  part.scale.set(w,h,d);part.position.set(x,y,z);car.add(part)
 }
 piece(0,1.04,0,.15,.86,.13,dark)
 piece(0,0,0,1.7,1.46,1.23,red)
 piece(0,.17,0,1.73,.67,1.26,dark)
 piece(0,.77,0,1.89,.17,1.32,white)
 piece(0,-.39,0,1.73,.15,1.26,gold)
 for(const s of sides)piece(.39*s,.19,.64,.65,.48,.05,0x86d5f4)
 moving.push(t=>{
  car.position.set(2.5+18.5*Math.sin(.21*t),3,-14.93)
  car.rotation.z=.044*Math.sin(2.8*t)
 })
 // Rescue village and logging camp.
 cabin(-19,21,0);cabin(-5,19,0,0x197987);snowman(-16,23.7);snowman(-4,24)
 logs(-22,16,1);logs(-8,15);logs(-25,29);logs(-1,29)
 cabin(6,20,1);logs(12,19);logs(15,27,1);logs(8,28)
 logs(1,17,1);logs(11,14);logs(20,17,1)
 // Broken cover along the frozen lake and the western switchbacks.
 for(const [x,z] of [[-18,10],[-26,13],[-21,5],[-25,-4.3],[-19,-6],[-8,-2],[-7,6],
   [-2,-4],[10,8],[18,-2],[25,6],[30,16],[-28,-24],[-9,-20],
   [-5,-12],[4,-21],[12,-16],[10,-6],[28,-8],[28,-24],[15,-28]]){
  boulder(x,z)
 }
 cabin(-25,0,1,0x226979);cabin(25,-20,0);cabin(-15,-27,0)
 cabin(23,11,3,0x138d95);logs(21,7);snowman(16,5)
 logs(-15,1,1);logs(-22,-10);logs(-9,-8);logs(-15,-19,1)
 logs(-1,-20);logs(10,-25,1);logs(15,-11.5);logs(23,-5,1)
 logs(17,-18,1);logs(29,-18,1);logs(18,28)
 for(const [x,z] of [
  [-29,29],[-29,21],[-26,20],[-21,30],[-17,28],[-8,30],[-7,23],
  [-30,10],[-29,6],[-24,5],[-18,14],[-17,7],[-14.6,18],[-16,-4],[-9,11],
  [-10,-5],[-14,-10],[-23,-19],[-28,-28],[-25,-30],[-20,-24],[-12,-22],
  [-8,-29],[-3,-17],[-1,-27],[7,-29],[13,-20],[19,-29],[23,-27],[30,-27],
  [28,-4],[30,1],[24,1],[15,-4],[13,10],[17,17],[12,30],[3,28],[1,21]
 ])fir(x,z,.78+random()*.34)
 // Alpine ridgelines extend past the play area even on wide screens.
 box(0,-.54,0,220,.98,220,ice)
 for(const s of sides)for(const swap of [false,true]){
  for(let j=-31;j<=31;j+=5){
   const u=s*(34+random()),v=j+random()
   fir(swap?u:v,swap?v:u,.83+random()*.35)
  }
  for(let j=-46;j<=46;j+=6){
   const u=s*(40+random()*4),x=swap?u:j,z=swap?j:u
   const h=5+random()*6
   drum(x,h*.47,z,6,h,0x7b99be,.18,0,0,7)
   drum(x,h*.74,z,3.96,h*.63,white,.12,0,0,7)
  }
 }
 // Light flurries in a single draw call.
 const geo=new T.BufferGeometry(),positions=new Float32Array(630*3)
 for(let i=0;i<positions.length;i+=3){
  positions[i]=random()*70-35;positions[i+1]=random()*8;positions[i+2]=random()*70-35
 }
 geo.setAttribute('position',new T.BufferAttribute(positions,3))
 const flakes=new T.Points(geo,new T.PointsMaterial({color:white,size:.049,opacity:.77,transparent:true,depthWrite:false}))
 scene.add(flakes)
 const heights=positions.slice()
 moving.push(t=>{
  flakes.position.x=Math.sin(t*.55)*.74
  for(let i=1;i<positions.length;i+=3)positions[i+1]=8-((heights[i]+t*(.65+.11*(i%5)))%8)
  geo.attributes.position.needsUpdate=true
 })
}
