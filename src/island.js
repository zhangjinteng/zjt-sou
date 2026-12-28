import * as T from 'three';

// All scenery uses the same XZ metres as the simulation. Everything with a
// solid footprint goes through prop(), including rotations of long cover.
const PI=Math.PI, tau=2*PI;
const cream=0xffedc8, white=0xfffbec, navy=0x344862, steel=0x657d92;
const rubber=0x263547, wood=0xb16c40, pine=0xdfa35d, shadow=0x614033;
const yellow=0xffb32c, red=0xe85740, blue=0x338bb3, teal=0x169d8c;
const tan=0xd5ac72, sage=0x63875d;

function randomSource(s){
  return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
}

// Paint markings and ambient contact shadows directly into the island.
// Even a distant orthographic view has no coplanar decals or depth shimmer.
function paintGround(random,paint=paintPort){
  const scale=20, n=70*scale, image=new Uint8Array(n*n*4);
  const clamp=a=>Math.min(n,Math.max(0,Math.round((a+35)*scale)));
  function pixel(k,r,g,b,a){
    image[k]+=a*(r-image[k]);image[k+1]+=a*(g-image[k+1]);image[k+2]+=a*(b-image[k+2]);
    image[k+3]=255;
  }
  function rect(x,z,w,d,c,a=1){
    const l=clamp(x-w/2),r=clamp(x+w/2),t=clamp(z-d/2),b=clamp(z+d/2);
    const red=c>>16,g=c>>8&255,blue=c&255;
    for(let j=t;j<b;j++)for(let i=l;i<r;i++)pixel((i+n*j)*4,red,g,blue,a);
  }
  function disc(x,z,r,c,a=1){
    for(let j=clamp(z-r);j<clamp(z+r);j++){
      const dz=(j+.5)/scale-35-z;
      const w=Math.sqrt(Math.max(0,r*r-dz*dz));
      rect(x,(j+.5)/scale-35,2*w,1/scale,c,a);
    }
  }
  function line(x1,z1,x2,z2,w,c,a){
    const len=Math.ceil(Math.hypot(x2-x1,z2-z1)*scale);
    for(let j=0;j<=len;j++)rect(x1+(x2-x1)*j/len,z1+(z2-z1)*j/len,w,w,c,a);
  }
  function shade(x,z,w,d){
    const spread=.64;
    for(let j=clamp(z-d/2-spread);j<clamp(z+d/2+spread);j++){
      const dz=Math.max(0,Math.abs((j+.5)/scale-35-z)-d*.43);
      for(let i=clamp(x-w/2-spread);i<clamp(x+w/2+spread);i++){
        const dx=Math.max(0,Math.abs((i+.5)/scale-35-x)-w*.43);
        const falloff=Math.max(0,1-Math.sqrt(dx*dx+dz*dz)/spread);
        pixel((i+n*j)*4,29,39,42,.53*falloff*falloff);
      }
    }
  }
  paint({rect,disc,line,random});
  // Speckled aggregate keeps large areas readable without more geometry.
  for(let i=0;i<25000;i++){
    const x=random()*70-35,z=random()*70-35;
    rect(x,z,.05+random()*.25,.05+random()*.10,random()<.5?0x273d42:0xfffee2,.05+.13*random());
  }
  for(let i=0;i<image.length;i+=4){
    const grain=random()*11-5.5;
    for(let j=0;j<3;j++)image[i+j]=Math.min(255,Math.max(0,image[i+j]+grain));
  }
  const map=new T.DataTexture(image,n,n);
  map.colorSpace=T.SRGBColorSpace;map.flipY=true;
  map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;map.anisotropy=4;map.needsUpdate=true;
  return {map,shade};
}

