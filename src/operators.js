import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Metres, Y up, +Z downrange. Each moving subassembly is a single indexed mesh.
// Templates are shared by every instance of the same operator and weapon.
const templates = new Map();
const toy = new T.MeshStandardMaterial({ vertexColors:true, roughness:.52, metalness:.025 });
const field = new T.MeshLambertMaterial({ vertexColors:true });
const V = T.Vector3, PI = Math.PI, TAU = PI*2;
const { sin, cos, sqrt, abs, min, max } = Math;
const ink = 0x132033, black = 0x0c1423, rubber = 0x243247, steel = 0x627589;
const orange = 0xff6924, yellow = 0xffbf30, cream = 0xffedca, white = 0xfffdfa;

function geometry(detail){
  const parts = new Map();
  let current;
  function part(name, parent, x=0,y=0,z=0){
    const group = new T.Group();
    group.name = name;
    group.position.set(x,y,z);
    parent.add(group);
    current = { group, pos:[], norm:[], rgb:[], indices:[] };
    parts.set(group,current);
    return group;
  }
  const use = group => { current=parts.get(group); };
  function add(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
    const {pos,norm,rgb,indices}=current;
    const base=pos.length/3, color=new T.Color(c);
    if(rx||ry||rz)g.applyQuaternion(new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')));
    const p=g.attributes.position, n=g.attributes.normal, colors=g.attributes.color;
    for(let i=0;i<p.count;i++){
      pos.push(x+p.getX(i),y+p.getY(i),z+p.getZ(i));
      norm.push(n.getX(i),n.getY(i),n.getZ(i));
      if(colors)rgb.push(colors.getX(i),colors.getY(i),colors.getZ(i));
      else rgb.push(color.r,color.g,color.b);
    }
    if(g.index)for(const i of g.index.array)indices.push(i+base);
    else for(let i=0;i<p.count;i++)indices.push(i+base);
  }
  function finish(){
    for(const {group,pos,norm,rgb,indices} of parts.values()){
      if(!pos.length)continue;
      const g = new T.BufferGeometry();
      for(const [name,array] of [['position',pos],['normal',norm],['color',rgb]])
        g.setAttribute(name,new T.Float32BufferAttribute(array,3));
      g.setIndex(indices);
      const mesh=new T.Mesh(g,detail?toy:field);
      mesh.castShadow=true;
      group.add(mesh);
    }
  }
  function box(c,x,y,z,w,h,d,r=0,rx=0,ry=0,rz=0){
    const rounded=r>0&&(detail||r>=.035);
    add(rounded?new RoundedBoxGeometry(w,h,d,detail&&r>.032?2:1,r):new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz);
  }
  function ball(c,x,y,z,w,h=w,d=w,rz=0,ry=0){
    const n=detail?(w>.09?24:14):(w>.08?10:7);
    add(new T.SphereGeometry(1,n,Math.ceil(n*.66)).scale(w,h,d),c,x,y,z,0,ry,rz);
  }
  function cyl(c,x,y,z,r,len,rx=PI/2,rz=0){
    add(new T.CylinderGeometry(r,r,len,detail?24:10),c,x,y,z,rx,0,rz);
  }
  function rod(c,from,to,r,t=r){
    const a=new V(...from), b=new V(...to), dif=b.clone().sub(a), mid=a.lerp(b,.5);
    const g=new T.CylinderGeometry(t,r,dif.length(),detail?16:8);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),dif.normalize()));
    add(g,c,mid.x,mid.y,mid.z);
  }
  // Grid winding faces the viewer, or outwards on closed cross-sections.
  function surface(c,m,n,point,loop=false){
    const pos=[],rgb=[],index=[],stride=loop?m:m+1,col=new T.Color();
    for(let j=0;j<=n;j++)for(let i=0;i<stride;i++){
      const [x,y,z,tint]=point(i/m,j/n,j);
      pos.push(x,y,z);
      if(tint!=null){col.set(tint);rgb.push(col.r,col.g,col.b)}
      if(j<n&&i<m){
        const a=j*stride+i,b=j*stride+(i+1)%stride;
        index.push(a,b,a+stride,b,b+stride,a+stride);
      }
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    if(rgb.length)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(index);
    g.computeVertexNormals();
    add(g,c);
  }
  function loft(c,rows,sides=detail?44:18){
    surface(c,sides,rows.length-1,(u,v,i)=>{
      const [y,rx,rz,x=0,z=0,tint=c]=rows[i];
      return [x+rx*sin(u*TAU),y,z+rz*cos(u*TAU),tint];
    },true);
  }
  return {part,use,add,finish,box,ball,cyl,rod,surface,loft};
}

