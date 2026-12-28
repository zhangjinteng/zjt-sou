// Original silhouettes for the wide 340 × 116 map cards. The right half
// stays visible behind the lobby's map-name overlay.
const path=(fill,d)=>`<path fill="${fill}" d="${d}"/>`
const line=(color,w,d)=>`<path fill="none" stroke="${color}" stroke-width="${w}" d="${d}"/>`
const disk=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const at=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`
const cream='#fff9dd',navy='#203852',red='#ed4f46',yellow='#ffca35'
const hills=(a,b)=>path(a,'M0 55 60 29 121 63 172 46 214 68 300 24 340 39V116H0Z')+
 path(b,'M0 68Q65 41 155 74T340 58V116H0Z')
const clouds=(color)=>path(color,'M0 102q19-25 44-9 18-24 46 2 23-8 42 8 55 5 85-3 21-23 47-9 8-22 37-12 18-19 40-12v51H0Z')
const pinkTree=line('#84335d',9,'M-5 0 0-29 14-44M0-23-17-37')+
 disk(-17,-47,23,'#da5392')+disk(14,-47,25,'#f980ae')+disk(-2,-63,21,'#ffacc7')+
 disk(-28,-53,14,'#ffbcd4')+disk(23,-54,15,'#ffcee4')+disk(-9,-67,9,'#fff5e8')
const mill=path(cream,'M-3 0-1-52H1L4 0Z')+path('#3a6585','M0 0 1-52 5 0Z')+
 [15,135,255].map(angle=>`<path fill="white" stroke="#5a8cb2" stroke-width="1.2" transform="translate(0 -52) rotate(${angle})" d="M-1 0-4-11 0-39 3-13 2 0Z"/>`).join('')+disk(0,-52,5,red)
const moon=path('#221f54','M0 0H340V116H0Z')+
 [[15,25],[54,52],[100,21],[133,49],[165,13],[284,42],[319,16],[271,6],[119,8],[24,73],[188,66]].map(([x,y])=>disk(x,y,1.8,cream)).join('')+
 disk(65,34,24,'#965bc7')+disk(61,30,20,'#ff82af')+line('#ffe495',5,'M27 51 103 16')
const crystal=(color,shadow)=>path(color,'M0 0-13-25 1-46 12-28Z')+
 path(shadow,'M0 0 1-46 12-28Z')+path(cream,'M-9-25 0-39-6-22Z')
const palm=path('#304360','M-6 0-3-42H3L6 0Z')+path('#138580','M0-42q-24-32-33-2l23 1q-27 1-20 24l27-20Q5-22 29-27L12-43l22 3Q22-66 4-46 4-74-19-63Z')
const pop=(color)=>line(cream,6,'M0 0V-30')+disk(0,-44,22,color)+line(cream,5,'M1-44c0-6-7-7-9-2-4 9 12 16 18 5 8-16-16-27-25-12')
const skyline=Array.from({length:15},(_,i)=>{
 const h=20+(i*31)%61,x=i*24
 return path(i%2?'#343462':'#544388',`M${x} 90v-${h}h23v${h}Z`)+
  line(i%2?'#f581dd':'#54fdff',3,`M${x+4} ${95-h}h10m-10 7h6m5 0h3m-14 7h14`)
}).join('')
const cards={
 shrine:hills('#aa8fbb','#7d5885')+path('#f191b0','M0 116V87L340 69V116Z')+
  path(cream,'M134 116 210 80H245L280 116Z')+
  at(109,89,.64,pinkTree)+at(46,105,1.25,pinkTree)+at(320,93,.93,pinkTree)+
  path('#732b50','M173 98 178 35H190L187 98ZM252 98 248 35H261L267 98Z')+
  line('#fc4632',9,'M179 90 183 30M260 90 255 30M161 46H278M161 26Q215 39 276 26')+
  path(navy,'M145 11Q218 29 292 11L282 24Q216 40 154 24Z')+path(yellow,'M212 29H226V53H212Z')+
  line('#ffefbf',3,'M181 51q36 23 75 0M196 61v7m46-7v7')+disk(141,70,4,cream)+disk(301,103,5,cream),
 farm:hills('#58ab70','#eeda59')+path('#f5ac30','M0 66 338 92V116H0Z')+
  line('#ffe17a',6,'M0 109 187 83 69 116M130 116 204 82 199 116M241 116 225 83 320 116')+
  at(109,79,.74,mill)+at(153,81,.52,mill)+
  path('#b43632','M181 91V56L209 33H264L288 57V91Z')+
  path(red,'M181 91V53L209 30 239 53V91Z')+path(navy,'M172 57 184 34 209 21H261L281 31 297 57H237L227 39 209 30 190 40 181 57Z')+
  path('#853336','M195 91V62H224V91Z')+line(cream,4,'M195 91V62H224V91L195 62M224 62 195 91M209 45v5M248 65h6m11 0h6')+
  line('#e59520',14,'M17 116 13 57m18 59 12-49m7 49 21-36M326 116l5-60m-22 61-9-43')+
  line('#ffe885',7,'M12 68 2 54m16 21 8-21m15 22-4-18m9 21 12-16m271 6-10-15m13 20 8-14'),
 ruins:hills('#63c7a1','#307971')+path('#2cb9b3','M0 87H340V116H0Z')+
  path('#2a4852','M105 112V91H136V75H154V59H175V37H255V59H273V75H296V91H316V112Z')+
  path('#5b9376','M135 94H297V84H273V67H255V52H175V67H154V84H135Z')+
  path('#a2c784','M110 111H315V99H110ZM142 86H289V78H142ZM167 68H263V60H167Z')+
  path('#ffe078','M201 57H228L252 113H175Z')+line('#a15d3d',4,'M197 69H232M190 84H238M185 100H244')+
  disk(215,35,30,'#faaf36')+disk(215,35,24,navy)+at(215,56,.91,crystal('#3ef3c0','#11978b'))+
  at(38,118,1.72,palm)+at(103,100,.87,palm)+at(321,117,1.55,palm),
 wind:hills('#54b6aa','#89ce5a')+path('#4ea969','M0 76Q130 51 340 105V116H0Z')+
  at(90,78,.58,mill)+at(155,81,.91,mill)+at(234,94,1,mill)+at(319,76,.62,mill)+
  path('#1b5788','M10 82H121L99 109H-12ZM175 91H288L317 116H205Z')+
  line('#87d6ff',2,'M-3 96H110M27 82 6 109M65 82 45 109M100 82 79 109M188 103H301M199 91 228 116M234 91 262 116M270 91 299 116')+
  [119,128,141,160,171,184,330].map(x=>disk(x,96+x%16,4,yellow)).join(''),
 neon:path('#483794','M0 0H340V116H0Z')+disk(165,43,35,'#fd6abb')+skyline+
  path('#231f4a','M0 87H340V116H0Z')+line('#23e5fa',4,'M0 94H121L60 116M340 94H268L302 116')+
  path('#f442ac','M182 92V25L207 39H249L276 21V92Z')+
  path('#2e1c52','M189 91V39L206 49H249L269 36V91Z')+
  line('#5cf9ff',5,'M206 61v7m44-7v7m-32 5q6 9 11 0 4 9 11 0')+
  line('#ff92c8',3,'M179 71h17m-13 9 14-5m79-4H260m14 9-15-5M116 96 77 114M247 95l26 19'),
 orbit:moon+path('#857bc3','M0 73 60 58 113 87 232 68 301 58 340 77V116H0Z')+
  path('#bcb4e8','M0 101Q50 61 129 92Q204 64 340 80V116H0Z')+
  line('#746199',8,'M38 94h39m36 9h26m149-15h21')+
  path(red,'M210 52Q187 58 187 91L209 80H249L268 91Q268 59 246 52Z')+
  path(cream,'M210 81Q193 29 228 5Q261 31 246 81Z')+path(red,'M208 29Q215 13 228 5Q240 14 247 29Z')+
  disk(228,50,13,navy)+disk(228,50,9,'#45dafa')+path(yellow,'M213 84H244L228 116Z')+clouds('#ece9fc'),
 candy:hills('#fa9dd6','#a06ac7')+at(137,95,.9,pop('#3ed0c3'))+at(311,85,.8,pop('#ed598d'))+
  path('#e77550','M167 104V74H183V47H201V24H245V47H262V74H280V104Z')+
  line(cream,8,'M170 92H277M187 62H260M208 37H242')+
  line('#fc66a6',13,'M164 74H282M181 46H263M199 24H247')+disk(224,11,10,red)+
  clouds('#ffcee9')+at(35,120,1.48,pop('#f85989'))+at(83,115,1.05,pop('#8674f1')),
 lava:path('#ff924a','M0 0H340V116H0Z')+disk(160,45,38,'#ffe774')+
  path('#9b3940','M0 48 40 27 74 43 99 12 152 69 237 32 292 73 340 31V116H0Z')+
  path('#ff4923','M79 47 99 12 135 52 97 32Z')+
  path('#362945','M0 91 55 63 119 98 158 73V25H169V37H178V25H190V47H237V25H249V37H259V25H271V78L340 58V116H0Z')+
  path(yellow,'M190 95V84A24 24 0 0 1 238 84V95L279 116H117Z')+
  path('#f74c21','M204 90V82A10 10 0 0 1 224 82V98L258 116H159Z')+
  line('#ff9442',6,'M174 53v11m80-11v11M34 74l-7 14 21 8-17 22m261-35 22 13-5 20')+
  at(68,100,1.22,crystal('#ff7331','#f42735'))+at(316,113,.7,crystal('#ff7331','#f42735')),
 coral:path('#17b9ce','M0 62H340V116H0Z')+path('#ffe8ba','M99 89 152 76H285L332 88 223 101Z')+
  path(cream,'M142 83V59H159V46H180V24H201V43H216V61H238V45H259V66H276V83Z')+
  path('#2660b4','M151 46a18 17 0 0 1 36 0Zm22-21a18 18 0 0 1 36 0Zm56 21a19 18 0 0 1 38 0Zm-46 38V70a12 12 0 0 1 24 0v14Z')+
  line('#3d85ba',5,'M165 56v10m81-8v10m-57-34v8m30 31v7')+
  at(285,84,1.2,palm)+at(96,90,.8,palm)+line(cream,3,'M9 80h50m78 28h41m87-9h20')+
  line('#ff7168',11,'M58 118 44 74m4 22-19-4-6-25m30 38 20-15 2-18m227 46 6-41m-4 25 21-8 7-23'),
 airfield:hills('#469da2','#96c760')+
  path('#586889','M61 116 190 72H245L333 116Z')+line(cream,5,'M185 112l17-11m5-6 11-7')+
  path(cream,'M80 89 86 48H114L119 89Z')+path(red,'M82 79 84 65H116L118 79Z')+
  path(navy,'M75 55 68 27H133L124 55Z')+path('#6eedff','M80 48 77 34H124L119 48Z')+
  line(cream,4,'M99 26V10M83 11h32')+
  `<g transform="rotate(-12 230 56)" stroke="#713445" stroke-width="3">
  <path fill="#fdbe2d" d="M167 59 154 24H173L188 44H261V74Z"/>
  <path fill="#a7f3ff" d="M201 45Q208 13 234 45Z"/>
  <path fill="#f25034" d="M219 28H256V75H219ZM178 22H263V32H178ZM186 62H268V72H186Z"/>
  <path fill="#fff6df" d="M250 38H266V67H250Z"/>
  <path stroke-width="6" d="M271 29V79M201 33V62M238 33V62"/>
  <circle fill="#3f455a" cx="234" cy="79" r="7"/></g>`+clouds('#e1f7ff')
}

export function postcard(id,mode){
 const tint=mode===2?'#171454':mode===1?'#ee5338':''
 return cards[id]+(tint?`<rect width="340" height="116" fill="${tint}" opacity="${mode===2?.4:.2}"/>`:'')
}
