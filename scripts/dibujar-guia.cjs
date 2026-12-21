'use strict';
// Howard, el búho mecánico. Los fotogramas ya vienen preparados para jugar sin conexión.
// Para regenerarlos basta con ejecutar node scripts/dibujar-guia.cjs con Playwright y Edge.
const {chromium}=require(process.env.PW_PATH||'playwright'),path=require('node:path');
const destino=path.resolve(__dirname,'../assets/imagenes/laboratorio');
const degradado=(nombre,...colores)=>`<linearGradient id="${nombre}" x2="0" y2="1">${colores.map((c,i)=>`<stop offset="${i/(colores.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const defs='<defs>'+[
 degradado('cielo','#131c46','#324b7a','#fb9372'),
 degradado('oro','#fff3a7','#ffbc48','#dd6626','#ffac45'),
 degradado('metal','#4ebeba','#167186','#0b3f5c'),
 degradado('pluma','#ffe6a1','#ffd685','#ef8736'),
 degradado('vidrio','#257991','#0e314b','#081d32'),
 degradado('seda','#ff7c46','#de3d32','#8d2746'),
 degradado('mesa','#f69c4b','#b85837','#743537')
].join('')+'</defs>';
const estrella=(x,y,r)=>`<path transform="translate(${x} ${y}) scale(${r/10})" fill="#fff2ae" stroke="none" d="M0-11Q1 0 9 0Q1 1 0 11Q-1 1-9 0Q-1-1 0-11Z"/>`;
const tornillo=(x,y)=>`<g transform="translate(${x} ${y})" stroke-width="2"><circle r="5" fill="url(#oro)"/><path d="M-2 2L2-2"/></g>`;
function buho(n){
 const boca=[0,6,13,20,4,0,10,16][n],cejas=[0,1,2,4,2,-1,3,2][n];
 const pares=fn=>[1,-1].map(l=>`<g transform="scale(${l} 1)">${fn(l)}</g>`).join('');
 return `<g stroke="#132a40" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
 <path fill="url(#metal)" d="M-92 137Q-88 69-36 53H36Q88 69 92 137Z"/>
 ${pares(()=>'<path fill="url(#oro)" d="M-92 130L-90 101Q-89 93-66 88L-53 132Z"/>')}
 <path fill="url(#seda)" d="M-63 52Q-4 69 67 51L70 80Q15 107-60 85Q-76 78-63 52Z"/>
 <path d="M-43 74Q2 91 41 76" stroke="#fc9964" fill="none" stroke-width="3"/>
 <g transform="translate(0 ${-cejas/2}) rotate(${[0,0,-1,-1,1,2,1,0][n]})">
 ${pares(()=>`<path fill="url(#oro)" d="M-28-53Q-74-78-96-78L-83-18L-48-4Z"/>
 <path fill="#fa6940" stroke="none" d="M-83-66L-77-36L-55-47Z"/>
 <rect x="-104" y="-19" width="31" height="52" rx="12" fill="url(#oro)"/>
 <path d="M-100-4H-90M-100 6H-90M-100 16H-90" stroke-width="3"/>`)}
 <path d="M-91-4Q-90-76 0-76Q90-76 91-4V27Q88 68 48 74Q0 82-48 74Q-88 68-91 27Z" fill="url(#metal)"/>
 <path d="M-56-55Q-23-76 21-66" stroke="#9cebdd" stroke-width="5" fill="none"/>
 <path d="M-79 7Q-53-30 0-7Q53-30 79 7Q90 73 0 72Q-90 73-79 7Z" fill="url(#pluma)"/>
 <path d="M-17-65L0-79L17-65L0-49Z" fill="url(#oro)" stroke-width="3"/>${estrella(0,-65,9)}
 ${pares(l=>`
 <g transform="translate(-42 3)">
 <circle r="44" fill="url(#oro)"/><circle r="35" fill="url(#vidrio)" stroke-width="4"/>
 <path d="M-28 4Q-23 29 4 28" fill="none" stroke="#32899a" stroke-width="3"/>
 ${n===5?'<path stroke="#b6fff1" stroke-width="7" d="M-18 6Q0-10 18 6" fill="none"/>':`<ellipse cx="3" cy="${2-cejas/3}" rx="17" ry="21" fill="#7efae6" stroke="none"/>
 <ellipse cx="5" cy="3" rx="10" ry="15" fill="#092639" stroke="none"/>
 <circle cx="${4-10*l}" cy="-10" r="7.3" fill="white" stroke="none"/><circle cx="${4+9*l}" cy="11" r="3" fill="#e5ffff" stroke="none"/>`}
 <path d="M-28-19L-19-27" stroke="#adf3e9" stroke-width="3"/>
 </g><path fill="#fd7b35" d="M-81-54Q-53 ${-46-cejas} -11 ${-51-cejas}Q-27 ${-26-cejas} -62-36Z"/>
 <path stroke="#ec7148" d="M-48 49l-3 4m12-3-2 4" stroke-width="4"/>`)}
 <path d="M-11 7Q0 1 11 7L8 15H-8Z" fill="url(#oro)" stroke-width="3"/>
 <path d="M-17 30Q0 ${59+boca*1.5} 17 30Z" fill="url(#oro)" stroke-width="4"/>
 ${boca?`<path d="M-14 31Q0 ${38+boca*1.6} 14 31Z" fill="#762436" stroke-width="3"/>`:''}
 <path d="M-19 30Q-14 15 0 17Q14 15 19 30L0 39Z" fill="url(#oro)" stroke-width="4"/>
 <path d="M-11 27L-3 23" stroke="#fffac2" stroke-width="3"/>
 ${tornillo(-80,39)}${tornillo(80,39)}
 </g>
 <circle cy="99" r="19" fill="url(#oro)" stroke-width="4"/>
 <circle cy="99" r="12" fill="#146675" stroke-width="2"/>${estrella(0,99,10)}</g>`
}
function estudio(){
 return `<g fill="url(#cielo)" stroke="#182941" stroke-width="7">
 <rect width="640" height="440"/><circle cx="491" cy="96" r="68" fill="#ffce72" opacity=".18" stroke="none"/>
 <path d="M504 42A52 52 0 1 0 545 127A63 63 0 0 1 504 42" fill="#ffe798" stroke="none"/>
 <path fill="#17294a" d="M0 302V184H35L85 110L141 181H205V143L265 204L368 247L444 169L527 250V173L565 129L641 214V375H0Z"/>
 <path fill="none" stroke="#9eece0" stroke-width="2" d="M42 106L114 64L180 125L245 105L282 48"/>
 ${[[42,106],[114,64],[180,125],[245,105],[282,48],[360,86],[567,74],[398,37],[464,164]].map(([x,y])=>estrella(x,y,13)).join('')}
 <path d="M0 228H640M155 0V305M326 0V304M592 0V300" stroke-width="14"/>
 <path d="M-8 143Q188-117 648 58" stroke="#a45634" stroke-width="23" fill="none"/>
 <path fill="#c8663d" d="M0 274H640V340H0Z"/>
 <rect y="327" width="640" height="160" fill="url(#mesa)"/>
 <g transform="translate(447 182) scale(1.3)">${buho(0)}</g>
 <path fill="#d7653e" d="M0 354H640V488H0Z"/>
 <path d="M0 408H640M0 454H640" stroke="#a14732" stroke-width="5"/>
 <g fill="url(#oro)"><path d="M40 347L128 211L96 128L113 112L153 214L68 353Z"/>
 <rect x="23" y="337" width="109" height="25" rx="12"/><circle cx="141" cy="209" r="18"/>
 <path d="M102 122Q158 60 211 116L249 151L110 199Z"/><path fill="#fff6b9" d="M129 194Q189 249 226 160Z"/></g>
 <g transform="translate(176 294) rotate(-6) scale(.92)">
 <rect x="12" y="13" width="298" height="178" rx="12" fill="#562d36" stroke="none"/>
 <rect width="298" height="178" rx="12" fill="#176b85"/>
 <rect x="12" y="12" width="274" height="154" rx="7" fill="none" stroke="#61cad0" stroke-width="3"/>
 <path d="M41 102L53 61H183L234 81L248 109H38Z M61 60L93 32H150L178 60M126 32V60" stroke="#a9f8ea" stroke-width="5" fill="none"/>
 <circle cx="85" cy="110" r="23" fill="#176b85" stroke="#a9f8ea" stroke-width="5"/><circle cx="193" cy="110" r="23" fill="#176b85" stroke="#a9f8ea" stroke-width="5"/>
 <circle cx="262" cy="135" r="49" fill="#80edd1"/><path d="M240 135L257 151L289 115" fill="none" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
 </g><path fill="url(#oro)" d="M80 427L172 389L202 390L182 410L90 448Z"/></g>`
}
function arte(n){
 const fondo='<rect width="224" height="224" fill="#102e45"/><circle cx="112" cy="115" r="103" fill="url(#cielo)"/>';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n<0?'640 480':'224 224'}">${defs}${n<0?estudio():fondo+'<g transform="translate(112 104)">'+buho(n)+'</g>'}</svg>`;
}
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true});
 try{
  const page=await b.newPage();
  for(const [i,archivo] of ['howard','gesto-6','gesto-3','gesto-21','gesto-9','gesto-11','gesto-28','gesto-31','despacho'].entries()){
   await page.setViewportSize(i===8?{width:640,height:480}:{width:224,height:224});
   await page.setContent('<style>body{margin:0}svg{display:block}</style>'+arte(i===8?-1:i));
   await page.screenshot({path:path.join(destino,archivo+'.png')})
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
