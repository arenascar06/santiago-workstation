(()=>{
'use strict';

// Draw each sprite in its own SVG so the same parts work in the workshop and in flight.
let sequence = 0;
const ink = '#122639', dark = '#27425a', steel = '#7e9fb2', pale = '#e8faf8';
const suits = [
 {light:'#fffef5',main:'#d2e8ef',shade:'#6e9eaf',trim:'#00a8b8',glow:'#74ffea'},
 {light:'#fff8ae',main:'#ffb83a',shade:'#d57529',trim:'#d93c35',glow:'#fff08a'},
 {light:'#9ae5ff',main:'#408cca',shade:'#275087',trim:'#8745cf',glow:'#f8beff'}
];
const hulls = [
 {top:'#4befd4',main:'#069594',shade:'#065b70',accent:'#ff952f'},
 {top:'#ffdc82',main:'#f26731',shade:'#a43426',accent:'#f9c54a'},
 {top:'#b7b5ff',main:'#7c6add',shade:'#4c367f',accent:'#4cf1cf'}
];
const paints = {
 steel:['#6d96a7','#f5fdf8','#abc8cf','#43667e','#7398a6'],
 ceramic:['#ffffed','#f5fffd','#d0e4ea','#8cabbb'],
 cockpit:['#6ddbcf','#2a7098','#142d4e'],
 gold:['#fff7b8','#ffdc61','#ff952f','#bb4224'],
 aqua:['#d1fffd','#74f6d4','#0ebcbb','#046678'],
 violet:['#ffe1ff','#df9afa','#8955db','#41358f']
};
function variant(n){return n===1||n===2?n:0}
function sprite(box,body,uid,motion=''){
 const prefix='orbiter'+(++sequence)+'-'+String(uid??'').replace(/[^a-z0-9_-]/gi,'');
 const defs = Object.entries(paints).filter(([id])=>body.includes('$'+id)).map(([id,colors])=>{
  const stops=colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('');
  return `<linearGradient id="${prefix}-${id}" x2="0" y2="1">${stops}</linearGradient>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" width="100%" height="100%" viewBox="${box}" preserveAspectRatio="xMidYMid meet">
 <defs>${defs}</defs>${motion?`<style>@media(prefers-reduced-motion:no-preference){${motion}}</style>`:''}
 <g stroke="${ink}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" fill="none">${body.replace(/\$(\w+)/g,(_,name)=>`url(#${prefix}-${name})`)}</g>
 </svg>`;
}
const path=(d,fill='none',stroke=ink,width=4)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const shape=(d,color)=>path(d,color,'none');
const line=(d,color=ink,width=3)=>path(d,'none',color,width);
const rect=(x,y,w,h,r,fill,stroke=ink,width=3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const oval=(x,y,rx,ry,fill,stroke=ink,width=3)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const group=(transform,body)=>`<g transform="${transform}">${body}</g>`;
const repeat=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const suitLight=(x,y,color)=>oval(x,y,3,3,color,'none');
function star(x,y,size,color){
 return group(`translate(${x} ${y}) scale(${size})`,shape('M0-20 5-5 19-1 5 4 0 20-5 4-19-1-5-5Z',color));
}

// Same amber goggles, hair and smile as the canvas character in the lab.
const customHair=src=>`<image class="sw-style" href="${src}" x="-70" y="0" width="140" height="100"/>`;
window.addEventListener?.('wardrobechange',()=>{
 const head=window.parent?.Wardrobe?.headImage();
 for(const original of document.querySelectorAll('.sw-original')){
  original.parentNode.querySelector('.sw-style')?.remove();
  original.setAttribute('display',head?'none':'inline');
  if(head)original.insertAdjacentHTML('afterend',customHair(head))
 }
});
function face(){
 const head=window.parent?.Wardrobe?.headImage();
 const hair='#4c2b25', outline='#352633';
 const lens=x=>oval(x,39,14,13,'$gold',outline)+oval(x,39,9,8,'#146278',outline)+line(`M${x-4} 40l6-6`,'#abf8ff',3);
 return `<g stroke="${outline}" stroke-width="3">
  <path d="M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z" fill="#ffbb77"/>
  ${shape('M-26 62Q-16 88 16 87L6 91Q-22 90-26 73Z','#de8952')}
  ${oval(-28,65,9,11,'#de8952',outline)}
  <g class="sw-original" display="${head?'none':'inline'}">
  <path d="M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z" fill="${hair}"/>
  ${line('M-29 28Q-14 15 3 23M22 25Q36 20 37 30','#91502e',4)}
  ${line('M-31 48Q-2 34 43 41','#2f4858',8)+lens(-1)+lens(28)}
  </g>
  ${head?customHair(head):''}
  <g class="sw-blink">${[3,32].map(x=>oval(x,63,4,7,outline,'none')+oval(x+1,60,1.5,2,'white','none')).join('')}</g>
  ${oval(-6,71,6,3,'#f89560','none')+oval(34,72,4,2,'#f89560','none')}
  ${line('M9 75Q17 83 25 74','#8b3e2d',2.7)+line('M15 66l4 3h-4','#bb6038',2)}
 </g>`;
}
const blink=`.sw-blink{transform-origin:17px 63px;animation:sw-blink 4.6s infinite}
@keyframes sw-blink{0%,44%,48%,100%{transform:scaleY(1)}46%{transform:scaleY(.08)}}`;


function helmet(i){
 const s=suits[i];
 const detail=[
  line('M-21 9Q-7 3 10 6L21 10',s.trim,5)+rect(-52,33,12,38,5,s.trim),
  path('M-45 24Q-24-4 16 4L37 16 24 22Q-6 9-45 24Z','$gold')+line('M-18 8 0 9',s.trim,4),
  path('M-49 31Q-47 6-19 3L-12 24Z',s.trim)+line('M-37 22-27 12M-29 24-22 17',s.glow,3)
 ][i];
 const ear=oval(-44,64,15,21,s.shade)+oval(-46,63,12,17,s.main)+oval(-46,63,7,10,s.trim)
  +line('M-47 58V65',s.glow,3)+line('M-43 81Q-36 93-14 87',dark,4)+rect(-19,82,12,8,4,dark);
 return oval(0,58,58,55,s.shade)+oval(1,54,57,53,s.main)+detail
  +oval(5,56,51,47,ink)+oval(7,55,48,44,'$cockpit',s.trim)
  +group('translate(3 10) scale(.94)',face())
  +path('M-49 79Q-10 107 47 82L34 102Q5 118-32 103Z',s.main,ink,3)
  +line('M-23 100Q4 110 26 101',s.trim,5)+ear
  +line('M-38 39Q-29 17-4 14',pale,5)+line('M41 33Q48 40 48 48','#b3f4ff',4)
  +star(45,57,.35,'#f5ffff');
}
function backpack(i){
 const s=suits[i];
 const detail=[
  rect(-61,106,20,46,8,'$aqua')+line('M-59 119H-45M-59 138H-45',dark,5),
  repeat(4,j=>rect(-63,106+j*12,22,8,4,'$gold')),
  line('M-55 107V74',steel,4)+oval(-55,76,5,5,s.glow)+rect(-62,111,19,39,7,'$violet')
 ][i];
 return rect(-54,98,39,65,10,s.shade)+detail;
}
function spaceLeg(i,back,moving){
 const s=suits[i],base=back?s.shade:s.main;
 const thigh=rect(-14,0,29,36,9,base)+line('M-9 12H10M-10 18H10',s.shade,2);
 const shin=rect(-14,0,29,28,9,base)+rect(-14,0,28,13,5,s.trim)
  +path('M-14 22H13Q16 29 22 29L26 39H-16Z',base)
  +line('M-7 27H8',s.light,3)+rect(-17,37,44,8,3,dark);
 return group(`translate(${back?15:-14} 151)`,
  `<g class="${moving?(back?'sw-leg sw-back':'sw-leg'):''}">${thigh}
   ${group('translate(0 21)',`<g class="${moving?(back?'sw-knee sw-back':'sw-knee'):''}">${shin}</g>`)}</g>`);
}
function spaceArm(i,back,moving){
 const s=suits[i],base=back?s.shade:s.main;
 const glove=oval(0,45,12,14,dark)+oval(0,44,11,10,base)+oval(8,42,5,7,base,ink,2);
 const arm=rect(-12,0,24,38,9,base)+rect(-14,-3,28,16,7,s.trim)+glove+rect(-13,27,26,9,3,dark)
  +line('M-8 32H4',s.glow,3)+line('M-5 3H4',s.light,3);
 return group(`translate(${back?29:-30} 116) rotate(${back?-12:7})`,
  moving?`<g class="sw-arm${back?' sw-back':''}">${arm}</g>`:arm);
}
function astronaut({suit,walking=false,facing=1,uid}={}){
 const i=variant(suit),s=suits[i];
 const jacket=path('M-21 96Q7 101 25 98L34 151Q32 165-18 160L-32 152Z',s.main)
  +rect(-28,146,62,14,5,dark)+rect(-6,146,20,14,4,'$steel')
  +rect(-12,115,37,26,6,dark)+line('M-4 123H16',s.glow,4)
  +suitLight(-4,133,'#ffab37')+suitLight(6,133,s.glow)+star(18,133,.25,s.light);
 const arms=back=>spaceArm(i,back,walking);
 const body=arms(true)+backpack(i)+jacket+arms(false)+helmet(i);
 const person=spaceLeg(i,true,walking)+spaceLeg(i,false,walking)+`<g class="${walking?'sw-walking':'sw-idle'}">${body}</g>`;
 return sprite('0 0 152 232',group(`translate(76 9) scale(${facing===-1?-1:1} 1)`,person),uid,blink+`
 .sw-leg,.sw-knee,.sw-arm{transform-origin:0 0;animation:sw-stride .84s infinite ease-in-out}
 .sw-knee{animation-name:sw-bend}
 .sw-arm{animation-name:sw-swing}
 .sw-back{animation-delay:-.42s}
 .sw-walking{animation:sw-rise .42s infinite ease-in-out}
 .sw-idle{animation:sw-rise 3.1s infinite ease-in-out}
 @keyframes sw-stride{0%,100%{transform:translateY(-2px) rotate(18deg)}25%{transform:translateY(-9px) rotate(-4deg)}50%{transform:translateY(-2px) rotate(-23deg)}75%{transform:translateY(1px) rotate(-2deg)}}
 @keyframes sw-bend{0%,46%,100%{transform:rotate(0)}26%{transform:rotate(32deg)}}
 @keyframes sw-swing{0%,100%{transform:rotate(-22deg)}50%{transform:rotate(22deg)}}
 @keyframes sw-rise{50%{transform:translateY(-3px)}}`);
}

function fuelCell(x,y,w,h,paint){
 const neck=h*.25;
 return group(`translate(${x} ${y})`,
  rect(-6,neck,w+12,h-neck*2,5,dark)+rect(0,0,w,h,h*.45,paint,ink,4)
  +line(`M14 ${h*.27}H${w*.68}`,'#fffde8',Math.min(h/7,5))
  +[w*.16,w*.78].map(pos=>rect(pos,-1,10,h+2,3,'$steel')).join(''));
}
function tank(i){
 switch(i){
 case 1:
  return fuelCell(0,0,166,30,'$aqua')+fuelCell(0,34,166,30,'$aqua');
 case 2:
  return fuelCell(0,2,178,59,'$violet')+rect(53,15,81,32,13,dark)
   +repeat(5,j=>path(`M${62+j*13} 38l6-14h8l-6 14Z`,'#cffbff','#8dacf8',2));
 default:
  return fuelCell(18,4,134,56,'$gold')+oval(90,32,14,14,'$steel')
   +oval(90,32,8,8,dark)+line('M90 32L94 28','#ffcb53',3);
 }
}
function nozzle(x,y,k,glow){
 return group(`translate(${x} ${y}) scale(${k})`,
  path('M4 5 48 15V53L4 63Z','$steel')+path('M12 14 38 20V48L12 54Z',dark)
  +line('M16 25L33 27M16 43L33 41',steel,3)
  +rect(0,2,12,64,5,'$steel')+line('M2 14V54',glow,5));
}
function flame(x,y,k,i){
 const [cold,warm]=[['#ff5635','#ffd834'],['#137eff','#40fff5'],['#8a45ff','#f89fff']][i];
 return group(`translate(${x} ${y}) scale(${k})`,`<g class="sw-flame">
  ${shape('M0-28Q-26-31-66-23L-45-18Q-89-10-119-1Q-103 5-57 11L-74 18Q-30 31 0 29Z',cold)}
  ${shape('M0-20-68-8-54-6-96 1-28 13-40 16 0 19Z',warm)}
  ${shape('M1-13-29-7-22-4-62 0-26 6-32 9 1 13Z','#ffffed')}</g>`);
}
function engine(i,flying){
 const paint=['$gold','$aqua','$violet'][i],glow=['#ffe695','#77ffff','#ffc7ff'][i];
 const jet=(x,y,k)=>(flying?flame(x,y+34*k,k,i):'')+nozzle(x,y,k,glow);
 const mount=path('M40 12H98L115 44 94 74H40Z','$steel')+rect(34,17,66,52,8,dark);
 switch(i){
 case 1:
  return mount+[-1,1].map(a=>group(`translate(0 ${a*23})`,
    jet(4,21,.64)+rect(32,24,65,38,12,paint)+rect(35,22,12,42,5,'$steel')
    +line('M53 35H79','#c6fff6',4)+line('M78 45H87',dark,5))).join('')
    +rect(73,19,18,48,6,'$steel')+rect(79,32,6,23,3,glow,ink,2);
 case 2:
  return mount+jet(3,8,1.05)+rect(16,8,79,70,24,paint)
   +repeat(3,j=>rect(24+j*22,2,14,82,7,dark)+line(`M${31+j*22} 14V72`,glow,5))
   +rect(85,17,14,52,4,'$steel');
 default:
  return mount+jet(4,9,1)+rect(43,10,45,66,14,paint)
   +rect(40,9,12,68,5,'$steel')+repeat(3,j=>rect(64,24+j*14,16,7,3,dark));
 }
}
function landingStrut(x,y,mirror){
 return group(`translate(${x} ${y}) scale(${mirror} 1)`,
  line('M-30 0 15 51',ink,14)+line('M-30 0 15 51',steel,7)
  +path('M21 0H38L20 53H3Z','$steel')+path('M14-4H46L36 21H7Z',dark)
  +line('M14 15H32','#febd50',5)
  +oval(11,48,10,10,'$steel')+oval(11,48,4,4,dark,ink,1)
  +path('M-10 52H35L44 62H-19Z','$steel')+rect(-22,61,69,7,2,ink));
}
function tail(i){
 const h=hulls[i],fin=[
  'M99 121 46 15Q44 7 56 7H103Q118 8 126 17L240 109Z',
  'M81 121 53 33Q54 10 79 9H118Q138 9 144 33L179 71 218 116Z',
  'M83 115 80 34H47L40 13H152V45L224 115Z'
 ][i];
 const flash=['M68 41H151L167 54H75Z','M58 42H152L163 54H62Z','M82 40H151L160 52H82Z'][i];
 return path(fin,h.main)+shape(flash,h.accent)
  +line(['M57 15H101Q114 15 120 22','M64 29Q69 18 88 18H118','M51 21H143'][i],h.top,5)
  +path('M80 132 67 93 172 83H281L307 130Z','$steel')
  +rect(167,75,65,25,9,'$steel')
  +repeat(4,j=>line(`M${178+j*13} 91l5-9`,dark,5))
  +group('translate(118 72) rotate(12)',star(0,0,1,pale));
}

function cabin(i,suit,pilot){
 const h=hulls[i],s=suits[variant(suit)];
 const rim='M232 118Q253 12 332 12Q401 9 435 99L457 148H219Z';
 const glass='M253 120Q270 23 332 23Q399 18 426 106L441 143H246Z';
 const chair=path('M303 137 276 93Q269 77 288 69L313 70 347 134Z',dark)+line('M285 84 303 121',h.accent,6);
 const console=path('M407 103 437 115 446 145H404L398 118Z',dark)
  +line('M406 115L420 120','#68ffe4',5)+line('M390 117 384 143',ink,7);
 const driver=path('M295 145Q295 109 328 103L358 106 382 149Z',s.main)
  +path('M306 145 320 111H332L322 149Z',s.trim,ink,3)
  +path('M347 117 365 135 386 116 396 132 372 150H346Z',s.shade,ink,3)
  +oval(388,123,10,12,s.main)+line('M386 121H394',s.trim,4)
  +group('translate(340 25) scale(1.06)',face());
 const bars=[
  line('M246 105Q261 34 302 24',h.top,5),
  line('M266 61 247 118M419 78 439 119',h.main,10)
   +path('M272 49Q320-18 395 35L386 43Q326 5 282 58Z',h.main,ink,3),
  line('M243 108 263 63 282 39',h.top,5)
   +path('M255 53 245 39H221V28H275L288 42 270 65Z',h.main,ink,3)
   +oval(224,33,10,10,'$aqua')
 ][i];
 return path(rim,h.shade)+path(glass,'$cockpit')+chair+console+(suit===-1?missingSeat():pilot?'<g class="sw-captain">'+driver+'</g>':'')+bars
   +line('M278 65Q292 36 317 34','#e0ffff',7)+line('M271 85 273 78','#e0ffff',5)
   +line('M403 68 413 91','#8bffff',5);
}
function nose(i){
 const h=hulls[i];
 if(i===0)return path('M458 116Q502 127 524 151Q535 161 521 173L472 192Q494 152 458 116Z','$gold')
  +line('M480 132Q506 143 514 155','#fff6c2',5)
  +oval(450,156,12,12,dark)+oval(450,156,7,7,'$aqua',ink,2);
 if(i===1)return path('M442 94Q502 92 514 129Q523 161 508 188Q490 208 438 202L462 170 460 129Z',h.main)
  +path('M482 101Q515 114 514 135Q521 168 508 188L483 200Q503 142 482 101Z','$steel')
  +line('M475 125V173',h.shade,6)+rect(500,129,21,47,8,dark)
  +line('M510 139V164',h.accent,6);
 return rect(453,111,54,79,9,dark)+repeat(3,j=>rect(468+j*12,119,6,62,3,h.top,ink,2))
  +rect(500,93,20,114,6,'$steel')+rect(494,90,32,29,8,h.main)
  +rect(494,178,32,29,8,h.main)+line('M515 104H525M515 193H525',h.accent,5)
  +rect(513,121,12,54,5,dark)+line('M520 132V160','#77fff0',4);
}
function fuselage(i){
 const h=hulls[i],body=[
  'M82 96Q186 90 249 109L287 135Q357 147 431 132L423 104Q477 112 510 148L483 185Q409 219 216 208L102 198 78 174Z',
  'M81 84 209 88Q252 87 277 132H415L420 94H456L479 116V188L442 207 378 218H181L91 194Z',
  'M83 92 193 93 257 109 288 137H430L425 100H456L470 121V184L447 208H379L370 218H150L80 177Z'
 ][i];
 const underside=[
  'M117 177Q333 206 492 161L483 185Q409 219 216 208L105 198Z',
  'M113 180H446L479 172 442 207 378 218H181L91 194Z',
  'M91 171 469 172 447 208H379L370 218H150Z'
 ][i];
 const fittings=[
  path('M373 194 397 160 429 153 407 192Z',h.main,ink,3)+line('M409 164 395 185',h.top,4),
  repeat(3,j=>rect(387+j*19,155,12,45,5,h.main))+line('M111 98H219',h.accent,6),
  rect(396,145,46,54,6,dark)+repeat(3,j=>line(`M405 ${157+j*14}h28`,h.accent,5))
 ][i];
 return path(body,'$ceramic')+shape(underside,h.shade)+line(body,ink,4)
  +line('M260 115 285 142Q348 151 433 139',h.main,7)
  +line('M275 119 290 132 336 135',pale,3)
  +line('M124 114Q251 97 287 168',h.main,12)
  +rect(90,118,213,78,27,dark)+rect(90,124,205,65,27,ink)
  +line('M311 145 295 174 315 199',steel,3)
  +rect(320,153,51,44,13,h.main)+star(345,175,1,pale)
  +line('M299 201H367',h.accent,5)+suitLight(312,163,dark)+suitLight(435,176,dark)
  +fittings+nose(i);
}
function lowerWing(i){
 const h=hulls[i];
 return path('M69 173 114 185Q158 195 294 184L261 208H143L116 221H69L88 205Z',h.main)
  +shape('M75 178 112 188Q143 197 274 190L267 195H127Z',h.top)
  +line('M96 212H111L135 202H174',h.accent,5);
}
const cyan='#90f5ff';
function blueprint(d){
 return `<path d="${d}" fill="#49a8ce" fill-opacity=".16" stroke="${cyan}" stroke-width="3" stroke-dasharray="7 6"/>`;
}
function socket(x,y){
 return group(`translate(${x} ${y})`,oval(0,0,14,14,'#134d68',cyan,2.5)+line('M0-7V7M-7 0H7',pale,4));
}
function hullPlan(){
 return blueprint('M98 97 45 8H110L190 78H248Q275 9 336 12Q402 14 426 99L491 126Q548 159 511 174L451 199Q358 226 115 204L76 186V97Z')
  +blueprint('M236 112Q264 24 334 23Q398 26 430 137H278Z')
  +line('M89 89H235L279 139H420L451 198M61 37H140M293 146L313 205M436 105Q504 146 474 189',cyan,2.5)
  +blueprint('M111 200 127 205 123 255H166L162 246H139L178 207M368 211H414L414 247H445V258H390V246H398L386 211')
  +socket(370,172);
}
function tankPlan(){
 return blueprint('M29 0H148Q178 0 178 31T148 62H29Q0 62 0 31T29 0Z')+line('M32 2V60M147 2V60',cyan,3)+socket(89,31);
}
function enginePlan(){
 return blueprint('M3 9 44 19V5H92V82H44V67L3 77Z')+line('M15 14V73M39 22V65',cyan,3)+socket(66,43);
}
function missingSeat(){
 return blueprint('M307 127 312 108A42 42 0 1 1 368 108L375 130Z')+socket(340,76);
}

function ship({hull,engine:drive,tank:fuel,suit,flying=false,uid}={}){
 const i=variant(hull);
 const legs=flying?'':landingStrut(148,193,-1)+landingStrut(395,193,1);
 const emptySuit=suit===-1;
 const body=hull===-1?hullPlan()+(emptySuit?missingSeat():cabin(0,variant(suit),true))
  :legs+tail(i)+cabin(i,emptySuit?-1:variant(suit),true)+fuselage(i);
 const spriteBody=body+group('translate(106 125)',fuel===-1?tankPlan():tank(variant(fuel)))
  +group('translate(4 104)',drive===-1?enginePlan():engine(variant(drive),flying))
  +(hull===-1?'':lowerWing(i));
 return sprite(flying?'-120 0 656 228':'0 0 536 266',spriteBody,uid,blink+(flying?`
 .sw-flame{transform-origin:0 0;animation:sw-burn .18s ease-in-out infinite alternate}
 @keyframes sw-burn{from{transform:scale(.83,1)}to{transform:scale(1,.9)}}`:''));
}
function shellIcon(i){
 const h=hulls[i];
 const shell=[
  'M216 113 267 126Q347 147 438 117L465 110 497 146 489 180Q409 232 217 203Z',
  'M224 114 281 132H418L433 94H456L479 116V188L442 207H217Z',
  'M221 112 280 135H425V100H456L470 121V184L447 208H217Z'
 ][i];
 return cabin(i,0,false)+path(shell,h.main,ink,7)+nose(i)
  +rect(202,109,37,102,9,'$steel',ink,6)+line('M258 185H292M258 167H298',h.top,9)
  +star(358,174,1.6,'#ffffe2');
}
function part(kind,index,uid){
 const i=variant(index);
 switch(kind){
 case 'hull':
  return sprite('189 -12 350 245',shellIcon(i),uid);
 case 'engine':return sprite('-8 -12 134 110',engine(i,false),uid);
 case 'tank':return sprite('-6 -26 190 116',tank(i),uid);
 case 'suit':return sprite('-70 -8 140 129',helmet(i),uid);
 default:return '';
 }
}

window.SpaceArt=Object.freeze({ship,astronaut,part});
})();
