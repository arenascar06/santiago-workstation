function ruedaPapel(x,y,r){
 return `<g transform="translate(${x},${y})"><g class="rueda"><circle r="${r}" fill="#1d3b50"/><circle r="${r*.72}" fill="#be5140" stroke="#ffeaa1"/><path d="M-${r*.65} 0H${r*.65}M0 -${r*.65}V${r*.65}" stroke="#ffce72" stroke-width="4"/><circle r="5" fill="#eee2b7"/></g></g>`
}
function perro(x,y,otro=false){
 return `<g transform="translate(${x} ${y}) scale(.84)" stroke="#251e33" stroke-width="3" fill="#352d43">
 <path d="M8 15Q-10 3 2 0Q0 9 17 12H76L84 -7Q86 -18 101 -11L107 -4L124 0Q124 11 102 10L88 34L94 48L80 48L71 32H32L28 47H14L17 32Q6 27 8 15Z"/>
 <path fill="#91604d" d="M90 -8Q80 -5 78 11Q91 25 94 1Z"/><circle cx="103" cy="-4" fill="white" r="2.8" stroke="none"/><circle cx="124" cy="-1" r="3"/>
 ${otro?'<path d="M79 10l23 5 -11 6 -9 13 -7 -13Z" fill="#ff7561"/>':'<path d="M83 -11Q90 -31 105 -13L116 -10Z" fill="#ffc154"/>'}
 </g>`
}
function paisaje(tipo=historia,etapa=0,opciones={}){
 const tren=tipo==='tren',base=tren?'TR':'CI';
 const b=n=>opciones[base+String(n).padStart(2,'0')]?.endsWith('-B');
 const cielo=tren?'#184563':b(4)?'#5b4c82':'#277582';
 const casas=Array.from({length:9},(_,i)=>{
  const h=[110,180,142,108,162,215,135,192,148][i];
  const color=['#f09b6f','#326f80','#f6cc75','#c45b54','#5bb2a5'][(i+Number(b(9)))%5];
  return `<g transform="translate(${i*103-18},${319-h})"><rect width="106" height="${h}" fill="${color}"/><path d="${b(3)?'M-4 0v-16h114V0Z':'M-4 0L54 -49L110 0Z'}" fill="#313851"/>
   ${[15,57].map(x=>`<path d="M${x} 57V30a14 14 0 0 1 28 0V57Z" fill="#ffebae"/><path d="M${x+14} 16V56m-14-21h28" fill="none"/>`).join('')}
   <rect x="36" y="${h-(b(6)?39:73)}" width="34" height="74" rx="11" fill="#563952"/>
   <path d="M5 69h97" stroke="#fff2cf" opacity=".65"/>
   ${b(2)?'<path fill="#e64152" d="M56 -33v-51l35 13-35 11Z"/>':''}</g>`
 }).join('');
 return `<svg class="paisaje" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <rect width="880" height="390" fill="${cielo}"/><circle cx="${b(4)?180:698}" cy="101" r="72" fill="#ffe4a0"/><path d="M0 131Q179 78 306 125T664 119T900 128V286H0" fill="#9990ae" opacity=".45"/>
 ${Array.from({length:24},(_,i)=>`<path fill="#ffe8a7" opacity="${.48+i%3*.2}" d="M${(i*163+37)%870} ${i*47%135+7}l2 6 5 2-5 1-2 6-2-6-5-1 5-2Z"/>`).join('')}
 <g stroke="#20354a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <g class="casas" transform="${tren?'translate(0 72) scale(1 .8)':''}">${casas}</g>
 <rect y="311" width="880" height="86" fill="#29324b"/><path d="M0 344H880M0 361H880" stroke="#e99f64" stroke-width="6"/>
 ${tren?`<g class="locomotora"><path fill="#fbdb96" d="M595 189L880 130V296L595 238Z" opacity=".26" stroke="none"/>
 <path d="M40 296V165H252V297Z" fill="#b94843"/><rect x="22" y="151" width="248" height="22" rx="7" fill="#254962"/>
 ${[54,119,185].map(x=>`<rect x="${x}" y="186" width="52" height="69" rx="8" fill="#ffd27a"/>`).join('')}
 <path d="M281 296V110H454V295" fill="#be4e3f"/><path d="M263 117V98Q354 62 477 96V117Z" fill="#164f5e"/>
 <rect x="303" y="136" width="117" height="79" rx="8" fill="#ffdc8a"/>
 ${perro(309,162,b(8))}
 <path d="M511 196V135L496 118V100H566V118L553 135V196" fill="#245165"/>
 <rect x="430" y="189" width="216" height="110" rx="18" fill="#216677"/><rect x="601" y="178" width="20" height="127" rx="5" fill="#efb758"/>
 <circle cx="641" cy="211" r="18" fill="#fff1a6"/><path d="M640 272L696 314H614Z" fill="#efb758"/>
 <rect x="27" y="283" width="618" height="23" rx="7" fill="#ed9955"/>
 ${[83,210,346,480,578].map((x,i)=>ruedaPapel(x,i===2?294:309,i===2?50:35)).join('')}
 <g fill="#fff6d8" stroke="none" class="vapor"><circle cx="532" cy="76" r="13"/><circle cx="506" cy="55" r="18"/><circle cx="468" cy="40" r="22"/><circle cx="426" cy="28" r="29"/></g></g>`:
 `<g transform="translate(${b(8)?255:0} 0)"><path d="M157 294L148 156" stroke-width="15"/><path d="M149 191L100 157M154 214L209 146" stroke-width="8"/><circle cx="151" cy="131" r="67" fill="#26735c"/><circle cx="103" cy="151" r="41" fill="#429a72"/><circle cx="206" cy="123" r="46" fill="#91b44c"/></g>
 <g class="tranvia"><rect x="424" y="189" width="268" height="133" rx="22" fill="#ef8351"/><path d="M509 180l43-43 58 38M0 136H880" fill="none"/><rect x="410" y="177" width="296" height="21" rx="9" fill="#2c3955"/>
 ${[440,501,562,623].map(x=>`<rect x="${x}" y="214" width="47" height="58" rx="10" fill="#fff1bc"/>`).join('')}
 <path d="M425 291h266" stroke-width="12" stroke="#fff0bf"/>${ruedaPapel(487,322,21)+ruedaPapel(628,322,21)}</g>
 ${perro(118,320,b(10))}${perro(251,314,!b(10))}<path fill="#f7c650" d="${b(7)?'M752 112q55 33 62-7q3-35-38-23t-2 26l16-9':'M790 50l9 21 27 4-21 18 7 27-22-13-24 13 5-27-19-18 26-4Z'}"/>`}
 </g></svg>`
}
