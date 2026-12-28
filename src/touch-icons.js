// The cut-outs show the button colour, even during cooldowns.
function icon(body, width=64){
  return `<svg class="touch-icon" aria-hidden="true" viewBox="0 0 ${width} 64" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
}

const icons={
  fire:icon(`
    <circle cx="32" cy="32" r="23" fill="none" stroke="currentColor" stroke-width="4.1"/>
    <path stroke="currentColor" stroke-width="5" d="M32 3v10M32 51v10M3 32h10M51 32h10"/>
    <g transform="rotate(21 32 32)">
      <path d="M27.5 28Q28 21 31 18Q32 17 33 18Q36 21 36.5 28Z"/>
      <rect x="27.5" y="29.5" width="9" height="16" rx="1.3"/>
    </g>`),

  roll:icon(`
    <path opacity=".78" d="M5 20 21 16 18 21ZM2 27H23L20 30H1ZM1 35H18L15 38H0Z"/>
    <circle cx="55.5" cy="17.5" r="8"/>
    <path d="M23 20Q21 18 24 15L30 11Q33 9 37 11L44 14Q46 15 46 18Q46 23 51 28L52 32Q53 36 49 40Q46 42 44 39Q43 38 45 34L41 30 36 33 41 37Q45 42 39 45L25 47 28 43 35 41 29 38 12 53Q9 56 6 53Q4 51 7 48L26 27 36 19 32 17 27 21Q25 22 23 20Z"/>`),

  reload:icon(`
    <g transform="rotate(20 23 30)">
      <rect x="9" y="3" width="28" height="5" rx="1"/>
      <path d="M11 10H35V51H11ZM17 12V49H20V12ZM26 12V49H29V12Z" fill-rule="evenodd"/>
      <rect x="9" y="53" width="28" height="5" rx="1"/>
    </g>
    <path d="M37 42A12 12 0 0 1 59 41M59 51A12 12 0 0 1 37 52" fill="none" stroke="currentColor" stroke-width="4.6"/>
    <path d="M51 43 61 34 62 44ZM45 49 35 58 34 48Z"/>`),

  heal:icon(`
    <path d="M18 17V12Q18 5 25 5H39Q46 5 46 12V17H40V13Q40 11 38 11H26Q24 11 24 13V17Z"/>
    <path fill-rule="evenodd" d="M10 19H54Q61 19 61 26V54Q61 61 54 61H10Q3 61 3 54V26Q3 19 10 19ZM27 27V35H19V45H27V53H37V45H45V35H37V27Z"/>`),

  fox:icon(`
    <path d="M37 5H59L46 23H62L23 60 37 32H24Z" stroke="currentColor" stroke-width="2"/>
    <path opacity=".92" d="M7 19 27 16 24 22H15L18 20ZM1 30 20 27 18 33H1ZM5 41 26 39 23 45H14L16 43H5Z"/>`),
  rabbit:icon(`
    <g fill="none" stroke="currentColor" stroke-width="5">
      <path d="M32 4V60M24 9 32 17 40 9M24 55 32 47 40 55"/>
      <path d="M8 18 56 46M8 28 19 24 17 13M56 36 45 40 47 51"/>
      <path d="M8 46 56 18M8 36 19 40 17 51M56 28 45 24 47 13"/>
    </g>`),
  cat:icon(`
    <path fill-rule="evenodd" d="M32 2Q47 10 58 10V28Q58 50 32 62Q6 50 6 28V10Q17 10 32 2ZM32 10Q21 16 13 16V28Q13 45 32 54Q51 45 51 28V16Q43 16 32 10Z"/>
    <path d="M32 15Q39 19 46 20V28Q46 41 32 49Z"/>`),

  bag:icon(`
    <path d="M20 13Q20 2 30 2H34Q44 2 44 13H39Q39 7 34 7H30Q25 7 25 13Z"/>
    <path fill-rule="evenodd" d="M8 32Q8 15 23 15H41Q56 15 56 32V53Q56 62 47 62H17Q8 62 8 53ZM30 21H34V27H30ZM21 30Q15 30 15 36V48Q15 54 21 54H43Q49 54 49 48V36Q49 30 43 30Z"/>
    <rect x="19" y="34" width="26" height="16" rx="3"/>
    <path d="M5 35Q1 35 1 41V50Q1 55 5 55ZM59 35Q63 35 63 41V50Q63 55 59 55Z"/>`),
  search:icon(`
    <path d="M5 28V48Q5 56 13 56H51Q59 56 59 48V28M23 28H3V20L11 10H53L61 20V28H41" fill="none" stroke="currentColor" stroke-width="6"/>
    <path fill-rule="evenodd" d="M19 26H25V21H39V26H45V55H19ZM32 28A4 4 0 1 0 32 36A4 4 0 1 0 32 28ZM27 41H37V47H27Z"/>`),

  smg:icon(`
    <path fill-rule="evenodd" d="M2 14H19V9H25L24 4H29L31 9H78V5H82V10H89V14H102V11H109V34H105L98 27H68V39H60L54 60 39 56 45 31H40V27H20V21H2ZM61 27 59 35H65V27Z"/>`,112),
  shotgun:icon(`
    <path fill-rule="evenodd" d="M2 12H7V8H11V12H61V16H83L88 22 110 26V43L87 34 80 31H75V39H61V29H55V27H46V31H16V27H6V22H2ZM65 29V35H71V29Z"/>`,112),
  rifle:icon(`
    <path fill-rule="evenodd" d="M1 19H7V21H15V18H21V11H25V18H46V13H50V8H44V4H73V9H66V13H70V18H78V21H88L104 15H110V37H105L91 30H78L83 48 73 51 69 38H57Q53 50 45 57L34 48Q41 41 43 30H19V27H7V29H1ZM59 29 58 34H67L65 29Z"/>`,112)
}

export function touchIcon(name){
  return icons[name]
}
