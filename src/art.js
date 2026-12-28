import {createElement, ArrowRight, ArrowLeft, ChevronRight, ChevronLeft, ChevronsRight, Package, PackageOpen, Backpack, Medal, Map, MapPin, Target, Crosshair, ShieldPlus, Shield, Heart, Settings, Volume2, VolumeX, CircleHelp, X, Plus, Check, LockKeyhole, TriangleAlert, Trophy, Flag, Skull, RotateCcw, Pause, Play, Scan, Clock3, RefreshCw, Hand, Eye, Zap, Swords, Rocket, CircleDollarSign, MoonStar, Sun, Sunset, Trash2, LogOut, House, Wrench,Cookie,BatteryCharging,Telescope,Compass,Radio,Cpu,Shell,Gem,Crown,BriefcaseMedical, Expand, Maximize, Minimize, MousePointer2, CircleUserRound, MessageCircleQuestion, Waves, PawPrint, Star, ArrowUp, ListChecks, Settings2, Navigation, CircleCheck, Bolt, Coins, Send, MousePointerClick, Timer, ArrowDownToLine} from 'lucide'
const icons={ArrowRight, ArrowLeft, ChevronRight, ChevronLeft, ChevronsRight, Package, PackageOpen, Backpack, Medal, Map, MapPin, Target, Crosshair, ShieldPlus, Shield, Heart, Settings, Volume2, VolumeX, CircleHelp, X, Plus, Check, LockKeyhole, TriangleAlert, Trophy, Flag, Skull, RotateCcw, Pause, Play, Scan, Clock3, RefreshCw, Hand, Eye, Zap, Swords, Rocket, CircleDollarSign, MoonStar, Sun, Sunset, Trash2, LogOut, House, Wrench,Cookie,BatteryCharging,Telescope,Compass,Radio,Cpu,Shell,Gem,Crown,BriefcaseMedical, Expand, Maximize, Minimize, MousePointer2, CircleUserRound, MessageCircleQuestion, Waves, PawPrint, Star, ArrowUp, ListChecks, Settings2, Navigation, CircleCheck, Bolt, Coins, Send, MousePointerClick, Timer, ArrowDownToLine}
const cache={}
export const I=id=>cache[id]??(cache[id]=createElement(icons[id],{'stroke-width':2.7,'aria-hidden':'true'}).outerHTML)
const svg=(w,h,body,cl='art')=>`<svg aria-hidden="true" viewBox="0 0 ${w} ${h}" class="${cl}" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`
export const coin=svg(48,48,`<g transform="rotate(15,24,24)" stroke="#562f18" stroke-width="3">
<circle cx="24" cy="25" r="21" fill="#db730e"/><circle cx="24" cy="22" r="20" fill="#ffce29" stroke="#974513"/>
<circle cx="24" cy="22" r="15" fill="#ed8a13" stroke="#fff184" stroke-width="2"/>
<path d="M14 24C14 20 20 15 24 15S34 21 34 24 31 29 24 28 14 29 14 24" stroke="none" fill="#ffe770" transform="translate(0 3)"/>
<g fill="#ffe770" stroke="none"><circle cx="15" cy="18" r="3.2"/><circle cx="23" cy="13" r="3.5"/><circle cx="32" cy="16" r="3.3"/></g>
<path d="M7 19Q10 7 21 5" fill="none" stroke="#fff6a5" stroke-width="4"/></g>`,'coin')
export const logo=svg(98,96,`<g stroke="#122e41" stroke-width="5">
<path fill="#ff8822" d="M8 9 35 20Q48 14 62 20L89 8 85 47 94 59 69 82 50 89 26 82 4 59 12 47Z"/>
<path stroke-width="3.5" fill="#923c23" d="m15 19 6 23 10-13zM79 19 76 42 65 29Z"/>
<path fill="#fff6df" stroke="none" d="m8 59 7-8q16-1 34 17 20-19 34-17l7 8Q51 108 8 59"/>
<path fill="#142c39" stroke-width="2" d="M25 44 42 49Q39 65 29 57ZM73 44 56 49Q58 65 69 57ZM43 65Q50 62 55 65L49 72Z"/>
<path fill="#354e58" d="M15 40Q16 10 49 10 80 10 83 40L71 33 53 40 40 40 27 33Z"/>
<path fill="#ffb620" stroke-width="4" d="M14 26 39 22 71 25 81 27 80 39 63 42 49 37 36 43 17 40Z"/>
<path stroke="white" stroke-width="4" d="m33 27-8 9m17-10-6 10m31-6-6 6"/>
<path d="M15 53Q19 81 45 78" fill="none"/><rect x="4" y="40" width="13" height="22" fill="#486375" rx="5"/><rect x="39" y="74" width="12" height="7" rx="3" fill="#173146"/>
</g>`,'emblem')
const sticker=inner=>svg(90,80,'<g stroke="#132b40" stroke-width="3.8">'+inner+'</g>','sticker')
export const badges={
 store:sticker(`<path fill="#c77723" d="m8 14 49-6 25 12v44l-51 8-23-14z"/><path fill="#feba49" d="m8 14 24 12 50-6-25-12z"/><path fill="#ffd166" d="M32 26 82 20V64L32 72Z"/><path fill="#c07225" stroke-width="2.4" d="m39 36 35-5v25l-35 6z"/><path stroke="#ffc357" stroke-width="6" d="m41 38 31 16m0-20L41 59"/><path fill="#526c72" d="m18 19 49-6 8 4-49 6v25l-8-4zm25-7 8-2 22 12v12l-9 1V23Z"/><path stroke="#fff2b7" stroke-width="3" d="m35 29 23-3M11 19l1 11"/><path fill="#597585" d="m7 49 10 5v10L7 58zm75 4-10 2v10l10-1zM32 61l10-1v10l-10 2z"/>`),
 gear:sticker(`<path fill="none" stroke-width="6" d="M33 16Q45-2 57 16M17 48Q-1 30 19 20M70 23L79 8"/>
<rect x="8" y="34" width="74" height="30" rx="7" fill="#d98b2c"/><rect x="17" y="14" width="55" height="57" rx="12" fill="#207a80"/>
<rect x="19" y="13" width="51" height="27" rx="9" fill="#62cebd"/><path fill="#4bb9a7" d="M17 26Q42 35 72 26L71 38 64 43H27L18 37Z"/>
<rect fill="#ffc23f" x="25" y="42" width="40" height="26" rx="5"/><rect x="34" y="30" width="20" height="11" rx="2" fill="#ffe58b"/><path stroke="#fff4af" stroke-width="4" d="M32 48h25"/><path stroke="white" stroke-width="4" d="M38 57h12M44 52v10"/><path stroke="#baf9ee" d="M26 23q0-4 7-4h13"/>`),
 tasks:sticker(`<g transform="rotate(10,45,40)"><rect x="16" y="10" width="55" height="62" rx="6" fill="#e99137"/><path fill="#fff2cd" stroke-width="2.5" d="M23 17h42v47H23Z"/><path fill="#5998bb" d="M30 20V9h8a7 7 0 0 1 14 0h8v11z"/><path stroke="#c6e8ff" d="M40 14h10"/>
<path d="m29 31 4 4 7-8m-11 19 4 4 7-8" fill="none" stroke="#168b74" stroke-width="4.5"/><path stroke="#365167" d="M46 31h12M46 46h9M29 57h12"/>
<path fill="#ffc333" d="m54 55 19-29 9 6-20 29-11 4z"/><path fill="#ff7752" d="m73 26 4-6 9 6-4 6z"/></g>`)
}
export function gunArt(id){
 const grip=`<path d="M75 43h30l-2 13q-1 4-6 4H78" fill="none"/>
 <path d="M91 45q-3 6 1 11" fill="none" stroke-width="2.6"/>
 <path d="M65 40h20l-8 23 2 5-3 3H57q-3 0-2-4z" fill="#34485e"/>
 <path d="M70 48l-6 18" stroke="#6b8596" stroke-width="4"/>
 <path d="M75 53l-3 9" stroke-width="2.4"/>`
 const receiver=`<path fill="#14283b" d="M65 32h27v8H65z"/>
 <path stroke="#86a3b5" stroke-width="2.5" d="M69 36h14"/>
 <circle cx="57" cy="37" r="2.4" stroke="none" fill="#d4edf0"/>
 <path d="M99 34l4 7" stroke="#ffd24d"/><path d="M106 34l4 7" stroke="#fff4cb"/>`
 const art=[
 // 蜂鸟 · compact stock, reflex sight, deep box magazine and short ribbed muzzle
 `<path fill="#547387" d="M20 29h44v11H35L23 54H14V31Z"/>
 <path stroke="#a3c0ca" d="M24 33h27"/>
 <rect x="10" y="24" width="14" height="34" rx="4" fill="#ff8027"/>
 <path stroke="#ffde76" d="M15 30v11"/>
 ${grip}
 <path fill="#456177" d="M101 44h23l4 29h-23Z"/>
 <path d="M108 51l2 15m7-15 2 15" stroke="#233d55"/>
 <rect x="102" y="68" width="29" height="10" rx="3" fill="#ff8521"/>
 <path d="M107 71.5h18" stroke="#ffda6a" stroke-width="2.5"/>
 <path fill="#33495c" d="M143 29h52v15h-52z"/>
 <rect x="164" y="23" width="32" height="26" rx="6" fill="#2e4056"/>
 <path d="M170 29v14m8-14v14m8-14v14" stroke-width="4"/>
 <rect x="191" y="23" width="13" height="26" rx="4" fill="#ff7825"/>
 <path stroke="#ffcb4a" d="M196 28v9"/>
 <path fill="#223a50" d="M73 24V12q0-6 6-6h20l9 18Z"/>
 <path fill="#56e8ee" stroke-width="2" d="M83 12h13l5 10H83Z"/>
 <path stroke="#fff7da" stroke-width="2" d="M87 14v4"/>
 <path stroke="#ff892a" d="M78 9h16"/>
 <path d="M55 21h87M62 18v4m7-4v4m41-4v4m7-4v4m7-4v4m7-4v4m7-4v4" stroke-width="4"/>
 <path fill="#344e65" d="M49 24h104v24H57L43 39V30Z"/>
 <path fill="#52738a" stroke="none" d="M50 26h76v15H54l-8-6v-5Z"/>
 ${receiver}
 <path fill="#ff9025" d="M121 24h29l8 6v15l-6 5h-36Z"/>
 <path fill="#d95819" stroke="none" d="M121 44h34l-4 4h-31Z"/>
 <path stroke="#c7e3e8" d="M52 28h58" stroke-width="2.6"/>
 <path d="M124 28h23" stroke="#ffe48c"/>
 <path d="M129 34l-2 7m10-7-2 7m10-7-2 7" stroke-width="4"/>`,
 // 雷鼓 · twin oversized barrel mouths, ridged pump and a solid flared stock
 `<path fill="#354e68" d="M8 24h49l20 15-15 9-21-4-21 13H9Z"/>
 <path fill="#ff6a34" d="M12 24h35l10 11H24L12 43Z"/>
 <path stroke="#ffcd65" d="M21 28h21"/>
 <path d="M26 44l9-5h13" stroke-width="3"/>
 <rect x="6" y="21" width="12" height="40" rx="4" fill="#243b4c"/>
 <path d="M10 27v18" stroke="#91aabd"/>
 ${grip}
 <path d="M111 21h80v27h-80Z" fill="#425e75"/>
 <path d="M121 26h67" stroke="#a8c4cc"/>
 <path d="M135 33h51" stroke-width="5"/>
 <path d="M157 21l5-7h8v7Z" fill="#ff7d35"/>
 <path d="M170 39V25q0-9 8-9h15v23Z" fill="#293d55"/>
 <ellipse cx="193" cy="29" rx="10.5" ry="13" fill="#ff8a32"/>
 <ellipse cx="194" cy="29" rx="5" ry="8" fill="#0e2237" stroke="none"/>
 <path fill="#3b5266" d="M173 35h27v26h-27q-6 0-6-8V42Z"/>
 <path d="M172 40h19" stroke="#90afbf" stroke-width="3"/>
 <ellipse cx="201" cy="48" rx="11" ry="13" fill="#ff6c30"/>
 <ellipse cx="202" cy="48" rx="5.2" ry="8" fill="#0e2237" stroke="none"/>
 <path d="M50 23l6-7h17l5 7" fill="#566c7a"/>
 <path d="M52 21h65l10 11v14l-6 6H77L47 40V27Z" fill="#344b60"/>
 <path d="M55 23h55l-9 19H58l-9-4v-9Z" fill="#f6662f" stroke="none"/>
 <path d="M55 27h49" stroke="#ffba50"/>
 <path d="M62 32h28" stroke-width="6"/>
 <path d="M65 31h19" stroke="#bf4e2d" stroke-width="2"/>
 <path d="M110 26l-7 15m15-11-5 11" stroke="#93acbc"/>
 <path d="M116 38h48l10 11-4 12h-52l-9-8Z" fill="#ff6836"/>
 <path d="M116 53h54l-2 6h-49Z" fill="#c23e22" stroke="none"/>
 <path d="M120 42h41" stroke="#ffc450"/>
 <path d="M124 47l-2 8m11-8-2 8m11-8-2 8m11-8-2 8m11-8-2 8" stroke-width="4"/>`,
 // 极光 · open stock, curved magazine, telescopic sight and extended barrel
 `<path fill="#58798a" fill-rule="evenodd" d="M6 28h54v16L7 59ZM19 37v10l25-10Z"/>
 <path d="M14 32h30" stroke="#bbcfd1"/>
 <path fill="#253f52" d="M5 27h9l2 33H5Z"/>
 <path d="M9 32v17" stroke="#ff842a"/>
 ${grip}
 <path d="M99 43h21q0 14 14 24l-21 11q-12-16-14-35Z" fill="#476680"/>
 <path d="M107 50q0 6 7 17m0-17q2 6 7 11" stroke="#213950"/>
 <path d="M108 73l23-12 6 8-25 12Z" fill="#ff8a2f"/>
 <path d="M141 31h61v10h-61Z" fill="#304357"/>
 <path d="M150 34h38" stroke="#7fa0af" stroke-width="2.5"/>
 <path d="M164 30l4-10h5v10Z" fill="#ff9b2f"/>
 <rect x="183" y="26" width="24" height="20" rx="4" fill="#536c80"/>
 <rect x="202" y="26" width="10" height="20" rx="3" fill="#ff842a"/>
 <path d="M189 31v9m7-9v9"/>
 <path d="M61 30V17h38v13M48 25h99" stroke-width="5"/>
 <path d="M45 27h108v18h-31l-5 5H97l-5-5H54l-10-7Z" fill="#4b6b80"/>
 ${receiver}
 <path fill="#ff8828" d="M114 26h31l7 7v13h-40Z"/>
 <path stroke="#ffdb6a" d="M118 29h23" stroke-width="2.4"/>
 <path d="M122 34l-2 7m10-7-2 7m10-7-2 7"/>
 <path d="M50 29h58" stroke="#b9dee4" stroke-width="2.3"/>
 <g transform="translate(0 1.5)"><path d="M73 16V6h14v10Z" fill="#5b7e8a"/>
 <path d="M45 9h47l13-6h12v20h-12l-13-5H45Z" fill="#2b4154"/>
 <path d="M56 12h34l12-5" stroke="#7ba2b6" fill="none" stroke-width="2.8"/>
 <rect x="38" y="6" width="15" height="16" rx="3" fill="#486374"/>
 <rect x="104" y="3" width="13" height="20" rx="3" fill="#ff832b" stroke-width="2.7"/>
 <ellipse cx="117" cy="13" rx="7.5" ry="10" fill="#32d7eb" stroke-width="2.6"/>
 <path d="M115 13l3-5" stroke="#d6fffd"/></g>`
 ]
 return svg(218,85,`<g transform="rotate(-9,109,42)" stroke="#0c2031" stroke-width="3.5">${art[id]??art[0]}</g>`,'gunart')
}

