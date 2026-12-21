function wheelPaper(x,y,r){
 return `<g transform="translate(${x},${y})"><g class="rueda"><circle r="${r}" fill="#1d3b50"/><circle r="${r*.72}" fill="#be5140" stroke="#ffeaa1"/><path d="M-${r*.65} 0H${r*.65}M0 -${r*.65}V${r*.65}" stroke="#ffce72" stroke-width="4"/><circle r="5" fill="#eee2b7"/></g></g>`
}
function dog(x,y,other=false){
 return `<g class="perroHistoria" transform="translate(${x} ${y}) scale(.84)" stroke="#251e33" stroke-width="3" fill="#352d43">
 <path d="M8 15Q-10 3 2 0Q0 9 17 12H76L84 -7Q86 -18 101 -11L107 -4L124 0Q124 11 102 10L88 34L94 48L80 48L71 32H32L28 47H14L17 32Q6 27 8 15Z"/>
 <path fill="#91604d" d="M90 -8Q80 -5 78 11Q91 25 94 1Z"/><circle cx="103" cy="-4" fill="white" r="2.8" stroke="none"/><circle cx="124" cy="-1" r="3"/>
 ${other?'<path d="M79 10l23 5 -11 6 -9 13 -7 -13Z" fill="#ff7561"/>':'<path d="M83 -11Q90 -31 105 -13L116 -10Z" fill="#ffc154"/>'}
 </g>`
}
function scenery(type=story,stage=0,options={}){
 const train=type==='tren',base=train?'TR':'CI';
 const b=n=>options[base+String(n).padStart(2,'0')]?.endsWith('-B');
 const sky=train?'#184563':b(4)?'#5b4c82':'#277582';
 // Extend the streets on both sides to fill wide screens.
 const houses=Array.from({length:19},(_,col)=>{
  const pos=col-5,i=(pos+9)%9;
  const h=[110,180,142,108,162,215,135,192,148][i];
  const color=['#f09b6f','#326f80','#f6cc75','#c45b54','#5bb2a5'][(i+Number(b(9)))%5];
  return `<g transform="translate(${pos*103-18},${319-h})"><rect width="106" height="${h}" fill="${color}"/><path d="${b(3)?'M-4 0v-16h114V0Z':'M-4 0L54 -49L110 0Z'}" fill="#313851"/>
   ${[15,57].map(x=>`<path d="M${x} 57V30a14 14 0 0 1 28 0V57Z" fill="#ffebae"/><path d="M${x+14} 16V56m-14-21h28" fill="none"/>`).join('')}
   <rect x="36" y="${h-(b(6)?39:73)}" width="34" height="74" rx="11" fill="#563952"/>
   <path d="M5 69h97" stroke="#fff2cf" opacity=".65"/>
   ${b(2)?'<path fill="#e64152" d="M56 -33v-51l35 13-35 11Z"/>':''}</g>`
 }).join('');
 return `<svg class="paisaje" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
 <rect x="-600" width="2080" height="390" fill="${sky}"/><circle cx="${b(4)?180:698}" cy="101" r="72" fill="#ffe4a0"/><path d="M0 131Q179 78 306 125T664 119T900 128V286H0" fill="#9990ae" opacity=".45"/>
 ${Array.from({length:24},(_,i)=>`<path fill="#ffe8a7" opacity="${.48+i%3*.2}" d="M${(i*163+37)%870} ${i*47%135+7}l2 6 5 2-5 1-2 6-2-6-5-1 5-2Z"/>`).join('')}
 <g stroke="#20354a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <g class="casas" transform="${train?'translate(0 72) scale(1 .8)':''}">${houses}</g>
 <rect x="-600" y="311" width="2080" height="86" fill="#29324b"/><path d="M-600 344H1480M-600 361H1480" stroke="#e99f64" stroke-width="6"/>
 ${train?`<g class="locomotora"><path fill="#fbdb96" d="M595 189L880 130V296L595 238Z" opacity=".26" stroke="none"/>
 <path d="M40 296V165H252V297Z" fill="#b94843"/><rect x="22" y="151" width="248" height="22" rx="7" fill="#254962"/>
 ${[54,119,185].map(x=>`<rect x="${x}" y="186" width="52" height="69" rx="8" fill="#ffd27a"/>`).join('')}
 <path d="M281 296V110H454V295" fill="#be4e3f"/><path d="M263 117V98Q354 62 477 96V117Z" fill="#164f5e"/>
 <rect x="303" y="136" width="117" height="79" rx="8" fill="#ffdc8a"/>
 ${dog(309,162,b(8))}
 <path d="M511 196V135L496 118V100H566V118L553 135V196" fill="#245165"/>
 <rect x="430" y="189" width="216" height="110" rx="18" fill="#216677"/><rect x="601" y="178" width="20" height="127" rx="5" fill="#efb758"/>
 <circle cx="641" cy="211" r="18" fill="#fff1a6"/><path d="M640 272L696 314H614Z" fill="#efb758"/>
 <rect x="27" y="283" width="618" height="23" rx="7" fill="#ed9955"/>
 ${[83,210,346,480,578].map((x,i)=>wheelPaper(x,i===2?294:309,i===2?50:35)).join('')}
 <g fill="#fff6d8" stroke="none" class="vapor"><circle cx="532" cy="76" r="13"/><circle cx="506" cy="55" r="18"/><circle cx="468" cy="40" r="22"/><circle cx="426" cy="28" r="29"/></g></g>`:
 `<g transform="translate(${b(8)?255:0} 0)"><path d="M157 294L148 156" stroke-width="15"/><path d="M149 191L100 157M154 214L209 146" stroke-width="8"/><circle cx="151" cy="131" r="67" fill="#26735c"/><circle cx="103" cy="151" r="41" fill="#429a72"/><circle cx="206" cy="123" r="46" fill="#91b44c"/></g>
 <g class="tranvia"><rect x="424" y="189" width="268" height="133" rx="22" fill="#ef8351"/><path d="M509 180l43-43 58 38M-600 136H1480" fill="none"/><rect x="410" y="177" width="296" height="21" rx="9" fill="#2c3955"/>
 ${[440,501,562,623].map(x=>`<rect x="${x}" y="214" width="47" height="58" rx="10" fill="#fff1bc"/>`).join('')}
 <path d="M425 291h266" stroke-width="12" stroke="#fff0bf"/>${wheelPaper(487,322,21)+wheelPaper(628,322,21)}</g>
 ${dog(118,320,b(10))}${dog(251,314,!b(10))}<path fill="#f7c650" d="${b(7)?'M752 112q55 33 62-7q3-35-38-23t-2 26l16-9':'M790 50l9 21 27 4-21 18 7 27-22-13-24 13 5-27-19-18 26-4Z'}"/>`}
 </g></svg>`
}

// Two sheets on the same table. The front sheet partly covers the other (CI08 and A07).
function sheetsInk(){
 return `<g stroke="#172e43" stroke-width="2.5" stroke-linejoin="round">
  <g transform="translate(-14 -4) rotate(-9)">
   <rect x="-33" y="-23" width="66" height="46" rx="5" fill="#69bae9"/>
   <path fill="#fff9de" d="M-25 9C-41 4-27-13-19-8C-17-22 0-22 2-10C17-15 21 8 8 9Z"/>
  </g>
  <g class="gesto tiOrden">
   <g transform="translate(15 5) rotate(8)">
    <rect x="-33" y="-23" width="66" height="46" rx="5" fill="#fff4cf"/>
    <path fill="#ee724c" d="M-22-5L-11-15H11L22-5V14H-22Z"/>
    <path fill="none" d="M-22-5H22M-22 4H22M-14-5V4M0-5V4M14-5V4M-6 4V14M7 4V14"/>
   </g>
  </g>
 </g>`
}

