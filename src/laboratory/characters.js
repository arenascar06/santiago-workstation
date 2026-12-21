// Vector portraits. The workshop audio player controls mouth movement.
const workshopCast={
 Amanda:['#ffd1a4','#ffd54b','#1b6778','#f17065','#ff9145'],
 Carmen:['#b96f4e','#443342','#3e2731','#148779','#ffc758'],
 Carlos:['#eaa781','#503126','#40875a','#327486','#ef783b'],
 Germán:['#b96b47','#34232c','#673a2b','#cf5544','#ffc863'],
 Vanessa:['#f4bc98','#7f4332','#795339','#ac4966','#ffeeae'],
 'Alí':['#d99669','#312b35','#53372b','#2a7874','#e4b344'],
 'Verónica':['#e8b771','#552f33','#703f32','#da8134','#57ada9'],
 Gabriela:['#d58f69','#35263c','#4f2c29','#7952a1','#f59a62']
};
function portraitGuest(name){
 const [skin,hair,iris,clothes,accent]=workshopCast[name]||workshopCast.Amanda;
 const es=s=>name===s, girl=es('Amanda'), beard=es('Carlos'), mother=es('Vanessa'), abu=es('Carmen'), father=es('Alí'), young=es('Gabriela'), light=es('Verónica'), pilot=es('Germán');
 const spanLength=girl||mother||young||light;
 const hairLock=beard?`<path d="M40 83Q31 58 43 43Q49 32 62 28Q62 24 56 23Q73 13 90 18Q108 11 121 24Q143 32 141 68L137 86L130 78L128 56Q121 54 117 44Q110 36 105 37Q81 44 70 39Q56 40 54 55L49 62L47 81Z" fill="${hair}"/><path d="M57 39Q70 26 90 26M102 24Q117 23 125 35" fill="none" stroke="#8f5a3e" stroke-width="4"/>`:
 father?`<path d="M40 79Q33 37 65 24Q87 14 111 23Q145 34 140 79L134 76L130 54Q120 50 113 38Q91 33 68 39L51 55L46 77Z" fill="${hair}"/><path d="M55 39Q64 28 83 27M99 27Q116 29 123 38" fill="none" stroke="#57434b" stroke-width="3"/>`:
 abu?`<path d="M36 80Q24 14 82 17Q146 10 142 82L124 62Q110 45 92 48Q56 63 51 86Z" fill="${hair}"/><path d="M49 62Q57 34 93 32Q67 29 49 43" fill="#bd9584" stroke="none"/>`:
 `<path d="M38 83Q20 27 60 21Q74 4 102 15Q131 8 144 40L151 36Q158 65 139 87L126 63Q117 62 108 44Q90 65 71 64L77 51Q60 69 49 65L46 83Z" fill="${hair}"/>
 <path d="M52 45Q62 25 90 26M103 24Q120 20 132 39" stroke="#fff1c0" opacity=".4" stroke-width="5" fill="none"/>`;
 const lens=abu||light;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 200" width="100%" role="img" aria-label="${name}">
 <g stroke="#382839" stroke-width="3.3" stroke-linejoin="round" stroke-linecap="round" transform="${young?'translate(11 24) scale(.88)':girl?'translate(7 15) scale(.92)':''}">
 ${spanLength?`<path d="M35 64Q38 8 93 18Q150 9 150 88Q152 131 169 146Q132 168 84 149Q51 169 13 145Q37 124 35 64" fill="${hair}"/>`:''}
 ${abu||light?`<circle cx="119" cy="28" r="25" fill="${hair}"/><path d="M99 37Q122 46 145 35" stroke="${accent}" stroke-width="8"/>`:''}
 ${girl?`<g fill="${hair}"><path d="M43 66Q9 48 10 89L4 131Q41 129 43 66"/><path d="M132 64Q168 51 169 92L178 128Q141 133 132 64"/></g><path d="M22 68L39 79M142 76L158 67" stroke="${clothes}" stroke-width="12"/>`:''}
 <path d="M16 202L20 177Q25 150 72 143L108 143Q152 150 160 174L165 202Z" fill="${clothes}"/>
 <path d="M72 121V147Q87 172 108 147V121" fill="${skin}"/>
 <path d="M57 147L42 160L61 166L55 175L86 196L69 143ZM114 144L95 196L126 175L120 166L139 160Z" fill="${accent}"/>
 <g fill="${skin}"><ellipse cx="42" cy="90" rx="12" ry="15"/><ellipse cx="138" cy="90" rx="12" ry="15"/>
 <path d="M40 73Q39 22 88 22Q140 22 140 75L136 107Q133 134 93 143Q56 138 46 111Z"/></g>
 ${beard?`<path fill="${hair}" d="M44 92Q58 116 72 109Q92 102 110 111Q128 119 136 95L136 116Q125 150 91 151Q48 147 44 113Z"/><ellipse fill="${skin}" cx="91" cy="121" rx="21" ry="11" stroke="none"/>`:''}
 ${hairLock}
 ${[68,113].map((x,i)=>`<path d="M${x-11} 72q11 ${i?-6:-9} 21 -1" stroke="${hair}" stroke-width="${beard?6:4}" fill="none"/>
 <g class="ojoInv"><ellipse cx="${x}" cy="88" rx="${girl?12:10}" ry="${girl?14:11}" fill="#fff7e1" stroke-width="2"/>
 <ellipse cx="${x+1}" cy="88" rx="7" ry="${girl?11:9}" fill="${iris}" stroke="none"/>
 <ellipse cx="${x+1}" cy="89" rx="4" ry="6" fill="#302435" stroke="none"/><circle cx="${x+3}" cy="84" r="2.7" fill="white" stroke="none"/></g>
 <ellipse cx="${x+(i?8:-8)}" cy="104" rx="9" ry="4" stroke="none" fill="#db5d54" opacity=".37"/>`).join('')}
 ${lens?`<g fill="none" stroke="${abu?'#743454':'#1b414a'}"><circle cx="67" cy="88" r="17"/><circle cx="114" cy="88" r="17"/><path d="M84 86q6 -6 13 0M50 84L41 80M131 84L139 80"/></g>`:''}
 <path d="M90 94L86 102L93 103" fill="none" stroke="#925238" stroke-width="2"/>
 <path class="bocaCerrada" d="M79 116Q91 126 104 115" fill="none"/>
 <g class="bocaAbierta" style="display:none"><path d="M77 115Q91 118 105 114Q94 141 77 115Z" fill="#5a2032"/><path d="M86 124q5 -3 11 -1" stroke="#f4857e"/></g>
 ${girl?'<path fill="#ff7059" d="M43 33L48 44L59 46L50 54L52 66L41 60L30 65L33 53L24 44L37 43Z"/>':''}
 ${mother?'<path d="M89 184C55 164 85 154 89 166C104 150 117 166 89 184Z" fill="#ffc474"/><path d="M34 87V116" stroke="#28435b" stroke-width="10"/><path d="M34 115Q38 139 66 132" fill="none"/>':''}
 ${pilot?'<path d="M44 151Q77 178 133 148L125 168Q90 183 49 166Z" fill="#ffd067"/>':''}
 ${young?'<g transform="translate(131 145) rotate(-10)"><rect width="31" height="50" rx="6" fill="#d52331"/><path d="M3 31Q11 13 28 20" stroke="white" fill="none"/><path d="M3 3H28" stroke="#c2dfe4"/><text y="39" x="15" stroke="none" font-family="cursive" font-style="italic" font-size="8" fill="white" text-anchor="middle">Coca-Cola</text></g>':''}
 ${father?'<path d="M49 194L34 160L34 147L44 155L60 191Z" fill="#fdc44e"/>':''}
 ${light?'<path d="M125 168l-12 13h10l-4 13 16-18h-11l6-8" fill="#fff494"/>':''}
 </g></svg>`
}
