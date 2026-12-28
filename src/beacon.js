import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const ink=0x192943,steel=0x527393,cream=0xfff6dc,gold=0xffbb24,red=0xe74434
const cyan=0x3de8f7,pink=0xfa5886,teal=0x169993,blue=0x286ac6,wood=0x974931
const sides=[-1,1],pi=Math.PI

// Merge the enamel pieces by moving assembly. No per-frame geometry uploads.
function batch(){
 const parts=[]
 function add(g,c,x,y,z,rx=0,ry=0,rz=0){
   g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')))
   g.translate(x,y,z)
   const rgb=new Float32Array(g.attributes.position.count*3),color=new T.Color(c)
   for(let i=0;i<rgb.length;i+=3)color.toArray(rgb,i)
   g.setAttribute('color',new T.BufferAttribute(rgb,3))
   parts.push(g)
 }
 const box=(c,x,y,z,w,h,d,...rot)=>add(new T.BoxGeometry(w,h,d),c,x,y,z,...rot)
 const drum=(c,x,y,z,r,h,top=r,rx=0,n=10)=>add(new T.CylinderGeometry(top,r,h,n),c,x,y,z,rx)
 const ball=(c,x,y,z,r,w=r,d=r,...rot)=>add(new T.SphereGeometry(1,8,5).scale(r,w,d),c,x,y,z,...rot)
 function finish(material){
   const geometry=mergeGeometries(parts)
   for(const g of parts)g.dispose()
   return new T.Mesh(geometry,material)
 }
 return {add,box,drum,ball,finish}
}

