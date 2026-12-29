// Baked into the helmet mesh. +Z faces the player when the guard looks downscreen.
const ink=0x172037, red=0xff353d, brass=0xd67b1b, gold=0xffbd24, ivory=0xffedbe;

export function guardKit(g,kind){
  const {loft,rod,box,surface}=g;
  if(kind==='bot'){
    // Harbour patrol beacon with a silver collar and two swept-back signal tabs.
    loft(ink,[
      [.57,.217,.217,0,-.036],[.628,.217,.217,0,-.036],
      [.651,.195,.195,0,-.036,0x92a9bc],[.651,.165,.165,0,-.036,ivory]
    ],12);
    loft(red,[
      [.64,.17,.17,0,-.036,0xbd1336],[.74,.164,.164,0,-.036],
      [.79,.126,.126,0,-.036,0xff624a],[.808,.074,.074,0,-.036,0xff9866],
      [.811,.001,.001,0,-.036,ivory]
    ],12);
    for(const s of [-1,1]){
      rod(ink,[s*.47,.291,-.29],[s*.655,.398,-.506],.109,.079);
      rod(red,[s*.65,.395,-.5],[s*.73,.441,-.593],.085,.066);
    }
  }else if(kind==='sentry'){
    // Oversized chamfered ear guards. Each orange plate leans in towards the dome.
    const rim=[[.68,1],[1,.8],[1,-.8],[.68,-1],[-.68,-1],[-1,-.8],[-1,.8],[-.68,1]];
    const rows=[
      // Height, distance from centre, half-width, half-length, colour.
      [.13,.675,.107,.206,ink],[.21,.68,.155,.32,ink],
      [.25,.671,.163,.366,0xcb4814],[.492,.597,.187,.384,0xff761a],
      [.604,.55,.173,.344,0xff9319],[.647,.536,.137,.304,0xffbd47]
    ];
    for(const s of [-1,1]){
      const vertex=(i,j)=>{
        const [x,z]=rim[i], [y,c,w,d,tint]=rows[j];
        return [s*c+w*x,y,d*z-.044,tint];
      };
      const last=rows.length-1;
      surface(ink,8,last,(u,v,j)=>vertex(u*8,j),true);
      surface(ink,3,1,(u,v)=>vertex(v?3*u:7-3*u,0));
      surface(ink,3,1,(u,v)=>vertex(v?7-3*u:3*u,last));
      box(ivory,s*.536,.648,.123,.247,.01,.08);
      for(let i=0;i<3;i++)box(ink,s*.536,.649,-.066-i*.083,.195,.012,.039);
    }
  }else if(kind==='boss'){
    // A rolled gold band and six flared points around a scarlet velvet cap.
    loft(brass,[
      [.541,.303,.303,0,-.036],[.621,.337,.337,0,-.036,gold],
      [.651,.34,.34,0,-.036,ivory],[.66,.313,.313,0,-.036,gold]
    ],18);
    loft(red,[
      [.613,.301,.301,0,-.036,0x8a0b34],[.731,.269,.269,0,-.036,0xda1640],
      [.798,.173,.173,0,-.036],[.82,.001,.001,0,-.036,0xff8352]
    ],12);
    const crown=(u,j)=>{
      const peak=Math.round(u*12)%2===0, a=u*Math.PI*2;
      const radius=peak?.399:.334, tip=peak?.879:.714;
      const [r,y,tint]=[[.312,.641,brass],[radius,tip,gold],
        [radius-.048,tip,ivory],[.268,.63,brass]][j];
      return [r*Math.sin(a),y,r*Math.cos(a)-.036,tint];
    };
    // Split at the sharp edge so the bright lip has its own upward-facing normals.
    for(let edge=0;edge<3;edge++)surface(gold,12,1,(u,v)=>crown(u,edge+v),true);
    box(red,0,.712,.32,.097,.097,.043,0,0,0,Math.PI/4);
    for(const s of [-1,1])rod(gold,[s*.534,.524,.035],[s*.566,.573,.034],.111,.092);
  }
}
