import * as T from 'three'

export const airfield={
 id:'airfield',name:'云翼机场',hint:'沿机库绕行，横穿跑道',
 spawn:[-22,23],first:[-19,21],patrol:[-21,10],boss:[13,-13],bossZone:'指挥塔',
 zones:[
  ['北机库',-15,-21,0,2],['指挥塔',13,-13,0,-5],['货运库',-23,1,0,3],
  ['零九跑道',0,1,0,3],['加油站',22,0,1,-1],['候机楼',-22,23,-1,4],['维修坪',10,20,0,3]
 ],
 exits:[
  {name:'西北滑道',x:-25,z:-25,label:[-24,-30]},
  {name:'东区登机口',x:25,z:15,label:[24,20]}
 ],
 caches:[
  [-26,13,false],[-13,27,false],[-8,17,false],[0,24,false],[5,29,false],
  [12,13,false],[20,26,false],[19,11,false],[26,5,false],[26,-8,false],
  [22,-19,true],[9,-13,true],[15,-25,true],[1,-23,false],[-2,-8,true],
  [0,0,true],[-8,-11,false],[-16,-24,true],[-25,-13,false],[-13,4,false]
 ],
 radar:['#45708a','#ce612f','#ffe388'],paint,build
}
const white=0xfff8e2,yellow=0xffb829,red=0xe34431,blue=0x247ac0,steel=0x546778
const ink=0x243854,glass=0x55cedd,sides=[-1,1],pi=Math.PI

function paint({rect,disc,random}){
 rect(0,0,70,70,0x93bf75)
 for(let i=0;i<720;i++)disc(random()*69-34,random()*69-34,.2+random(),i%2?0xb5d376:0x528f63,.35)
 // Two aprons joined by crosswind taxiways. The centre lane has little cover.
 for(const [x,z,w,d] of [[-18,0,22,57],[18,-4,22,49], [13,24,12,10]]){
   rect(x,z,w,d,0xb8c4c3)
   for(let a=0;a<w;a+=3)rect(x-w/2+a,z,.065,d,0x95a9ad)
   for(let a=0;a<d;a+=3)rect(x,z-d/2+a,w,.065,0x95a9ad)
 }
 for(const z of [-25,-7,8,23]){
   rect(0,z,48,4.5,0x88959c)
   rect(0,z,48,.14,yellow)
   for(const s of sides)rect(s*21,z,1,.96,yellow)
 }
 rect(0,0,10,70,0x56697a)
 for(const s of sides){
   rect(s*4.45,0,.19,70,white)
   for(let z=-33;z<34;z+=3){
     rect(s*4.8,z,.24,.36,0x8ceffd)
     rect(s*5.3,z,.24,.36,yellow)
   }
   for(let x=-3.5;x<=3.5;x++)rect(x,29*s,.53,3.9,white)
   for(let z=4;z<22;z+=5)rect(s*3.46,z*s,.8,2.26,white)
 }
 for(let z=-23;z<20;z+=4)rect(0,z,.26,2,white)
 rect(-1.2,24,1.58,3,white);rect(-1.2,24,.7,2.12,0x56697a)
 rect(1.1,24,1.58,3,white);rect(1.1,23.46,.68,.97,0x56697a)
 rect(.84,24.9,1.09,.52,0x56697a)
 for(const [x,z] of [[-12,14],[13,21],[-18,-12],[24,-14]]){
   disc(x,z,4.1,white);disc(x,z,3.97,0x82949e)
   for(const s of sides)rect(x+s*2.68,z,.18,3.8,yellow)
 }
}