function build(kind,gun,detail){
  const rabbit=kind==='rabbit',cat=kind==='cat',boss=kind==='boss',enemy=boss||kind==='bot';
  const fur=rabbit?0xfffcf5:cat?0x8ca5c2:0xff9033;
  const pale=rabbit?white:cat?0xfaf7ea:0xfff1d6;
  const darkFur=cat?0x46506b:rabbit?0xe0d6ee:0xbd4f1e;
  const shell=enemy?(boss?0x732a3c:0x3a394b):rabbit?0x7162ad:cat?0x27576c:0x21516a;
  const trim=enemy?0xda3938:rabbit?0xbc99ff:cat?0x5be3c0:0x52849a;
  const accent=enemy?0xfb4044:rabbit?0xff678f:cat?0x1dd4c0:orange;
  const cloth=enemy?0x562933:rabbit?0x564778:cat?0x325b73:0x264155;
  const {part,use,add,finish,box,ball,cyl,rod,loft,surface}=geometry(detail);
  const root=new T.Group();
  root.name=kind;
  const pivot=part('pivot',root,0,1,0), torso=part('torso',pivot,0,-.58,0);
  const head=part('head',torso,0,.96,0);
  const signs=[-1,1];
  if(!enemy){
    // Broad cheeks, a narrower jaw, and a white bib that follows the curved face.
    const face=[[-.433,.01,.01],[-.408,.219,.205],[-.365,.38,.325],[-.31,.493,.411],[-.245,.573,.469],
      [-.16,.62,.51],[-.06,.632,.534],[.054,.62,.537],[.17,.585,.506],[.293,.512,.419],[.40,.288,.275],[.445,.01,.01]];
    loft(fur,face);
    surface(pale,detail?60:20,detail?11:5,(u,v)=>{
      const a=(u-.5)*3.98, s=abs(sin(a));
      const edge=-.061-.121*Math.exp(-((s-.42)**2)/.045)+.048*s;
      const y=-.426+v*(edge+.426);
      const i=face.findIndex(row=>row[0]>=y), lo=face[i-1],hi=face[i];
      const k=(y-lo[0])/(hi[0]-lo[0]), gap=detail?.009:.015;
      return [(lo[1]+(hi[1]-lo[1])*k+gap)*sin(a),y,(lo[2]+(hi[2]-lo[2])*k+gap)*cos(a)];
    });
    for(const s of signs){
      if(!rabbit){
        // Swept cheek tufts, in two overlapping layers.
        for(const [x,y,w,h,z] of [[.522,-.177,.171,.086,.137],[.484,-.252,.165,.073,.109]]){
          ball(pale,s*x,y,z,w,h,.135,s*.26);
        }
        ball(fur,s*.553,-.114,.145,.149,.073,.106,s*.32);
      }
      ball(pale,s*.086,-.193,.513,.137,.094,.075);
      ball(rabbit?0xff98a7:0xff8262,s*.411,-.12,.412,.076,.032,.015,s*.06,s*.62);
      ball(pale,s*.236,.161,.473,.059,.021,.026,s*.18,s*.39);
      if(detail){
        for(const d of [0,1]){
          ball(cream,s*(.394+d*.038),-.13+d*.006,.439-d*.027,.008,.017,.007,-.36);
          ball(darkFur,s*(.14+d*.029),-.168-.027*d,.584-.012*d,.006);
        }
        if(cat){
          for(const d of [-1,1])rod(ink,[s*.39,-.186,.407],[s*.612,-.198+d*.049,.335],.006,.003);
        }
      }
    }
    if(cat)for(const i of [-1,0,1])ball(darkFur,i*.092,.161+abs(i)*.037,.5,.029,.109,.025,i*.16);
    ball(rabbit?0xda7187:ink,0,-.148,.588,rabbit?.04:.063,.039,.036);
    ball(rabbit?0xda7187:ink,0,-.166,.587,.033,.036,.03);
    if(detail)ball(white,-.016,-.137,.619,.013,.006,.005);
    // A small upturned mouth with two distinct lobes.
    for(const s of signs){
      const path=new T.CatmullRomCurve3([new V(0,-.19,.577),new V(.022*s,-.222,.58),new V(.067*s,-.227,.583),new V(.092*s,-.207,.586)]);
      add(new T.TubeGeometry(path,detail?10:5,.009,detail?8:5,false),ink);
    }
    part('eyes',head,0,-.004,0);
    for(const s of signs){
      const a=s*.36,x=s*.247;
      ball(ink,x,0,.49,.109,.132,.038,s*.08,a);
      ball(0x492921,x+s*.004,-.008,.498,.09,.113,.04,0,a);
      ball(0x130f21,x+s*.006,.015,.506,.088,.101,.038,0,a);
      ball(white,x-.03,.058,.547+s*.012,.032,.034,.013,0,a);
      ball(white,x+.037,-.047,.531-s*.012,.014,.014,.007,0,a);
      if(detail)ball(0xe39850,x+.007,-.083,.527,.036,.009,.006,0,a);
    }
    for(const s of signs){
      part(s<0?'leftEar':'rightEar',head,s*.464,.324,-.023);
      if(rabbit){
        const left=s<0, len=left?.611:.616;
        const pad=y=>s*(.15*y+(left?.126:0)*y*y);
        for(const inner of [false,true]){
          surface(inner?0xffb0bb:pale,detail?20:10,18,(u,v)=>{
            const y=(inner?.18:0)+v*(inner?.744:1), a=u*TAU;
            const w=.135*(inner?.61:1)*sqrt(max(.0001,1-((v-.48)/.52)**2));
            const bend=left?1.56*y**3:0, face=(inner?.044:0)+w*.682*cos(a);
            return [pad(y)+w*sin(a),y*len-(left?.128*y**4:0)-face*sin(bend),.06+y*y*(left?.265:.025)+face*cos(bend)];
          },true);
        }
      }else{
        // Triangular ears with rolled rims and dark tips. Rear half also modeled.
        const ear=cat?darkFur:0x542e29, scale=cat?.83:1;
        loft(fur,[
          [-.08,.177,.111,0,0],[.11,.204,.14,s*.026,.024],[.283*scale,.157,.104,s*.091,.028],
          [.345*scale,.121,.086,s*.113,.025,ear],[.466*scale,.059,.049,s*.16,.019,ear],
          [.487*scale,.028,.031,s*.171,.018,ear],[.491*scale,.001,.001,s*.174,.02,ear]
        ],detail?26:12);
        loft(cat?0xfca49b:0xffb485,[
          [.027,.124,.055,s*.073,.118],[.183*scale,.126,.047,s*.084,.122],
          [.349*scale,.065,.032,s*.132,.088],[.416*scale,.015,.012,s*.163,.065],
          [.42*scale,.002,.002,s*.164,.065]
        ],detail?19:10);
        ball(pale,s*.12,.116,.147,.064,.087,.043,-s*.39);
      }
    }
  }else{
    loft(ink,[[-.43,.02,.02],[-.383,.388,.348],[-.21,.548,.479],[.106,.584,.508],[.289,.491,.432],[.366,.01,.01]]);
    for(const s of signs){
      box(0x580e1f,s*.22,0,.463,.33,.169,.111,.044,0,s*.41,-s*.25);
      box(0xff4b3c,s*.22,-.01,.496,.262,.077,.079,.036,0,s*.41,s*.24);
      box(0xffbe3c,s*.20,-.01,.541,.132,.035,.019,.01,0,s*.41,s*.24);
      cyl(steel,s*.213,-.263,.428,.094,.148);
      cyl(black,s*.213,-.263,.507,.071,.032);
      cyl(accent,s*.213,-.263,.524,.049,.019);
      if(boss)rod(cream,[s*.41,.334,.04],[s*.674,.739,.03],.166,.012);
    }
    box(rubber,0,-.264,.477,.302,.305,.227,.082);
    for(let i=-1;i<=1;i++)box(black,.065*i,-.256,.59,.032,.179,.026);
  }
  use(head);
  // Helmet shell and overhanging lip, lower behind the ears.
  const cap=(y,r,d,tint)=>[y+(enemy?0:.049),r,d,0,-.036,tint];
  const dome=[cap(.16,.691,.619,ink),cap(.194,.718,.63,shell),cap(.283,.705,.615,shell),
    cap(.419,.64,.562,shell),cap(.509,.51,.473,shell),cap(.578,.356,.306,shell),
    cap(.607,.212,.193,shell),cap(.614,.076,.068,shell),cap(.614,0,0,shell)];
  loft(shell,dome);
  // A pair of racing stripes to make teams recognizable from above.
  for(const s of signs){
    const band=dome.slice(3,-1);
    const path=[...band.map(q=>[q,1]),...band.slice().reverse().map(q=>[q,-1])];
    surface(enemy?accent:s===1?cream:accent,4,path.length-1,(u,v,j)=>{
      const [[y,r,d],side]=path[j],x=s*.048+(u-.5)*.048;
      return [x,y+.003,-.036+side*(d+.006)*sqrt(1-(x/r)**2)];
    });
  }
  loft(ink,[cap(.103,.472,.429,ink),cap(.134,.638,.56,ink),cap(.158,.723,.674,ink),cap(.182,.726,.68,rubber),cap(.206,.711,.635,shell)]);
  loft(rubber,[cap(.246,.72,.63,rubber),cap(.344,.703,.608,rubber)]);
  for(const s of signs){
    box(ink,s*.621,.004,-.015,.17,.371,.324,.071);
    box(shell,s*.692,.001,-.018,.112,.306,.283,.053);
    cyl(ink,s*.753,.011,-.017,.087,.015,0,PI/2);
    cyl(accent,s*.764,.011,-.017,.051,.011,0,PI/2);
    box(trim,s*.596,enemy?.296:.344,.33,.125,.128,.064,.02,0,s*1.08);
    if(detail){
      for(const y of [-.115,.118])cyl(steel,s*.748,y,0,.013,.016,0,PI/2);
      for(let i=0;i<3;i++)box(trim,s*.568,.44,-.269-i*.031,.019,.046,.021,.009,-.15,s*-.51,s*.52);
    }
  }
  box(ink,0,enemy?.283:.332,-.655,.337,.148,.056,.02);
  for(let i=-1;i<=1;i++)box(i===1?accent:trim,.085*i,enemy?.287:.336,-.688,.054,.071,.017,.007);
  if(!enemy){
    // Amber snow goggles with a wraparound silicone seal and a polished shield.
    for(const [color,w,h,d] of [[ink,.509,.154,.574],[steel,.478,.136,.600],[black,.462,.125,.616],[yellow,.437,.104,.628]]){
      surface(color,detail?44:18,detail?16:8,(u,v)=>{
        const p=v*2-1, x=w*(u*2-1)*(.84+.16*sqrt(max(0,1-p*p)));
        return [x,.377+h*p+.037*Math.exp(-x*x*147)*(1-v),d-.621*x*x-.059*p*p];
      });
    }
    const amber=new T.Color(0xff7b13), gold=new T.Color(0xffcf3f), russet=new T.Color(0xa03118);
    surface(orange,detail?108:24,detail?30:8,(u,v)=>{
      const p=v*2-1, x=.417*(2*u-1)*(.845+.155*sqrt(max(0,1-p*p)));
      const c=v<.6?gold.clone().lerp(amber,v/.6):amber.clone().lerp(russet,(v-.6)/.4);
      const reflection=x-.117*v;
      if(reflection>-.383&&reflection<-.321 || reflection>-.302&&reflection<-.278 || reflection>.19&&reflection<.216)
        c.lerp(new T.Color(0xffffca),.56);
      if(p>.64&&p<.83)c.lerp(new T.Color(0xffecb0),.45);
      return [x,.377+.09*p+.035*Math.exp(-x*x*147)*(1-v),.643-.621*x*x-.055*p*p,c];
    });
    for(const s of signs)box(accent,s*.528,.365,.392,.059,.107,.074,.011,0,s*.8);
  }else{
    box(black,0,.278,.569,.366,.171,.061,.035);
    for(const s of signs)box(accent,s*.052,.282,.608,.156,.037,.028,0,0,0,s*.69);
  }

  use(torso);
  // Padded flight suit, armour carrier, split chest pockets, webbing and harness.
  box(cloth,0,.175,0,.618,.601,.434,.135);
  box(ink,0,.265,.053,.58,.436,.427,.088);
  box(shell,0,.248,.192,.525,.367,.2,.055);
  box(rubber,0,.015,.02,.65,.131,.474,.045);
  box(steel,0,.002,.259,.168,.099,.038,.018);
  box(ink,0,.003,.281,.111,.051,.021,.009);
  for(const s of signs){
    box(rubber,s*.2,.406,.164,.109,.214,.163,.033,0,0,-s*.106);
    box(steel,s*.204,.374,.252,.118,.061,.036,.009);
    box(cloth,s*.135,.207,.308,.223,.195,.096,.026);
    box(trim,s*.134,.26,.353,.197,.061,.025,.01);
    box(ink,s*.134,.218,.373,.056,.055,.022,.008);
    box(cloth,s*.225,.029,.222,.13,.151,.136,.028);
    if(detail){
      box(ink,s*.225,.066,.29,.132,.034,.022,.006);
      box(steel,s*.225,.034,.302,.023,.026,.011,.003);
      for(let i=0;i<3;i++)box(cloth,s*.268,.212+i*.058,.22,.158,.033,.029,.008,0,s*1.13);
    }
  }
  // Escape pack, radio aerial and bedroll.
  box(ink,0,.248,-.339,.626,.561,.306,.077);
  box(shell,0,.216,-.429,.581,.446,.214,.043);
  box(cloth,0,.137,-.533,.48,.24,.09,.028);
  box(trim,0,.397,-.536,.566,.083,.056,.02);
  if(!enemy){
    cyl(cloth,0,.534,-.385,.103,.674,0,PI/2);
    for(const s of signs){
      cyl(ink,s*.208,.534,-.385,.113,.064,0,PI/2);
      cyl(trim,s*.34,.534,-.385,.079,.014,0,PI/2);
      cyl(ink,s*.35,.534,-.385,.051,.008,0,PI/2);
    }
  }
  for(const s of signs){
    box(rubber,s*.172,.254,-.569,.064,.427,.035,.006);
    box(steel,s*.172,.285,-.596,.078,.069,.021,.01);
    box(cloth,s*.31,.247,-.324,.087,.279,.176,.035);
  }
  box(ink,0,.138,-.587,.196,.131,.03,.009);
  box(cream,0,.138,-.608,.033,.085,.014);
  box(cream,0,.138,-.607,.094,.031,.014);
  rod(ink,[.292,.378,-.419],[.338,.937,-.571],.018,.01);
  ball(accent,.338,.937,-.571,.021);
  // Scarf and two loose ends. Hues are the identifying colours even from behind.
  if(!enemy){
    ball(darkFur,0,.494,.068,.413,.126,.336);
    ball(accent,0,.546,.113,.427,.112,.328,-.055);
    box(accent,-.345,.478,.052,.168,.183,.192,.069,0,0,.66);
    box(accent,-.401,.383,-.133,.36,.103,.089,.02,0,-.504,.407);
    box(accent,-.422,.478,-.173,.374,.133,.056,.026,0,-.57,.211);
    box(yellow,-.545,.45,-.245,.024,.131,.056,.004,0,-.57,.211);
    box(0xffc149,.164,.463,.405,.108,.053,.028,.01,.095,.36,-.135);
  }else{
    box(ink,0,.512,.089,.693,.173,.507,.079);
    box(accent,0,.473,.321,.494,.076,.057,.011);
  }
  const spread=detail?.196:.161;
  for(const s of signs){
    const leg=part(s<0?'leftLeg':'rightLeg',pivot,s*spread,-.59,s*.035);
    leg.rotation.y=s*.105;
    box(cloth,0,-.113,0,.274,.294,.292,.074);
    box(ink,0,-.113,.135,.21,.195,.097,.042);
    box(shell,0,-.113,.178,.165,.156,.058,.021);
    box(cloth,s*.127,-.072,0,.102,.178,.214,.029);
    box(rubber,s*.168,-.043,0,.043,.052,.19,.012);
    if(detail)box(steel,s*.196,-.061,0,.013,.048,.04,.006);
    part(s<0?'leftBoot':'rightBoot',leg,0,-.165,0);
    box(ink,0,-.127,.027,.282,.199,.32,.057);
    box(rubber,0,-.154,.076,.29,.137,.391,.05);
    box(black,0,-.216,.067,.31,.063,.397,.027);
    box(ink,0,-.154,.183,.299,.105,.208,.039);
    box(shell,0,-.059,.006,.292,.093,.281,.025);
    box(accent,s*.065,-.058,.151,.103,.047,.032,.01);
    if(detail){
      for(let i=0;i<3;i++)box(steel,0,-.092+i*.021,.163,.119,.009,.014,.002);
      for(let i=0;i<5;i++)box(rubber,0,-.237,.072+(i-2)*.077,.263,.025,.037,.01);
      box(steel,s*.144,-.153,.074,.014,.043,.061,.006);
    }
  }
  if(!enemy){
    part('tail',torso,0,-.009,-.235);
    if(rabbit){
      ball(pale,0,-.006,-.255,.216,.216,.194);
    }else{
      // Tapered fur along a rising arc. The tip is visible over the hip in profile.
      const curve=new T.CatmullRomCurve3([new V(0,.023,-.102),new V(-.317,-.035,-.395),
        new V(-.655,.095,-.457),new V(-.824,.302,-.418),new V(-.911,.542,-.343)]);
      const count=detail?32:15, sides=detail?20:10;
      const frames=curve.computeFrenetFrames(count,false);
      surface(fur,sides,count,(u,v,i)=>{
        const a=TAU*u;
        const r=cat?.079+.029*sin(v*PI)-.079*v**22:.077+.162*sin(v*PI)**1.26-.073*v**5;
        const p=curve.getPointAt(v).addScaledVector(frames.normals[i],r*cos(a)).addScaledVector(frames.binormals[i],r*sin(a));
        const c=cat?(v>.88?pale:(v*6%1<.45?darkFur:fur)):(v>.683+.032*sin(a*5)?pale:fur);
        return [p.x,p.y,p.z,c];
      },true);
    }
  }

  // Assemble the entire arm rig in chest coordinates, then orient the weapon
  // along local +Z. Grip sockets are transformed into chest space for the IK rest pose.
  const arms=part('arms',torso,0,.286,0);
  const weapon=part('weapon',arms,detail?-.032:.113,detail?.014:.042,detail?.478:.536);
  weapon.rotation.set(detail?.164:0,detail?1.378:0,0,'YXZ');
  const shotgun=gun===1, rifle=gun===2;
  const paint=enemy?0xe64a45:orange;
  const receiver=rifle?0x45566b:shotgun?0x293a4a:0x344458;
  const tip=rifle?.929:shotgun?.814:.654;
  const rear=detail?-.491:-.436;
  box(ink,0,0,-.036,.187,.196,.537,.03);
  box(receiver,0,.036,-.062,.201,.121,.53,.019);
  box(rubber,0,.008,rear+.091,.129,.09,.254,.021);
  box(ink,0,-.034,rear,.133,.222,.084,.02,-.106);
  box(paint,0,-.033,rear-.03,.14,.224,.037,.017,-.106);
  box(black,0,-.143,-.172,.112,.197,.113,.018,-.23);
  box(ink,0,-.141,-.067,.063,.036,.149,.01);
  box(ink,0,-.12,.005,.063,.079,.036,.01);
  if(!shotgun){
    box(black,0,-.167,.127,.119,.215,.154,.012,-.158);
    box(rubber,0,-.246,.142,.14,.083,.159,.01,-.158);
    box(paint,0,-.273,.149,.145,.033,.155,.009,-.158);
  }
  box(paint,0,.004,.231,.212,.183,.192,.029);
  box(black,0,.102,.026,.123,.033,.496,.009);
  if(detail){
    for(let i=0;i<11;i++)box(rubber,0,.126,.215-i*.04,.14,.025,.027,.004);
    for(const s of signs){
      box(black,s*.097,.021,-.095,.025,.069,.18,.008);
      box(steel,s*.111,.021,-.114,.013,.044,.124,.004);
      for(let i=0;i<3;i++)box(ink,s*.106,.043,.275-i*.043,.011,.057,.021,.006,.252);
      box(cream,s*.108,.009,.087,.014,.071,.029,.005,-.48);
      box(yellow,s*.108,.009,.043,.014,.071,.029,.005,-.48);
      for(let i=0;i<3;i++)cyl(steel,s*.101,-.042,.059-i*.153,.013,.012,0,PI/2);
      box(paint,s*.115,-.034,-.224,.038,.021,.066,.004);
    }
  }
  if(shotgun){
    for(const s of signs){
      cyl(ink,s*.067,.045,.516,.072,.46);
      cyl(receiver,s*.067,.045,tip-.082,.081,.162);
      cyl(paint,s*.067,.045,tip-.019,.083,.047);
      cyl(black,s*.067,.045,tip+.006,.062,.009);
      cyl(steel,s*.067,.045,.416,.075,.024);
    }
    box(ink,0,-.053,.471,.233,.12,.338,.035);
    for(let i=0;i<5;i++)box(paint,0,-.07,.62-i*.04,.227,.079,.03,.011);
    box(paint,0,.121,.676,.044,.059,.031,.008);
  }else{
    cyl(rubber,0,.012,.428,.071,.325);
    box(receiver,0,.002,.385,.174,.158,.163,.018);
    cyl(steel,0,.012,.475,.082,.034);
    cyl(ink,0,.012,tip-.223,.044,.38);
    cyl(black,0,.012,tip-.096,.087,.19);
    cyl(paint,0,.012,tip-.02,.091,.051);
    cyl(black,0,.012,tip+.006,.064,.011);
    cyl(0x913821,0,.012,tip+.012,.042,.005);
    if(detail)for(let i=0;i<3;i++)cyl(receiver,0,.012,tip-.067-i*.033,.093,.017);
    if(rifle){
      box(ink,0,.113,.691,.034,.121,.046,.006);
      box(paint,0,.17,.691,.036,.022,.041);
      box(ink,0,.164,-.053,.086,.099,.198,.008);
      cyl(black,0,.223,-.07,.064,.387);
      for(const z of [-.232,.108])cyl(rubber,0,.223,z,.087,.109);
      cyl(paint,0,.223,.15,.089,.023);
      cyl(0x4cd2e7,0,.223,.165,.068,.01);
    }else{
      box(ink,0,.158,-.084,.133,.105,.139,.019);
      box(0x66edf2,0,.172,-.011,.089,.044,.008,.007);
      box(paint,0,.171,-.074,.139,.024,.048,.003);
    }
  }
  const muzzle=new T.Object3D();
  muzzle.name='muzzle';
  muzzle.position.set(0,shotgun?.045:.012,tip+.022);
  weapon.add(muzzle);
  use(arms);
  weapon.updateMatrix();
  for(const s of signs){
    const trigger=detail?s<0:s>0;
    const grip=new V(s*(trigger?.028:.057),trigger?-.137:-.088,trigger?-.161:shotgun?.346:.263).applyMatrix4(weapon.matrix);
    const upper=[s*.293,.111,.007],elbow=[s*(detail?.411:.353),-.093,detail?.198:trigger?.249:.358];
    const hand=grip.toArray();
    rod(cloth,upper,elbow,.145,.12);
    ball(rubber,...elbow,.126);
    rod(shell,elbow,hand,.115,.09);
    const cuff=new V(...elbow).lerp(grip,.686);
    rod(ink,cuff.toArray(),hand,.116,.09);
    ball(ink,...hand,.111,.11,.095);
    if(detail){
      for(let i=-1;i<=1;i++)ball(rubber,grip.x+i*.05,grip.y-.016,grip.z+.068,.028,.05,.038,-.064);
      ball(rubber,grip.x-s*.046,grip.y+.041,grip.z+.053,.048,.029,.049);
    }
    const scale=boss?1.43:1;
    box(shell,s*.37,.066,.044,.206*scale,.18*scale,.291*scale,.049,.073,0,-s*.48);
    box(accent,s*.412,.04,.05,.163*scale,.05,.304*scale,.019,.064,0,-s*.48);
    if(boss)rod(steel,[s*.422,.127,.052],[s*.60,.30,.036],.082,.004);
  }
  finish();
  return root;
}

