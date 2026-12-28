// Player navigation uses Raid's static metre grid, never the mutable AI field.
const grids=new WeakMap()
const radius=.52,steering=.59
const steps=[-64,1,64,-1,-65,-63,63,65]
const valid=p=>Number.isFinite(p?.x)&&Number.isFinite(p?.z)
const edge=32-radius-.01 // Leave 1 cm for movement rounding at the boundary.
const clamp=v=>Math.max(-edge,Math.min(edge,v))
const coordinate=i=>Math.max(-31.4,Math.min(31.4,i-31.5))
const centre=i=>({x:coordinate(i%64),z:coordinate(Math.floor(i/64))})
const distance2=(a,b)=>(a.x-b.x)**2+(a.z-b.z)**2

// Separating axes of a segment and an expanded block: X, Z, segment normal.
// Unlike sampling, this catches even a short clip through a cover corner.
function clearLine(run,a,b,r=radius){
 const dx=(b.x-a.x)/2,dz=(b.z-a.z)/2
 const x=a.x+dx,z=a.z+dz,ax=Math.abs(dx),az=Math.abs(dz)
 for(const block of run.blocks){
   const w=block.w/2+r,d=block.d/2+r,u=x-block.x,v=z-block.z
   if(Math.abs(u)>=w+ax||Math.abs(v)>=d+az)continue
   if(Math.abs(u*dz-v*dx)<=w*az+d*ax)return false
 }
 return true
}

// The ordinary centres at ±31.5 are outside the playable bounds. Inset
// just that ring so narrow paths behind perimeter cover remain connected.
function gridFor(run){
 if(grids.has(run.walk))return grids.get(run.walk)
 const walk=run.walk.slice()
 for(let i=0;i<64;i++)for(const cell of [i,i+4032,i*64,i*64+63]){
   const {x,z}=centre(cell)
   walk[cell]=+run.clear(x,z,steering)
 }
 const grid={walk,root:-1,parent:new Int16Array(walk.length),queue:new Int16Array(walk.length)}
 grids.set(run.walk,grid)
 return grid
}

function tree(grid,root){
 const {walk,parent,queue}=grid
 if(grid.root===root)return parent
 grid.root=root
 parent.fill(-1);parent[root]=root;queue[0]=root
 let count=1
 for(let i=0;i<count;i++){
   const cell=queue[i]
   for(const step of steps){
     const next=cell+step
     if(!walk[next]||parent[next]!==-1)continue
     const dx=next%64-cell%64
     if(Math.abs(dx)>1)continue
     // Only cross a diagonal whose two orthogonal neighbours are clear.
     if(dx&&step!==dx&&(!walk[cell+dx]||!walk[next-dx]))continue
     parent[next]=cell
     queue[count++]=next
   }
 }
 return parent
}

// A player next to cover can occupy a cell whose centre is blocked. Join
// the grid on the player's side of the wall. Project blocked clicks to it.
function anchor(run,walk,p,parent){
 const free=run.clear(p.x,p.z,radius)
 const cell=Math.floor(p.x+32)+Math.floor(p.z+32)*64
 const usable=i=>walk[i]&&(!parent||parent[i]>=0)
 if(usable(cell)&&(!free||clearLine(run,p,centre(cell))))return {cell,exact:free}
 let nearest=-1,best=Infinity,visible=-1,near=Infinity
 for(let i=0;i<walk.length;i++){
   if(!usable(i))continue
   const point=centre(i),d=distance2(p,point)
   if(d<best){best=d;nearest=i}
   if(free&&d<near&&clearLine(run,p,point)){near=d;visible=i}
 }
 return visible>=0?{cell:visible,exact:true}:{cell:nearest,exact:false}
}

export function routeTo(run,target){
 if(!valid(run?.p)||!valid(target)||!run.walk)return []
 const start={x:run.p.x,z:run.p.z},goal={x:clamp(target.x),z:clamp(target.z)}
 if(!run.clear(start.x,start.z,radius))return []
 if(!distance2(start,goal))return [start]
 if(run.clear(goal.x,goal.z,radius)&&clearLine(run,start,goal,steering))return [start,goal]
 const grid=gridFor(run),root=anchor(run,grid.walk,start)
 if(!root.exact)return []
 const parent=tree(grid,root.cell),end=anchor(run,grid.walk,goal,parent)
 const reverse=end.exact?[goal]:[]
 for(let i=end.cell;;i=parent[i]){
   reverse.push(centre(i))
   if(i===root.cell)break
 }
 // Skip as many cells as possible while retaining a small steering margin.
 const route=[start]
 for(let next=reverse.length-1;next>=0;){
   const from=route.at(-1)
   let i=0
   while(i<next&&!clearLine(run,from,reverse[i],steering))i++
   if(distance2(from,reverse[i]))route.push(reverse[i])
   next=i-1
 }
 return route
}

export function pinAt(run,x,z){
 const click={x,z}
 if(!valid(run?.p)||!valid(click))return null
 function closest(points){
   let hit=null,range=2.8**2
   for(const p of points){
     if(!valid(p)||p.dead||p.open||p.expired)continue
     const d=distance2(p,click)
     if(d<=range){hit=p;range=d}
   }
   return hit
 }
 const poi=closest(run.exits)||closest([run.operation?.site])||
   closest(run.enemies.filter(e=>e.boss))||closest([run.drop])||closest(run.boxes)
 const end=routeTo(run,poi||click).at(-1)
 if(!end)return null
 const name=poi?.name||(!poi?'标记点':poi.air?'空投':poi.drop?'战利品':
   poi.boss?'队长':poi.rare?'高级补给':'补给箱')
 return {...end,name}
}