function device(id){
 const {add,box,drum,ball,finish}=batch()
 drum(ink,0,.09,0,.56,.18,.52,0,16)
 drum(cyan,0,.175,0,.52,.052,.52,0,16)
 drum(steel,0,.23,0,.52,.075,.44,0,16)
 switch(id){
 case 'port':
   box(blue,0,.65,0,.88,.72,.54)
   box(ink,0,.64,.28,.79,.56,.055)
   box(cyan,-.11,.73,.31,.42,.21,.03)
   for(const s of sides){
     drum(gold,.26,.63+s*.14,.31,.088,.07,.088,pi/2)
     box(cream,-.11,.48+s*.05,.32,.4,.04,.03)
   }
   drum(ink,-.31,1.24,-.1,.037,.56)
   ball(red,-.31,1.53,-.1,.08)
   box(cream,.13,1.04,-.1,.34,.07,.16)
   break
 case 'mine':
   drum(ink,0,.53,0,.45,.56,.33,0,8)
   for(const h of [.43,.68])drum(gold,0,h,0,.55-.21*h,.12,.52-.21*h,0,8)
   for(const s of sides)box(steel,s*.36,.91,0,.12,.66,.2,0,0,-s*.3)
   drum(0x884dce,0,1.01,0,.08,.36,.27,0,5)
   drum(0xdf82ff,0,1.39,0,.27,.4,0,0,5)
   box(ink,0,.51,.45,.48,.22,.1)
   for(let i=0;i<4;i++)box(i===3?red:cyan,i*.11-.165,.49+i*.012,.51,.068,.08+i*.028,.032)
   break
 case 'snow':
   drum(blue,0,.46,0,.41,.4,.3)
   drum(cream,0,.68,0,.33,.12)
   drum(ink,0,1.04,0,.053,.7)
   for(let i=0;i<3;i++){
     const a=i*2*pi/3,x=Math.cos(a),z=Math.sin(a)
     box(steel,.23*x,1.22,.23*z,.47,.057,.057,0,-a)
     ball(red,.42*x,1.22,.42*z,.148,.148,.11,0,-a)
   }
   ball(gold,0,1.41,0,.095)
   box(cream,0,.92,.13,.39,.29,.14)
   box(cyan,0,.93,.21,.31,.18,.036)
   break
 case 'shrine':
   drum(wood,0,.45,0,.22,.38,.17)
   box(red,0,.66,0,.73,.12,.7)
   box(0xffcf5d,0,.96,0,.56,.56,.56)
   for(const s of sides)for(const t of sides)box(wood,.28*s,.96,.28*t,.064,.59,.064)
   for(const y of [.81,1.09])box(red,0,y,0,.61,.036,.61)
   drum(ink,0,1.34,0,.59,.27,.16,0,4)
   ball(gold,0,1.52,0,.096)
   break
 case 'farm':
   drum(red,0,.49,0,.41,.45,.31)
   drum(ink,0,.67,.31,.295,.19,.295,pi/2,14)
   drum(cream,0,.67,.42,.239,.06,.239,pi/2,14)
   box(red,.045,.74,.46,.042,.24,.032,0,0,-.56)
   ball(ink,0,.67,.46,.046)
   drum(steel,0,.864,0,.14,.38)
   drum(teal,0,1.115,0,.34,.14,.51)
   for(const s of sides)ball(0xff982d,.18*s,1.24,0,.17)
   ball(red,0,1.4,0,.18)
   box(0x4da248,.08,1.57,0,.19,.065,.12,0,0,.52)
   break
 case 'ruins':
   drum(ink,0,.48,0,.43,.42,.31,0,6)
   drum(gold,0,.72,0,.39,.11,.44,0,6)
   for(const s of sides)box(gold,s*.19,.46,.295,.09,.25,.08,0,0,s*.44)
   drum(teal,0,.99,0,0,.34,.315,0,6)
   drum(0x43efbf,0,1.39,0,.315,.46,0,0,6)
   add(new T.TorusGeometry(.465,.035,5,20),gold,0,1.12,0,-.58,.15)
   break
 case 'neon':
   box(0x6733b6,0,.82,0,.76,1.13,.57)
   box(ink,0,1,.27,.65,.56,.11)
   box(cyan,0,1,.338,.54,.41,.03)
   for(const s of sides){
     box(ink,.114*s,1.02,.36,.061,.123,.024)
     box(pink,.36*s,.86,.31,.052,1.15,.055)
   }
   box(ink,0,.905,.36,.12,.041,.023)
   box(pink,0,1.4,0,.83,.15,.68)
   box(gold,0,1.4,.343,.49,.073,.024)
   box(ink,0,.692,.35,.73,.13,.23)
   ball(red,-.19,.79,.41,.095)
   drum(gold,.16,.777,.41,.071,.04)
   break
 case 'orbit':
   drum(blue,0,.46,0,.36,.39,.25)
   drum(cream,0,.53,0,.33,.13)
   drum(steel,0,.76,0,.14,.35)
   drum(ink,0,1,0,.16,.28,.48,.6,14)
   drum(cream,0,1.135,.094,.478,.073,.49,.6,14)
   drum(steel,0,1.29,.197,.035,.32,.035,.6)
   ball(gold,0,1.45,.31,.09)
   break
 case 'wind':
   box(teal,0,.56,0,.7,.62,.57)
   box(ink,0,.7,.29,.55,.22,.04)
   for(let i=0;i<5;i++)box(i===4?gold:cyan,-.2+i*.1,.7,.32,.061,.12,.021)
   drum(cream,0,1.06,-.12,.087,.43,.06)
   for(let i=0;i<3;i++){
     const a=i*2*pi/3+.3
     box(cream,Math.sin(a)*.214,1.23+Math.cos(a)*.214,.046,.097,.41,.063,0,0,-a)
   }
   drum(red,0,1.23,.05,.107,.25,.107,pi/2)
   break
 case 'candy':
   drum(pink,0,.47,0,.42,.42,.31)
   box(ink,0,.43,.36,.29,.21,.14)
   box(gold,0,.44,.44,.19,.095,.03)
   drum(cream,0,.704,0,.43,.11)
   ball(0xa6eaff,0,1.039,0,.43)
   for(let i=0;i<9;i++){
     const a=2*pi*i/9
     ball([red,teal,gold,pink,blue][i%5],.351*Math.sin(a),1.04+.115*Math.cos(3*a),.351*Math.cos(a),.144)
   }
   drum(pink,0,1.405,0,.29,.12,.21)
   ball(gold,0,1.526,0,.083)
   break
 case 'lava':
   drum(ink,0,.57,0,.4,.61,.36,0,8)
   for(const h of [.33,.76])drum(0xff702a,0,h,0,.413,.107,.413,0,8)
   for(const x of [-.22,0,.22])box(gold,x,.566,.364-Math.abs(x)*.26,.096,.24,.077)
   drum(steel,0,.97,0,.105,.23)
   add(new T.TorusGeometry(.432,.076,6,18),red,0,1.19,0,-1.02)
   for(let i=0;i<3;i++)box(red,0,1.19,0,.84,.075,.078,-1.02,0,i*pi/3)
   drum(gold,0,1.237,.03,.127,.17,.127,.56,6)
   break
 case 'coral':
   drum(teal,0,.46,0,.37,.38,.23)
   ball(0xffaa9e,0,.65,0,.53,.127,.397)
   for(let i=-3;i<=3;i++){
     const a=i*.29
     ball(i%2?pink:0xff9b85,Math.sin(a)*.257,.72+Math.cos(a)*.4,-.15,.116,.378,.115,-.12,0,-a)
   }
   ball(cream,0,1,.136,.294)
   ball(0xffffff,-.12,1.18,.305,.072)
   break
 case 'airfield':
   drum(ink,0,.41,0,.413,.3,.35)
   for(let i=0;i<4;i++)drum(i%2?cream:red,0,.612+i*.137,0,.32,.137,.32,0,8)
   drum(ink,0,1.17,0,.43,.126)
   drum(gold,0,1.33,0,.296,.23)
   ball(0xff8333,0,1.45,0,.29,.153,.29)
   for(const s of sides)box(ink,s*.29,1.32,0,.056,.24,.14)
   break
 }
 return finish(new T.MeshLambertMaterial({vertexColors:true,emissive:0x15101c}))
}