export function createOperator(kind='fox',gun=0,lobby=false){
  const key=kind+':'+gun+':'+lobby;
  if(!templates.has(key))templates.set(key,build(kind,gun,lobby));
  const root=templates.get(key).clone();
  const find=name=>root.getObjectByName(name);
  const pivot=find('pivot'),torso=find('torso'),head=find('head'),arms=find('arms'),muzzle=find('muzzle');
  const eyes=find('eyes'),earL=find('leftEar'),earR=find('rightEar'),tail=find('tail');
  const legs=[find('leftLeg'),find('rightLeg')], boots=[find('leftBoot'),find('rightBoot')];
  const phase=lobby?0:Math.random()*TAU;
  let last=0,hike=phase;
  function animate(t,{move=0,shoot=0,reload=0,roll=0}={}){
    const dt=min(.06,max(0,t-last));
    last=t;
    hike+=dt*(7.2+7.8*move);
    const breathe=sin(t*2.54+phase),stride=sin(hike)*move;
    const tuck=sin(roll*PI),loading=sin(PI*reload);
    pivot.rotation.x=TAU*roll;
    pivot.position.y=1+.153*tuck+.063*sin(TAU*roll);
    torso.position.y=-.58+.021*breathe+.059*move*abs(cos(hike))-.062*loading-.073*tuck;
    torso.rotation.x=.144*move-.066*shoot+.17*tuck;
    torso.rotation.y=.11*stride+(lobby?.035*sin(t*1.76):0);
    head.rotation.x=-.039+.014*breathe-.053*move+.181*loading+.078*tuck;
    head.rotation.z=-(lobby?.044:0)+.019*sin(t*1.29)+stride*.026;
    head.rotation.y=lobby?-.121+.084*sin(t*.907):-.068*stride;
    if(eyes){
      const blink=(t+phase)%4.17;
      eyes.scale.y=.065+.935*min(1,abs(blink-2.84)/.089);
      const twitch=Math.pow(max(0,sin(t*3.35+phase)),17);
      earL.rotation.z=.037*breathe+.139*twitch+.60*tuck;
      earR.rotation.z=-.056*breathe-.177*twitch-.60*tuck;
      earL.rotation.x=.084*stride;
      earR.rotation.x=-.088*stride;
      tail.rotation.y=.195*sin(t*3.1+phase)+.128*stride+1.151*tuck;
      tail.rotation.z=.126*sin(t*2.28+phase)+.057*move;
    }
    arms.position.z=-.108*shoot-.089*loading;
    arms.position.y=.286+.019*breathe+.026*move*abs(stride);
    arms.rotation.x=-.11*move-.123*shoot-.129*loading;
    arms.rotation.z=-.817*loading+.041*stride;
    arms.rotation.y=-.103*stride-.286*loading+1.205*min(1,tuck*2.21);
    for(let i=0;i<2;i++){
      const step=i?stride:-stride,lift=max(0,(i?-1:1)*cos(hike))*move;
      const thigh=.83*step+.179*lift-.791*tuck, ankle=-.74*step+.412*lift+.879*tuck;
      // Compensate for hip swing so the sole clears the floor on the return step.
      const toe=thigh+ankle;
      const contact=.165*(cos(thigh)-1)+.248*(cos(toe)-1)+.067*sin(toe)+.185*abs(sin(toe));
      legs[i].rotation.x=thigh;
      legs[i].position.y=-.59+contact+.133*lift+.225*tuck;
      boots[i].rotation.x=ankle;
    }
  }
  animate(0);
  return {root,animate,muzzle};
}