// Each chapter shows the clue first and then the effect of the player's choice.
// The center measures 600 × 310. Extend the background for wide screens.
function sceneChapter(story,i,decisions={},readyItems=false){
 const train=story==='tren',cap=book.capitulos[story][i],id=cap.id;
 const chosenItem=book.elecciones[id].opciones.find(o=>o.id===decisions[id]);
 const b=chosenItem?.id.endsWith('-B'),a=chosenItem&&!b;
 const ink='#172e43',cream='#fff2cd',gold='#ffca55',red='#f66e56',blue='#528bc0',green='#70d5ae',wood='#bc7045';
 const series=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
 const g=(x,y,art,s=1,r=0)=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${art}</g>`;
 const p=(d,f='none',s=ink,w=4)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
 const itemBox=(x,y,w,h,c,r=8,s=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}"/>`;
 const sun=(x,y,r,f,s=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}"/>`;
 const text=(x,y,t,n=32,c=ink)=>`<text x="${x}" y="${y}" fill="${c}" stroke="none" font-size="${n}" font-family="Segoe UI, sans-serif" font-weight="800" text-anchor="middle">${t}</text>`;
 const fleet=art=>`<g class="paqueteVivo">${art}</g>`;
 const stamp=(type,x,y,s=1,color='#f4c84e')=>muralPiece({tipo:type,x:x/400,y:y/216,escala:s,color},-1).replace('data-marca="-1"','');
 const dogs=(x,y,other=false,s=1)=>g(x,y,dog(0,0,other),s);
 const note=(x,y,c=gold,s=1)=>g(x,y,p('M-7-11V-60Q14-59 22-42V-28L2-39V0Z',c)+sun(-13,0,15,c),s);
 const ticket=(x,y,t,c=cream,r=0)=>g(x,y,itemBox(-125,-38,250,76,c)+series(5,k=>sun(-100,k*13-26,3,ink,'none'))+text(11,10,t,t.length>14?26:30),1,r);
 const bundle=itemBox(-77,-56,154,112,'#efa964')+p('M-76-54 0 7 76-54M-76 54-17-7M76 54 17-7')+sun(0,5,19,'#c64242')+sun(0,4,9,red);
 const sprout=p('M0 0Q-8-37 4-76M-2-26Q-66-17-57-66Q-14-65-2-26M0-42Q8-100 60-88Q57-48 0-42',green)+p('M0-26-33-47M0-42 35-72');
 const trainShort=itemBox(0,0,192,110,red,13)+itemBox(-6,-9,204,22,gold)+series(3,k=>itemBox(14+k*58,26,48,44,cream)+p(`M${23+k*58} 56l18-18`,'none','#addbd8',6))+
  itemBox(-4,84,200,14,gold)+wheelPaper(43,114,22)+wheelPaper(147,114,22);
 const house=(x,y,terrace,s=1)=>g(x,y,itemBox(-110,-133,220,133,'#f6ce88',2)+itemBox(-24,-85,48,85,red)+sun(11,-41,5,gold)+
  stamp('ventana',-68,-65,1,'#4967ab')+stamp('ventana',68,-65,1,'#4967ab')+
  (terrace?itemBox(-122,-145,244,20,red)+stamp('flor',50,-194,1.3,'#ce5147')+p('M23-170H77L70-145H30Z',wood):
  p('M-132-126 0-220 132-126Z',red)+sun(0,-164,19,cream)),s);
 const hand=p('M-52 65C-65 22-94 17-89-4Q-83-27-49 4V-53Q-49-79-25-65V-86Q-15-110 0-89V-99Q13-119 25-96V-77Q47-94 49-65V-40Q69-55 73-31L69 8Q63 31 47 65Z',cream)+
  p('M-25-65V-25M0-89V-31M25-77V-30M49-40V-14M-49 4Q-24 9-22 34');
 const rails=p('M-600 252H1200M-600 277H1200','none',ink,9)+series(36,k=>p(`M${k*50-570} 246l-10 38`,'none','#965939',10));
 // Animate a separate group to preserve the drawing's position.
 const gestureTrain=(name,art,delay=0)=>'<g class="trGesto tr'+name+'" style="--demora:'+delay+'ms">'+art+'</g>';
 const pulsesTrain=(n,figure,interval=320)=>series(n,k=>gestureTrain('Pulso',figure(k),k*interval));
 let drawing='';
 switch(id){
 case 'TR01':
  drawing=g(34,74,itemBox(0,0,285,181,wood,23)+p('M30 0 129-61','none',ink,7)+sun(129,-61,7,red)+
   itemBox(16,17,253,62,ink)+(b?gestureTrain('Hoja',p('M30 47q28-47 57 0t57 0t57 0t53 0','none',green,7)):
    a?pulsesTrain(2,k=>itemBox(85+k*72,27,43,42,gold)):gestureTrain('Sintoniza',p('M34 47H96L108 31 120 65 132 35 146 47H255','none',green,5)))+
   series(4,k=>itemBox(32,97+k*17,121,6,ink,3))+sun(215,129,36,gold)+sun(215,129,22,red))+
   (a?itemBox(381,16,167,251,'#c0744c')+itemBox(396,31,137,103,red)+sun(510,158,13,gold)+
     pulsesTrain(2,k=>text(435+57*k,119-k*54,'¡Toc!',31,cream))+p('M352 97l-20-11M351 123l-25 5M350 72l-11-22','none',gold,7):
    b?gestureTrain('Hoja',g(449,125,p('M-101-63-26-98 44-69 111-95 113 63 48 88-21 58-100 96Z',cream)+
     p('M-26-98-21 58M44-69 48 88','none','#c09e79',3)+p('M-78 16Q-40-53 4 0T92-14','none',blue,9),1,-8)):
    fleet(g(454,111,bundle,1.26,9)))+ticket(439,230,'¿Destino?',cream,-7);break;
 case 'TR02':
  drawing=rails+g(298,111,trainShort,1.15)+p('M80 251V69L128 58V87H80','none',ink,11)+p('M120 66H163L208 44V132L163 107H120Z',a?gold:cream)+
   (chosenItem?gestureTrain('Aviso',ticket(b?423:174,b?50:180,b?'Ya viene el tren':'Suban al tren',gold)):
    pulsesTrain(4,k=>k===3?g(272+k*75,59,sun(0,0,23,ink,cream)+p('M-6-9V9M6-9V9','none',cream,6)):note(272+75*k,79,gold,.8)))+
   gestureTrain('Aviso',p('M221 70q17 18 0 36M237 58q25 30 0 60','none',cream,7));break;
 case 'TR03':
  drawing=series(3,k=>g(161,69+86*k,ticket(0,0,['público','publico','publicó'][k],k===1?gold:cream)+
   gestureTrain('Pulso',itemBox([-40,-1,32][k],21,[34,31,32][k],7,'#ae343d',3,'none'),k*640),1,k*5-5))+
   (b?g(456,162,p('M-97-21 22-66 105-28V55L-10 91-97 53Z','#d5884c')+p('M-97-21-10 22 105-28M-10 22V91M12 38 85 12M12 55 62 39')) :
   a?itemBox(355,105,201,126,blue,38)+itemBox(343,90,225,37,gold)+sun(457,172,38,cream)+sun(457,172,24,red):fleet(g(451,170,bundle,1.29,-7)))+
   pulsesTrain(2,k=>note(396+112*k,69-17*k,k?green:gold,k?.7:1));break;
 case 'TR04':
  drawing=rails+p('M111 249V163A189 149 0 0 1 489 163V249Z','#927477')+p('M152 249V166A148 112 0 0 1 448 166V249Z',ink)+
   series(7,k=>g(300,166,p('M0-112V-151','none','#553b4b',5),1,(k-3)*22))+
   gestureTrain('Tunel',g(30,155,trainShort,.78))+
   series(3,k=>gestureTrain('Eco',note([287,355,414][k],[156,143,173][k],[gold,green,red][k],b?1.18:[1.3,.82,.52][k]),k*380))+
   (chosenItem?ticket(446,230,'Balcón',cream,-5):'');break;
 case 'TR05':{
  const square=series(3,k=>itemBox(-166,-127+35*k,332,35,'#ec9856'))+p('M-126 0V72M126 0V72M-164-22V26M164-22V26','none',ink,12)+itemBox(-185,0,370,31,red);
  const workshop=itemBox(-155,-18,310,105,wood)+itemBox(-181,-31,362,25,'#ffa363')+itemBox(-120,5,241,43,'#ffbc74')+sun(0,26,8,ink)+
   g(-20,-67,itemBox(-119,-20,238,40,gold)+series(12,k=>p(`M${-110+k*20}-18v${k%3?11:22}`)),1,-7);
  drawing=chosenItem?g(300,179,b?workshop:square,1.16)+(b?gestureTrain('Larga',note(502,87,gold,1.23)):pulsesTrain(2,k=>note(438+k*62,87,gold,.8))):
   g(151,193,square,.73)+g(451,193,workshop,.73)+ticket(300,50,'¿Qué banco?',gold)+
   pulsesTrain(2,k=>note(90+62*k,80,gold,.73))+gestureTrain('Larga',note(500,80,gold,1.1));break;
 }
 case 'TR06':{
  const suitcase=c=>itemBox(-24,-61,48,38,'none')+itemBox(-78,-43,156,101,c,14)+series(2,k=>itemBox(-59+k*98,-43,20,101,wood))+sun(0,5,13,gold);
  drawing=itemBox(54,24,309,255,ink,14)+series(3,k=>itemBox(70,39+75*k,277,72,k===1?'#e9a963':wood)+sun(205,76+75*k,10,gold))+
   (b?gestureTrain('Baja',g(208,165,suitcase(blue),1.42)):a?gestureTrain('Sube',g(134,167,suitcase(red),.9)+g(285,167,suitcase(green),.9)):
    gestureTrain('Sube',ticket(212,105,'La maleta',cream,-5)+ticket(212,194,'Las maletas',gold,4)))+
   pulsesTrain(3,k=>note(407+k*67,b?95+k*68:227-k*68,[green,red,gold][k],1.2));break;
 }
 case 'TR07':
  drawing=p('M-670 246H1270V357H-670Z','#3793af')+p('M-600 241H230V357H-600M400 357V241H1280V357','#976345')+
   g(221,229,b?gestureTrain('Puente',itemBox(0,-14,184,28,gold)):itemBox(0,-14,184,28,gold),1,b?0:-39)+sun(221,229,15,red)+
   (b?gestureTrain('Cruce',g(6,95,trainShort,.98)+dogs(61,128,false,.8)):g(6,95,trainShort,.98))+
   (a?gestureTrain('Regreso',dogs(32,205,false,1.26)):'')+
   (chosenItem?ticket(364,54,b?'No esperen':'No, esperen',cream,-3):
    gestureTrain('Pulso',ticket(364,54,'No, esperen',cream,-3))+gestureTrain('Pulso',ticket(493,146,'No esperen',gold,4),960));break;
 case 'TR08':
  drawing=series(2,k=>{
   const chosen=chosenItem&&!!k===b;
   const rhythm=chosenItem?(chosen?(k?'XXXX':'XoXo'):'oooo'):(k?'oXXoXo':'XoXXXo'),puppy=dogs(12,54,!!k,2.04);
   return g(22+294*k,100,itemBox(0,0,256,149,chosen?gold:cream,18)+
    (chosenItem&&!chosen?puppy:gestureTrain(chosenItem?(k?'Cuatro':'Dos'):(k?'Panuelo':'Gorra'),puppy))+
    (chosen?pulsesTrain(k?4:2,n=>note(52+n*(k?51:142),-14,k?green:gold,k?.71:1.1),k?320:640):'')+
    series(rhythm.length,n=>{
     const x=128+(n-(rhythm.length-1)/2)*(chosenItem?60:42);
     return rhythm[n]==='X'?gestureTrain('Pulso',sun(x,169,14,red),320*n):sun(x,169,14,ink);
    }));
  });break;
 case 'TR09':
  drawing=rails+(chosenItem?gestureTrain(b?'Rapido':'Lento',series(b?6:3,k=>p(`M${123-k*11} ${84+24*k}h${b?-147:-65}`,'none',cream,7))):
    series(3,j=>gestureTrain('Lluvia',series(16,k=>g(k*54-95,(j*57+k*39)%171-26,p('M0 0l-9 26','none','#a9e9ff',5))),j*235)))+
   g(148,60,trainShort,1.47)+
   g(398,91,sun(0,0,78,cream)+series(11,k=>g(0,0,p('M0-59V-67'),1,(k-5)*25))+
    g(0,0,gestureTrain('Aguja',p('M0 0V-49','none',red,9)),1,b?61:a?-62:0)+sun(0,0,10,ink))+
   (chosenItem?ticket(445,208,(b?'108':'72')+' por minuto',gold,-4):'');break;
 case 'TR10':{
  const seed=p('M0 28C-55 7-52-59-2-56C45-52 53-3 0 28Z','#d48545')+
   gestureTrain('Raiz',p('M0 28Q-36 59 14 73L30 86','none',ink,15)+p('M0 28Q-36 59 14 73L30 86','none',cream,10))+
   p('M-13-28Q-24-23-17-7','none',gold,9)+gestureTrain('Ras',p('M40 73l22-17M49 86l31-4','none',gold,6));
  drawing=a?itemBox(48,18,506,264,wood,38)+itemBox(80,44,440,200,'#99d5d2',24)+house(399,244,false,.76)+p('M48 175 294 243 554 175V290H48Z','#edb06e')+g(212,155,seed):
   b?rails+g(4,90,trainShort,1.04)+g(352,153,seed)+ticket(466,245,'De ida',gold,-7):
   g(300,196,bundle,1.54)+p('M182 112 300 32 418 112Z',gold)+g(300,98,seed,1.1);break;
 }
 case 'TR11':
  drawing=itemBox(68,34,464,246,red,27)+itemBox(92,56,416,146,cream,26)+series(2,k=>wheelPaper(167+266*k,127,54))+
   p('M120 278 136 221H464L480 278Z',wood)+
   series(6,k=>{
    const level=(a?[2,2,1,1,0,1]:b?[1,2,1,2,1,1]:[3,1,0,1,3,0])[k];
    return itemBox(166+k*46,228,36,42,ink,5)+gestureTrain('Nivel',itemBox(172+k*46,264-level*10,24,3+level*10,level?green:cream,2,'none'),320*k);
   })+
   fleet(a?g(300,173,sprout,1.22):b?note(274,156,red)+note(336,121,green):g(306,122,bundle,.81,8));break;
 case 'TR12':
  drawing=chosenItem?radioDestination(b).replace('<svg ','<svg x="-82" y="24" width="764" height="242" stroke="none" '):
   g(300,161,gestureTrain('Brote',sprout),1.37)+itemBox(226,151,148,69,wood)+ticket(147,246,'Azotea',gold,-6)+ticket(447,246,'Escuela',cream,6);break;
 case 'CI01':{
  const marker=(x,withStripe)=>stamp('huella',x,109,1.65,'#153f4e')+
   (withStripe?p('M350 142 426 79','none',red,11):'');
  const magnifier=p('M-48 46-102 99','none',ink,24)+p('M-48 46-102 99','none',gold,13)+
   sun(0,0,68,'#d3fbff29')+sun(0,0,62,'none',gold)+p('M-48-17Q-42-37-24-43','none','#fff',7);
  drawing=itemBox(113,13,384,202,cream)+itemBox(127,26,356,164,'#aadeda')+marker(216,false)+marker(388,true)+
   (chosenItem?g(b?388:216,109,magnifier)+series(3,k=>`<g class="tiPisada" style="--paso:${k}">${stamp('huella',246+46*k,251+(k%2)*20,.6,'#153f4e')}</g>`):
   g(216,109,`<g class="tiLupa">${magnifier}</g>`))+
   dogs(-5,220,false,1.7)+dogs(395,220,true,1.7);
  break;
 }
 case 'CI02':{
  // The tram uses the same first ink color as the album illustration.
  const artworkColor=(gameSave.creaciones['A01-03']||Object.entries(gameSave.creaciones).find(([k])=>k.startsWith('A01-'))?.[1])?.tintas?.[0];
  const colorTram=({rojo:red,naranja:'#f09042',amarillo:gold,azul:blue,verde:green,violeta:'#a18ad5'})[artworkColor]||red;
  const segment=p('M256 252H352M256 277H352','none',ink,9)+p('M280 246l-10 38M330 246l-10 38','none','#965939',10);
  drawing=rails+itemBox(256,241,96,47,'#e0ac7f',0,'none')+
   (chosenItem?`<style>@media(prefers-reduced-motion:no-preference){
     .tramoRepuesto{animation:reponerVia .62s ease-out}
     @keyframes reponerVia{from{opacity:0;transform:translateY(-52px)}to{opacity:1;transform:translateY(0)}}
    }</style><g class="tramoRepuesto">${segment}</g>`:
    '<path d="M260 252H348M260 277H348" fill="none" stroke="#fff3cb" stroke-width="6" stroke-dasharray="7 12"/>')+
   g(14,91,trainShort.replace(red,colorTram),1.18)+p('M358 241V24','none',ink,11)+
   (a?p('M355 31H465V70','none',ink,10)+sun(465,122,66,gold)+p('M453 75Q424 141 510 141Q472 204 425 144Q405 104 453 75Z',cream):
    b?fleet(p('M359 25H583L549 76 583 130H359Z','#396dae')+series(2,k=>g(410+77*k,78,p('M-30 0 0-33 30 0 0 33Z',cream)))):
    itemBox(334,48,199,101,gold)+text(434,121,'?',68)+fleet(p('M303 172V226m-19-19 19 19 19-19','none',red,11)))+
   dogs(397,213,true,1.1);break;
 }
 case 'CI03':{
  const cup=p('M18-8Q45-16 27 3L14 8','none',cream,7)+p('M-22-15H22L15 15H-14Z',cream)+p('M-21-13H21','none',red,6);
  drawing=chosenItem?house(301,278,b,1.19)+dogs(380,229,true,1.3)+fleet(g(218,207,cup)):
   `<g class="tiSiluetas">${house(159,253,false,1.02)+house(441,253,true,1.02)}</g>`+
   series(5,k=>itemBox(210+k*36,267,34,26,['#262633','#545462','#8a8a94','#cfcfd2','#fff'][k],4))+
   fleet(sun(300,140,44,gold)+text(300,158,'?',54));
  break;
 }
 case 'CI04':{
  const handle='M377 103C493 50 525 179 366 201';
  const border='M186 132L174 65H397L366 223Q288 250 202 223L194 173';
  const shadow=g(288,232,`<g class="sombraTaza">${p('M-66-9 181-43 215 39 55 23Z','#342d49','none')+
   p('M136-29C201-106 311-56 205 22','none','#342d49',19)}</g>`,b?'-1 1':1);
  const leak=p('M185 137Q167 132 153 154L150 175Q158 164 173 167L194 169Z','#3042a0','none')+
   sun(186,132,8,gold)+sun(194,173,8,gold)+
   g(152,193,`<g class="gotaTaza">${p('M0-22C-4-9-19 2-15 13Q0 33 15 13C19 2 4-9 0-22Z','#3042a0')+sun(-6,6,4,'#9fcfff','none')}</g>`)+
   '<ellipse cx="152" cy="270" rx="34" ry="8" fill="#3042a0" stroke="none"/>'+
   g(50,69,`<g class="lapizTaza">${itemBox(-22,-14,120,28,gold,5)+itemBox(-22,-14,23,28,red,4)+
    p('M98-14 132 0 98 14Z',cream)+p('M117-6 132 0 117 6Z',ink)+p('M8-4H87','none',cream,5)}</g>`,1,30)+
   p('M512 127 450 141m15-18-15 18 20 9','none',ink,7)+sun(543,119,33,'#127562')+
   p('M525 118l12 13 22-25','none',cream,8);
  drawing=`<style>@media(prefers-reduced-motion:no-preference){
   .gotaTaza{animation:gotaDeTinta 2.7s ease-in infinite}
   .lapizTaza{animation:senalarBorde 2.7s ease-in-out infinite}
   .sombraTaza{animation:proyectarTaza .7s ease-out}
   @keyframes gotaDeTinta{0%,8%{transform:translateY(-28px) scale(.33)}
    34%{transform:translateY(-5px) scale(1)}54%{transform:translateY(64px) scale(.8,1.16)}
    62%,100%{transform:translateY(77px) scale(1.8,.16)}}
   @keyframes senalarBorde{0%,45%,100%{transform:translateX(-18px)}66%,81%{transform:translateX(15px)}}
   @keyframes proyectarTaza{from{transform:scaleX(.25)}to{transform:scaleX(1)}}
  }</style>`+
   (chosenItem?series(9,k=>p(`M${65*k+39} 54V215`,'none','#436578',8))+p('M-20 79H613M-20 202H613','none','#436578',10)+
    shadow+stamp('sol',b?532:60,57,1.75):itemBox(-30,15,660,198,'#b7e2da',24,'#578e95'))+
   p(handle,'none',ink,36)+p(handle,'none',cream,24)+
   p(border,cream,'none')+p('M185 136Q218 120 246 137T315 132Q352 120 385 134L366 223Q288 250 202 223Z','#3042a0','none')+
   p(border+(chosenItem||readyItems?'Z':''),'none',ink,7)+itemBox(165,48,239,31,red,13)+
   p('M185 59H272','none','#ffd3af',6)+sun(285,167,42,cream)+stamp('flor',285,165,1.13,'#ce5147')+
   (chosenItem?'':readyItems?sun(530,121,31,'#127562')+p('M514 120l11 13 23-26','none',cream,8):leak);
  break;
 }
 case 'CI05':{
  const moon=p('M-5-39Q-30 12 39 20Q-9 71-43 13Q-55-24-5-39Z',gold);
  const bird=p('M-52-9Q-20-9-1-31Q29-45 37-11L54-6L36 3Q15 57-52-9Z',green)+sun(17,-14,4,ink)+p('M-11 2Q-49-31-48 4Q-27 23-11 2Z',blue);
  const bell=sun(0,32,13,red)+p('M-47 25Q-25-1-27-15Q0-62 27-15Q25-1 47 25Z',gold);
  const sheet=itemBox(0,37,227,223,'#538497',8)+series(4,n=>p(`M${31+n*55} 37V260`,'none',ink,7));
  drawing=series(2,k=>g(300,0,chosenItem?
   `<g class="tiReja">${g(105,0,sheet+p('M112 40V101','none',gold,6)+g(112,150,a?moon:k?bell:bird,1.28))}</g>`:
   k?'<path d="M0 37H227V260H0M31 37V260M86 37V260M141 37V260M196 37V260" fill="#fff8d44a" stroke="#fff4ca" stroke-width="6" stroke-dasharray="9 10"/>'+
    `<g class="tiReflejo">${sheet}</g>`:sheet,k?1:'-1 1'))+
   (chosenItem?ticket(300,68,'PASA',gold)+dogs(223,196,true,1.34):
    p('M300 16V281','none',gold,10)+p('M249 183H347m-20-20 20 20-20 20','none',cream,9));break;
 }
 case 'CI06':{
  const fish=p('M-16 0Q-2-16 14 0Q-2 16-16 0M14 0l7-7V7Z',blue,ink,2)+sun(-6,0,2,ink,'none');
  const trophy=p('M-11-10H11Q10 4 0 4Q-10 4-11-10M0 4V12M-7 12H7',red,ink,3);
  const marker=p('M83 244V68','none',cream,10)+series(8,k=>p(`M81 ${239-k*22}h${k%2?22:43}`,'none',cream,6));
  drawing=itemBox(48,21,504,241,'#d59268')+marker+
   (a?p('M151 264V181A176 102 0 0 1 503 181V264Z',cream):itemBox(159,80,222,184,wood,17)+sun(340,172,11,gold)+
    (b?p('M401 262V209A66 50 0 0 1 533 209V262Z',cream):stamp('huella',461,203,1.36,'#153f4e')))+
   series(9,k=>g(86+53*k,42,`<g class="tiPisada" style="--paso:${k}">${p('M-25-18H25V12L0 24-25 12Z',cream)+
    (k%3===2?trophy:fish)}</g>`))+
   text(477,117,'G',46)+dogs(a?175:171,205,false,1.45)+dogs(a?342:392,b?220:208,true,b?1.15:1.37);
  break;
 }
 case 'CI07':{
  const houseGlass=p('M10 66 88 12H588L510 66Z',gold)+p('M510 66 588 12V210L510 264Z',wood)+
   itemBox(10,66,500,198,'#c47449',4)+series(3,k=>{
    const x=30+159*k;
    return itemBox(x,82,141,165,[blue,'#d3f1ef','#c392ba'][k],10)+
     (k===1?'':p(`M${x} 165l70-83 71 83-71 82Z`,gold)+p(`M${x+13} 118l18-20m-17 41 34-41`,'none',cream,5));
   });
  const glass=a?stamp('estrella',259,166,2.37,'#ee952d'):b?g(259,166,p('M0 0q0-15 12-8t-9 25q-28 7-26-19t37-34q40 9 32 47t-61 42q-49-5-50-54t73-85','none',ink,10),.87):
   g(199,107,series(5,k=>series(5,n=>itemBox(24*k,24*n,24,24,'#edf5d7',1,'#9abdb8')))+
    `<g class="tiFiltroA">${p('M0 0H48V24H24V48H0Z','#77cab2')}</g><g class="tiFiltroB">${itemBox(24,0,72,24,'#c4a6ebcc',2)}</g>`+
    `<g class="tiCruce">${itemBox(24,0,24,24,gold,2)+text(36,19,'2',19)}</g>`);
  drawing=houseGlass+glass+(chosenItem?dogs(325,228,true,1.5):'');
  break;
 }
 case 'CI08':
  drawing=p('M79 305 280 133H331L421 305Z','#cb925d')+house(310,152,false,.6)+
   p('M-20 293 56 109 21 13H101L134 134 105 294Z',wood)+dogs(55,216,false,1.38)+
   (chosenItem?g(283,233,`<g class="tiPista">${hand}</g>`,.81,21):'')+
   (b?itemBox(367,133,278,90,red)+itemBox(354,107,303,31,gold)+wheelPaper(473,243,75):
    `<g class="${a?'tiRama':''}">${p('M71 145 314 98 465 33 242 56 83 86Z',wood)+
     series(6,k=>sun(64+68*k,(a?35:113)+18*Math.sin(k),a?59:80,k%2?green:'#479d73'))}</g>`)+
   (chosenItem?'':g(414,153,sheetsInk(),3.54));break;
 case 'CI09':{
  const camera=itemBox(481,89,73,43,ink)+itemBox(439,114,163,106,gold,16)+sun(522,167,46,ink)+sun(522,167,32,blue)+sun(513,156,10,cream,'none')+sun(576,133,7,red);
  const point=(x,y)=>sun(x,y,5,ink,'none');
  drawing=itemBox(24,24,382,248,b?'#a2bac0':'#eca967')+
   (b?series(12,k=>series(7,n=>point(46+31*k,51+n*32+(k%2)*7))):
    a?series(9,k=>p(`M40 ${45+k*25}q60-21 84 0t83 0t88 0t91 1`,'none','#995032',5)):
    p('M215 24V270','none',cream,7)+series(6,k=>series(5,n=>point(42+30*k,55+n*46+9*(k%2))))+
     `<g class="tiReflejo">${series(6,k=>series(5,n=>point(388-30*k,55+n*46+9*(k%2))))}</g>`)+
   g(184,166,hand,1.26,8)+(chosenItem?camera+`<g class="tiFlecha">${p('M295 139H355V109L418 160 355 211V181H295Z',gold)}</g>`:
    fleet(sun(519,155,60,gold)+text(519,179,'?',72)));break;
 }
 case 'CI10':
  drawing=g(385,134,itemBox(-137,-117,273,234,cream)+itemBox(-117,-98,234,169,'#78a29f')+house(19,70,false,.7)+
   (chosenItem?p('M-135 117V27L-30 117Z',gold)+`<g class="tiEsquina">${p('M-135 26-50 52-30 117Z',cream)}</g>`:''),1,8)+
   (chosenItem?dogs(46,b?175:195,b,2.05)+(b?p('M196 193 259 182 223 217Z',red):''):
    dogs(91,169,false,1.78)+stamp('huella',314,182,1.12,'#153f4e')+g(535,162,dog(0,0,true),'-1.72 1.72',-9)+
    `<g class="tiVisor">${p('M165 132V93H205M267 93H307V132M165 164V203H205M267 203H307V164','none',gold,9)}</g>`);break;
 case 'CI11':
  drawing=itemBox(32,19,536,253,cream)+
   (a?itemBox(128,36,344,220,'#95d4d5')+house(312,243,false,.81)+series(2,k=>g(300,0,p('M172 36 262 4V281L172 256Z',green)+p('M190 50 245 28V254L190 241Z',blue)+p('M189 141H245'),k?1:'-1 1')):
    b?house(164,221,false,.81)+house(439,221,true,.77)+p('M99 273 278 117H322L528 273Z',wood)+p('M300 147V173M300 202V251','none',gold,9):
    g(191,175,hand,1,-12)+text(202,210,'G',42,'#be4329')+g(409,175,hand,'-1 1',12)+
    `<g class="tiHoja">${p('M265 73Q259 15 333 37Q319 92 265 73Z',green)+p('M256 78 309 48M340 43H398M335 60H371')}</g>`)+
    (chosenItem?series(2,n=>g(93+414*n,24,`<g class="tiLuz" style="--paso:${n}">${p('M-21 23-94 243H94L21 23Z','#ffe16f70','none')+sun(0,25,18,gold)}</g>`+
     p('M0-28V4M-33 25-12-3H12L33 25Z',blue))):'');break;
 case 'CI12':{
  const artwork={marcas:[],...gameSave.obra};
  const sheet=(n,x)=>muralSheet(n,artwork,decisions,gameSave.creaciones,b)
    .replace('<svg class="muralLamina"',`<svg x="${x}" y="58" width="360" height="194" stroke="none"`);
  drawing=itemBox(-79,40,758,230,cream)+sheet(0,-60)+sheet(3,300)+
   (b?p('M-60 226H660M-60 237H660','none',ink,3):a?p('M300 43V272','none',wood,8)+series(5,k=>itemBox(285,63+42*k,30,11,gold,4)):
    fleet(g(304,151,sun(0,0,51,gold)+text(0,20,'?',64))))+
   `<g class="tiRegreso">${dogs(284,283,true)+dogs(415,278)}</g>`;
  break;
 }
 }
 const night=train||id==='CI03';
 const background=series(20,k=>{
  const x=k*95-650,y=71+(k*53)%91;
  return itemBox(x,y,99,159,night?(k%2?'#21566e':'#327486'):(k%2?'#5f9c9d':'#67ada5'),1,'none')+
   series(3,n=>itemBox(x+15+n*27,y+16,13,24,night?'#edad66':'#ffe4a8',4,'none'));
 });
 const name=esc(cap.titulo+(chosenItem?' · '+chosenItem.boton:''));
 return `<svg class="paisaje escenaCapitulo" data-capitulo="${id}" data-opcion="${chosenItem?.id||''}" viewBox="0 0 880 390" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${name}" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">
 <title>${name}</title><g transform="translate(110 24) scale(1.1)">
  ${itemBox(-700,-24,2000,370,night?'#193d5a':'#96d4d6',0,'none')+(id==='CI04'||id==='TR12'&&chosenItem?'':sun(621,52,55,night?'#ffe4aa':'#fff1c2','none'))}
 ${series(19,k=>sun((193*k)%1800-600,67*k%81,k%3+2,cream,'none'))+background}
 ${itemBox(-700,217,2000,134,train?'#82503b':'#e0ac7f',0,'none')+p('M-700 216H1300M-700 293H1300','none',train?'#552f32':'#ac7056',6)}
 <ellipse cx="300" cy="263" rx="270" ry="28" stroke="none" fill="#36122a" opacity=".28"/>
 <g class="temaCapitulo">${drawing}</g>
 </g></svg>`;
}

