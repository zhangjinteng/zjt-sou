import {Color,Shape,ShapeGeometry,TorusGeometry} from 'three';

// Each crew member has the same visual signature on their visor, irises and flight pin.
const kits={
  fox:    {lens:[0xffee72,0xff9512,0xb62d14],iris:0xbb601b,rim:0xffb63b,pin:0xff7216},
  rabbit: {lens:[0xabfffb,0x27ccff,0x7053d9],iris:0x9767ce,rim:0xc9faff,pin:0x4486e5},
  cat:    {lens:[0x99ffcd,0x12daba,0x134579],iris:0x1ea995,rim:0x74ffe2,pin:0x0d786e}
};
const ink=0x112134, pearl=0xfff8e7, gold=0xffbe39;
const {sin,cos,sqrt,abs,PI}=Math;

export function crewEye({surface,ball,rod},kind,s,detail){
  // A single convex surface from outline to pupil. Pin lights sit on the
  // curved cornea, so the far eye still reads in a three-quarter view.
  const x=s*.247, tilt=s*.36, iris=new Color(kits[kind].iris), upper=new Color(0x2a1d36);
  const rings=[1,.87,.81,.655,.616,.33,.001];
  surface(ink,detail?32:12,rings.length-1,(u,v,j)=>{
    const a=u*2*PI,r=rings[j],dx=.11*r*cos(a),dy=.136*r*sin(a)+.014*v;
    const dz=.053-.059*r*r;
    const tint=j<2?0x19152a:j>3?0x181329:upper.clone().lerp(iris,Math.max(0,.38-.62*sin(a)));
    return [x+dx*cos(tilt)+dz*sin(tilt),dy+dx*.08*s,.501+dz*cos(tilt)-dx*sin(tilt),tint];
  },true);
  ball(0xffffff,x-.027,.054,.547+s*.013,.034,.036,.015,0,tilt);
  ball(pearl,x+.042,-.045,.535-s*.012,.014,.014,.008,0,tilt);
  if(detail&&kind==='rabbit'){
    for(const dy of [0,.038])
      rod(ink,[x+s*.078,.042+dy,.478],[x+s*(.137-.47*dy),.069+dy,.463],.012,.006);
  }
  if(detail)ball(kits[kind].lens[0],x+s*.009,-.087,.527,.025,.007,.006,0,tilt);
}

export function earJewellery({add,ball,box},kind,detail){
  if(kind==='rabbit'){
    for(const s of [-1,1]){
      ball(0xda3178,s*.099,.257,.163,.116,.093,.055,s*.39);
      ball(0xff6299,s*.096,.277,.183,.109,.092,.051,s*.39);
      box(0xf64182,s*.069,.187,.173,.083,.176,.043,.018,0,0,s*.48);
      if(detail)ball(0xffc7d9,s*.139,.322,.22,.039,.01,.009,s*.59);
    }
    ball(0xffbad1,0,.262,.207,.071,.076,.053);
    ball(0x72f6ff,0,.267,.247,.043,.048,.025);
  }else if(kind==='cat'){
    add(new TorusGeometry(.062,.015,detail?8:4,detail?20:10),gold,.202,.169,.106,0,.83,-.38);
  }
}

