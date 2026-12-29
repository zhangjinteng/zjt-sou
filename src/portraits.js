// Shared by the lobby and roster. Flat layers keep the silhouettes legible at badge size.
const ink='#112c42'
const pair=part=>part+'<g transform="translate(100 0) scale(-1 1)">'+part+'</g>'

const paints={
 fox:{fur:'#ff872b',shell:'#245072',rim:'#548ab0',accent:'#ff652a',iris:'#ed8830'},
 rabbit:{fur:'#fffdf6',shell:'#7260be',rim:'#ad98ff',accent:'#ff648f',iris:'#8e79f5'},
 cat:{fur:'#94afc5',shell:'#125266',rim:'#388798',accent:'#2ad7b7',iris:'#11baa6'}
}
function ears(kind,fur){
 if(kind==='rabbit')return `<path fill="${fur}" d="M19 39C3 25-1 9 13 8Q28 4 36 30ZM62 25C65 6 75-2 84 5Q97 12 80 37Z"/>
 <path fill="#ffa3b3" stroke="none" d="M12 23Q22 12 31 30L22 33ZM68 27Q76 4 83 10Q88 15 75 32Z"/>
 <path fill="${fur}" stroke-width="3.4" d="M8 26Q2 9 16 8Q26 8 27 16Q15 14 8 26Z"/>`
 return pair(kind==='cat'?
   `<path fill="${fur}" d="M10 39Q3 4 14 9Q27 13 37 24Z"/>
    <path fill="#ffb1a5" stroke="none" d="M14 31L13 15Q23 20 26 26Z"/>`:
   `<path fill="${fur}" d="M13 42Q4 25 7 5Q19 4 37 21Z"/>
    <path fill="#633633" stroke="none" d="M9 20L9 7Q16 7 23 12Z"/>
    <path fill="#ffe0b1" stroke="none" d="M15 32L13 15L20 20L20 17L29 25Z"/>`)
}

function eyes(kind,iris){
 const eye=`<ellipse rx="8" ry="9.7" fill="#162032"/>
 <path fill="${iris}" d="M-6 3Q0 8 6 3Q1 14-6 3Z"/>
 <circle fill="white" cx="-2.5" cy="-3.4" r="2.9"/><circle fill="#fffeda" cx="3.8" cy="3" r="1.4"/>`
 return `<g stroke="none"><g transform="translate(32 56)">${eye}</g><g transform="translate(68 56)">${eye}</g></g>
 ${pair(kind==='rabbit'?'<path stroke-width="2.6" d="M25 54L22 52M27 51L24 48"/>':
   kind==='cat'?'<path fill="#526786" stroke="none" d="M20 46L40 50L42 46Z"/><path stroke-width="2.6" d="M24 47L39 50"/>':
   '<path fill="#fff4cd" stroke="none" d="M20 53Q22 45 29 46Z"/>')}`
}

function face(kind,{fur,iris}){
 const rabbit=kind==='rabbit',cat=kind==='cat'
 const shape=rabbit?'M12 40Q5 58 12 69Q21 85 50 85T88 69Q95 58 88 40Z':
   'M13 40Q11 55 5 61L12 63L7 68Q22 85 50 85T93 68L88 63L95 61Q89 55 87 40Z'
 return `<path fill="${fur}" stroke="none" d="${shape}"/>
 <g stroke="none">
 ${cat?`<path fill="#465d7b" d="M37 39L44 52L45 39H46L50 56L54 39H55L56 52L63 39Z"/>
  ${pair('<path fill="#465d7b" d="M11 51L21 56L12 56L22 62L9 60Z"/>')}`:''}
 ${rabbit?'':`<path fill="#fff6df" d="M11 59Q18 57 33 69Q43 61 50 61T67 69Q82 57 89 59L87 63L91 68Q75 84 50 84T9 68L13 63Z"/>`}
 <path fill="${rabbit?'#eadced':'#f5dbbf'}" d="M11 69Q50 91 89 69Q75 84 50 84T11 69Z"/>
 ${pair(`<ellipse cx="22" cy="66" rx="6.5" ry="3.5" fill="${rabbit?'#ff9eb1':'#ff9780'}"/>`)}
 </g>
 <path fill="none" d="${shape}"/>
 ${eyes(kind,iris)}
 ${kind==='fox'?'<path fill="#582733" stroke-width="2.5" d="M41 70Q50 74 59 70Q51 87 41 70Z"/><path fill="#ff8d82" stroke="none" d="M45 75Q50 72 55 75Q50 80 45 75Z"/>':
 '<path fill="none" stroke-width="2.9" d="M42 71Q46 76 50 69Q54 76 58 71"/>'}
 <path fill="${rabbit?'#de6382':ink}" stroke="none" d="M45 64Q50 62 55 64Q56 67 50 70Q44 67 45 64Z"/>
 ${cat?pair('<path stroke-width="2.4" d="M22 68L8 65M23 72L11 75"/>'):''}`
}