function paintPort({rect,disc,line,random}){
  // Sand, grass verge and irregular meadow patches.
  rect(0,0,70,70,0xf5d18a);
  rect(0,0,65,65,0xa8c864);
  for(let j=0;j<1050;j++){
    const r=.3+random()*1.7;
    disc((random()-.5)*63,(random()-.5)*63,r,random()<.5?0x5aaa56:0xd6db6e,.18+random()*.19);
  }
  for(let i=0;i<400;i++){
    const s=random()<.5?-1:1, m=s*(32+random()),u=(random()-.5)*65;
    const r=.3+random()*1.38;
    if(i%2)disc(m,u,r,0xf4ce82,.44);else disc(u,m,r,0xf4ce82,.44);
  }
  // Harbour paving, expansion joints and painted parking bays.
  function concrete(x,z,w,d,color){
    rect(x,z,w+.5,d+.5,0x898578);
    rect(x,z,w,d,color);
    for(let i=-w/2+3;i<w/2;i+=3)rect(x+i,z,.05,d,navy,.36);
    for(let j=-d/2+3;j<d/2;j+=3)rect(x,z+j,w,.05,navy,.36);
    for(let i=-w/2+1.5;i<w/2;i+=3)for(let j=-d/2+1.5;j<d/2;j+=3)
      rect(x+i,z+j,2.9,2.9,random()<.5?white:navy,random()*.065);
  }
  concrete(19.5,-18,24,27,0xb1b8b5);
  concrete(17.5,15,21,21,0xc5c1ad);
  concrete(0,-21,14,17,0xa2aaa4);
  for(const side of [-1,1]){
    rect(19.5,-18+side*12.9,23,.13,cream);
    rect(19.5+side*11.4,-18,.13,26,cream);
  }
  for(const x of [11,17,23,29]){
    rect(x,-15,.13,8.5,white,.94);
    rect(x,-25,.13,6.7,white,.94);
  }
  for(const z of [10.2,13.8,17.4,21]){
    rect(10,z,5.7,.14,white);
    rect(10,z,4.5,.06,navy,.37);
  }
  for(let i=0;i<10;i++){
    line(8.3+i*.54,-4.9,8.75+i*.54,-5.6,.21,yellow);
    line(22+i*.54,22.7,22.45+i*.54,23.4,.21,yellow);
  }
  // Sun-bleached footpaths wind across the west side of the island.
  for(const [x1,z1,x2,z2] of [[-18,-2,-18,-14],[-18,-14,-26,-26],[-18,-14,-4,-18],
    [-15,2,-18,15],[-18,15,-27,26],[-18,15,-2,24],[-1,20,10,14],[2,26,24,27]]){
    for(let i=0;i<48;i++){
      const k=i/47;
      disc(x1+(x2-x1)*k+random()*.6,z1+(z2-z1)*k+random()*.5,1.25+random()*.7,0xddba78,.32);
    }
  }
  // Two spine roads, aged wheel marks, chevrons and junction.
  const asphalt=0x71818b;
  for(const swap of [true,false]){
    const stripe=(x,z,w,d,c,a)=>swap?rect(z,x,d,w,c,a):rect(x,z,w,d,c,a);
    stripe(0,0,6.2,64,0xd4b67b);
    stripe(0,0,5.75,64,0x445f6d);
    stripe(0,0,5.45,64,asphalt);
    for(const sign of [-1,1]){
      stripe(2.49*sign,0,.11,64,cream,.93);
      for(const dx of [.67,1.91])stripe(dx*sign,0,.33,64,navy,.11);
      for(let i=0;i<32;i++)stripe(2.78*sign,i*2-31,.27,.93,cream,.56);
      for(let j=6.5;j<32;j+=2.5)stripe(0,j*sign,.13,1.45,0xffde6c);
    }
  }
  rect(0,0,6.2,6.2,asphalt);
  for(let i=-3;i<=3;i++){
    for(const s of [-1,1]){
      rect(i*.66,4.2*s,.33,1.52,0xfff5d1,.94);
      rect(s*3.65,i*.66,.87,.26,0xfff5d1,.86);
    }
  }
  for(const z of [10,21,-11])for(const x of [-1.2,1.2]){
    const dir=Math.sign(x);
    rect(x,z,.21,1.25,cream,.82);
    for(const s of [-1,1])line(x,z-dir*.62,x+s*.44,z-dir*.1,.18,cream,.79);
  }
  disc(0,-19,4.5,0xe1dfc4);
  disc(0,-19,4.34,0x6e8289);
  disc(0,-19,3.7,yellow);
  disc(0,-19,3.5,0x6e8289);
  for(const s of [-1,1])rect(s*1.05,-19,.48,3.64,white,.92);
  rect(0,-19,2.1,.5,white,.92);
}

