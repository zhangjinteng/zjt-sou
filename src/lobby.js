import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';

// Tidewatch outpost. All scenery is built once and batched by how it moves.
// The stage is at the origin, the bay opens away from the camera towards -Z.
export function makeLobby(scene,{sun,hemi},initialMode=0){
  const root=new T.Group();
  root.name='潮汐前哨';
  scene.add(root);
  scene.background=new T.Color(0x84d7f5);
  scene.fog=new T.FogExp2(0xafe6fa,.026);
  const pi=Math.PI, tau=2*pi, seaY=-.83;
  let seed=29647;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const between=(a,b)=>a+(b-a)*rand();
  const choose=arr=>arr[Math.floor(rand()*arr.length)];
  const lit=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const flat=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
  const cube=new T.BoxGeometry(), fillet=new RoundedBoxGeometry(1,1,1,1,.10);
  const sphere=new T.SphereGeometry(1,12,8), lump=new T.DodecahedronGeometry(1);
  const circle=new T.CircleGeometry(1,32);
  const rod=new T.CylinderGeometry(1,1,1,10);
  const geom=new Map();
  const temp=new T.Vector3(), shift=new T.Vector3(), scale=new T.Vector3(), col=new T.Color();
  const q=new T.Quaternion(), euler=new T.Euler(), mat=new T.Matrix4(), norm=new T.Matrix3(), up=new T.Vector3(0,1,0);
  let p=[],n=[],c=[],ix=[];
  function stamp(g,color,x,y,z,w,h,d,ax=0,ay=0,az=0){
    const start=p.length/3;
    if(ax?.isQuaternion)q.copy(ax);
    else q.setFromEuler(euler.set(ax,ay,az,'YXZ'));
    mat.compose(shift.set(x,y,z),q,scale.set(w,h,d));
    norm.getNormalMatrix(mat);
    col.set(color);
    const a=g.attributes.position,b=g.attributes.normal;
    for(let i=0;i<a.count;i++){
      temp.fromBufferAttribute(a,i).applyMatrix4(mat);
      p.push(temp.x,temp.y,temp.z);
      temp.fromBufferAttribute(b,i).applyNormalMatrix(norm);
      n.push(temp.x,temp.y,temp.z);
      c.push(col.r,col.g,col.b);
      if(!g.index)ix.push(start+i);
    }
    if(g.index)for(const k of g.index.array)ix.push(start+k);
  }
  function batch(name,material=lit,shadow=false){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
    g.setAttribute('color',new T.Float32BufferAttribute(c,3));
    g.setIndex(ix);
    const mesh=new T.Mesh(g,material);
    mesh.name=name;mesh.castShadow=shadow;mesh.receiveShadow=shadow;
    root.add(mesh);
    p=[];n=[];c=[];ix=[];
    return mesh;
  }
  function box(x,y,z,w,h,d,color,yaw=0,r=0,ax=0){stamp(cube,color,x,y,z,w,h,d,ax,yaw,r)}
  function soft(x,y,z,w,h,d,color,yaw=0,r=0){stamp(fillet,color,x,y,z,w,h,d,0,yaw,r)}
  function oval(x,y,z,w,h,d,color,r=0){stamp(sphere,color,x,y,z,w,h,d,0,0,r)}
  function rock(x,y,z,w,h,d,color){stamp(lump,color,x,y,z,w,h,d,rand()*.46,rand()*5,rand()*.31)}
  function cyl(x,y,z,r,h,color,rt=r,segments=12,ax=0,az=0){
    const key=[rt/r,segments].join(',');
    if(!geom.has(key))geom.set(key,new T.CylinderGeometry(rt/r,1,1,segments));
    stamp(geom.get(key),color,x,y,z,r,h,r,ax,0,az);
  }
  const linkRotation=new T.Quaternion();
  function beam(x,y,z,X,Y,Z,w,color,d=0){
    temp.set(X-x,Y-y,Z-z);
    const h=temp.length();
    linkRotation.setFromUnitVectors(up,temp.normalize());
    stamp(d?cube:rod,color,(x+X)/2,(y+Y)/2,(z+Z)/2,w,h,d||w,linkRotation);
  }
  function ring(x,y,z,r,t,color,from=0,length=tau){
    const g=new T.RingGeometry(r-t,r,Math.max(4,Math.ceil(20*length)),1,from,length);
    stamp(g,color,x,y,z,1,1,1,-pi/2);
  }
  function ovalShadow(x,y,z,w,d,color){stamp(circle,color,x,y,z,w,d,1,-pi/2)}
  function triangle(a,b,d,color){
    const start=p.length/3;
    col.set(color);
    for(const v of [a,b,d]){
      p.push(...v);n.push(0,1,0);c.push(col.r,col.g,col.b);
    }
    ix.push(start,start+1,start+2);
  }

  // Direction-based gradient keeps the horizon stable on varying aspect ratios.
  const colorUniform=()=>({value:new T.Color()});
  const sky={horizon:{value:scene.fog.color},middle:colorUniform(),zenith:colorUniform(),glow:colorUniform(),disc:colorUniform()};
  const dome=new T.Mesh(new T.SphereGeometry(1,40,24),new T.ShaderMaterial({
    uniforms:sky,
    vertexShader:`
      varying vec3 ray;
      void main(){
        ray = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix)*position,1.);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader:`
      varying vec3 ray;
      uniform vec3 horizon,middle,zenith,glow,disc;
      void main(){
        vec3 d=normalize(ray);
        vec3 sky=mix(horizon,middle,smoothstep(-.04,.15,d.y));
        sky=mix(sky,zenith,smoothstep(.1,.27,d.y));
        float r=distance(d,normalize(vec3(-.21,.166,-1.)));
        sky+=glow/(1.+r*r*145.);
        gl_FragColor=vec4(mix(sky,disc,1.-smoothstep(.030,.032,r)),1.);
        #include <colorspace_fragment>
      }`,
    side:T.BackSide,depthWrite:false,depthTest:false
  }));
  dome.renderOrder=-100;dome.frustumCulled=false;root.add(dome);
  // Overlapping scalloped cloud banks, pale blue undersides and warm sunlit edges.
  function cloud(x,y,z,s){
    const pieces=[
      [-4.2,.2,2.6,.44],[-3.2,.66,1.5,.78],[-1.85,1.25,1.17,1.1],[-.35,1.52,2,1.99],
      [1.55,1.09,1.57,1.32],[3.18,.65,1.18,.76],[4.29,.15,2.35,.28],[0,.10,5.4,.67]
    ];
    const colors=[0xb6e4fb,0xdaf5ff,0xfffef3];
    for(let i=0;i<3;i++)for(const [u,v,w,h] of pieces){
      stamp(circle,colors[i],x+s*(u-i*.21),y+s*(v+i*.23),z+i*.12,s*w,s*h*(1-i*.066),1);
    }
    const shade=[[1.76,.65,1.42,.61],[2.96,.48,.76,.39],[4,.29,1.85,.18],[-1,.27,2.05,.16],[-4,.5,1.3,.1]];
    for(const [u,v,w,h] of shade)stamp(circle,0xcfefff,x+s*u,y+s*v,z+.4,s*w,s*h,1);
    for(let j=0;j<6;j++)stamp(circle,0xf1ffff,x+between(-7,7)*s,y+between(-1,0)*s,z+.5,between(.4,2)*s,.066*s,1);
  }
  cloud(-30,3.75,-58,2.65);cloud(26,3.37,-60,2.30);cloud(7,1.74,-58,1.46);
  cloud(-9,2.8,-59,1.12);cloud(16.9,8.05,-58,.57);
  cloud(-19,9.69,-58,.48);cloud(39,8.16,-60,1.3);
  const clouds=batch('海风积云',flat.clone());

  // Animated shader ripples. World-space bands thin out to subpixel highlights
  // in the distance, without camera-facing textures or a per-frame mesh rebuild.
  const clock={value:0};
  const sea={time:clock,horizon:sky.horizon,shallows:colorUniform(),deep:colorUniform(),gleam:colorUniform()};
  const water=new T.Mesh(new T.PlaneGeometry(162,95),new T.ShaderMaterial({
    uniforms:sea,
    vertexShader:`
      varying vec3 v;
      void main(){v=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(v,1.);}`,
    fragmentShader:`
      varying vec3 v;
      uniform float time;
      uniform vec3 horizon,shallows,deep,gleam;
      float noise(vec2 p){return fract(sin(dot(p,vec2(12.67,81.93)))*17185.765);}
      void main(){
        vec2 a=v.xz;
        float h=smoothstep(6.,42.,-a.y);
        vec3 color=mix(shallows,deep,h);
        float t=time*.5;
        float w=sin(a.y*3.9+sin(a.x*1.8+t)+t);
        vec2 u=vec2(a.x*1.2+t*.29,a.y*3.1+w*.15+t*.24);
        float j=noise(floor(u));
        float sparkle=smoothstep(.65,1.,j)*(.60+.4*sin(t*3.+j*11.));
        vec2 d=abs(fract(u)-.5);
        float band=1.-smoothstep(.05,.18,d.y+.26*d.x);
        float reflection=1.-smoothstep(.01,.13,abs(a.x/(cameraPosition.z-a.y)+.21+.018*w));
        color+=gleam*(band*sparkle+reflection*(.08+.45*band*j));
        color*=1.+.05*w;
        gl_FragColor=vec4(mix(color,horizon,smoothstep(36.,75.,-a.y)),1.);
        #include <colorspace_fragment>
      }`
  }));
  water.rotation.x=-pi/2;water.position.set(0,seaY,-45);
  root.add(water);
  const dark=0x243d4e,iron=0x3b5967,blue=0x347498,cream=0xfff6d4;
  const red=0xf45737,amber=0xffb82f,lemon=0xffdb4c,mint=0x58d5bf,foam=0xc6fff4;
  // Far headlands and blue silhouettes.
  for(let i=0;i<34;i++){
    const x=between(-42,42),z=between(-54,-39);
    const h=between(1.6,5.7)*(.6+.5*Math.min(1,Math.abs(x)/25));
    rock(x,-1.1,z,between(3,7),h,between(3,6),choose([0x5287b4,0x4c87ad,0x5f9cb9,0x468bb5]));
  }
  const greens=[0x299a76,0x4fbb73,0x8bc955,0x50b95c,0x72c858];
  function scrub(x,y,z,size){
    for(let i=0;i<4;i++){
      const a=i*2.17,r=size*(i===0?.74:.52);
      rock(x+Math.cos(a)*i*r*.35,y+r*.49,z+Math.sin(a)*i*r*.35,r,r*between(.81,1.25),r,greens[Math.floor(rand()*4)]);
    }
  }
  function island(x,z,s){
    ovalShadow(x,seaY+.027,z,s*1.37,s*.71,0x95eddb);
    ovalShadow(x,seaY+.046,z,s*1.26,s*.65,foam);
    rock(x,-1.05,z,s*1.17,.99,.6*s,0x789394);
    rock(x,-.65,z,s,.91,.55*s,0x63b658);
    for(let j=0;j<28;j++){
      const a=j*tau/28,r=between(.08,.19)*s;
      rock(x+s*1.035*Math.cos(a),between(-.91,-.53),z+s*.499*Math.sin(a),r,r*1.22,r,choose([0x728d95,0xa9aa91,0x778d84,0x67848b]));
    }
    for(let j=0;j<17;j++)scrub(x+between(-.96,.96)*s,.04,z+between(-.33,.31)*s,between(.1,.24)*s);
  }
  island(-16,-31,5.6);island(17,-31,6);
  island(-3.68,-37,3.9);island(6.25,-35,3.8);
  // The south light has a rail around its gallery and a brass beacon.
  const lx=-6.8,lz=-21;
  island(lx,lz,3.45);
  cyl(lx,.29,lz,1.01,.48,0xd1d3bc,.90);
  for(let i=0;i<5;i++){
    cyl(lx,.895+i*.742,lz,.85-i*.065,.744,i%2===0?cream:red,.85-(i+1)*.065,16);
  }
  for(const [y,r] of [[.88,.81],[2.38,.68],[3.86,.56]]){
    for(const a of [0,-1.16,1.16]){
      box(lx+r*Math.sin(a),y,lz+r*Math.cos(a),.156,.327,.06,dark,a);
      box(lx+(r+.032)*Math.sin(a),y+.028,lz+(r+.032)*Math.cos(a),.112,.19,.03,blue,a);
    }
  }
  cyl(lx,4.297,lz,.67,.18,dark,.85,20);
  cyl(lx,4.408,lz,.84,.067,cream,.84,20);
  for(let i=0;i<14;i++){
    const a=i*tau/14;
    cyl(lx+.785*Math.cos(a),4.57,lz+.785*Math.sin(a),.018,.32,dark);
    if(i%2===0)cyl(lx+.433*Math.cos(a),4.836,lz+.433*Math.sin(a),.032,.76,dark);
  }
  stamp(new T.TorusGeometry(.788,.024,6,28),dark,lx,4.739,lz,1,1,1,pi/2);
  cyl(lx,4.81,lz,.415,.78,0xffc247,.415);
  cyl(lx,5.223,lz,.55,.15,dark);
  cyl(lx,5.507,lz,.663,.45,red,.068);
  cyl(lx,5.887,lz,.028,.43,dark);
  oval(lx,6.095,lz,.085,.085,.085,lemon);
  // Keeper's cottage with a galvanized roof.
  for(const [x,z,s] of [[-8.54,-20.49,1],[-5.26,-21.08,.72]]){
    box(x,.745*s,z,1.53*s,1.2*s,1.14*s,cream);
    for(const a of [-1,1])box(x,1.47*s,z+a*.38*s,1.8*s,.13*s,.88*s,red,0,0,a*.5);
    box(x-.35*s,.725*s,z+.58*s,.31*s,.86*s,.058*s,blue);
    box(x+.27*s,.911*s,z+.58*s,.395*s,.401*s,.055*s,dark);
    box(x+.3*s,1.62*s,z,.22*s,.64*s,.22*s,iron);
  }

  // The cargo pier and its A-frame gantry.
  const gx=7.68,gz=-18;
  for(let j=0;j<16;j++)cyl(4+j*.68,-.54,-15.97,.18,1.2,iron);
  box(9,-.14,-17.43,10.7,.42,3.96,0x657981);
  box(9,.10,-17.43,10.84,.095,4.07,0x91a7a6);
  for(let j=0;j<10;j++)box(4+j*1.07,-.106,-15.428,.44,.19,.058,amber);
  for(const v of [-1,1]){
    const z=gz+v*.685;
    for(const a of [-1,1]){
      const x=gx+a*1.15;
      beam(x,.2,z,gx+a*.19,3.43,z,.27,amber,.25);
      box(x,.36,z,.60,.33,.56,dark);
      beam(gx,.62,z,gx+a*1.00,1.05,z,.098,0xe58925,.15);
    }
    box(gx,1.04,z,2.05,.135,.21,lemon);
    box(gx,3.38,z,1.45,.245,.26,amber);
  }
  box(gx,3.46,gz,1.45,.21,1.84,dark);
  box(gx+.28,3.70,gz,1.9,.37,1.29,amber);
  const cab=gx-.49;
  box(cab,4.04,gz+.49,.81,1.13,.74,amber);
  box(cab,4.19,gz+.49,.84,.51,.766,0x286d91);
  box(cab,4.54,gz+.49,.99,.17,.9,lemon);
  box(gx+.92,4.12,gz,.88,.58,.99,iron);
  const boomA=gx-3.46,boomB=gx+1.76;
  for(const dz of [-.24,.24]){
    for(const y of [3.99,4.36])beam(boomB,y,gz+dz,boomA,y+1.59,gz+dz,.095,amber,.09);
    for(let j=0;j<12;j++){
      const a=j/12,b=(j+1)/12;
      beam(boomB-5.22*a,3.99+1.59*a+(j%2)*.37,gz+dz,boomB-5.22*b,3.99+1.59*b+(1-j%2)*.37,gz+dz,.063,amber,.071);
    }
  }
  beam(gx,4.25,gz,gx+.54,5.99,gz,.1,amber,.14);
  beam(gx+.54,5.99,gz,boomA,5.7,gz,.021,dark);
  beam(gx+.54,5.99,gz,boomB,4.20,gz,.021,dark);
  for(const dx of [.16,.4])cyl(boomA+dx,4.12,gz,.017,2.9,dark);
  box(boomA+.28,2.705,gz,.41,.27,.22,amber);
  stamp(new T.TorusGeometry(.138,.035,6,12,1.51*pi),iron,boomA+.28,2.45,gz,1,1,1,0,0,.88);
  const cargo=[0xee5a38,0x138fa3,0x477ebb,0xf3b740,0x54b779];
  for(let j=0;j<6;j++){
    const x=5.41+j*1.67;
    for(let k=0;k<(j===0?1:j===2?0:2+(j%3===1));k++){
      const y=.509+.747*k,z=-16.46;
      box(x,y,z,1.6,.713,.92,cargo[(k+5-j)%5]);
      for(let i=-3;i<=3;i++)box(x+i*.21,y,z+.48,.066,.62,.052,cargo[(k+5-j)%5]);
      box(x-.5,y+.157,z+.515,.35,.149,.026,cream);
    }
  }
  batch('灯塔和船坞');

  const rotors=[];
  for(const [x,height,z] of [[-14,4.82,-30],[-17.8,4.19,-32],[14.27,4.46,-31],[4.34,4,-35]]){
    cyl(x,height/2,z,.143,height,cream,.075);
    soft(x,height,z,.43,.278,.6,cream);
    batch('海岛风车');
    cyl(0,0,0,.14,.2,cream,.08,10,pi/2);
    for(let j=0;j<3;j++){
      const a=j*tau/3;
      stamp(new T.CylinderGeometry(.021,.1,1.91,6),0xfffdec,Math.sin(a)*1.03,Math.cos(a)*1.03,0,1,1,.76,0,0,-a);
    }
    const rotor=batch('风车叶片');
    rotor.position.set(x,height,z+.38);rotors.push(rotor);
  }

  // A little mail dirigible floating beyond the harbour.
  const white=0xfffdf1;
  oval(0,0,0,2.16,.92,.866,0xffb92d);
  for(const sign of [-1,1]){
    const px=sign*1.26;
    cyl(px,0,0,.805,.20,white,.75,24,0,sign<0?-pi/2:pi/2);
    box(1.75,sign*.625,0,.86,.53,.089,red,0,-sign*.21);
    box(1.84,sign*.457,0,.58,.077,.103,cream,0,-sign*.12);
    beam(sign*.368,-.716,.218,sign*.383,-1.186,.154,.042,dark);
  }
  soft(-.067,-1.07,0,1.25,.522,.667,0x215277);
  soft(-.097,-1.325,0,1.25,.16,.726,red);
  for(let j=0;j<3;j++)box(-.45+j*.377,-1.044,.347,.245,.213,.063,0xbff9ff);
  stamp(circle,white,-.08,0,.872,.467,.467,1);
  stamp(circle,red,-.08,0,.879,.307,.307,1);
  triangle([-.237,.162,.9],[-.237,-.164,.9],[.107,0,.9],white);
  const blimp=batch('海岛快递');
  blimp.rotation.z=-.12;
  blimp.scale.setScalar(.77);

  const birds=[];
  for(const [x,y,z,k] of [[-5.04,4.8,-14,.94],[-4.21,5.38,-14,.74],[-4.28,4.41,-14,.68],[3.45,3.56,-12,.81],[4.13,3.92,-12,.63]]){
    const bird=new T.Group();root.add(bird);
    bird.position.set(x,y,z);
    bird.scale.setScalar(k);
    // Twin bent wings rotate about the shoulders.
    const wings=[];
    for(const sign of [-1,1]){
      const a=[0,0,0],b=[sign*.147,.104,-.051],d=[sign*.342,.040,-.01],f=[sign*.168,.063,.139];
      triangle(a,b,f,0xf6fcff);triangle(f,b,d,0xf6fcff);
      const obj=batch('海鸥',flat);
      wings.push(obj);bird.add(obj);
    }
    birds.push({bird,wings,x,y,k});
  }

  // Small orange channel markers and reflected rings.
  const buoys=[];
  for(const [x,z] of [[-4.09,-11.5],[4.83,-12.61],[-2.44,-11.31]]){
    cyl(0,.099,0,.207,.187,red,.143);
    cyl(0,.221,0,.120,.122,white,.103);
    cyl(0,.332,0,.099,.123,red,.082);
    cyl(0,.479,0,.015,.174,dark);
    oval(0,.575,0,.051,.051,.051,lemon);
    const b=batch('浮标');
    b.position.set(x,seaY,z);buoys.push(b);
    ring(x,seaY+.017,z,.372,.018,foam,1.4,3.5);
    ring(x,seaY+.015,z,.476,.012,foam,3.4,2.3);
    batch('涟漪');
  }

  // Ground: utility deck, recessed seams, anchors & turntable.
  const gunmetal=0x354859,steel=0x95acb4,ink=0x253440;
  box(0,-.321,-.417,8.8,.292,5.96,0x455b6b);
  const slab=[0x6e8996,0x6d8696,0x738f9a,0x68808e];
  for(let i=-3;i<=3;i++)for(let j=-2;j<=1;j++){
    const x=i*1.42,z=j*1.36+.178;
    box(x,-.133,z,1.407,.142,1.347,choose(slab));
    for(const s of [-1,1])for(const t of [-1,1]){
      const cx=x+s*.632,cz=z+t*.602;
      cyl(cx,-.061,cz,.028,.005,gunmetal,.028,8);
      cyl(cx,-.058,cz,.017,.005,steel,.017,6);
    }
  }
  const dirtyYellow=0xffc034, warmWhite=0xe7e9d6;
  for(const sign of [-1,1]){
    const x=sign*1.78;
    box(x,-.061,0,.042,.008,5.28,dirtyYellow);
    box(x+sign*.094,-.061,0,.085,.008,5.28,dirtyYellow);
    // Open grate beside the platform.
    box(x-sign*.17,-.057,.465,.184,.01,2.43,ink);
    for(let i=0;i<39;i++)box(x-sign*.17,-.048,-.70+i*.061,.16,.014,.026,0x506578);
    for(let i=0;i<7;i++)box(sign*1.36,-.054,1.39+.077*i,.353,.005,.027,warmWhite);
  }
  // Shadow below the circular lip. No scaled shadow planes overlapping the stage.
  cyl(0,-.069,0,1.578,.019,gunmetal,1.578,72);
  cyl(0,-.048,0,1.547,.047,iron,1.539,72);
  cyl(0,-.026,0,1.519,.028,steel,1.516,72);
  cyl(0,-.019,0,1.442,.018,gunmetal,1.442,72);
  cyl(0,-.012,0,1.395,.017,0x638291,1.395,88);
  for(let j=0;j<16;j++){
    const a=j*tau/16;
    const x=Math.sin(a),z=Math.cos(a);
    box(x*1.458,-.010,z*1.458,.044,.018,.105,iron,a);
    box(x*1.376,-.001,z*1.376,.025,.009,.039,steel,a);
    ring(0,-.00296,0,1.338,.076,dirtyYellow,a+.018,.345);
    if(j%4!==0)ring(0,-.00251,0,1.241,.011,warmWhite,a+.035,.341);
    for(let k=-1;k<=1;k++){
      const v=a+k*.058;
      if(j%4===0)box(Math.sin(v)*1.192,-.002,Math.cos(v)*1.192,.023,.002,k===0?.125:.082,warmWhite,v);
    }
    if(j%2===1){
      const x1=Math.sin(a)*1.478,z1=Math.cos(a)*1.478;
      cyl(x1,-.007,z1,.02,.012,gunmetal,.02,6);
    }
  }
  // Angled guide markings.
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)box(side*(.99+.071*i),-.002,.055,.04,.001,.278,0xabc0bd,side*.31);
    for(let k=0;k<2;k++)box(side*.107,-.002,.889+k*.105,.235,.001,.039,warmWhite,side*.41);
  }
  batch('停机坪',lit,true);

  // Painted ambient occlusion under the character. Independent of shadow quality.
  const shadow=new T.Mesh(new T.PlaneGeometry(2.24,1.48),new T.ShaderMaterial({
    transparent:true,depthWrite:false,
    vertexShader:`varying vec2 a;void main(){a=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 a;
      void main(){
        vec2 d=abs(a);
        float boots = exp(-190.*dot(d-vec2(.101,.012),d-vec2(.101,.012)));
        float base = exp(-23.*dot(d,d));
        gl_FragColor=vec4(.014,.047,.085,.41*base+.45*boots);
        #include <colorspace_fragment>
      }`
  }));
  shadow.position.set(0,-.0002,.012);shadow.rotation.x=-pi/2;root.add(shadow);

  // Back rail. Narrow gaps frame the sea, and a rubber bumper runs along the base.
  box(0,.001,-3.243,8.72,.191,.264,iron);
  box(0,.116,-3.243,8.72,.047,.288,steel);
  for(let j=0;j<22;j++)box(-4.02+j*.38,.039,-3.104,.199,.085,.012,amber,0,.38);
  for(const x of [-4.12,-2.76,-1.31,1.31,2.76,4.12]){
    box(x,.252,-3.239,.108,.65,.119,0x526977);
    box(x,.243,-3.239,.115,.167,.125,0xffc93c);
    box(x,.559,-3.239,.153,.083,.144,cream);
    cyl(x,.612,-3.239,.039,.057,red);
  }
  for(const side of [-1,1]){
    for(const y of [.28,.491])beam(side*1.31,y,-3.23,side*4.12,y,-3.23,.022,0x38566b);
  }
  batch('码头护栏',lit,true);

  // Modular cases with raised edge guards, toggle latches and a painted stripe.
  function caseModel(w,h,d,color,accent,med=false){
    const side=med?0xb63832:0x283e42;
    const frame=med?0xffe9cc:0x405252;
    const hz=d/2,hw=w/2;
    soft(0,h*.46,0,w,h*.86,d,color);
    box(0,h*.79,0,w+.024,.054,d+.018,side);
    soft(0,h*.91,0,w+.047,h*.203,d+.049,color);
    box(0,h*1.016,0,.62*w,.012,d*.66,side);
    box(0,h*1.025,0,.53*w,.012,d*.55,color);
    for(let s of [-1,1]){
      box(s*(hw-.078),h*.521,0,.096,h*1.01,d+.05,frame);
      box(s*(hw-.078),h*.50,hz+.036,.045,h*.61,.027,side);
      for(const y of [.085,.87]){
        box(s*(hw-.083),h*y,0,.165,.119,d+.084,side);
        box(s*(hw-.032),h*y,0,.093,.113,d+.014,frame);
        box(s*(hw-.048),h*y,hz+.053,.037,.034,.025,steel);
      }
      box(s*.279*w,h*.791,hz+.053,.072,.141,.046,side);
      box(s*.279*w,h*.767,hz+.084,.058,.062,.036,accent);
      box(s*(hw+.005),h*.526,0,.021,.122,d*.49,side);
      box(s*(hw+.022),h*.573,0,.03,.037,d*.41,iron);
      box(s*.254*w,h*1.026,0,.054,.021,d*.92,accent);
    }
    box(0,h*.91,hz+.038,.223,.053,.063,side);
    box(0,h*.944,hz+.06,.172,.021,.052,steel);
    if(med){
      for(let a=0;a<2;a++)box(0,h*.478,hz+.012,a?.055:.174,a?.174:.055,.028,white);
    }else{
      box(0,h*.437,hz+.014,w*.595,h*.52,.041,side);
      box(0,h*.437,hz+.042,w*.55,h*.443,.024,color);
      for(let j=-1;j<2;j++)box(j*.104,h*.445,hz+.058,.067,h*.246,.015,accent,0,-.39);
      for(let j=0;j<5;j++)box(-w*.237+.021*j,h*.29,hz+.058,j%2?.016:.006,.028,.015,cream);
      box(w*.194,h*.576,hz+.055,.087,.039,.012,0x80dfc8);
    }
    return batch(med?'应急箱':'空投弹药箱',lit,true);
  }
  const crate=caseModel(1.12,.736,.786,0x5b745d,amber);
  crate.position.set(-2.19,-.051,-.965);crate.rotation.y=.219;
  const rear=crate.clone();
  rear.position.set(-3.006,-.048,-1.92);rear.rotation.y=.15;root.add(rear);
  const med=caseModel(.686,.442,.49,0xe9543b,lemon,true);
  med.position.set(-1.991,.721,-.933);med.rotation.y=.062;
  const second=caseModel(1.12,.754,.826,0x287487,0xf5c235);
  second.position.set(2.266,-.051,-1.16);second.rotation.y=-.31;

  // Timber dunnage and an orange float ring by the radio mast.
  function timber(x,y,z,size,angle){
    const h=.86*size;
    box(0,h/2,0,size,h,size*.858,0xac693c);
    for(let j=0;j<5;j++){
      box((j-2)*.188*size,h/2,size*.441,.18*size,.83*size,.024,choose([0xd48b48,0xc27744,0xcd8648]));
    }
    for(const s of [-1,1]){
      box(0,h/2+s*h*.45,0,1.03*size,.12*size,.952*size,0xe59f59);
      box(s*.455*size,h/2,0,.105*size,h, .942*size,0xf4af67);
      box(0,h/2,size*.473,size*1.038,size*.082,.05,0xe8a65c,0,s*.661);
      for(let j of [-1,1])box(.451*size*s,h/2+j*h*.443,.485*size,.075,.075,.036,dark);
    }
    const b=batch('木箱',lit,true);
    b.position.set(x,y,z);b.rotation.y=angle;
  }
  timber(2.37,-.064,-2.257,1.318,.09);
  timber(2.948,1.125,-2.41,.777,-.329);
  const floatX=1.873;
  for(let j=0;j<4;j++){
    for(let k=0;k<2;k++){
      const r=new T.TorusGeometry(.284,.065+(.002*k),8,12,k?.417:pi/2-.417);
      stamp(r,k?cream:0xff6e2c,floatX,1.011,-1.485,1,1,1,-.132,-.234,j*pi/2+(k?pi/2-.417:0)-.415);
    }
  }
  batch('救生圈',lit,true);

  // Folded tropical leaves, a few with natural splits in the longer blades.
  const foliage=[0x76bc32,0x519d3c,0x2a9d54,0x80c94a,0x95d449,0x68b73a];
  function blade(x,y,z,a,len,high,droop,w,color,palm=false){
    const cells=palm?15:4;
    const ca=Math.cos(a),sa=Math.sin(a);
    let prev;
    for(let i=0;i<=cells;i++){
      const f=i/cells;
      const reach=len*(.54*f+.46*f*f);
      const u=x+reach*ca,v=z+reach*sa;
      const rise=y+high*f-droop*f*f;
      const amt=Math.pow(Math.sin(pi*f),.73)*w;
      let l=amt,r=amt;
      if(palm&&i>3){
        if(i%3===1)l*=.34;
        if(i%3===0)r*=.32;
      }
      const next=[[u-l*sa,rise-l*.42,v+l*ca],[u,rise,v],[u+r*sa,rise-r*.42,v-r*ca]];
      if(i){
        const shade=new T.Color(color).multiplyScalar(.64+.52*f);
        for(let side=0;side<2;side++){
          if(i>1)triangle(prev[side],next[side],prev[side+1],shade);
          if(i<cells)triangle(prev[side+1],next[side],next[side+1],shade);
        }
        if(palm)beam(...prev[1],...next[1],.012,0x668939);
      }
      prev=next;
    }
  }
  function palm(x,z,h,lean){
    let px=x,py=-.13;
    for(let j=1;j<=11;j++){
      const f=j/11,X=x+lean*(f-.2*Math.sin(pi*f)),Y=py+h/11,dx=X-px;
      const r=.174-.071*f;
      const a=-Math.atan2(dx,Y-py);
      cyl((px+X)/2,(py+Y)/2,z,r,Math.hypot(dx,Y-py)+.05,j%2?0x965035:0xb46940,r*.9,9,0,a);
      px=X;py=Y;
    }
    for(let i=0;i<13;i++){
      const a=i*2.4;
      blade(px,py,z,a,between(1.31,1.91),i<7?1.09:2.08,between(1.56,2.04),between(.223,.409),choose(foliage),true);
    }
    for(let i=0;i<6;i++)oval(px+Math.cos(i)*.199,py-.145,z+Math.sin(i)*.177,.154,.217,.147,0xd78633,i);
  }
  palm(-3.21,-2.27,3.06,-1.102);
  palm(3.27,-2.68,2.82,1.116);
  // Rock garden around the deck; little daisy clumps and broad leaves.
  const stone=[0x6a8783,0x8c9d82,0x84a69d,0x526e68];
  for(const sign of [-1,1]){
    for(let j=0;j<38;j++){
      const z=between(-2.91,2.5),x=sign*between(2.05,3.54);
      const r=between(.15,.48);
      rock(x,-.018,z,r,.8*r,r,choose(j%7===0?stone:foliage));
    }
    for(let j=0;j<29;j++){
      const x=sign*between(1.92,3.44);
      const z=between(-3.08,1.77);
      if(z>-.8&&z<-.14)continue;
      for(let k=0;k<8;k++){
        const len=between(.21,.552);
        blade(x,.018,z,k*2.4,len,2.27*len,between(.72,1.62)*len,.258*len,choose(foliage));
      }
    }
    for(let j=0;j<14;j++){
      const x=sign*between(1.56,2.55),z=between(.27,1.97);
      for(let k=0;k<7;k++){
        const len=between(.085,.232);
        blade(x,-.067,z,k*2.4,len,2.45*len,1.085*len,.228*len,choose(foliage));
      }
      if(j%2===0){
        const y=between(.169,.334);
        beam(x,0,z,x,y,z,.009,0x689537);
        for(let i=0;i<5;i++)stamp(lump,white,x+Math.sin(i*tau/5)*.054,y+Math.cos(i*tau/5)*.046,z-Math.cos(i*tau/5)*.038,.03,.048,.02,-.57,0,-i*tau/5);
        oval(x,y+.008,z+.016,.034,.031,.029,0xffaf1f);
      }
    }
    for(let j=0;j<11;j++){
      const x=sign*between(1.34,2.13),z=between(-3.06,-2.73);
      for(let k=0;k<6;k++){
        const len=between(.10,.284);
        blade(x,.019,z,k*2.4,len,2.55*len,1.01*len,.246*len,choose(foliage));
      }
    }
  }
  batch('岸边的椰林',lit,true);

  // Small drifting flecks of golden pollen, confined to the edges of the deck.
  const particles=new T.BufferGeometry(),dust=new Float32Array(36*3);
  const seeds=[];
  for(let i=0;i<dust.length;i+=3){
    seeds.push([between(1.21,3.5)*(i%2===0?-1:1),rand(),between(-2.8,.96)]);
  }
  particles.setAttribute('position',new T.BufferAttribute(dust,3));
  const specks=new T.Points(particles,new T.PointsMaterial({color:0xfff4b7,size:.016,transparent:true,opacity:.67,depthWrite:false}));
  specks.frustumCulled=false;root.add(specks);

  // Night detail is batched and hidden by day. Keep these after the scenery so
  // adding stars never changes the seeded placement of islands or foliage.
  for(let i=0;i<195;i++){
    const x=between(-55,55),y=between(4,22),r=between(.034,.088);
    if(Math.hypot(x+15.5,y-13.68)<2.65)continue;
    const left=[x-r,y,-69],right=[x+r,y,-69];
    triangle(left,right,[x,y+r*1.55,-69],0xfff7ce);
    triangle(left,right,[x,y-r*1.55,-69],0xdaefff);
  }
  const stars=batch('海上星空',flat.clone());
  stars.material.transparent=true;
  stars.material.forceSinglePass=true;
  cyl(lx,4.81,lz,.426,.76,0xfffbb1);
  for(const [x,z,s] of [[-8.54,-20.49,1],[-5.26,-21.08,.72]]){
    box(x+.27*s,.911*s,z+.612*s,.317*s,.327*s,.018*s,0xffd355);
  }
  for(const x of [-4.12,-2.76,-1.31,1.31,2.76,4.12])cyl(x,.612,-3.239,.042,.06,0xff9034);
  for(let j=0;j<10;j++)box(4+j*1.07,.06,-15.42,.2,.06,.06,0xffed91);
  const lights=batch('引航灯',flat.clone());
  lights.material.transparent=true;
  const glow={value:0};
  const halo=new T.Mesh(new T.PlaneGeometry(4.5,4.5),new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{time:clock,glow},
    vertexShader:`varying vec2 a;void main(){a=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
      varying vec2 a;
      uniform float time,glow;
      void main(){
        float pulse=.66+.34*cos(time*2.);
        float intensity=pow(max(0.,1.-length(a)),3.);
        gl_FragColor=vec4(1.,.56,.11,pulse*intensity*glow);
        #include <colorspace_fragment>
      }`
  }));
  halo.position.set(lx+.15,4.74,lz+.61);halo.renderOrder=1;root.add(halo);

  // Blend in linear space from the on-screen colours, even on rapid switches.
  const tint=(color,...values)=>({color,from:color.clone(),tones:values.map(hex=>new T.Color(hex))});
  const palette=[
    tint(scene.fog.color,0xb9e9fa,0xffbe82,0x5374a8),
    tint(sky.middle.value,0x7ed7fc,0xf48576,0x293a83),
    tint(sky.zenith.value,0x258ff1,0x825198,0x0c163e),
    tint(sky.glow.value,0xffed9b,0xffae48,0x5a89e9),
    tint(sky.disc.value,0xfffeed,0xfff6a2,0xe2faff),
    tint(clouds.material.color,0xffffff,0xffb597,0x44599a),
    tint(sea.shallows.value,0x2ce2dc,0x54799c,0x0c5e82),
    tint(sea.deep.value,0x229ad5,0xb96979,0x152a61),
    tint(sea.gleam.value,0xdaeeff,0xffc261,0x62b5ff),
    tint(lit.color,0xffffff,0xffd7ce,0x839ad7),
    tint(sun.color,0xfff2db,0xffdbab,0xd3e9ff),
    tint(hemi.color,0xfffdf1,0xffe0f0,0xcedcff)
  ];
  let period,started,starLevel,lampLevel;
  function setPeriod(t,mode,instant){
    if(mode!==period){
      period=mode;
      started=t;
      starLevel=stars.material.opacity;
      lampLevel=lights.material.opacity;
      for(const {color,from} of palette)from.copy(color);
    }
    if(started==null)return;
    const mix=instant?1:T.MathUtils.smoothstep(t-started,0,.5);
    for(const {color,from,tones} of palette)color.lerpColors(from,tones[mode],mix);
    stars.material.opacity=T.MathUtils.lerp(starLevel,mode===2?1:0,mix);
    glow.value=lights.material.opacity=T.MathUtils.lerp(lampLevel,mode===0?0:1,mix);
    stars.visible=stars.material.opacity>0;
    lights.visible=halo.visible=glow.value>0;
    if(mix===1)started=null;
  }
  function update(t,mode=initialMode,reduceMotion=false){
    setPeriod(t,mode,reduceMotion||period===undefined);
    if(reduceMotion)return;
    clock.value=t;
    clouds.position.x=Math.sin(t*.049)*3.55;
    blimp.position.set(-2.93+.55*Math.sin(t*.082),7.1+.24*Math.sin(t*.69),-25);
    blimp.rotation.z=-.085+.057*Math.sin(t*.56);
    for(let i=0;i<rotors.length;i++)rotors[i].rotation.z=t*(.53+i*.072)+2.1*i;
    for(let i=0;i<buoys.length;i++){
      buoys[i].position.y=seaY+.024*Math.sin(t*2.7+i*1.38);
      buoys[i].rotation.z=.123*Math.sin(t*1.65+i*1.38);
    }
    for(let i=0;i<birds.length;i++){
      const {bird,wings,x,y,k}=birds[i];
      const u=t*(.275+.038*k)+i*.42;
      bird.position.x=x+.755*Math.cos(u);
      bird.position.y=y+.211*Math.sin(2*u);
      bird.rotation.z=Math.sin(u)*.28;
      wings[0].rotation.z=-.185*Math.sin(t*4.1+i)+.154;
      wings[1].rotation.z=-wings[0].rotation.z;
    }
    for(let i=0;i<seeds.length;i++){
      const [x,y,z]=seeds[i],phase=(y+t*(.093+(i%4)*.01))%1;
      dust[3*i]=x+Math.sin(t*.65+i)*.15;
      dust[3*i+1]=phase*2.95-.25;
      dust[3*i+2]=z+.12*Math.cos(phase*tau+i);
    }
    particles.attributes.position.needsUpdate=true;
  }
  update(0);
  return {root,update};
}