export function mapArt(i){
 const [sky,haze,water,isle,cloud]=[
  ['#39c4fa','#9ae9fd','#139ea9','#398a73','#fffae8'],
  ['#e95567','#ffca67','#855e94','#7a4a6d','#ffe4bf'],
  ['#24376d','#786fb1','#304378','#393967','#9893ca']
 ][i]
 return svg(340,116,`<defs><linearGradient id="sky${i}" x2="0" y2="1"><stop stop-color="${sky}"/><stop offset="1" stop-color="${haze}"/></linearGradient></defs>
 <rect width="340" height="116" fill="url(#sky${i})"/>
 <circle cx="195" cy="${i===1?71:38}" r="23" fill="#fff6b4"/>
 ${i===2?'<circle cx="188" cy="31" r="21" fill="#444e8d"/>':''}
 <path fill="${cloud}" d="M0 27H58Q68 19 77 22q16-29 35 2l23 1 9 8H0Zm152 29 13-8 11 1q15-16 31 3l36 4Zm112-11q15-25 30-13 25-43 51-12v28Z"/>
 <path fill="${isle}" opacity=".58" d="m0 63 70-16 30 19 38-17 31 14 23 6 17-9 19 5 28-14 40 12 50-22v71H0Z"/>
 <path fill="${water}" d="M0 72h340v44H0Z"/><path stroke="#fff8cf" stroke-width="3" opacity=".65" d="M141 77h25m8 0h36m-26 7h61m-112 3h26m-13 7h47m-3 7h55m-94 8h33"/>
 <path fill="${isle}" d="M0 55 38 45l34 11 12 9 21 2 4 9 27 5H0ZM194 92l9-13 26-6 12-15 53-8 46 2v64H233Z"/>
 <path fill="#254c61" d="M202 84 222 80 240 65 289 60 299 67 323 49 340 52v64H190Z"/>
 <g stroke="#26435a" stroke-width="2"><path fill="#fff6d9" d="M249 74 255 30H274L281 74Z"/><path stroke="none" fill="#fb532c" d="M254 38h20l2 10h-23Zm-3 20h26l2 11H250Z"/>
 <path fill="#fff595" d="M256 30V17h17v13Z"/><path fill="#f55a2e" d="m251 17 13-10 14 10Z"/>
 <path d="M251 30h27M264 6V2M264 19v9" stroke-width="3"/>
 <path fill="#ffdda8" d="M222 79V65h24v13Z"/><path d="m218 66 10-13h19l5 13Z" fill="#fb5b2f"/>
 <path d="m233 79v-9h5v8m24-1V66h6v11Z" fill="#32516e"/></g>
 <path fill="none" stroke="#22465e" stroke-width="2.8" d="m147 19 7 3 5-6m12 14 5 2 3-5M305 20l5 4 7-4"/>
 <path fill="#173749" d="M340 18q-15-2-23 18-8-8-29-6l20 9q-18-3-23 20 10-14 28-11-19 10-13 26l17-22q-2 30-28 64h18q16-32 14-63l11 14-6-21 14 3Z"/>`,'mapart')
}