// Keep opaque geometry in short, independently culled batches. The little
// models are built locally with +Z as the front and placed in quarter-turns.
function detailKit(scene,ground){
  const blocks=[],chunks=new Map(), palette=new Map(),templates=new Map();
  const material=new T.MeshLambertMaterial({vertexColors:true});
  // Fade only foreground cover directly over the player. Dithering keeps the
  // opaque terrain batches, depth tests and shadows intact, even under a roof.
  const sight=new T.Vector4(0,0,1,-1);
  material.onBeforeCompile=shader=>{
    shader.uniforms.sight={value:sight};
    shader.fragmentShader='uniform vec4 sight;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
      #include <clipping_planes_fragment>
      if (gl_FragCoord.z < sight.w) {
        vec2 delta = (gl_FragCoord.xy - sight.xy) / sight.z;
        float radius2 = dot(delta, delta);
        if (radius2 < 2.25) {
          float grain = fract(52.982 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711,.005837))));
          if (grain > smoothstep(0.42, 2.25, radius2)) discard;
        }
      }
    `);
  };
  let ox=0,oz=0,angle=0,cs=1,sn=0;
  const matrix=new T.Matrix4(),normal=new T.Matrix3(),point=new T.Vector3(),q=new T.Quaternion();
  const euler=new T.Euler(),stretch=new T.Vector3();
  const sector=value=>Math.max(0,Math.min(5,Math.floor((value+36)/12)));
  function primitive(key,make){
    if(!templates.has(key))templates.set(key,make());
    return templates.get(key);
  }
  function add(source,x,y,z,w,h,d,color,yaw=0,pitch=0,roll=0){
    const wx=ox+x*cs+z*sn,wz=oz+z*cs-x*sn;
    const key=sector(wx)+6*sector(wz);
    if(!chunks.has(key))chunks.set(key,{p:[],c:[],n:[],i:[]});
    const batch=chunks.get(key),base=batch.p.length/3;
    if(!palette.has(color))palette.set(color,new T.Color(color));
    const shade=palette.get(color);
    q.setFromEuler(euler.set(pitch,yaw+angle,roll,'YXZ'));
    matrix.compose(point.set(wx,y,wz),q,stretch.set(w,h,d));
    normal.getNormalMatrix(matrix);
    const pos=source.attributes.position,ns=source.attributes.normal;
    for(let j=0;j<pos.count;j++){
      point.fromBufferAttribute(pos,j).applyMatrix4(matrix);
      batch.p.push(point.x,point.y,point.z);
      const f=.87+Math.min(1,Math.max(0,point.y))* .13;
      batch.c.push(shade.r*f,shade.g*f,shade.b*f);
      point.fromBufferAttribute(ns,j).applyNormalMatrix(normal);
      batch.n.push(point.x,point.y,point.z);
    }
    if(source.index)for(const index of source.index.array)batch.i.push(base+index);
    else for(let j=0;j<pos.count;j++)batch.i.push(base+j);
  }
  function box(x,y,z,w,h,d,c,a,b,r){
    add(primitive('box',()=>new T.BoxGeometry()),x,y,z,w,h,d,c,a,b,r);
  }
  function drum(x,y,z,r,h,c,top=1,b=0,t=0,segments=10){
    const geo=primitive('d'+top+'-'+segments,()=>new T.CylinderGeometry(top,1,1,segments));
    add(geo,x,y,z,r,h,r,c,0,b,t);
  }
  function puff(x,y,z,w,h,d,c,a=0,b=0,r=0){
    add(primitive('puff',()=>new T.DodecahedronGeometry(.5)),x,y,z,w,h,d,c,a,b,r);
  }
  function prop(x,z,w,d,turn,build){
    ox=x;oz=z;angle=turn*PI/2;cs=Math.cos(angle);sn=Math.sin(angle);
    const width=Math.abs(turn)%2?d:w,depth=Math.abs(turn)%2?w:d;
    if(Math.abs(x)<32&&Math.abs(z)<32){
      blocks.push({x,z,w:width,d:depth});
    }
    ground.shade(x,z,width,depth);
    build();
    ox=oz=angle=sn=0;cs=1;
  }
  function finish(){
    let n=0;
    for(const batch of chunks.values()){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(batch.p,3));
      geo.setAttribute('normal',new T.Float32BufferAttribute(batch.n,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(batch.c,3));
      geo.setIndex(batch.i);geo.computeBoundingSphere();
      const item=new T.Mesh(geo,material);
      item.castShadow=item.receiveShadow=true;
      item.name='Terrain · '+(++n);scene.add(item);
    }
    chunks.clear();
    for(const geo of templates.values())geo.dispose();
  }
  return {box,drum,puff,prop,blocks,finish,sight};
}

function addGround(scene,ground){
  const land=new T.Mesh(new T.PlaneGeometry(70,70),new T.MeshLambertMaterial({map:ground.map}));
  land.rotation.x=-PI/2;
  land.name='Painted terrain';
  land.receiveShadow=true;
  scene.add(land);
}

function waves(scene){
  const time={value:0};
  const sea=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShaderMaterial({
    uniforms:{time},
    vertexShader:`
      varying vec2 surf;
      void main(){
        surf=position.xy;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 surf;
      uniform float time;
      void main(){
        vec2 p=surf;
        float t=time*.8;
        vec2 q=abs(p)-vec2(35.);
        float beach=length(max(q,0.))+min(max(q.x,q.y),0.);
        float ripple=.22*sin(1.2*p.x+sin(p.y*2.)+t)+.16*sin(1.5*p.y-.82*t);
        float edge=beach+ripple;
        vec3 color=mix(vec3(.175,.794,.71),vec3(.027,.44,.66),smoothstep(0.,6.,edge));
        color=mix(color,vec3(.013,.255,.508),smoothstep(5.,14.,edge));
        float foam=smoothstep(.67,.73,edge+.3*sin(t));
        color=mix(vec3(.91,.995,.99),color,foam);
        float crest=sin(4.3*p.y+sin(1.3*p.x+sin(p.y*2.+t))+t*1.4);
        float glint=smoothstep(.983,.999,crest)*smoothstep(.7,.95,sin(1.87*p.x+p.y*.73-t*.67));
        color+=vec3(.56,.42,.35)*glint+.025*crest+.025*sin(edge*3.+t);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }));
  sea.name='Shore · waves';sea.rotation.x=-PI/2;sea.position.y=-.18;scene.add(sea);
  return t=>{time.value=t};
}

export function makeIsland(scene,map){
  const random=randomSource(37715);
  const ground=paintGround(random,map?.paint);
  addGround(scene,ground);
  const kit=detailKit(scene,ground),moving=[];
  const build=map?.build??buildPort;
  build({...kit,scene,moving,random});
  kit.finish();
  return {blocks:kit.blocks,sight:kit.sight,terrain:ground.map.image,update(t){
    for(const animate of moving)animate(t);
  }};
}