function visor(kind){
 if(kind==='fox')return `<path fill="#c84e16" d="M17 30Q50 24 83 30L79 44Q63 49 50 41Q37 49 21 44Z"/>
 <g stroke="none"><path fill="#ffa315" d="M20 32Q50 28 80 32L77 42Q62 46 50 39Q38 46 23 42Z"/>
 ${pair('<path fill="#ffdf45" d="M22 36Q34 38 48 34L47 40Q37 45 23 42Z"/>')}</g>
 <path d="M48 30Q50 34 48 39H52Q50 34 52 30Z" stroke-width="2"/>`
 if(kind==='cat')return `<path fill="#0d948a" d="M16 30L23 26H77L84 30L81 42L63 45L56 41H44L37 45L19 42Z"/>
 <path fill="#19d7ba" stroke="none" d="M19 32L25 30H75L81 32L79 40L64 43L55 39H45L36 43L21 40Z"/>
 <path fill="#7affdc" stroke="none" d="M20 36L35 38L50 34L65 38L80 36L79 40L64 43L55 39H45L36 43L21 40Z"/>`
 return `<path fill="#5585e0" d="M17 35L23 28L50 27L77 28L83 35L78 44L62 46L50 42L38 46L22 44Z"/>
 <path fill="#8eeaff" stroke="none" d="M20 35L25 31L50 30L75 31L80 35L77 42L62 44L50 40L38 44L23 42Z"/>
 ${pair('<path fill="#d7ffff" stroke="none" d="M20 35L36 39L50 30L50 40L38 44L23 42Z"/><path fill="#56c2ed" stroke="none" d="M25 31L36 39L20 35Z"/>')}`
}

function insignia(kind){
 if(kind==='fox')return `<path fill="#ffdb29" stroke-width="2.2" d="M48 10H56L52 17H58L46 29L48 21H42Z"/>`
 if(kind==='cat')return `<path stroke-width="2.6" fill="#ffbd33" d="M40 12L50 9L60 12Q60 23 50 28Q40 23 40 12Z"/>
 <path fill="#fff2a4" stroke="none" d="M43 14L50 12V25Q43 20 43 14Z"/>`
 return `<g stroke="#ebffff" stroke-width="1.9">
 <path d="M50 12V26M44 15L56 23M44 23L56 15M48 14H52M48 24H52"/></g>
 <g transform="translate(74 19) rotate(16)" stroke-width="2.7">
 <path fill="#ff6b99" d="M-1 0Q-14-12-14-2Q-14 12-1 4Q13 13 13-1Q13-12-1 0Z"/>
 <path fill="none" stroke="#ffc5cb" stroke-width="2.6" d="M-10-2L-6 0M6 0L9-2"/>
 <circle cy="2" r="4.4" fill="#ff9ab6"/></g>`
}

export function portrait(kind){
 const style=paints[kind], {shell,rim,fur,accent}=style
 return `<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${shell}" d="M16 90Q20 74 50 74T84 90Q50 104 16 90Z"/>
 <path fill="${accent}" d="M29 78H71L69 89Q50 99 31 89Z"/>
 <path stroke="#fff3c7" stroke-width="2.2" d="M37 87L50 90"/>
 ${ears(kind,fur)}
 ${face(kind,style)}
 ${pair(`<rect x="4" y="37" width="13" height="21" rx="5" fill="${shell}"/><path stroke="${accent}" stroke-width="4" d="M10 46V51"/>`)}
 <path fill="${shell}" d="M8 43Q9 11 50 11T92 43L50 40Z"/>
 <path fill="${rim}" stroke="none" d="M16 28Q28 10 63 14Q38 14 16 32Z"/>
 ${pair(`<path stroke="${accent}" stroke-width="3.5" d="M14 35H20"/>`)}
 ${visor(kind)}
 <path fill="none" stroke="#fffdf1" stroke-width="3.5" d="M27 40L35 31M60 40L68 31"/>
 <path stroke="#fffdf1" stroke-width="1.7" d="M36 39L42 31M69 39L74 33"/>
 ${insignia(kind)}
 ${kind==='fox'?'<path fill="none" stroke-width="2.6" d="M9 53Q4 72 29 74"/><rect fill="#456783" x="25" y="71" width="10" height="6" rx="3" stroke-width="2.6"/>':''}
 </svg>`
}