// The ground ring marks the same radius as the interaction in the simulation.
export function beacon(mapId,site){
 const root=new T.Group(),radius=site.radius??2
 root.position.set(site.x,0,site.z)
 const body=device(mapId)
 body.rotation.y=-.14
 const base=batch()
 base.add(new T.RingGeometry(radius-.18,radius+.035,64),ink,0,.041,0,-pi/2)
 base.add(new T.RingGeometry(radius-.133,radius,64),cream,0,.045,0,-pi/2)
 for(let i=0;i<8;i++){
   const a=i*pi/4
   base.box(cream,(radius-.29)*Math.sin(a),.044,(radius-.29)*Math.cos(a),.28,.009,.08,0,a)
 }
 const circle=base.finish(new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false}))
 const progress=new T.Mesh(new T.RingGeometry(radius-.22,radius+.04,64,1,pi/2),new T.MeshBasicMaterial({color:gold}))
 progress.rotation.x=-pi/2;progress.position.y=.062
 const icon=batch()
 for(const [c,w,z] of [[ink,.49,0],[gold,.417,.038]])icon.box(c,0,0,z,w,w,.052,0,0,pi/4)
 icon.box(ink,0,.065,.075,.077,.178,.042)
 icon.box(ink,0,-.098,.075,.077,.066,.042)
 const marker=icon.finish(new T.MeshBasicMaterial({vertexColors:true}))
 marker.rotation.x=-1
 root.add(body,circle,progress,marker)
 function update(time,fraction,active,player){
   const wave=Math.sin(time*4)
   const distance=player?Math.hypot(player.x-site.x,(player.z-site.z+.36)*.85):Infinity
   // Recess the device flush with the floor beneath the player's feet.
   const clear=T.MathUtils.smoothstep(distance,.82,1.57)
   body.scale.y=.04+.96*clear
   body.material.color.setScalar(active?1:.58)
   circle.material.color.setHex(active?0x43eaff:0x54f39c)
   circle.material.opacity=active?.83+.16*wave:.53
   progress.visible=active&&fraction>0
   progress.geometry.setDrawRange(0,6*Math.ceil(64*T.MathUtils.clamp(fraction,0,1)))
   marker.visible=active&&clear>.08
   marker.scale.setScalar(clear)
   marker.position.y=2.26+.115*wave
 }
 update(0,0,true)
 return {root,update,dispose(){
   for(const mesh of root.children){mesh.geometry.dispose();mesh.material.dispose()}
 }}
}

