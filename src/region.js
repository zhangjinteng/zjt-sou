// The first two posts face the interior. Additional sentries cover the flanks.
// Reserve them before building so scenery and enemy spawns always agree.
function withPosts({x,z,name,label},occupied){
 const sx=x<0?1:-1,sz=z<0?1:-1,posts=[]
 for(const [u,v] of [[7,0],[0,7],[-4,4],[4,-4],[5,5],[8,-3],[-3,8],[-4,-4],[-6,0],[0,-6]]){
   const a=x+u*sx,b=z+v*sz
   if(Math.max(Math.abs(a),Math.abs(b))>30||occupied.some(([i,j])=>Math.hypot(i-a,j-b)<=3))continue
   posts.push([a,b])
   occupied.push([a,b])
   if(posts.length===4)break
 }
 return {x,z,name,label,posts}
}

export function region(spec){
 const {spawn,first,boss,patrol}=spec
 const occupied=[boss,patrol]
 const exits=spec.exits.map(exit=>withPosts(exit,occupied))
 const reserved=occupied.map(([x,z])=>[x,z,1.2])
 for(const {x,z} of exits)reserved.push([x,z,2.6])
 for(let i=0;i<=4;i++){
   reserved.push([spawn[0]+(first[0]-spawn[0])*i/4,spawn[1]+(first[1]-spawn[1])*i/4,1.25])
 }

 function build(kit){
   let spacing=0
   function prop(x,z,w,d,turn,draw){
     if(Math.abs(x)<32&&Math.abs(z)<32){
       const [a,b]=turn%2?[d/2,w/2]:[w/2,d/2]
       if(reserved.some(([u,v,r])=>Math.abs(u-x)<a+r&&Math.abs(v-z)<b+r))return false
       if(kit.blocks.some(p=>Math.abs(p.x-x)<a+p.w/2+spacing&&Math.abs(p.z-z)<b+p.d/2+spacing))return false
     }
     kit.prop(x,z,w,d,turn,draw)
     return true
   }
   // Scatter only secondary cover. Leave a walkable gap around each piece.
   function scatter(count,place,allowed=()=>true){
     spacing=2.3
     for(let i=0,n=0;i<count&&n<count*50;n++){
       const x=Math.round(kit.random()*58)-29,z=Math.round(kit.random()*58)-29
       if(allowed(x,z)&&place(x,z,i))i++
     }
     spacing=0
   }
   spec.build({...kit,prop,scatter})
 }
 return {...spec,exits,build}
}