function build({prop,box,drum,puff,scatter,moving,scene,random}){
 const plane=(x,z,turn,color)=>prop(x,z,5.15,3.96,turn,()=>{
   // Chubby twin-wing trainer, nose pointing towards local +Z.
   drum(0,1.03,.38,.54,2.3,color,.88,pi/2)
   drum(0,1.06,-1.2,.42,1.16,color,.39,-pi/2)
   drum(0,1.03,1.58,.49,.32,white,.72,pi/2)
   puff(0,1.43,-.26,.83,.72,1.17,glass)
   box(0,1.48,-.25,.87,.08,.17,ink)
   for(const y of [.88,1.92]){
     box(0,y,.38,5.1,.13,1.02,color)
     for(const s of sides){
       box(2.21*s,y,.38,.29,.15,1.04,white)
       box(1.8*s,1.41,.38,.08,1.05,.08,steel)
     }
   }
   box(0,1.04,-1.62,2.02,.12,.56,white)
   box(0,1.39,-1.57,.14,.85,.66,color,0,-.25)
   box(0,1.56,-1.62,.17,.16,.65,white,0,-.25)
   for(const s of sides){
     box(s*.59,.57,.43,.1,.75,.1,steel,0,0,s*.49)
     drum(s*.74,.26,.44,.26,.21,ink,1,0,pi/2)
     drum(s*.75,.26,.44,.12,.23,white,1,0,pi/2)
   }
   box(0,1.05,1.81,.14,1.67,.11,ink,0,0,.95)
   puff(0,1.05,1.89,.34,.34,.34,yellow)
 })
 function hangar(x,z,turn){
   prop(x,z,6.4,4.3,turn,()=>{
     box(0,1.15,0,6.4,2.3,4.3,white)
     box(0,1,2.16,5.1,2.04,.07,steel)
     for(let i=1;i<6;i++)box(0,i*.33,2.21,5.09,.048,.08,ink)
     for(const s of sides){
       box(s*1.64,2.55,0,3.5,.25,4.67,blue,0,0,-s*.19)
       box(s*2.9,1.15,2.2,.45,2.3,.13,blue)
       for(let i=-1;i<=1;i++)box(s*3.21,1.53,i*1.24,.09,.57,.9,glass)
     }
     box(0,2.32,2.24,1.64,.25,.14,yellow)
     box(0,2.93,0,.22,.15,4.77,white)
   })
 }
 function tower(x,z){
   prop(x,z,3.3,3.3,0,()=>{
     drum(0,1.27,0,1.56,2.54,white,.7)
     for(const y of [.6,1.78])drum(0,y,0,1.6-y*.17,.48,red,.95)
     drum(0,2.59,0,1.86,.32,ink)
     drum(0,3.21,0,1.54,1.02,glass,1.15)
     for(let i=0;i<8;i++)box(Math.cos(pi*i/4)*1.62,3.2,Math.sin(pi*i/4)*1.62,.1,1.2,.1,steel)
     drum(0,3.84,0,1.97,.25,white,.91)
     drum(0,4.13,0,.16,.48,steel)
     const radar=new T.Mesh(new T.BoxGeometry(2.21,.56,.18),new T.MeshLambertMaterial({color:yellow}))
     radar.position.set(x,4.5,z);scene.add(radar)
     moving.push(t=>{radar.rotation.y=t*1.85})
   })
 }
 const tug=(x,z,turn)=>prop(x,z,3.03,1.66,turn,()=>{
   box(0,.65,0,3,.83,1.58,yellow)
   box(-.53,1.32,0,1.32,.82,1.41,ink)
   box(-.53,1.37,0,1.36,.58,1.45,glass)
   box(-.53,1.8,0,1.51,.15,1.58,white)
   drum(-.69,1.99,0,.15,.23,red)
   for(const s of sides){
     box(1.49,.81,s*.53,.13,.21,.27,white)
     for(const a of sides)drum(a,.39,s*.76,.386,.23,ink,1,pi/2)
   }
 })
 function cone(x,z){
   return prop(x,z,1.22,1.22,0,()=>{
     box(0,.1,0,1.22,.2,1.22,ink)
     drum(0,.78,0,.56,1.22,0xff591d,.2)
     drum(0,.82,0,.37,.27,white,.72)
   })
 }
 function fuel(x,z,turn){
   return prop(x,z,3.52,1.71,turn,()=>{
     box(0,.23,0,3.51,.45,1.71,steel)
     drum(0,1,0,.84,3.35,white,1,0,pi/2)
     for(const s of sides)drum(.99*s,1,0,.87,.34,red,1,0,pi/2)
     drum(0,1.88,0,.28,.24,steel)
   })
 }
 plane(-12,14,1,red);plane(13,21,3,blue);plane(-18,-12,0,yellow);plane(24,-14,3,red)
 tower(13,-18)
 for(const x of [-24,-14,11,22])hangar(x,x<0?18:1,0)
 hangar(-12,-20,0);hangar(10,-28,0);hangar(26,-25,1)
 hangar(-25,-4,1);hangar(-13,-3,3);hangar(-24,28,2)
 for(const [x,z,a] of [[-16,25,0],[6,9,1],[-4,2,1],[17,-6,0],[-20,-18,1],[25,25,0],[-6,-16,1],[6,-22,0]])tug(x,z,a)
 for(const [x,z,a] of [[9,17,0],[23,-3,1],[18,-19,1],[13,6,0],[-16,7,0],[-26,-10,1],[-8,-26,0],[-9,22,1],[19,28,0]])fuel(x,z,a)
 for(const z of [-21,-12,-4,4,12,19,26])cone(z%3?4:-4,z)
 scatter(17,(x,z,i)=>fuel(x,z,i%2),x=>Math.abs(x)>7)
 scatter(32,cone,x=>Math.abs(x)>4)
 box(0,-.65,0,215,1.18,215,0x529eae)
 for(const s of sides){
   for(let j=-30;j<=30;j+=4){
     box(33*s,.42,j,1,.84,3.92,j%8===2?red:white)
     if(Math.abs(j)>6)box(j,.42,33*s,3.92,.84,1,j%8===2?red:white)
   }
   for(let i=0;i<20;i++)puff(40*s,1.8,random()*80-40,8,random()*8+3,7,0x649a83)
 }
}