// One instanced draw for the first ten metres. Keep the glyphs narrower
// than the route planner's clearance, including at bends.
export function trail(){
 const {add,finish}=batch()
 function chevron(c,w,tip,notch){
   const shape=new T.Shape()
   shape.moveTo(0,tip)
   shape.lineTo(-w,tip-w*.69);shape.lineTo(-w,notch-w*.69)
   shape.lineTo(0,notch)
   shape.lineTo(w,notch-w*.69);shape.lineTo(w,tip-w*.69)
   add(new T.ShapeGeometry(shape),c,0,c===ink?0:.004,0,-pi/2)
 }
 chevron(ink,.34,.26,-.026)
 chevron(0xffffff,.29,.2,.036)
 const part=finish(new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.84,depthWrite:false}))
 const root=new T.InstancedMesh(part.geometry,part.material,8)
 const matrix=new T.Matrix4(),scale=new T.Vector3()
 root.frustumCulled=false
 root.instanceMatrix.setUsage(T.DynamicDrawUsage)
 function update(run){
   root.count=0;root.visible=false
   const {nav,p,time,exit}=run
   if(!nav?.target||nav.mode==='off'||nav.route.length<2)return null
   const {route,target}=nav
   const range=Math.hypot(p.x-target.x,p.z-target.z)
   if(range<=2&&nav.meters<4||exit&&Math.hypot(target.x-exit.x,target.z-exit.z)<.1)return null
   root.material.color.set(nav.color)
   let heading,along=0,next=1.55
   for(let i=1;i<route.length&&along<11;i++){
     const a=route[i-1],b=route[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
     if(!len)continue
     const ux=dx/len,uz=dz/len
     if(!heading){
       // Between path refreshes, advance along the existing segment. Never
       // draw a shortcut from the moving player through a cover corner.
       const remaining=(b.x-p.x)*ux+(b.z-p.z)*uz
       if(remaining<.6&&i<route.length-1)continue
       along=Math.max(-len,remaining-len)
       const x=b.x-p.x,z=b.z-p.z
       heading={x,z,turn:''}
     }
     const after=route[i+1]
     if(after&&!heading.turn&&along+len<5){
       const x=after.x-b.x,z=after.z-b.z,cross=ux*z-uz*x
       if(Math.abs(cross)>.52*Math.hypot(x,z))heading.turn=cross>0?'右转':'左转'
     }
     for(;next<along+len&&next<11;next+=1.42){
       const x=a.x+ux*(next-along),z=a.z+uz*(next-along)
       if(Math.hypot(x-p.x,z-p.z)<1.4||Math.hypot(x-target.x,z-target.z)<1.2)continue
       const size=(.89+.11*Math.cos(next*2.1-time*5))*(1-.035*next)
       matrix.makeRotationY(Math.atan2(-ux,-uz)).scale(scale.setScalar(size))
       matrix.setPosition(x,.072,z)
       root.setMatrixAt(root.count++,matrix)
     }
     along+=len
   }
   root.visible=root.count>0
   if(root.visible)root.instanceMatrix.needsUpdate=true
   return heading
 }
 return {root,update,dispose(){root.dispose();root.geometry.dispose();root.material.dispose()}}
}
