// Small, self-contained crew badges. Keep all reflections in the same light.
const ink='#112c42'
const pair=part=>part+'<g transform="translate(100 0) scale(-1 1)">'+part+'</g>'

function ears(rabbit,cat,fur){
 if(rabbit)return `<path fill="${fur}" d="M20 38C3 24 0 11 14 9Q30 6 35 29ZM63 29C65 8 76-2 85 5Q96 14 79 38Z"/>
 <path fill="#ff98ae" stroke="none" d="M16 19Q27 14 31 31L22 34ZM68 29Q76 4 83 10Q88 15 76 32Z"/>
 <path fill="#fffdf7" stroke-width="3.4" d="M9 25Q3 9 16 9Q28 9 27 17Q15 15 9 25Z"/>`
 return pair(cat?
   `<path fill="${fur}" d="M10 39Q3 6 15 10Q27 13 37 24Z"/>
    <path fill="#ffa8a2" stroke="none" d="M14 31L13 16Q23 20 26 26Z"/>`:
   `<path fill="${fur}" d="M13 40Q4 25 7 6Q19 5 37 21Z"/>
    <path fill="#633633" stroke="none" d="M9 20L9 8Q16 8 23 13Z"/>
    <path fill="#ffc099" stroke="none" d="M15 31L13 16Q22 17 28 24Z"/>`)
}

function eye(x){
 return `<g transform="translate(${x} 56)" stroke="none">
 <ellipse rx="7.6" ry="9.5" fill="#191929"/>
 <path fill="#b76334" d="M-5 4Q0 7 5 4Q0 12-5 4Z"/>
 <circle fill="white" cx="-2.4" cy="-3.4" r="2.8"/><circle fill="#ffedb0" cx="3.5" cy="3" r="1.4"/></g>`
}

export function portrait(kind){
 const rabbit=kind==='rabbit',cat=kind==='cat'
 const [fur,shell,trim,accent]=rabbit?['#fffdf6','#7162ad','#cab7ff','#ff678f']:
   cat?['#91accb','#22566a','#62edd4','#17c6ae']:['#ff8b29','#23516d','#609bb7','#ff6724']
 const face=rabbit?'M12 43Q7 58 12 69Q21 85 50 85T88 69Q93 58 88 43Z':
   'M13 40Q11 55 5 61L12 63L7 68Q22 85 50 85T93 68L88 63L95 61Q89 55 87 40Z'
 return `<svg class="portrait" aria-hidden="true" viewBox="0 0 100 100" stroke="${ink}" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${shell}" d="M16 90Q20 74 50 74T84 90Q50 104 16 90Z"/>
 <path fill="${accent}" d="M29 78H71L69 89Q50 99 31 89Z"/>
 ${ears(rabbit,cat,fur)}
 <path fill="${fur}" stroke="none" d="${face}"/>
 <g stroke="none">
 ${rabbit?'':`<path fill="#fff6df" d="M11 59Q18 57 33 69Q43 61 50 61T67 69Q82 57 89 59L87 63L91 68Q75 84 50 84T9 68L13 63Z"/>`}
 <path fill="#d5a98d" opacity=".33" d="M13 70Q50 90 87 70Q75 84 50 84T13 70Z"/>
 ${cat?'<path fill="#435674" d="M37 40L44 51L45 40H48L50 55L53 40H55L56 51L63 40Z"/>':''}
 ${pair('<ellipse cx="22" cy="66" rx="6.5" ry="3.5" fill="#ff8b86"/>')}
 </g>
 <path fill="none" d="${face}"/>
 ${eye(32)}${eye(68)}
 <path fill="${rabbit?'#d96182':ink}" stroke="none" d="M45 64Q50 62 55 64Q56 67 50 70Q44 67 45 64Z"/>
 <path fill="none" stroke-width="2.9" d="M42 71Q46 76 50 70Q54 76 58 71"/>
 ${cat?pair('<path stroke-width="2.4" d="M22 68L8 65M23 72L11 75"/>'):''}
 ${pair(`<rect x="4" y="39" width="13" height="21" rx="5" fill="${shell}"/><path stroke="${accent}" stroke-width="4" d="M10 47V52"/>`)}
 <path fill="${shell}" d="M9 44Q11 ${rabbit?21:12} 50 ${rabbit?21:12}T91 44Z"/>
 ${rabbit?'':'<path stroke="#fff0c0" stroke-width="3" d="M54 15V23"/><path stroke="'+accent+'" stroke-width="4" d="M46 15V23"/>'}
 ${pair(`<path stroke="${trim}" stroke-width="4" d="M16 36L21 36"/>`)}
 <path fill="#ff9b17" d="M22 29Q50 23 78 29L76 42Q63 46 50 41Q37 46 24 42Z"/>
 <path fill="#ffdc44" stroke="none" d="M26 35Q50 31 74 35V40Q63 43 50 38Q37 43 26 40Z"/>
 <path fill="none" stroke="#fffbe0" stroke-width="4" d="M31 39L38 30M62 39L69 31"/>
 <path stroke="#fffbe0" stroke-width="2.2" d="M40 38L46 30"/>
 </svg>`
}