function buildPort({box,drum,puff,prop,blocks,scene,moving,random}){
  moving.push(waves(scene));
  const both=[-1,1];
  const pick=items=>items[Math.floor(random()*items.length)];
  const post=(x,z,h,c=wood)=>box(x,h/2,z,.16,h,.16,c);
  function fence(x,z,turn=0,n=4){
    const len=n*1.1;
    prop(x,z,len+.15,.27,turn,()=>{
      for(let i=0;i<n;i+=2){
        const segment=Math.min(2,n-i)*1.1;
        for(const h of [.4,.93])box(i*1.1+segment/2-len/2,h,0,segment,.2,.14,pine,0,0,i%4===0?.018:-.018);
      }
      for(let i=0;i<=n;i++){
        const px=i*1.1-len/2,h=1.18+.12*random();
        post(px,0,h);box(px,h,0,.178,.058,.178,cream);
        for(const y of [.4,.93])box(px,y,.086,.06,.06,.02,shadow);
      }
    });
  }
  function barricade(x,z,turn=0){
    prop(x,z,3,.78,turn,()=>{
      box(0,.21,0,3,.42,.78,0x9d9b90);
      box(0,.68,0,2.95,.67,.52,0xc8c7b4);
      box(0,1.02,0,2.96,.075,.53,cream);
      box(0,.75,0,2.97,.31,.54,navy);
      for(let i=-2;i<=2;i++)box(i*.55,.75,0,.27,.33,.552,yellow,0,0,-.43);
      for(const side of both){
        box(1.27*side,.14,0,.25,.28,.8,navy);
        box(1.31*side,1.10,0,.105,.101,.11,red);
      }
    });
  }
  function sandbags(x,z,turn=0,n=3){
    prop(x,z,n*1.04,.76,turn,()=>{
      for(let row=0;row<3;row++){
        const count=n+(row%2);
        for(let i=0;i<count;i++){
          const width=n*1.04/count;
          puff((i-(count-1)/2)*width,.196+row*.32,.04*random(),width*1.31,.533,.82,
            pick([0xdab583,0xe4c595,0xcfa879]),random()*.18);
        }
      }
    });
  }
  function drumSet(x,z,turn=0){
    prop(x,z,1.92,1.53,turn,()=>{
      for(const [u,v,c] of [[-.46,-.32,red],[.46,-.32,blue],[.06,.31,yellow]]){
        drum(u,.525,v,.448,1.04,c);
        for(const h of [.04,.31,.78,1.04])drum(u,h,v,.465,.047,navy);
        drum(u,1.06,v,.402,.026,c);
        drum(u+.18,1.087,v-.135,.066,.026,rubber);
        drum(u,.545,v,.451,.19,cream);
      }
    });
  }
  function stackedLogs(x,z,turn=0){
    prop(x,z,3.2,1.24,turn,()=>{
      for(const [h,v] of [[.33,-.31],[.33,.31],[.86,0]]){
        drum(0,h,v,.32,3.11,wood,1,0,PI/2);
        drum(0,h,v,.254,3.135,pine,1,0,PI/2);
        for(const side of both)drum(side,h,v,.34,.17,shadow,1,0,PI/2);
      }
    });
  }
  function stone(x,z,w=2,d=1.9){
    prop(x,z,w,d,0,()=>{
      const h=Math.min(w,d);
      puff(-w*.115,h*.29,0,w*1.1,h*1.05,d*1.13,0x819698,0,.22,.1);
      puff(w*.29,h*.205,d*.13,w*.62,h*.69,d*.75,0xaeb8ac,.42);
      puff(-w*.19,h*.575,-d*.11,w*.73,h*.42,d*.71,0xabb7ad,.14,0,.08);
    });
  }
  function tree(x,z,s=1){
    prop(x,z,1.45*s,1.42*s,0,()=>{
      drum(0,.72*s,0,.29*s,1.47*s,wood,.68,0,0,7);
      for(let j=0;j<4;j++){
        const a=j*PI/2+.24;
        box(Math.sin(a)*.21*s,.19*s,Math.cos(a)*.21*s,.155*s,.31*s,.56*s,wood,a,.45);
      }
      puff(0,1.68*s,0,2.74*s,1.94*s,2.48*s,0x499c54,.72,.23);
      puff(-.37*s,2.08*s,-.18*s,2.11*s,1.88*s,2.14*s,0x76bd48,.17,.38,-.3);
      puff(.6*s,2.01*s,.31*s,1.65*s,1.46*s,1.78*s,0x9dce4b,1.57);
      puff(0,2.57*s,-.02*s,1.69*s,1.34*s,1.64*s,0x98cc52,1.59,1.2);
      for(let j=0;j<5;j++){
        const a=j*2.376;
        puff(Math.cos(a)*1.06*s,(1.83+(j%3)*.13)*s,Math.sin(a)*1.05*s,.28,.31,.28,yellow);
      }
    });
  }
  function palm(x,z,s=1){
    prop(x,z,1.18*s,1.18*s,0,()=>{
      for(let i=0;i<6;i++)drum(.052*i*s,(.2+i*.36)*s,0,(.256-i*.018)*s,.43*s,
        i%2?wood:0xc28747,.71,0,-.14,7);
      const y=2.25*s;
      for(let i=0;i<9;i++){
        const a=i*2.4, size=(i<5?1:.72)*s, delta=i<5?0:.23*s;
        const c=pick([0x3d9f58,0x51aa46,0x7dc345,0x88cb45]);
        // Each frond has a folded midrib, an arched shoulder and a tapered tip.
        for(const [len,h,w,d,pitch] of [[.45,.17,.48,.97,-.41],[1.19,.24,.69,.71,.34],[1.69,-.13,.39,.65,.95]]){
          box(.29*s+Math.sin(a)*len*size,y+h*size+delta,Math.cos(a)*len*size,w*size,.098*size,d*size,c,a,pitch,.12);
        }
      }
      for(let j=0;j<3;j++)puff(.29*s+Math.sin(j*2.1)*.2*s,y-.12*s,.21*Math.cos(j*2.1)*s,.37*s,.39*s,.37*s,wood);
    });
  }

  function container(x,z,turn,c){
    prop(x,z,5.5,2.32,turn,()=>{
      box(0,1.02,0,5.39,2.04,2.22,c);
      for(const s of both){
        for(const h of [.095,1.975])box(0,h,1.098*s,5.5,.155,.12,rubber);
        for(const e of both){
          box(e*2.65,1,1.08*s,.18,2.07,.157,navy);
          box(e*2.65,2.05,1.08*s,.19,.065,.17,cream);
          box(e*2.708,1,.504*s,.085,1.79,.055,white);
          box(e*2.725,1,.551*s,.077,.12,.39,steel);
        }
        box(0,1,s*1.126,1.64,.45,.082,cream);
        for(let i=0;i<3;i++)box((i-1)*.4,1,s*1.17,.19,.35,.039,c,0,0,-.35);
      }
      for(let i=-6;i<=6;i++){
        box(i*.401,2.053,0,.149,.056,2.10,c);
        if(Math.abs(i)>2)box(i*.401,1,0,.134,1.79,2.282,c);
      }
      for(const s of both)box(2.44*s,2.074,0,.086,.054,2.14,navy);
      // Roof registration stencil and inspection sticker.
      box(-1.72,2.093,-.626,.83,.027,.54,white);
      for(let i=0;i<5;i++)box(-2+i*.131,2.111,-.645,i%2?.065:.032,.016,.307,navy);
      for(let i=0;i<3;i++)box(1.37+i*.31,2.092,.62,.16,.03,.63,cream,-.42);
    });
  }
  function truck(x,z,turn,c){
    prop(x,z,2.33,4.41,turn,()=>{
      box(0,.57,0,1.9,.47,4.35,navy);
      for(const s of both)for(const e of both){
        const u=s*.966,v=e*1.38;
        drum(u,.49,v,.496,.451,rubber,1,0,PI/2,12);
        drum(s*1.18,.49,v,.28,.068,steel,1,0,PI/2,10);
        box(u,.949,v,.5,.152,1.24,c);
      }
      box(0,.98,0,1.98,.51,4.19,c);
      box(0,1.395,.34,1.972,.902,1.53,c);
      box(0,1.67,.365,1.99,.555,1.56,navy);
      box(0,1.68,1.152,1.752,.395,.04,0x5d9caa,0,-.09);
      box(0,2.025,.335,2.08,.169,1.742,c);
      box(0,2.13,.291,.95,.061,.323,cream);
      box(0,1.24,1.636,1.92,.157,.948,c);
      box(0,1,2.112,.965,.25,.092,navy);
      box(0,.53,2.147,2.22,.221,.181,steel);
      box(0,1.25,-1.265,1.879,.12,1.552,navy);
      for(const s of both){
        for(const i of [-.4,1.08])box(.971*s,1.638,i,.09,.709,.107,c);
        box(1.13*s,1.645,.863,.331,.183,.122,navy);
        box(.717*s,1.06,2.109,.347,.185,.144,cream);
        box(.897*s,1.392,-1.258,.154,.386,1.715,c);
        box(.688*s,.862,-2.093,.212,.12,.082,red);
        box(.329*s,2.19,.295,.222,.135,.224,red);
      }
      box(0,1.42,-2.043,1.868,.319,.124,c);
      drum(0,1.468,-1.256,.561,.314,rubber,1,0,0,12);
      drum(0,1.633,-1.256,.33,.044,steel);
    });
  }
  function tent(x,z,turn,c){
    prop(x,z,4.74,3.65,turn,()=>{
      box(0,.65,0,4.56,1.32,3.54,0x516340);
      for(const side of both){
        box(side*1.192,1.906,0,2.797,.174,3.93,c,0,0,-side*.498);
        for(const k of both){
          box(side*1.192,1.988,k*1.29,2.793,.093,.115,cream,0,0,-side*.498);
          post(side*2.307,k*1.788,1.37,wood);
          box(side*1.318,.652,k*1.815,1.956,1.24,.093,c);
        }
        box(0,.691,side*1.816,1.46,1.373,.121,rubber);
        box(0,1.345,side*1.811,1.731,.125,.155,tan);
        // Layered canvas gable.
        for(let j=0;j<5;j++)box(0,1.38+j*.24,side*1.803,4.492-.866*j,.254,.082,c);
        box(2.301*side,.75,0,.068,.446,1.08,navy);
        box(2.35*side,.75,0,.04,.353,.062,cream);
      }
      box(0,2.594,0,.149,.128,3.973,shadow);
    });
  }

  // Small accessories spin independently without rebuilding the static batches.
  function rotor(x,y,z){
    const pivot=new T.Group();
    pivot.position.set(x,y,z);
    scene.add(pivot);
    function add(geo,u,v,w,c){
      const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({color:c}));
      mesh.position.set(u,v,w);pivot.add(mesh);
      return mesh;
    }
    return {pivot,add};
  }
  function lighthouse(x,z){
    prop(x,z,3.05,3.05,0,()=>{
      drum(0,.18,0,1.74,.36,navy,.95,0,0,12);
      drum(0,.696,0,1.402,.784,cream,.897,0,0,16);
      drum(0,1.45,0,1.27,.73,red,.899,0,0,16);
      drum(0,2.149,0,1.154,.71,cream,.881,0,0,16);
      drum(0,2.555,0,1.375,.178,navy,1,0,0,16);
      drum(0,2.68,0,1.262,.104,white,1,0,0,16);
      drum(0,3.122,0,.677,.823,0xffd96a,1,0,0,12);
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        box(.649*Math.cos(a),3.119,.649*Math.sin(a),.067,.924,.067,navy);
        box(1.22*Math.cos(a),2.843,1.22*Math.sin(a),.053,.49,.053,cream);
        box(1.14*Math.cos(a+PI/8),3.037,1.14*Math.sin(a+PI/8),.956,.065,.068,cream,PI/2-a-PI/8);
      }
      drum(0,3.55,0,.938,.127,shadow,1,0,0,12);
      drum(0,3.862,0,.938,.53,red,.12,0,0,12);
      box(0,4.264,0,.07,.49,.07,navy);
      box(0,1.053,1.29,.745,1.436,.168,navy);
      box(0,.968,1.396,.559,1.195,.09,blue);
      box(.176,.916,1.452,.069,.084,.052,yellow);
      for(const s of both){
        box(s*1.208,1.622,0,.109,.455,.382,navy);
        box(s*1.271,1.621,0,.029,.285,.235,0x7bd7df);
      }
    });
    const {pivot,add}=rotor(x,4.358,z);
    add(new T.BoxGeometry(.68,.233,.069),.347,0,0,red);
    moving.push(t=>pivot.rotation.y=.43*Math.sin(2.4*t));
  }
  function radar(x,z){
    prop(x,z,3.19,2.95,0,()=>{
      box(0,.22,0,3.22,.44,2.99,steel);
      box(0,.89,0,2.953,1.147,2.702,navy);
      for(const s of both){
        box(0,1.008,s*1.348,1.729,.769,.045,0x335f69);
        for(let i=0;i<5;i++)box(0,.729+i*.14,s*1.39,1.525,.044,.104,rubber);
        box(s*1.189,.959,0,.291,1.219,2.801,cream);
      }
      box(0,1.592,0,3.236,.221,3.036,white);
      drum(0,1.859,0,1.142,.311,navy,.792,0,0,12);
      drum(0,2.296,0,.375,.785,red,.854);
    });
    const {pivot,add}=rotor(x,2.782,z);
    const dish=new T.SphereGeometry(1.672,20,7,0,tau,PI*.716,PI*.284);
    dish.translate(0,1.672,0);
    const shell=add(dish,0,0,0,white);shell.rotation.x=.67;shell.material.side=T.DoubleSide;
    const arm=add(new T.CylinderGeometry(.042,.044,1.078,7),0,.421,.335,navy);
    arm.rotation.x=.67;
    add(new T.IcosahedronGeometry(.165,1),0,.85,.664,red);
    moving.push(t=>pivot.rotation.y=t*.675);
  }
  function workshop(x,z){
    prop(x,z,5.925,4.326,0,()=>{
      box(0,1.164,0,5.81,2.338,4.196,0xeec993);
      box(0,.246,0,5.922,.492,4.299,steel);
      box(0,2.45,0,6.208,.246,4.48,red);
      box(0,2.592,0,5.963,.064,4.233,0xd74e36);
      for(let i=-5;i<=5;i++)box(.533*i,2.626,0,.106,.062,4.186,0xf58854);
      box(-.623,1.095,2.137,3.806,2.161,.117,shadow);
      for(let i=0;i<8;i++)box(-.623,.168+i*.24,2.225,3.521,.224,.066,i<3?red:cream);
      box(2,1.077,2.149,1.042,2.14,.112,navy);
      box(2,1.489,2.22,.802,.787,.042,0x80ccdf);
      for(const s of both){
        box(2.88*s,1.46,0,.19,.821,3.07,navy);
        for(const q of [-1,0,1])box(2.984*s,1.469,q*.933,.04,.66,.807,0x92dce4);
        box(2.834*s,1.151,2.117,.166,2.28,.154,red);
      }
      box(-1.892,2.75,-.676,1.53,.296,1.653,white);
      drum(-1.892,2.938,-.676,.58,.077,navy,1,0,0,16);
      drum(-1.892,3.007,-.676,.123,.109,steel);
      for(let j=0;j<3;j++)box(-1.892,2.998,-.676,.109,.053,1.005,steel,j*PI/3);
      // Checkerboard rooftop and pit emblem.
      for(let i=0;i<4;i++)for(let j=0;j<2;j++)box(1+i*.421,2.683,j*.421-.199,.422,.058,.422,
          (i+j)%2?cream:navy);
    });
  }
  function gantry(x,z){
    prop(x,z,3.73,3.61,0,()=>{
      box(0,.223,0,3.781,.437,3.713,navy);
      for(const s of both)for(const q of both){
        box(1.452*s,.511,1.428*q,.645,.606,.671,rubber);
        box(1.329*s,1.68,1.32*q,.349,2.561,.398,yellow,0,.13*q,-.13*s);
      }
      box(0,2.647,0,3.468,.343,3.177,yellow);
      box(.632,3.198,.691,1.347,.916,1.208,navy);
      box(.649,3.259,.699,1.37,.581,1.254,0x4d9ea5);
      box(.609,3.731,.716,1.55,.18,1.42,yellow);
      box(-.44,3.189,-.896,1.885,.889,.923,steel);
      // Telescopic beam projects out over the water.
      for(const s of both)box(.737,3.949,.389*s,.417,.541,.15,navy);
      for(const s of both)box(3.589,4.142,.313*s,8.581,.387,.213,yellow,0,0,.089);
      for(let i=0;i<9;i++)box(i*.927,3.825+i*.082,0,.15,.282,.738,navy,0,0,.089);
      box(7.584,3.568,0,.052,1.615,.053,rubber);
      box(7.584,2.653,0,.376,.391,.342,yellow);
    });
  }
  function forklift(x,z){
    prop(x,z,2.137,3.24,0,()=>{
      box(0,.391,0,1.843,.612,2.67,navy);
      box(0,.813,-.375,1.884,.765,1.639,yellow);
      box(0,1.334,-.314,.961,.35,.843,navy);
      box(0,1.604,-.667,.896,.619,.246,rubber);
      for(const s of both){
        for(const end of both){
          drum(.9*s,.32,.964*end,.334,.404,rubber,1,0,PI/2);
          drum(1.104*s,.32,.964*end,.196,.053,yellow,1,0,PI/2);
          box(.793*s,1.534,.716*end,.133,1.499,.141,navy);
        }
        box(.518*s,1.04,1.242,.13,2.151,.138,steel);
        box(.518*s,.227,1.497,.149,.119,.621,steel);
      }
      box(0,2.31,0,1.928,.191,1.837,yellow);
      drum(0,2.505,0,.147,.219,red);
      box(0,1.288,1.247,1.243,.264,.178,navy);
    });
  }
  function checkpoint(x,z,turn){
    prop(x,z,2.976,2.535,turn,()=>{
      box(0,.854,0,2.881,1.741,2.498,white);
      box(0,.312,0,2.935,.473,2.545,teal);
      box(0,1.445,0,2.942,.765,2.539,navy);
      box(0,2.046,0,3.224,.434,2.862,teal);
      for(const s of both){
        box(s*1.478,1.448,0,.064,.592,2.064,0x6ac4cc);
        for(const offset of [-.625,.625])box(offset,1.45,s*1.276,1.087,.591,.066,0x6ac4cc);
        box(s*1.401,1.305,0,.155,1.21,2.551,navy);
      }
      // Broad roof chevron.
      for(const s of both)box(.394*s,2.284,.037,.394,.062,1.364,cream,-s*.636);
      drum(-1.271,2.38,-1.021,.213,.338,navy);
      drum(-1.271,2.673,-1.021,.127,.304,red);
    });
  }

  // Lighthouse headland, flanked by broken timber fences and orchards.
  lighthouse(-19,-19);
  fence(-15.8,-24,0,5); fence(-24,-15,1);
  palm(-30,-22,.96); tree(-30,-13); palm(-28,-6);
  tree(-19,-29,1.03); stone(-12,-29,2.7,1.7);
  palm(-7,-26,.89); tree(-13,-20,.88);
  stone(-28,-17,2.36,1.81); stone(-24,-8,2.8,2);
  stackedLogs(-19.2,-10); tree(-16,-7,.95);
  sandbags(-10,-12,1); fence(-13,-4); tree(-30,-29,.86);
  stone(-14,-13,2.47,1.74); drumSet(-21,-4.4);
  palm(-24,-30,.71); palm(-23,-21,.81);

  // Radar perimeter and service roads. The helipad is intentionally clear.
  radar(0,-26);
  sandbags(-5,-21,1,4); sandbags(5,-19,1,4);
  barricade(1.1,-13); drumSet(-4.7,-14.5);
  truck(5.3,-26,0,teal); tree(-5.2,-7.8,.83);
  checkpoint(-5,-3.9,0); barricade(-7,1.1,1);
  barricade(-1.3,-7.9); sandbags(4.6,-4.9);
  barricade(7.2,.84,1); truck(-19,.2,1,yellow);
  barricade(-26,-.75,1); barricade(24,-.82,1);
  drumSet(3.5,4.9); sandbags(-3.3,6.1);
  truck(-1.7,13,0,sage); barricade(1.9,17.55);
  barricade(-1.6,29.1);

  // Quayside container lanes with staggered openings for flanking.
  gantry(30,-17); forklift(18,-16);
  container(13,-28,0,red); container(21.8,-28,2,blue);
  drumSet(29,-28); container(27,-23,0,teal);
  container(10.5,-20.3,1,blue); container(18.2,-22.4,0,yellow);
  container(23.3,-15.5,3,red); drumSet(14.4,-13.5);
  container(19.4,-8.8,0,teal); container(28.8,-8,2,blue);
  truck(9.5,-8.7,0,red); sandbags(15,-4.5); barricade(22.85,-5.1);
  stone(30.2,-3.7,2.18,1.75);

  // Canvas camp and southwest woods.
  tent(-21.4,8.1,0,teal); tent(-12.4,10,0,sage);
  tent(-25,19,1,tan); tree(-29.5,5,.97); palm(-27,10,.88);
  stone(-30.1,14); tree(-30,23,.98); stackedLogs(-27,29);
  fence(-18,21.7); fence(-21,14.8,1,3); palm(-17,12.3,.91);
  tree(-13,4.4,1.09); tree(-7.5,8,.9); palm(-9.3,16.5,.95);
  sandbags(-14,17.3); drumSet(-19.9,27); tree(-14.1,29,.96);
  stone(-10.7,24,2.53,2.18); tree(-6,29,.99); palm(-4.9,17.8,.79);
  fence(-5.4,22,1,3); stackedLogs(-6.3,12.8,1);
  palm(-23.6,4,.79); tree(-8.9,4.75,.83);

  // Repair shop, parking apron and the east-bound escape route.
  workshop(18,9); truck(10.1,12,1,teal);
  truck(19,19,3,red); drumSet(23.7,8);
  container(27.9,7.6,1,yellow); palm(30.2,14,.89);
  barricade(25.7,12.9); barricade(26,22.4); drumSet(14.5,15.4);
  sandbags(9.7,20.5); sandbags(20.8,24.1);
  fence(13.6,26.7,0,5); tree(22.7,29); palm(30.3,26.3,.87);
  stone(28.7,30,2.3,1.55); palm(8,29.5); tree(4.8,24.4);
  stone(5,10,2.12,1.85); palm(9.3,5.1,.8);
  stone(17.3,3.7,2.44,1.51); palm(24.5,3.7,.85);
  tree(14.6,30,.86); drumSet(14.1,22.5); barricade(9,24);

  // Small dressing beneath knee height never interferes with movement.
  for(let i=0;i<570;i++){
    const x=random()*63-31.5,z=random()*63-31.5;
    if(Math.abs(x)<3.1||Math.abs(z)<3.1||(x>-7.5&&z< -12)||(x>7&&z<26&&z> -12))continue;
    if(blocks.some(b=>Math.abs(x-b.x)<b.w/2+.1&&Math.abs(z-b.z)<b.d/2+.1))continue;
    if(i%6===0){
      puff(x,.035,z,.33,.2,.32,0xaaa998,.87);
      puff(x+.19,.026,z+.13,.22,.12,.174,0x9d9f84);
    }else{
      const s=.6+random()*.61;
      for(let j=-1;j<=1;j++)box(x+j*.122*s,.108*s,z+.042*j,.098*s,.26*s,.068*s,
        pick([0x508f40,0x6aaf47,0x94bc44]),-.24,.37,-.59*j);
      if(i%4===0){
        const c=pick([white,0xff8261,yellow]);
        for(const f of both)puff(x+.124*f,.239*s,z+.039*f,.169,.159,.16,c);
      }
    }
  }
  for(const [x,z] of [[-5.6,-2.3],[-4.7,-2.3],[2.56,-11.7],[5,4.7],[6,4.8],[9,15],[8.1,15],[16.2,6],[23,-3.2],[-3.1,10],[-3.2,15.6]]){
    box(x,.043,z,.355,.086,.355,0xd6602d,.33);
    drum(x,.289,z,.151,.411,0xff7d21,.17);
    drum(x,.295,z,.102,.095,white,.71);
  }
  for(const side of both){
    for(let j=-30;j<32;j+=5){
      const edge=33.8*side;
      stone(edge,j,1.5+random()*.9,1.43+random()*.99);
      stone(j+1,edge,1.3+random(),1.44+random()*.86);
      if(j%3===0)palm(edge,j+2.75,.77);
      if(j%3===1)palm(j+3.7,edge,.8);
    }
    for(let j=-30;j<35;j+=11){
      for(const [x,z] of [[j,38*side],[38*side,-j]]){
        drum(x,.016,z,.423,.399,red,.7);
        drum(x,.32,z,.184,.28,white);
        drum(x,.526,z,.144,.195,red);
      }
    }
  }
}