export function crewVisor({surface,box,rod,ball},kind,detail,accent){
  const {lens,rim}=kits[kind],cat=kind==='cat',rabbit=kind==='rabbit';
  const [low,mid,high]=lens.map(c=>new Color(c)),glint=new Color(0xfffff5);
  // Wrap around the brow. The cat has bevelled corners, the rabbit a rounder lens.
  const profile=(w,h,d,u,v)=>{
    const p=2*v-1,k=abs(p);
    const edge=cat?1-.35*Math.max(0,k-.56):1-(rabbit?.245:.15)*(1-sqrt(1-p*p));
    const x=w*(2*u-1)*edge;
    const y=.389+h*p+.037*Math.exp(-x*x*147)*(1-v)+(cat?.119:0)*x*x;
    return [x,y,d-.626*x*x-.038*p*p];
  };
  const frame=[[ink,.516,.157,.621],[0x8699b0,.489,.142,.641],[ink,.475,.135,.649],[rim,.448,.113,.655]];
  // Extend the rubber seal back into the helmet and bevel each successive
  // inset. The rim must also be solid when seen from above in the field.
  const rows=detail?12:6,cols=detail?32:14;
  const lensSize=[.431,.099,.664];
  const layers=[...frame,[rim,...lensSize]];
  for(const [i,[color,w,h,d]] of layers.entries()){
    const back=i?layers[i-1][3]:.427;
    const bevel=(u,v,t)=>{
      const [x,y,z]=profile(w,h,d,u,v);
      return [x,y,z-(d-back+.003)*t];
    };
    if(i<frame.length)surface(color,cols,rows,(u,v)=>profile(w,h,d,u,v));
    if(!i||detail){
      for(const side of [0,1]){
        surface(color,cols,1,(u,t)=>bevel(side?u:1-u,side,t));
        surface(color,rows,1,(v,t)=>bevel(side,side?1-v:v,t));
      }
    }
  }
  surface(rim,detail?84:24,detail?24:8,(u,v)=>{
    const [x,y,z]=profile(...lensSize,u,v);
    const c=v<.42?low.clone().lerp(mid,v/.42):mid.clone().lerp(high,(v-.42)/.58);
    const stripe=x-.13*v;
    if(stripe>-.404&&stripe<-.34||stripe>-.317&&stripe<-.291||stripe>.189&&stripe<.222)c.lerp(glint,.6);
    if(v>.795&&v<.884)c.lerp(glint,.42);
    return [x,y,z,c];
  });
  for(const s of [-1,1]){
    box(ink,s*.532,.376,.426,.092,.166,.096,.018,0,s*.8);
    box(accent,s*.548,.377,.445,.066,.122,.075,.013,0,s*.8);
    if(detail)box(pearl,s*.582,.38,.464,.011,.066,.012,0,s*.8);
    if(cat){
      // Armoured cheek plates with paired tabby stripes and a field mic.
      box(0x204057,s*.628,-.079,.143,.169,.249,.131,.043,.22,s*.41,-s*.13);
      for(let i=0;i<2;i++)box(rim,s*.64,-.057-i*.061,.21,.104,.025,.017,.005,0,s*.43,-s*.27);
      if(s<0){
        rod(ink,[-.686,-.109,.164],[-.58,-.281,.352],.022);
        rod(ink,[-.58,-.281,.352],[-.373,-.297,.503],.022);
        box(ink,-.369,-.29,.504,.144,.077,.081,.036,0,-.39);
        box(rim,-.386,-.285,.546,.064,.019,.01,.004,0,-.39);
      }
    }else if(rabbit){
      ball(pearl,s*.698,-.005,-.015,.101,.176,.17);
      ball(0xff90b8,s*.778,-.005,-.015,.052,.113,.11);
      ball(rim,s*.827,-.005,-.015,.015,.056,.052);
    }else{
      // Short swept wings on the pilot's ear cups.
      for(let j=0;j<2;j++)
        box(j?gold:pearl,s*.725,.113-j*.082,-.158,.054,.064,.33-j*.089,.024,.49,0);
    }
  }
}

export function crewPin({add,cyl,box},kind,x,y,z,scale=1,tilt=0){
  const {pin}=kits[kind], edge=kind==='rabbit'?pearl:gold;
  const at=d=>[x,y+d*sin(tilt),z+d*cos(tilt)];
  cyl(ink,...at(0),.116*scale,.038,PI/2-tilt);
  cyl(edge,...at(.018),.105*scale,.02,PI/2-tilt);
  cyl(pin,...at(.03),.088*scale,.012,PI/2-tilt);
  if(kind==='rabbit'){
    for(const a of [0,PI/3,-PI/3])box(pearl,...at(.039),.019*scale,.137*scale,.008,0,-tilt,0,a);
  }else{
    const points=kind==='cat'?
      [[0,7],[6,5],[5,-3],[0,-8],[-5,-3],[-6,5]]:
      [[0,7],[6,7],[1,1],[6,1],[-4,-8],[-1,-1],[-6,-1]];
    const shape=new Shape();
    points.forEach(([u,v],i)=>shape[i?'lineTo':'moveTo'](u*.01*scale,v*.01*scale));
    add(new ShapeGeometry(shape),kind==='cat'?gold:pearl,...at(.038),-tilt);
  }
}
