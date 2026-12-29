import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {makeLobby} from './lobby.js'
import {makeIsland} from './island.js'
import {createOperator} from './operators.js'
import {beacon,trail} from './beacon.js'
import {dist,clamp,heroes} from './game.js'

const cube=new T.BoxGeometry(),oct=new T.OctahedronGeometry(1),ball=new T.SphereGeometry(1,10,8)
const paints=new Map()
function mesh(parent,geo,color,x,y,z,w,h,d,flat=false,opacity=1){
 const key=[color,flat,opacity].join()
 if(!paints.has(key)){
   const Mat=flat?T.MeshBasicMaterial:T.MeshLambertMaterial
   paints.set(key,new Mat({color,transparent:opacity<1,depthWrite:opacity===1,opacity,side:opacity<1?T.DoubleSide:T.FrontSide}))
 }
 const m=new T.Mesh(geo,paints.get(key))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m)
 m.castShadow=m.receiveShadow=!flat
 return m
}
const rings=new Map()
function ring(root,r,y,color,thick=.07,opacity=1){
 const id=r+'-'+thick
 if(!rings.has(id))rings.set(id,new T.RingGeometry(r-thick,r,48))
 const m=mesh(root,rings.get(id),color,0,y,0,1,1,1,true,opacity)
 m.rotation.x=-Math.PI/2
 return m
}
function lights(scene,field=false){
 const hemi=new T.HemisphereLight(0xfffdf1,0xdee7ff,1.7)
 const sun=new T.DirectionalLight(0xfff2db,2.1)
 sun.position.set(-4,8,5);sun.castShadow=true
 const r=field?22:3.6
 Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.2,far:field?85:24})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=field?.032:.009;sun.shadow.bias=-.00023
 sun.shadow.radius=2
 scene.add(hemi,sun,sun.target)
 return {hemi,sun}
}
// The lid hinges independently. Batch each rigid section once per crate type.
const parts=new Map(), enamel=new T.MeshLambertMaterial({vertexColors:true})
function batchPart(group,key){
 const pieces=group.children.filter(m=>m.castShadow)
 if(!parts.has(key)){
   const geometries=pieces.map(m=>{
     m.updateMatrix()
     const geo=m.geometry.clone().applyMatrix4(m.matrix)
     const colors=new Float32Array(geo.attributes.position.count*3)
     for(let j=0;j<colors.length;j+=3)m.material.color.toArray(colors,j)
     geo.setAttribute('color',new T.BufferAttribute(colors,3))
     return geo
   })
   parts.set(key,mergeGeometries(geometries))
 }
 group.remove(...pieces)
 const part=new T.Mesh(parts.get(key),enamel)
 part.castShadow=part.receiveShadow=true;group.add(part)
}
function chest(b){
 const root=new T.Group(),body=new T.Group(),lid=new T.Group()
 const dark=0x253b50, trim=b.air?0xfff6d0:b.rare?0xffc232:0xe8f0de,color=b.air?0xe53628:b.rare?0xa34721:0x17948c
 root.position.set(b.x,0,b.z);root.add(body)
 const size=b.air?1.3:b.drop?.58:1
 body.scale.setScalar(size);body.rotation.y=.18
 mesh(body,cube,dark,0,.35,0,1.28,.64,.95)
 mesh(body,cube,color,0,.4,0,1.32,.43,.97)
 for(const s of [-1,1])mesh(body,cube,trim,s*.47,.39,0,.12,.64,1)
 body.add(lid);lid.position.set(0,.66,-.48)
 mesh(lid,cube,dark,0,.11,.48,1.4,.28,1.05)
 mesh(lid,cube,b.air?0xff4032:b.rare?0xff9b13:0x2ac7ac,0,.18,.48,1.42,.2,1.07)
 for(const s of [-1,1])mesh(lid,cube,trim,s*.47,.175,.48,.12,.25,1.1)
 mesh(lid,cube,0xffdc50,0,.04,1.023,.27,.34,.1)
 mesh(lid,cube,dark,0,.05,1.08,.09,.11,.03)
 mesh(lid,cube,0xfff3b4,0,.29,.48,.45,.025,.14,true)
 mesh(lid,cube,0xfff3b4,0,.29,.48,.14,.028,.45,true)
 const type=b.air?'air':b.rare?'gold':'regular'
 batchPart(body,type);batchPart(lid,type+'-lid')
 const shine=new T.Group();root.add(shine)
 const tone=b.air?0xff614a:b.rare?0xffdb38:b.drop?0x9bfaff:0xfff481
 ring(shine,1.02*size,.045,tone,.052,.9)
 const spark=mesh(shine,oct,tone,0,1.4,0,.13,.21,.13,true)
 if(b.air)mesh(shine,cylinder,tone,0,2.3,0,.52,4.6,.52,true,.14)
 return {root,lid,shine,spark,size}
}
const cylinder=new T.CylinderGeometry(1,1,1,48,1,true)
function landing(p){
 const g=new T.Group()
 g.position.set(p.x,0,p.z)
 ring(g,2.35,.05,0x61ffd9,.18);ring(g,2.07,.055,0xf0ffff,.045)
 ring(g,2.15,.042,0x13ee98,2.15,.28)
 mesh(g,cylinder,0x28ffb5,0,1.53,0,2.35,3,2.35,true,.1)
 for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   mesh(g,cube,0xf5ffe2,Math.sin(a)*1.86,.055,Math.cos(a)*1.86,.4,.02,.12,true).rotation.y=a
 }
 const band=ring(g,2.34,.05,0xbaffdf,.09,.8)
 return {g,band}
}
const canopy=new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2)
function parachute(){
 const rig=new T.Group(),harness=new T.Group()
 const crate=chest({x:0,z:0,rare:true,air:true})
 crate.shine.visible=false
 rig.add(harness)
 harness.add(crate.root)
 mesh(harness,canopy,0xff4934,0,3.34,0,1.94,1.27,1.94)
 for(let j=0;j<8;j++){
   const a=j*Math.PI/4
   const strap=mesh(harness,cube,0x3a4865,Math.sin(a)*1.26,2.14,Math.cos(a)*1.26,.033,2.72,.033)
   strap.rotation.order='YXZ';strap.rotation.y=a;strap.rotation.x=.5
   const panel=mesh(harness,canopy,j%2?0xffedb0:0xff4721,Math.sin(a)*.56,3.34,Math.cos(a)*.56,.82,1.34,1.52)
   panel.rotation.y=a
 }
 ring(rig,1.65,.06,0xff4f28,.12,.92)
 ring(rig,1.5,.05,0xffc744,1.5,.22)
 // Fade only the pixels over the hero. The canopy can cross the line of
 // sight several metres before the hero reaches the landing marker.
 const mask=new T.Vector3(),materials=new Map()
 harness.traverseVisible(m=>{
   if(!m.isMesh)return
   const source=m.material
   if(!materials.has(source)){
     const mat=source.clone()
     mat.transparent=true
     mat.onBeforeCompile=shader=>{
       shader.uniforms.heroMask={value:mask}
       shader.fragmentShader='uniform vec3 heroMask;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
         float radius = distance(gl_FragCoord.xy, heroMask.xy) / heroMask.z;
         diffuseColor.a *= mix(0.02, 1.0, smoothstep(1.4, 2.05, radius));
         #include <opaque_fragment>
       `)
     }
     materials.set(source,mat)
   }
   m.material=materials.get(source)
 })
 return {rig,harness,mask,dispose(){for(const mat of materials.values())mat.dispose()}}
}
// Slide in from the edge, then try the adjacent rays if a button or the
// operator is in the way. The pointer itself always keeps its true bearing.
function navAnchor(w,h,angle,center,rects,mx,my){
 if(mx*2>w)return
 const safe=Math.max(36,h*.078)
 for(const offset of [0,.18,-.18,.36,-.36,.57,-.57,.87,-.87,1.2,-1.2,1.55,-1.55]){
   const dx=Math.cos(angle+offset),dy=Math.sin(angle+offset)
   const edge=Math.min((w/2-mx)/Math.abs(dx),(h/2-my)/Math.abs(dy))
   for(let d=edge;d>0;d-=my){
     const x=w/2+dx*d,y=h/2+dy*d
     if(Math.abs(x-center.x)<mx+safe&&Math.abs(y-center.y)<my+safe)break
     if(!rects.some(r=>x+mx>r.left&&x-mx<r.right&&y+my>r.top&&y-my<r.bottom))return {x,y}
   }
 }
}
const v=new T.Vector3(),aimLine=new T.Raycaster()
export class View{
 constructor(canvas,overlay,profile){
   this.r=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'})
   this.r.shadowMap.enabled=true;this.r.shadowMap.type=T.PCFShadowMap
   this.lobby=new T.Scene();this.home=makeLobby(this.lobby,lights(this.lobby),profile.mode)
   this.previews=new Map()
   this.cam=new T.PerspectiveCamera(36,1,.05,180)
   this.profile=profile;this.angle=.28;this.t=0
   this.reduceMotion=window.matchMedia('(prefers-reduced-motion: reduce)')
   this.overlay=overlay;this.ctx=overlay.getContext('2d')
   this.select();this.resize()
 }
 select(){
   // At most three crew × three weapons. Only the selected rig is in the scene.
   const {hero,weapon}=this.profile,key=hero+':'+weapon
   if(!this.previews.has(key))this.previews.set(key,createOperator(heroes[hero].kind,weapon,true))
   if(this.star)this.lobby.remove(this.star.root)
   this.star=this.previews.get(key)
   this.lobby.add(this.star.root);this.since=this.t;this.angle=.28
 }
 greet(x,y){
   if(this.run||this.reduceMotion.matches||this.t-this.since<.34)return false
   aimLine.setFromCamera({x:x/this.w*2-1,y:1-y/this.h*2},this.cam)
   if(!aimLine.intersectObject(this.star.root,true).length)return false
   this.since=this.t
   return true
 }
 resize(){
   this.navLayout=null
   const w=this.w=innerWidth,h=this.h=innerHeight
   const px=this.profile.quality?Math.min(devicePixelRatio,1.75,2200/Math.max(w,h)):Math.min(1,1300/Math.max(w,h))
   this.r.shadowMap.enabled=!!this.profile.quality
   this.r.setPixelRatio(px);this.r.setSize(w,h,false)
   this.cam.aspect=w/h;this.cam.fov=this.run?(w/h<.85?58:47):36
   if(this.run)this.cam.clearViewOffset()
   else{
     // Keep the whole turntable clear of the roster. Shift the view, not the
     // model, so the shadow and tap-to-greet ray stay aligned as it rotates.
     const portrait=w/h<=.92
     const offset=portrait?-.046*clamp((.85-w/h)/.27,0,1):.025
     this.cam.setViewOffset(w,h,w*offset,h*(portrait?.025:.006),w,h)
     // Allow for the long rifle's swing and the rabbit's ears at peak jump.
     const distance=portrait?Math.max(7.75,4.28*h/w):Math.max(5.35,5.95*h/w)
     const focus=portrait?clamp(.55+(h/w-1.45)*.36,.55,.8):1.03
     this.cam.position.set(0,1.4,distance)
     this.cam.lookAt(0,focus,0)
   }
   const scale=Math.min(1.6,devicePixelRatio)
   this.overlay.width=w*scale;this.overlay.height=h*scale;this.ctx.setTransform(scale,0,0,scale,0,0)
 }
 prepare(map){
   if(!this.field){
     this.field=new T.Scene();this.field.background=new T.Color(0x5dccdc)
     this.day=lights(this.field,true)
     this.lamp=new T.PointLight(0xffe9ba,0,9,1.6)
     this.field.add(this.lamp)
   }
   if(this.map!==map){
     // Reuse a field on replay, but keep only one map's GPU resources resident.
     if(this.terrain){
       this.field.remove(this.terrain)
       const materials=new Set(),geometries=new Set()
       this.terrain.traverse(o=>{
         if(o.geometry)geometries.add(o.geometry)
         if(o.material)materials.add(o.material)
       })
       for(const geometry of geometries)geometry.dispose()
       for(const material of materials){material.map?.dispose();material.dispose()}
     }
     this.terrain=new T.Group()
     this.island=makeIsland(this.terrain,map)
     this.field.add(this.terrain)
     this.map=map
   }
   return this.island.blocks
 }
 start(run){
   this.run=run;this.resize()
   const {sun,hemi}=this.day
   const i=run.mode
   this.lamp.intensity=i===2?15:0
   sun.color.set([0xfff4db,0xffad6a,0x96c0ff][i]);sun.intensity=[2.04,2.55,1.2][i]
   hemi.color.set([0xfffbed,0xe4abbd,0x759afa][i]);hemi.groundColor.set([0xdbecff,0xc797ba,0xb28ac7][i])
   hemi.intensity=[1.65,1.5,1.08][i]
   const g=this.dynamic=new T.Group();this.field.add(g)
   this.actor=new Map();this.caches=new Map();this.tracers=[];this.bits=[];this.popups=[];this.shake=0
   this.pads=run.exits.map(e=>{const pad=landing(e);g.add(pad.g);return pad})
   this.station=run.operation?.site?beacon(run.map.id,run.operation.site):null
   if(this.station)g.add(this.station.root)
   this.trail=trail();g.add(this.trail.root)
   this.air=parachute();g.add(this.air.rig)
   this.wave=ring(g,1,.088,run.ability.color,.075,.79)
   this.aura=mesh(g,ball,run.ability.color,0,1,0,1.18,1.25,1.18,true,.16)
   this.circle=ring(g,.94,.04,0xffffff,.07);this.aimer=new T.Group();g.add(this.aimer)
   for(let j=0;j<9;j++)mesh(this.aimer,cube,0xfff7d8,0,.85,1.4+j*.52,.046,.047,.26,true,.82)
   this.cx=run.p.x;this.cz=run.p.z
   this.camera(0)
 }
 homeAgain(){
   for(const {m} of this.bits)m.material.dispose()
   this.air.dispose()
   this.station?.dispose();this.trail.dispose()
   this.field.remove(this.dynamic);this.dynamic.clear()
   this.run=null;this.resize();this.select()
 }
 camera(dt){
   const p=this.run.p
   this.shake=Math.max(0,this.shake-dt*1.2)
   const a=1-Math.exp(-dt*12),shake=this.profile.shake?this.shake:0
   this.cx+=(p.x-this.cx)*a;this.cz+=(p.z-this.cz)*a
   const x=this.cx+(Math.random()-.5)*shake,z=this.cz+(Math.random()-.5)*shake
   this.cam.position.set(x,16.8,z+10.7);this.cam.lookAt(x,.4,z);this.cam.updateMatrixWorld()
   const s=this.day.sun
   s.position.set(this.cx-16,this.run.mode===1?21:32,this.cz+14)
   s.target.position.set(this.cx,0,this.cz)
 }
 aim(x,y){
   aimLine.setFromCamera({x:x/this.w*2-1,y:1-y/this.h*2},this.cam)
   const {origin:o,direction:d}=aimLine.ray,p=this.run.p,k=(.85-o.y)/d.y
   return Math.atan2(o.x+d.x*k-p.x,o.z+d.z*k-p.z)
 }
 event(id,data){
   const p=this.run.p
   if(id==='fire')this.shake=this.profile.weapon===1?.16:.046
   if(id==='power')this.burst(p,data.color,15)
   if(id==='hurt'){this.shake=.32;this.burst(p,0xff6651,7)}
   if(id==='hit'){
     this.burst(data.a,0xffdb44,4)
     this.popups.push({x:data.a.x+Math.random()-.5,z:data.a.z,time:.59,text:data.dmg})
   }
   if(id==='kill')this.burst(data,0xff8a21,18)
   if(id==='loot')this.burst(data.box,0xffda52,13)
   if(id==='spark'&&dist(data,p)<19)this.burst(data,0xffffff,3)
 }
 burst(p,color,n){
   for(let j=0;j<n;j++){
     let obj=this.bits.find(b=>b.life<=0)
     if(!obj){
       const m=new T.Mesh(cube,new T.MeshBasicMaterial())
       this.dynamic.add(m);obj={m};this.bits.push(obj)
     }
     const m=obj.m
     m.material.color.set(color);m.position.set(p.x,.85,p.z)
     Object.assign(obj,{life:.2+Math.random()*.23,dx:Math.random()*8-4,dy:Math.random()*5,dz:Math.random()*8-4})
   }
 }
 updateActor(a,t,isHero){
   let op=this.actor.get(a)
   const visible=!a.dead&&dist(this.run.p,a)<26
   if(!op&&!visible)return
   if(!op){
     op=createOperator(isHero?this.run.hero.kind:a.boss?'boss':a.post?'sentry':'bot',isHero?this.profile.weapon:a.boss?2:0)
     this.dynamic.add(op.root);this.actor.set(a,op)
     op.flare=mesh(op.muzzle,oct,isHero?0xffed75:0xff8841,0,0,0,1,1,1,true)
     op.shadow=ring(this.dynamic,.71,.027,0x172d39,.71,.24)
     if(!isHero)op.ice=mesh(op.root,oct,0x75ecff,0,1,0,1.53,1.69,1.53,true,.45)
   }
   op.root.visible=op.shadow.visible=visible
   if(!visible)return
   if(op.ice)op.ice.visible=!!a.frozen
   // Project displacement onto the aim axes. A strafing operator can keep
   // their barrel trained on target while the feet follow the direction of travel.
   const prev=op.root.position,dx=a.x-prev.x,dz=a.z-prev.z,d=Math.hypot(dx,dz)
   const moving=d>1e-5&&d<1.5&&!a.roll
   const sin=Math.sin(a.angle),cos=Math.cos(a.angle)
   prev.set(a.x,0,a.z);op.shadow.position.set(a.x,.029,a.z)
   op.root.rotation.y=a.roll?Math.atan2(a.axis[0],a.axis[1]):a.angle
   const scale=isHero?1:a.boss?1.32:.92
   op.root.scale.set(scale,scale*(isHero?1:1-a.hit*.78),scale)
   if(!a.frozen)op.animate(t,{
     move:a.move,shoot:a.flash,alert:!!a.alert,hit:a.hit/(isHero?.4:.13),power:a.power,
     forward:moving?(dx*sin+dz*cos)/d:1,side:moving?(dx*cos-dz*sin)/d:0,
     reload:a.reload?1-a.reload/this.run.gun.load:0,roll:a.roll?1-a.roll/.38:0,
     heal:a.heal?1-a.heal/1.35:0,search:isHero&&this.run.search?this.run.search.elapsed/this.run.search.dur:0
   })
   op.flare.visible=a.flash>.22;op.flare.scale.set(.26*a.flash,.26*a.flash,.55*a.flash)
 }
 render(dt){
   this.t+=dt
   if(!this.run){
     const t=this.t
     this.home.update(t,this.profile.mode,this.reduceMotion.matches);this.star.root.rotation.y=this.angle
     this.star.animate(t,{greet:this.reduceMotion.matches?2:t-this.since})
     this.r.render(this.lobby,this.cam);return
   }
   const run=this.run,p=run.p,t=run.time
   this.lamp.position.set(p.x,3.25,p.z+.68)
   this.camera(dt);this.island.update(t)
   if(this.station){
     const {fraction,activated,kind}=run.operation
     this.station.update(t,fraction,!activated||(kind==='defend'&&fraction<1),p)
   }
   this.heading=this.trail.update(run)
   this.updateActor(p,t,true)
   this.circle.position.set(p.x,.049,p.z)
   this.aura.visible=!!p.power&&!run.pulse;this.wave.visible=!!p.power
   if(p.power){
     const q=run.pulse||p
     this.aura.position.set(p.x,1,p.z);this.wave.position.set(q.x,.088,q.z)
     const age=run.ability.duration-p.power
     this.wave.scale.setScalar(run.pulse?Math.min(10,age*20):1+Math.sin(age*8)*.12)
     if(run.pulse&&age>.72)this.wave.visible=false
   }
   const d=run.drop
   // Both masks use drawing-buffer pixels. The terrain also tests depth so
   // nearby cover behind the hero is unaffected by the foreground cutout.
   const {width,height}=this.r.domElement
   const {x,y,z}=v.set(p.x,1,p.z).project(this.cam)
   const metre=(v.set(p.x+1,1,p.z).project(this.cam).x-x)*width/2
   const sight=this.island.sight
   sight.set((x+1)*width/2,(y+1)*height/2,metre,(z+1)/2)
   this.air.rig.visible=d?.eta>0
   if(this.air.rig.visible){
     this.air.rig.position.set(d.x,0,d.z)
     this.air.harness.position.y=d.eta*1.35
     this.air.harness.rotation.z=.11*Math.sin(t*3)*Math.min(1,d.eta)
     this.air.mask.set(sight.x,sight.y,metre)
   }
   for(const [b,obj] of this.caches)if(b.expired){this.dynamic.remove(obj.root);this.caches.delete(b)}
   this.aimer.position.set(p.x,0,p.z);this.aimer.rotation.y=p.angle;this.aimer.visible=!p.roll&&!p.heal&&!run.search
   for(const e of run.enemies)this.updateActor(e,t,false)
   for(const b of run.boxes){
     let obj=this.caches.get(b)
     if(dist(b,p)>24){if(obj)obj.root.visible=false;continue}
     if(!obj){obj=chest(b);this.caches.set(b,obj);this.dynamic.add(obj.root)}
     obj.root.visible=!b.drop||!b.open;obj.shine.visible=!b.open
     obj.lid.rotation.x=b.open?Math.min(1.92,obj.lid.rotation.x+dt*7):0
     obj.spark.rotation.y=t*3;obj.spark.position.y=1.38*obj.size+Math.sin(t*4+b.x)*.1
   }
   this.pads.forEach(({band})=>band.position.y=.1+t*1.24%1.62)
   this.tracers.forEach(o=>o.visible=false)
   run.shots.forEach((s,i)=>{
     let g=this.tracers[i]
     if(!g){
       g=new T.Group();this.dynamic.add(g);this.tracers.push(g)
       mesh(g,ball,0xff541a,0,0,0,.175,.175,.32,true)
       mesh(g,ball,0xfff5ac,0,0,.12,.11,.11,.27,true)
       mesh(g,ball,0xffdb3a,0,0,-.26,.08,.08,.62,true)
     }
     g.visible=true;g.position.set(s.x,.87,s.z);g.rotation.y=Math.atan2(s.dx,s.dz)
     g.children[0].visible=s.enemy;g.children[2].visible=!s.enemy
     g.scale.setScalar(s.boss?1.36:1)
   })
   for(const b of this.bits){
     const m=b.m;m.visible=(b.life-=dt)>0
     if(m.visible){b.dy-=dt*16;m.position.addScaledVector(v.set(b.dx,b.dy,b.dz),dt);m.rotation.x+=dt*9;m.rotation.z+=dt*5;m.scale.setScalar(b.life*.43)}
   }
   this.r.render(this.field,this.cam)
   this.paint(dt)
 }
 point(p,y=0){
   v.set(p.x,y,p.z).project(this.cam)
   return {x:(v.x+1)*this.w*.5,y:(1-v.y)*this.h*.5}
 }
 paint(dt){
   const c=this.ctx,w=this.w,h=this.h,r=this.run,p=r.p
   c.clearRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle';c.strokeStyle='#14283d';c.lineJoin='round'
   if(this.heading)this.paintNavigation()
   function label(x,y,text,color='#fff',size=15){
     c.font='1000 '+size+'px system-ui,sans-serif';c.lineWidth=4;c.fillStyle=color
     c.strokeText(text,x,y);c.fillText(text,x,y)
   }
   for(const e of r.enemies){
     if(e.dead||dist(e,p)>18)continue
     const {x,y}=this.point(e,e.boss?3.72:2.65),l=e.boss?78:39
     c.fillStyle='#1b3041';c.fillRect(x-l/2-2,y-2,l+4,8)
     c.fillStyle=e.boss?'#ffbf36':e.post?'#ff8736':'#ff5946';c.fillRect(x-l/2,y,l*e.health/e.max,4)
     if(e.frozen)label(x,y-14,'冻结','#82fcff',13)
     else if(e.alert&&e.fire<.48)label(x,y-14,'！','#ff503b',24)
     else if(e.boss)label(x,y-12,r.map.bossZone+'队长','#fff0a6',13)
   }
   for(const b of this.popups){
     const {x,y}=this.point(b,2.3+(.59-b.time)*2.8)
     c.globalAlpha=Math.min(1,b.time*5);label(x,y,b.text,'#fff4bb',18);b.time-=dt
   }
   this.popups=this.popups.filter(b=>b.time>0);c.globalAlpha=1
   if(r.drop&&!r.drop.open){
     const q=this.point(r.drop,2.42)
     if(r.drop.eta){
       const hero=this.point(p,1),radius=1.4*this.air.mask.z*w/this.r.domElement.width+12
       if(Math.abs(q.x-hero.x)<radius+52&&Math.abs(q.y-hero.y)<radius)
         q.y=hero.y+(q.y>hero.y?radius:-radius)
     }
     if(q.x>0&&q.y>0&&q.x<w&&q.y<h)label(q.x,q.y,r.drop.eta?'空投抵达 '+Math.ceil(r.drop.eta)+'s':'空投 '+Math.ceil(r.drop.ttl)+'s','#ffefbd',14)
   }
 }
 // Read control bounds only when the HUD changes. Leave both thumb arcs,
 // the search prompt and the player's silhouette clear in every orientation.
 navBounds(){
   const doc=this.overlay.ownerDocument
   const search=doc.getElementById('searchlabel')
   const key=[!!doc.getElementById('bar')?.hidden,search?.parentElement.hidden?null:search?.textContent,
     doc.getElementById('zone')?.textContent,doc.getElementById('toast')?.textContent].join()
   if(this.navLayout?.key!==key){
     const controls=doc.querySelectorAll('#ui > :not(#hurt,.fight,#actions),#ui .fight button,#actions > *,#toast.shown')
     const rects=Array.from(controls,el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height)
     this.navLayout={key,rects}
   }
   return this.navLayout.rects
 }
 paintNavigation(){
   const c=this.ctx,{w,h,heading}=this,{p,nav}=this.run
   const center=this.point(p,1),foot=this.point(p)
   // Project just one metre, since distant targets can be behind the camera.
   const k=1/Math.max(.01,Math.hypot(heading.x,heading.z))
   const q=this.point({x:p.x+heading.x*k,z:p.z+heading.z*k})
   const angle=Math.atan2(q.y-foot.y,q.x-foot.x)
   const size=clamp(Math.round(Math.min(w,h)/47),11,15)
   const rects=this.navBounds(),half=size+3
   c.save()
   c.font='900 '+size+'px system-ui,sans-serif'
   const meters=nav.meters+'m',mw=c.measureText(meters).width
   const name=nav.target.name||'标记点'
   const title=heading.turn?'前方'+heading.turn+' · '+name:name
   for(const text of heading.turn?[title,heading.turn,'']:[title,'']){
     const len=text?c.measureText(text).width+7:0,width=len+mw+half*2+12
     const pos=navAnchor(w,h,angle,center,rects,width/2+12,half+12)
     if(!pos)continue
     c.translate(pos.x-width/2,pos.y)
     c.beginPath();c.roundRect(0,-half,width,half*2,half)
     c.fillStyle='#0c253cef';c.fill()
     c.strokeStyle=nav.color;c.lineWidth=1.5;c.stroke()
     c.textAlign='left';c.fillStyle='#fff'
     c.fillText(text,half*2+2,0)
     c.fillStyle=nav.color;c.fillText(meters,half*2+2+len,0)
     c.translate(half+1,0);c.rotate(angle);c.scale(size/13,size/13)
     c.beginPath();c.moveTo(10,0);c.lineTo(-7,7);c.lineTo(-4,0);c.lineTo(-7,-7);c.closePath();c.fill()
     break
   }
   c.restore()
 }
}