// Each card illustrates a game action. The bottom strip shows the position
// within the series. The workbench drawing responds to the player's draft.
function thumbnailBook(e,type='reto',a={}){
 const id=e.id.slice(0,3),n=Number(e.id.slice(4))-1,j=n%5,phase=Math.floor(n/5),d=e.datos;
 const ink='#162c41',ivory='#fff4cf',gold='#ffca52',red='#ff765e',water='#67dfbc',blue='#80d4ff',mauve='#c5a9fc';
 const color=k=>[red,water,gold,blue,mauve][(k+j)%5];
 const background={R:'#155568',L:'#415078',D:'#185a56',A:'#5e416e'}[id[0]];
 const row=(m,fn)=>Array.from({length:m},(_,i)=>fn(i)).join('');
 const g=(x,y,fig,r=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+fig+'</g>';
 const anim=(cl,fig)=>'<g class="gesto '+cl+'">'+fig+'</g>';
 const tr=(p,c='none',b=ink,w=2.5)=>'<path d="'+p+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const disc=(x,y,r,c,b=ink)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'"/>';
 const itemBox=(x,y,w,h,c,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const txt=(x,y,t,s=18,c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" stroke="none" font-size="'+s+'">'+esc(t)+'</text>';
 const star=(x,y,c=gold,s=1)=>g(x,y,tr('M0-12 4-4 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-4Z',c),0,s);
 const bolt=(x,y,r,c)=>disc(x,y,r,c)+disc(x-r*.28,y-r*.28,r*.24,ivory,'none');
 const wheel=(x,y,r)=>disc(x,y,r,ink)+disc(x,y,r*.63,ivory)+anim('gira',g(x,y,tr('M-5 0H5M0-5V5'),0,r/10));
 const note=(x,y,c,s=1)=>g(x,y,disc(-4,0,6,c)+tr('M1 0V-25L12-20V-14L2-18',c),0,s);
 const sun=(x,y,r)=>g(x,y,row(8,i=>g(0,0,tr('M0-12V-16','none',gold,3),i*45))+bolt(0,0,10,gold),0,r/16);
 const sheet=(x,y,c,r=0)=>g(x,y,tr('M0 13Q-20-1 0-15Q17-3 0 13Z',c)+tr('M0 15V-6'),r);
 const paper=(x,y,c,s=1)=>g(x,y,itemBox(-17,-23,34,46,c)+tr('M-10-13H10M-10-5H10M-10 3H5M-10 11H7'),0,s);
 const storyLetter=(x,y,c=ivory,r=0,s=1)=>g(x,y,itemBox(-24,-15,48,30,c)+tr('M-23-12 0 4 23-12M-22 13-7 0M22 13 7 0')+bolt(0,3,5,red),r,s);
 const house=(x,y,c,s=1)=>g(x,y,itemBox(-17,-8,34,29,c,1)+tr('M-23-7 0-25 23-7Z',red)+itemBox(-5,5,10,16,ivory,1)+disc(0,-4,4,blue),0,s);
 const tree=(x,y,c,s=1)=>g(x,y,itemBox(-4,-1,8,21,gold)+tr('M0-28Q30 1 8 5Q-26 10-9-16Z',c)+tr('M0-12V5L6-2'),0,s);
 const bulb=(x,y,c)=>g(x,y,anim('brilla',tr('M-8 12Q-8 8-15 2A19 19 0 1 1 15 2Q8 8 8 12Z',c)+tr('M-10-9Q-10-16-3-16','none',ivory,4))+itemBox(-9,12,18,11,blue)+tr('M-8 17H8M-4 0 0 5 5 0M0 5V11'));
 const dogMini=(x,y,ear)=>g(x,y,disc(0,0,16,'#d28c58')+tr('M-13-12Q-29-15-21 9Q-11 15-10-7M13-12Q29-15 21 9Q11 15 10-7','#744852')+disc(-6,-4,2,ink)+disc(6,-4,2,ink)+disc(0,6,8,ivory)+disc(0,3,3,ink)+(ear?tr('M-18-11Q-10-28 10-15L20-11Z',red):''));
 const graphite=(x,y)=>g(x,y,itemBox(-5,-27,10,31,gold,1)+tr('M-5 4 0 14 5 4Z',ivory)+tr('M-5-20H5M-5-16H5'),37);
 const last=v=>Array.isArray(v)?v.filter(t=>t!==null&&t!=='').at(-1):null;
 const altitude=v=>['do','re','mi','fa','sol','la','si'].indexOf(v);
 const scale=(x,y,s=1)=>g(x,y,row(5,i=>tr('M0 '+(i*7)+'H102','none',ivory,1.6)),0,s);
 const turns=Array.isArray(a.vías)?a.vías.filter(v=>v?.[2]).length:0;
 let figure='';
 switch(id){
 case 'R01':{
  const rhythm=String(a.fila||''),howMany=Math.min(8,d.casillas||rhythm.length||d.plano?.length||d.muestra?.length||4);
  figure=row(howMany,i=>disc(70+(i-(howMany-1)/2)*15,65,5,rhythm[i]==='X'?gold:rhythm[i]==='o'?ink:color(i)))+
   anim('avanza',tr('M20 49V34L39 30 55 14H82L95 29 114 34 118 49Z',red)+tr('M49 29 58 18H78L87 29Z',blue)+tr('M70 17V29M69 39H83')+disc(109,38,5,gold))+
   wheel(40,48,11)+wheel(97,48,11)+anim('pulsa',note(108,24,gold,.65));break
 }
 case 'R02':
  figure=itemBox(19,31,49,31,color(2))+tr('M22 33 34 60 46 33 57 60 66 33')+itemBox(16,27,55,7,ivory)+itemBox(16,58,55,6,ivory)+
   anim('golpea',tr('M18 8 42 27M80 9 56 26','none',gold,5)+bolt(42,25,5,red)+bolt(56,25,5,red))+
   tr('M96 31V61M84 63H109','none',ivory,4)+anim('balancea',tr('M73 32Q96 15 121 32Z',gold)+bolt(96,24,5,ivory))+star(112,15,color(1),.65);break;
 case 'R03':{
  const force=Number(last(a.niveles))||j+1;
  figure=anim('sopla',row(5,i=>tr('M'+(33+i*11)+' 20l6-5 6 5v36l-6 5-6-5Z',i%2?ivory:color(2))))+
   itemBox(19,17,16,44,red)+itemBox(87,17,16,44,red)+row(4,i=>disc(27,25+9*i,2.6,ivory))+
   anim('avanza',row(Math.min(4,force),i=>tr('M108 '+(24+i*9)+'q16 5 15-3','none',ivory,3)));break
 }
 case 'R04':
  figure=tr('M10 34H129M10 61H129','none',ivory,4)+row(7,i=>itemBox(15+16*i,30,7,36,color(i),2))+
   anim('avanza',row(3,i=>itemBox(14+35*i,10,31,17,i===j%3?gold:water,3)+txt(29+35*i,23,['½','1','2'][i],14)));break;
 case 'R05':
  figure=scale(19,31)+row(4,i=>note(31+i*23,59-6*((i+j)%4),color(i),.67))+
   anim('sube',itemBox(77,17,28,47,gold)+itemBox(82,21,18,25,ivory)+note(91,40,red,.57)+txt(91,60,last(a.notas)||'↑',12));break;
 case 'R06':
  figure=tr('M18 50H74Q87 56 91 43V33H20Z',color(2))+disc(61,47,18,red)+disc(61,47,8,ivory)+tr('M31 34v8h8v-8')+
   anim('avanza',row(3,i=>note(81+i*17,27+9*((altitude(a.notas?.[i])+j+i+2)%3),color(i),.75)));break;
 case 'R07':
  figure=anim('pulsa',dogMini(44,32,true))+anim('balancea',dogMini(94,32,false))+row(2,i=>itemBox(21+50*i,48,46,19,color(i),6)+tr('M'+(22+50*i)+' 54h44')+bolt(44+50*i,61,4,ivory));break;
 case 'R08':
  figure=anim('gira',g(41,39,row(8,i=>g(0,0,itemBox(-5,-29,10,15,gold,1),i*45))+disc(0,0,22,color(1))+disc(0,0,13,ivory)+tr('M0-10V0L6 4'),j*9))+
   tr('M82 63H123L110 13H95Z',red)+disc(102,49,8,ivory)+anim('balancea',g(102,49,tr('M0 0V-36','none',ink,5)+itemBox(-6,-33,12,9,gold,2),-27+12*j));break;
 case 'R09':
  figure=tr('M10 65H130','none',ivory,3)+anim('avanza',row(3,i=>itemBox(14+38*i,26,35,29,color(i===2?0:i))+wheel(23+38*i,56,6)+wheel(41+38*i,56,6)+txt(31+38*i,47,a.forma?.[i]||['A','B','?'][i],18)))+anim('pulsa',note(93,20,gold,.58));break;
 case 'R10':
  figure=itemBox(17,26,104,38,color(2),8)+tr('M29 26 58 8','none',ivory,4)+itemBox(65,33,44,11,ivory)+tr('M'+(73+j*6)+' 35v7')+row(3,i=>bolt(72+15*i,54,5,color(i)))+
   anim('pulsa',disc(41,45,16,ink)+disc(41,45,10,blue)+bolt(41,45,5,red))+anim('sube',note(103,21,gold,.58));break;
 case 'L01':
  figure=tr('M39 31 30 12 88 9 81 30Q119 67 73 67H36Q5 63 39 31Z',color(2))+tr('M36 30H85M46 20 50 29M70 18 67 29')+itemBox(29,38,58,24,ivory)+txt(58,54,String(d.fichas[0]).slice(0,8),13)+anim('sube',storyLetter(100,27,color(0),18,.83));break;
 case 'L02':{
  const parts=d.tiras?.[0]||['pa','pel'],qty=Math.min(parts.length,4),strong=Number(last(a.golpes))||0;
  figure=row(qty,i=>g(70+(i-(qty-1)/2)*29,36,i+1===strong?anim('golpea',itemBox(-15,-12,30,32,gold)+txt(0,9,String(parts[i]).slice(0,3),14)):itemBox(-15,-12,30,32,ivory)+txt(0,9,String(parts[i]).slice(0,3),14)))+
   tr('M12 58H128','none',water,4)+anim('pulsa',star(strong?70+(strong-1-(qty-1)/2)*29:70,14,color(1),.7));break
 }
 case 'L03':
  figure=paper(41,39,ivory,1.2)+paper(100,39,color(1),1.2)+anim('avanza',tr('M41 50Q68 14 92 47','none',red,5)+disc(41,50,5,gold)+disc(92,47,5,gold))+note(73,28,gold,.66);break;
 case 'L04':{
  const words=d.frases.map(s=>s.toLowerCase().match(/[a-záéíóúñü]{4,}/g)||[]);
  const common=words[0].find(p=>words[1]?.includes(p));
  figure=tr('M16 17Q44 6 70 20 95 6 124 17V60Q97 49 70 64 43 49 16 60Z',ivory)+tr('M70 20V64')+tr('M25 24H55M25 44H56M85 24H111M85 44H111')+anim('balancea',itemBox(31,26,78,23,color(2))+txt(70,43,common||'¿...?',16));break
 }
 case 'L05':
  figure=anim('gira',disc(44,39,29,color(4))+disc(44,39,21,ivory)+row(4,i=>g(44,39,disc(0,-15,5,color(i)),i*90)))+
   bolt(44,39,7,gold)+itemBox(65,23,59,32,ivory)+txt(94,45,String(d.ruedas?.[1]?.[0]||'el').slice(0,6),15);break;
 case 'L06':
  figure=anim('balancea',tr('M17 11H66V45H46L33 56V45H17Z',color(3))+txt(41,38,'¿?',23))+
   anim('pulsa',tr('M73 22H123V56H111V66L94 56H73Z',gold)+txt(98,49,'¡!',24));break;
 case 'L07':
  figure=tr('M13 18 49 10 90 21 126 10V57L90 66 49 56 13 66Z',ivory)+tr('M49 12V55M90 22V63','none','#bb9d77',1.5)+
   anim('traza',tr('M22 54Q31 8 65 39T117 23','none',red,4))+bolt(22,54,6,water)+star(115,23,gold,.8)+anim('avanza',storyLetter(66,40,color(1),-7,.62));break;
 case 'L08':
  figure=tr('M12 53Q68-24 128 53M13 50H127','none',gold,5)+tr('M17 50V64M121 50V64','none',ivory,7)+
   anim('avanza',storyLetter(40,26,color(1),-15,.7))+itemBox(45,38,52,26,ivory)+txt(71,56,String(d.bisagras?.[j%d.bisagras.length]||'y').split(' ')[0].slice(0,6),14);break;
 case 'L09':
  figure=tr('M17 13H69V42H40L27 54V42H17Z',color(3))+txt(43,33,a.tomas?'Yo':d.personaje,a.tomas?18:12)+anim('balancea',itemBox(83,9,24,36,gold,12)+tr('M89 19H101M89 26H101M89 33H101'))+
   tr('M76 34Q77 63 96 54Q116 53 115 34M95 53V63M80 65H110','none',ivory,4);break;
 case 'L10':
  figure=tr('M15 27Q42 19 69 31Q94 19 125 27V62Q95 52 69 65 42 52 15 62Z',ivory)+tr('M69 32V65')+
   house(41,39,color(1),.66)+tree(102,40,water,.72)+anim('sube',star(69,21,gold));break;

 case 'D01':{
  const total=d.paradas.length;
  const points=d.paradas.map((_,i)=>[13+114*i/(total-1),55-(d.perfiles.length>1?i%2*12:0)]);
  const x=turns?Math.max(28,Math.min(112,points[Math.min(total-1,turns)][0])):38+14*j;
  figure=anim('traza',tr('M'+points.map(p=>p.join(' ')).join('L'),'none',ivory,4))+
   points.map(([x,y],i)=>bolt(x,y,5,i<=turns?gold:color(1))).join('')+
   anim('avanza',g(x,25,itemBox(-23,-14,46,28,color(0),7)+itemBox(-26,-17,52,7,gold)+row(3,i=>itemBox(-19+i*14,-6,10,12,blue,2))+wheel(-12,14,5)+wheel(12,14,5),d.perfiles.length>1?-8:0));break
 }
 case 'D02':
  if(e.id==='D02-03'){
   figure=itemBox(13,12,114,55,ivory)+tr('M21 56 43 23 65 56Z',ink)+anim('golpea',tr('M75 56 97 23 119 56Z',red));break
  }
  figure=itemBox(16,15,108,49,ivory,8)+disc(37,39,13,ink)+itemBox(55,27,25,25,color(1),2)+tr('M86 52 100 24 115 52Z',color(3))+
   anim('golpea',disc(37,26,13,color(0))+disc(32,21,3,ivory,'none'));break;
 case 'D03':{
  if(e.id==='D03-17'){
   figure=tr('M87 24 C124 14 124 55 84 53','none',gold,7)+anim('traza',tr('M34 14H91L82 61H43Z',a.líneas?.length===4?gold:ivory,water,4))+
    [[34,14],[91,14],[82,61],[43,61]].map(([x,y])=>disc(x,y,4,red)).join('')+anim('balancea',graphite(120,38));break
  }
  const pts=d.puntos_desde_1,xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);
  const xy=pts.map(([x,y])=>[21+81*(x-Math.min(...xx))/(Math.max(...xx)-Math.min(...xx)||1),12+50*(y-Math.min(...yy))/(Math.max(...yy)-Math.min(...yy)||1)]);
  figure=anim('traza',tr('M'+xy.map(p=>p.join(' ')).join('L'),color(1),ivory,3))+xy.map(([x,y])=>disc(x,y,4,gold)).join('')+anim('balancea',graphite(111,42));break
 }
 case 'D04':
  figure=tr('M70 8V68','none',ivory,3)+row(e.id==='D04-03'?2:3,i=>{
   const h=27+((j+i)%3)*8,x=17+i*17;
   return itemBox(x,58-h,11,h,color(i),5)+anim('brilla',itemBox(129-x,58-h,11,h,color(i),5))
  })+tr('M10 58H61M80 58H130','none',gold,5);break;
 case 'D05':
  figure=house(48,38,color(1),1.18)+anim('avanza',g(86,44,itemBox(-39,-10,78,20,gold,2)+row(9,i=>tr('M'+(-32+i*8)+'-10v'+(i%2?6:10))),-31));break;
 case 'D06':
  figure=tr('M26 26 59 9H111L79 26Z',ivory)+tr('M79 26 111 9V47L79 65Z',color(0))+itemBox(26,26,53,39,color(1),1)+
   anim('traza',tr('M27 64 59 47V10M59 47H111','none',ink,2))+bolt(78,25,5,gold)+anim('balancea',graphite(109,40));break;
 case 'D07':
  if(e.id==='D07-01'){
   figure=itemBox(12,13,116,53,ivory)+tiCrop('álamo',49,45,37,38,water)+anim('sube',tiCrop('álamo',81,36,58,61,'#349670'));break
  }
  figure=house(85,31,color(3),.85)+tree(40,34,water,1.05)+anim('avanza',tree(64,41,color(1),1.25))+tree(111,46,water,.92)+tr('M10 65H129','none',gold,3);break;
 case 'D08':
  if(e.id==='D08-02'){
   figure=itemBox(11,16,118,45,'#c9dede')+row(7,i=>i%2?disc(24+15*i,40,5,ivory):anim('golpea',disc(24+15*i,40,6,ink)));break
  }
  figure=itemBox(14,13,96,49,'#f6b974')+row(5,i=>tr('M20 '+(22+i*8)+'q24-7 41 0t42 0','none','#9b532b',2))+
   anim('avanza',tr('M94 46 119 65','none',ink,12)+tr('M94 46 119 65','none',gold,6)+disc(81,35,22,ivory)+row(3,i=>tr('M68 '+(26+i*9)+'q9-5 17 0t10 0','none','#9b532b',3)));break;
 case 'D09':
  if(e.id==='D09-06'){
   const side=(a.perfil||d.perfil_inicial)==='izquierda'?-1:1;
   figure=g(77+44*(-side),33,dog(0,0,true),-8,side<0?'-.83 .83':.83)+anim('sube',tiCrop('huella',22,49,30,30,gold));break
  }
  figure=anim('avanza',g(14,29,dog(0,0,(a.accesorio||d.accesorio)==='pañuelo'),0,.83))+anim('sube',bolt(117,39+3*j,8,gold));break;
 case 'D10':
  if(e.id==='D10-02'){
   figure=row(2,i=>itemBox(9+i*63,14,58,49,ivory)+anim('balancea',sheet(49+i*42,39,water,50)))+anim('traza',tr('M105 31H122M101 39H113M105 47H118'));break
  }
  figure=row(3,i=>itemBox(12+40*i,14,36,49,i===1?color(2):ivory)+tr('M'+(16+40*i)+' 51h27'))+anim('avanza',row(3,i=>{const x=30+40*i,y=42-(i===1?17:4);return d.objeto.includes('hoja')?sheet(x,y,water,i*30):d.objeto.includes('aro')?disc(x,y,8,'none'):bolt(x,y,8,color(0))}));break;
 case 'A01':{
  const colors={rojo:red,naranja:'#ff9a37',amarillo:gold,azul:blue,verde:water,violeta:mauve};
  if(e.id==='A01-03'){
   figure=anim('brilla',row(3,i=>g(31+39*i,38,tr('M-18-25H18V15L0 25-18 15Z',colors[a.tintas?.[i]]||[gold,'#ff9a37',red][i])+tiCrop('sol',0,-3,28,28,ivory))));break
  }
  figure=bulb(70,31,colors[last(a.tintas)]||color(2))+row(6,i=>itemBox(11+i*20,53,17,14,Object.values(colors)[i])+itemBox(10+i*20,50,19,5,ivory,2));break
 }
 case 'A02':
  figure=row(5,i=>itemBox(11+24*i,14,22,47,['#fff8e4','#c9cbcb','#929697','#606378','#212740'][i],2))+
   anim('avanza',g(20+8*j,28,dog(0,0),0,.68));break;
 case 'A03':{
  const side=d.rueda[a.foco]?.[0]??(j%2?1:-1),sunX=70+side*47;
  figure=anim('balancea',sun(sunX,19,13))+tr('M70 53 '+(70-side*55)+' 58 '+(70-side*37)+' 66 70 59Z',ink)+ (e.id==='A03-01'?tr('M80 35C104 27 104 54 80 51','none',gold,5)+tr('M51 28H86L81 55H56Z',gold):tree(70,35,color(1),1.2));break
 }
 case 'A04':
  if(e.id==='A04-02'){
   const x=17*(a.ganchos?.hoja??3);
   figure=tr('M60 3V18','none',ivory,4)+anim('balancea',g(60,18,tr('M-48 0H61','none',gold,4)+tr('M-17 0V16M'+x+' 0V16','none',ivory,2)+bolt(0,0,6,gold)+tiCrop('luna',-17,30,34,34,gold)+sheet(x,30,water,26)));break
  }
  figure=tr('M70 4V21','none',ivory,3)+anim('balancea',g(70,22,tr('M-50 0H50','none',gold,5)+tr('M-42 0V24M38 0V23','none',ivory,2)+bolt(0,0,7,red)+star(-42,24,gold,1.12)+sheet(38,24,water,25),-6+j*3));break;
 case 'A05':
  if(e.id==='A05-03'){
   figure=row(3,i=>g(30+40*i,38,tr('M-19-24H19V15L0 25-19 15Z',ivory)+anim('golpea',tiCrop(a.tira?.[i+6]||d.inicio[i],0,-3,34,34,i===2?red:blue))));break
  }
  figure=itemBox(9,16,122,45,ivory)+anim('avanza',row(5,i=>i%2?sheet(23+i*23,39,water,32):star(23+i*23,39,color(0),.8)))+row(8,i=>disc(17+i*15,20,1.6,ink));break;
 case 'A06':
  if(e.id==='A06-06'){
   figure=itemBox(14,10,112,55,ivory)+tr('M25 14H67V35H46V56H25Z','#77cab2')+anim('avanza',itemBox(46,14,63,21,'#c4a6ebbc',1))+anim('brilla',itemBox(46,14,21,21,gold,1));break
  }
  figure=tr('M21 64V32Q21 7 70 7T119 32V64Z',color(3))+anim('brilla',tr('M21 38 49 10 70 34 92 10 119 38 93 63 70 39 48 64Z',color(1))+disc(70,37,17,gold)+star(70,37,ivory,.8))+tr('M21 39H52M87 39H119');break;
 case 'A07':
  figure=e.id==='A07-01'?g(70,36,sheetsInk(),0,.95):
   g(47,37,itemBox(-26,-20,52,40,ivory),-19)+g(78,39,itemBox(-25,-19,50,38,color(4)),14)+anim('golpea',g(70,36,itemBox(-28,-20,56,40,red),-4)+star(71,34,gold))+tr('M107 15 119 40M119 15 107 40','none',ivory,3)+disc(105,46,6,blue)+disc(121,46,6,blue);break;
 case 'A08':
  if(e.id==='A08-01'){
   figure=itemBox(11,12,118,52,ivory)+tr('M70 9V66','none',ink,3)+row(2,i=>disc(26+24*i,38,10,water)+anim('brilla',disc(114-24*i,38,10,water)));break
  }
  figure=tr('M70 9V66','none',gold,3)+row(3,i=>row(3,h=>{
   const x=10+i*18,y=13+h*18,c=color(i+h);
   return itemBox(x,y,16,16,c)+anim('brilla',itemBox(124-x,y,16,16,c))
  }));break;
 case 'A09':
  if(e.id==='A09-01'){
   figure=itemBox(20,10,100,55,blue)+tiCrop('gorra',71,38,55,55,gold)+anim('avanza',tr('M31 29V18H44M96 18H109V29M31 46V57H44M96 57H109V46','none',ivory,4));break
  }
  figure=itemBox(16,22,108,43,color(2),7)+itemBox(29,14,27,9,ivory)+itemBox(91,27,25,12,ink,3)+anim('brilla',disc(98,33,4,ivory))+
   disc(65,42,24,ivory)+anim('gira',disc(65,42,18,blue)+disc(65,42,11,ink)+disc(60,37,5,ivory))+anim('sube',g(101,55,itemBox(-24,-11,48,22,ivory)+txt(0,4,d.incluir[0]||'foto',12),-9));break;
 case 'A10':
  figure=tr('M13 9H127V65H111L92 8H42L27 65H13Z',red)+tr('M16 35 32 35M108 35H125','none',gold,5)+itemBox(11,7,118,9,gold)+
   anim('brilla',tr('M46 18 94 63H27Z',ivory,'none')+tr('M92 18 110 63H54Z',color(2),'none'))+house(69,49,water,.7)+star(69,22,gold,.65);break;
 }
 const progressState=type==='serie'?row(4,i=>itemBox(42+15*i,74,10,5,i<=phase?gold:ink,2)):row(5,i=>disc(44+13*i,76,i===j?4.4:2.5,i===j?gold:ivory,'none'));
 const lights=row(6,i=>disc(5+(i*41+phase*17)%129,5+(i*23+phase*13)%61,1+i%2,'#ffffff57','none'));
 return '<svg viewBox="0 0 140 84" class="selloLibro" aria-hidden="true" stroke="'+ink+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" font-family="Trebuchet MS, sans-serif" text-anchor="middle" font-weight="bold">'+
  itemBox(1.5,1.5,137,81,['#175465','#464074','#205858','#633a58'][phase],11)+
  tr('M3 58Q53 '+(16+7*phase)+' 137 29V68H3Z',background,'none')+lights+figure+progressState+'</svg>'
}
