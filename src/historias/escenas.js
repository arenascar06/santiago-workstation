function ruedaPapel(x,y,r){
 return `<g transform="translate(${x},${y})"><g class="rueda"><circle r="${r}" fill="#1d3b50"/><circle r="${r*.72}" fill="#be5140" stroke="#ffeaa1"/><path d="M-${r*.65} 0H${r*.65}M0 -${r*.65}V${r*.65}" stroke="#ffce72" stroke-width="4"/><circle r="5" fill="#eee2b7"/></g></g>`
}
function perro(x,y,otro=false){
 return `<g class="perroHistoria" transform="translate(${x} ${y}) scale(.84)" stroke="#251e33" stroke-width="3" fill="#352d43">
 <path d="M8 15Q-10 3 2 0Q0 9 17 12H76L84 -7Q86 -18 101 -11L107 -4L124 0Q124 11 102 10L88 34L94 48L80 48L71 32H32L28 47H14L17 32Q6 27 8 15Z"/>
 <path fill="#91604d" d="M90 -8Q80 -5 78 11Q91 25 94 1Z"/><circle cx="103" cy="-4" fill="white" r="2.8" stroke="none"/><circle cx="124" cy="-1" r="3"/>
 ${otro?'<path d="M79 10l23 5 -11 6 -9 13 -7 -13Z" fill="#ff7561"/>':'<path d="M83 -11Q90 -31 105 -13L116 -10Z" fill="#ffc154"/>'}
 </g>`
}
function paisaje(tipo=historia,etapa=0,opciones={}){
 const tren=tipo==='tren',base=tren?'TR':'CI';
 const b=n=>opciones[base+String(n).padStart(2,'0')]?.endsWith('-B');
 const cielo=tren?'#184563':b(4)?'#5b4c82':'#277582';
 // Extender las calles a ambos lados permite mostrar la escena entera en pantallas anchas.
 const casas=Array.from({length:19},(_,col)=>{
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
 <rect x="-600" width="2080" height="390" fill="${cielo}"/><circle cx="${b(4)?180:698}" cy="101" r="72" fill="#ffe4a0"/><path d="M0 131Q179 78 306 125T664 119T900 128V286H0" fill="#9990ae" opacity=".45"/>
 ${Array.from({length:24},(_,i)=>`<path fill="#ffe8a7" opacity="${.48+i%3*.2}" d="M${(i*163+37)%870} ${i*47%135+7}l2 6 5 2-5 1-2 6-2-6-5-1 5-2Z"/>`).join('')}
 <g stroke="#20354a" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round">
 <g class="casas" transform="${tren?'translate(0 72) scale(1 .8)':''}">${casas}</g>
 <rect x="-600" y="311" width="2080" height="86" fill="#29324b"/><path d="M-600 344H1480M-600 361H1480" stroke="#e99f64" stroke-width="6"/>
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
 <g class="tranvia"><rect x="424" y="189" width="268" height="133" rx="22" fill="#ef8351"/><path d="M509 180l43-43 58 38M-600 136H1480" fill="none"/><rect x="410" y="177" width="296" height="21" rx="9" fill="#2c3955"/>
 ${[440,501,562,623].map(x=>`<rect x="${x}" y="214" width="47" height="58" rx="10" fill="#fff1bc"/>`).join('')}
 <path d="M425 291h266" stroke-width="12" stroke="#fff0bf"/>${ruedaPapel(487,322,21)+ruedaPapel(628,322,21)}</g>
 ${perro(118,320,b(10))}${perro(251,314,!b(10))}<path fill="#f7c650" d="${b(7)?'M752 112q55 33 62-7q3-35-38-23t-2 26l16-9':'M790 50l9 21 27 4-21 18 7 27-22-13-24 13 5-27-19-18 26-4Z'}"/>`}
 </g></svg>`
}

// Cada tarjeta ilustra la acción del juego. La tira inferior indica la posición
// en la serie. En la mesa, el dibujo responde al borrador del jugador.
function miniaturaLibro(e,tipo='reto',a={}){
 const id=e.id.slice(0,3),n=Number(e.id.slice(4))-1,j=n%5,fase=Math.floor(n/5),d=e.datos;
 const tinta='#162c41',marfil='#fff4cf',oro='#ffca52',rojo='#ff765e',agua='#67dfbc',azul='#80d4ff',malva='#c5a9fc';
 const color=k=>[rojo,agua,oro,azul,malva][(k+j)%5];
 const fondo={R:'#155568',L:'#415078',D:'#185a56',A:'#5e416e'}[id[0]];
 const fila=(m,fn)=>Array.from({length:m},(_,i)=>fn(i)).join('');
 const g=(x,y,fig,r=0,s=1)=>'<g transform="translate('+x+' '+y+') rotate('+r+') scale('+s+')">'+fig+'</g>';
 const anim=(cl,fig)=>'<g class="gesto '+cl+'">'+fig+'</g>';
 const tr=(p,c='none',b=tinta,w=2.5)=>'<path d="'+p+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const disc=(x,y,r,c,b=tinta)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'"/>';
 const caja=(x,y,w,h,c,r=4)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
 const txt=(x,y,t,s=18,c=tinta)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" stroke="none" font-size="'+s+'">'+esc(t)+'</text>';
 const estrella=(x,y,c=oro,s=1)=>g(x,y,tr('M0-12 4-4 13-4 6 2 8 11 0 6-8 11-6 2-13-4-4-4Z',c),0,s);
 const perno=(x,y,r,c)=>disc(x,y,r,c)+disc(x-r*.28,y-r*.28,r*.24,marfil,'none');
 const rueda=(x,y,r)=>disc(x,y,r,tinta)+disc(x,y,r*.63,marfil)+anim('gira',g(x,y,tr('M-5 0H5M0-5V5'),0,r/10));
 const nota=(x,y,c,s=1)=>g(x,y,disc(-4,0,6,c)+tr('M1 0V-25L12-20V-14L2-18',c),0,s);
 const sol=(x,y,r)=>g(x,y,fila(8,i=>g(0,0,tr('M0-12V-16','none',oro,3),i*45))+perno(0,0,10,oro),0,r/16);
 const hoja=(x,y,c,r=0)=>g(x,y,tr('M0 13Q-20-1 0-15Q17-3 0 13Z',c)+tr('M0 15V-6'),r);
 const papel=(x,y,c,s=1)=>g(x,y,caja(-17,-23,34,46,c)+tr('M-10-13H10M-10-5H10M-10 3H5M-10 11H7'),0,s);
 const carta=(x,y,c=marfil,r=0,s=1)=>g(x,y,caja(-24,-15,48,30,c)+tr('M-23-12 0 4 23-12M-22 13-7 0M22 13 7 0')+perno(0,3,5,rojo),r,s);
 const casa=(x,y,c,s=1)=>g(x,y,caja(-17,-8,34,29,c,1)+tr('M-23-7 0-25 23-7Z',rojo)+caja(-5,5,10,16,marfil,1)+disc(0,-4,4,azul),0,s);
 const arbol=(x,y,c,s=1)=>g(x,y,caja(-4,-1,8,21,oro)+tr('M0-28Q30 1 8 5Q-26 10-9-16Z',c)+tr('M0-12V5L6-2'),0,s);
 const bombilla=(x,y,c)=>g(x,y,anim('brilla',tr('M-8 12Q-8 8-15 2A19 19 0 1 1 15 2Q8 8 8 12Z',c)+tr('M-10-9Q-10-16-3-16','none',marfil,4))+caja(-9,12,18,11,azul)+tr('M-8 17H8M-4 0 0 5 5 0M0 5V11'));
 const perroMini=(x,y,oreja)=>g(x,y,disc(0,0,16,'#d28c58')+tr('M-13-12Q-29-15-21 9Q-11 15-10-7M13-12Q29-15 21 9Q11 15 10-7','#744852')+disc(-6,-4,2,tinta)+disc(6,-4,2,tinta)+disc(0,6,8,marfil)+disc(0,3,3,tinta)+(oreja?tr('M-18-11Q-10-28 10-15L20-11Z',rojo):''));
 const grafito=(x,y)=>g(x,y,caja(-5,-27,10,31,oro,1)+tr('M-5 4 0 14 5 4Z',marfil)+tr('M-5-20H5M-5-16H5'),37);
 const ultimo=v=>Array.isArray(v)?v.filter(t=>t!==null&&t!=='').at(-1):null;
 const altura=v=>['do','re','mi','fa','sol','la','si'].indexOf(v);
 const escala=(x,y,s=1)=>g(x,y,fila(5,i=>tr('M0 '+(i*7)+'H102','none',marfil,1.6)),0,s);
 const vueltas=Array.isArray(a.vías)?a.vías.filter(v=>v?.[2]).length:0;
 let figura='';
 switch(id){
 case 'R01':{
  const ritmo=String(a.fila||''),cuantos=Math.min(8,d.casillas||ritmo.length||d.plano?.length||d.muestra?.length||4);
  figura=fila(cuantos,i=>disc(70+(i-(cuantos-1)/2)*15,65,5,ritmo[i]==='X'?oro:ritmo[i]==='o'?tinta:color(i)))+
   anim('avanza',tr('M20 49V34L39 30 55 14H82L95 29 114 34 118 49Z',rojo)+tr('M49 29 58 18H78L87 29Z',azul)+tr('M70 17V29M69 39H83')+disc(109,38,5,oro))+
   rueda(40,48,11)+rueda(97,48,11)+anim('pulsa',nota(108,24,oro,.65));break
 }
 case 'R02':
  figura=caja(19,31,49,31,color(2))+tr('M22 33 34 60 46 33 57 60 66 33')+caja(16,27,55,7,marfil)+caja(16,58,55,6,marfil)+
   anim('golpea',tr('M18 8 42 27M80 9 56 26','none',oro,5)+perno(42,25,5,rojo)+perno(56,25,5,rojo))+
   tr('M96 31V61M84 63H109','none',marfil,4)+anim('balancea',tr('M73 32Q96 15 121 32Z',oro)+perno(96,24,5,marfil))+estrella(112,15,color(1),.65);break;
 case 'R03':{
  const fuerza=Number(ultimo(a.niveles))||j+1;
  figura=anim('sopla',fila(5,i=>tr('M'+(33+i*11)+' 20l6-5 6 5v36l-6 5-6-5Z',i%2?marfil:color(2))))+
   caja(19,17,16,44,rojo)+caja(87,17,16,44,rojo)+fila(4,i=>disc(27,25+9*i,2.6,marfil))+
   anim('avanza',fila(Math.min(4,fuerza),i=>tr('M108 '+(24+i*9)+'q16 5 15-3','none',marfil,3)));break
 }
 case 'R04':
  figura=tr('M10 34H129M10 61H129','none',marfil,4)+fila(7,i=>caja(15+16*i,30,7,36,color(i),2))+
   anim('avanza',fila(3,i=>caja(14+35*i,10,31,17,i===j%3?oro:agua,3)+txt(29+35*i,23,['½','1','2'][i],14)));break;
 case 'R05':
  figura=escala(19,31)+fila(4,i=>nota(31+i*23,59-6*((i+j)%4),color(i),.67))+
   anim('sube',caja(77,17,28,47,oro)+caja(82,21,18,25,marfil)+nota(91,40,rojo,.57)+txt(91,60,ultimo(a.notas)||'↑',12));break;
 case 'R06':
  figura=tr('M18 50H74Q87 56 91 43V33H20Z',color(2))+disc(61,47,18,rojo)+disc(61,47,8,marfil)+tr('M31 34v8h8v-8')+
   anim('avanza',fila(3,i=>nota(81+i*17,27+9*((altura(a.notas?.[i])+j+i+2)%3),color(i),.75)));break;
 case 'R07':
  figura=anim('pulsa',perroMini(44,32,true))+anim('balancea',perroMini(94,32,false))+fila(2,i=>caja(21+50*i,48,46,19,color(i),6)+tr('M'+(22+50*i)+' 54h44')+perno(44+50*i,61,4,marfil));break;
 case 'R08':
  figura=anim('gira',g(41,39,fila(8,i=>g(0,0,caja(-5,-29,10,15,oro,1),i*45))+disc(0,0,22,color(1))+disc(0,0,13,marfil)+tr('M0-10V0L6 4'),j*9))+
   tr('M82 63H123L110 13H95Z',rojo)+disc(102,49,8,marfil)+anim('balancea',g(102,49,tr('M0 0V-36','none',tinta,5)+caja(-6,-33,12,9,oro,2),-27+12*j));break;
 case 'R09':
  figura=tr('M10 65H130','none',marfil,3)+anim('avanza',fila(3,i=>caja(14+38*i,26,35,29,color(i===2?0:i))+rueda(23+38*i,56,6)+rueda(41+38*i,56,6)+txt(31+38*i,47,a.forma?.[i]||['A','B','?'][i],18)))+anim('pulsa',nota(93,20,oro,.58));break;
 case 'R10':
  figura=caja(17,26,104,38,color(2),8)+tr('M29 26 58 8','none',marfil,4)+caja(65,33,44,11,marfil)+tr('M'+(73+j*6)+' 35v7')+fila(3,i=>perno(72+15*i,54,5,color(i)))+
   anim('pulsa',disc(41,45,16,tinta)+disc(41,45,10,azul)+perno(41,45,5,rojo))+anim('sube',nota(103,21,oro,.58));break;
 case 'L01':
  figura=tr('M39 31 30 12 88 9 81 30Q119 67 73 67H36Q5 63 39 31Z',color(2))+tr('M36 30H85M46 20 50 29M70 18 67 29')+caja(29,38,58,24,marfil)+txt(58,54,String(d.fichas[0]).slice(0,8),13)+anim('sube',carta(100,27,color(0),18,.83));break;
 case 'L02':{
  const partes=d.tiras?.[0]||['pa','pel'],cant=Math.min(partes.length,4),fuerte=Number(ultimo(a.golpes))||0;
  figura=fila(cant,i=>g(70+(i-(cant-1)/2)*29,36,i+1===fuerte?anim('golpea',caja(-15,-12,30,32,oro)+txt(0,9,String(partes[i]).slice(0,3),14)):caja(-15,-12,30,32,marfil)+txt(0,9,String(partes[i]).slice(0,3),14)))+
   tr('M12 58H128','none',agua,4)+anim('pulsa',estrella(fuerte?70+(fuerte-1-(cant-1)/2)*29:70,14,color(1),.7));break
 }
 case 'L03':
  figura=papel(41,39,marfil,1.2)+papel(100,39,color(1),1.2)+anim('avanza',tr('M41 50Q68 14 92 47','none',rojo,5)+disc(41,50,5,oro)+disc(92,47,5,oro))+nota(73,28,oro,.66);break;
 case 'L04':{
  const palabras=d.frases.map(s=>s.toLowerCase().match(/[a-záéíóúñü]{4,}/g)||[]);
  const comun=palabras[0].find(p=>palabras[1]?.includes(p));
  figura=tr('M16 17Q44 6 70 20 95 6 124 17V60Q97 49 70 64 43 49 16 60Z',marfil)+tr('M70 20V64')+tr('M25 24H55M25 44H56M85 24H111M85 44H111')+anim('balancea',caja(31,26,78,23,color(2))+txt(70,43,comun||'¿...?',16));break
 }
 case 'L05':
  figura=anim('gira',disc(44,39,29,color(4))+disc(44,39,21,marfil)+fila(4,i=>g(44,39,disc(0,-15,5,color(i)),i*90)))+
   perno(44,39,7,oro)+caja(65,23,59,32,marfil)+txt(94,45,String(d.ruedas?.[1]?.[0]||'el').slice(0,6),15);break;
 case 'L06':
  figura=anim('balancea',tr('M17 11H66V45H46L33 56V45H17Z',color(3))+txt(41,38,'¿?',23))+
   anim('pulsa',tr('M73 22H123V56H111V66L94 56H73Z',oro)+txt(98,49,'¡!',24));break;
 case 'L07':
  figura=tr('M13 18 49 10 90 21 126 10V57L90 66 49 56 13 66Z',marfil)+tr('M49 12V55M90 22V63','none','#bb9d77',1.5)+
   anim('traza',tr('M22 54Q31 8 65 39T117 23','none',rojo,4))+perno(22,54,6,agua)+estrella(115,23,oro,.8)+anim('avanza',carta(66,40,color(1),-7,.62));break;
 case 'L08':
  figura=tr('M12 53Q68-24 128 53M13 50H127','none',oro,5)+tr('M17 50V64M121 50V64','none',marfil,7)+
   anim('avanza',carta(40,26,color(1),-15,.7))+caja(45,38,52,26,marfil)+txt(71,56,String(d.bisagras?.[j%d.bisagras.length]||'y').split(' ')[0].slice(0,6),14);break;
 case 'L09':
  figura=tr('M17 13H69V42H40L27 54V42H17Z',color(3))+txt(43,33,a.tomas?'Yo':d.personaje,a.tomas?18:12)+anim('balancea',caja(83,9,24,36,oro,12)+tr('M89 19H101M89 26H101M89 33H101'))+
   tr('M76 34Q77 63 96 54Q116 53 115 34M95 53V63M80 65H110','none',marfil,4);break;
 case 'L10':
  figura=tr('M15 27Q42 19 69 31Q94 19 125 27V62Q95 52 69 65 42 52 15 62Z',marfil)+tr('M69 32V65')+
   casa(41,39,color(1),.66)+arbol(102,40,agua,.72)+anim('sube',estrella(69,21,oro));break;

 case 'D01':{
  const total=d.paradas.length;
  const puntos=d.paradas.map((_,i)=>[13+114*i/(total-1),55-(d.perfiles.length>1?i%2*12:0)]);
  const x=vueltas?Math.max(28,Math.min(112,puntos[Math.min(total-1,vueltas)][0])):38+14*j;
  figura=anim('traza',tr('M'+puntos.map(p=>p.join(' ')).join('L'),'none',marfil,4))+
   puntos.map(([x,y],i)=>perno(x,y,5,i<=vueltas?oro:color(1))).join('')+
   anim('avanza',g(x,25,caja(-23,-14,46,28,color(0),7)+caja(-26,-17,52,7,oro)+fila(3,i=>caja(-19+i*14,-6,10,12,azul,2))+rueda(-12,14,5)+rueda(12,14,5),d.perfiles.length>1?-8:0));break
 }
 case 'D02':
  figura=caja(16,15,108,49,marfil,8)+disc(37,39,13,tinta)+caja(55,27,25,25,color(1),2)+tr('M86 52 100 24 115 52Z',color(3))+
   anim('golpea',disc(37,26,13,color(0))+disc(32,21,3,marfil,'none'));break;
 case 'D03':{
  const pts=d.puntos_desde_1,xx=pts.map(p=>p[0]),yy=pts.map(p=>p[1]);
  const xy=pts.map(([x,y])=>[21+81*(x-Math.min(...xx))/(Math.max(...xx)-Math.min(...xx)||1),12+50*(y-Math.min(...yy))/(Math.max(...yy)-Math.min(...yy)||1)]);
  figura=anim('traza',tr('M'+xy.map(p=>p.join(' ')).join('L'),color(1),marfil,3))+xy.map(([x,y])=>disc(x,y,4,oro)).join('')+anim('balancea',grafito(111,42));break
 }
 case 'D04':
  figura=tr('M70 8V68','none',marfil,3)+fila(3,i=>{
   const h=27+((j+i)%3)*8,x=17+i*17;
   return caja(x,58-h,11,h,color(i),5)+anim('brilla',caja(129-x,58-h,11,h,color(i),5))
  })+tr('M10 58H61M80 58H130','none',oro,5);break;
 case 'D05':
  figura=casa(48,38,color(1),1.18)+anim('avanza',g(86,44,caja(-39,-10,78,20,oro,2)+fila(9,i=>tr('M'+(-32+i*8)+'-10v'+(i%2?6:10))),-31));break;
 case 'D06':
  figura=tr('M26 26 59 9H111L79 26Z',marfil)+tr('M79 26 111 9V47L79 65Z',color(0))+caja(26,26,53,39,color(1),1)+
   anim('traza',tr('M27 64 59 47V10M59 47H111','none',tinta,2))+perno(78,25,5,oro)+anim('balancea',grafito(109,40));break;
 case 'D07':
  figura=casa(85,31,color(3),.85)+arbol(40,34,agua,1.05)+anim('avanza',arbol(64,41,color(1),1.25))+arbol(111,46,agua,.92)+tr('M10 65H129','none',oro,3);break;
 case 'D08':
  figura=caja(14,13,96,49,'#f6b974')+fila(5,i=>tr('M20 '+(22+i*8)+'q24-7 41 0t42 0','none','#9b532b',2))+
   anim('avanza',tr('M94 46 119 65','none',tinta,12)+tr('M94 46 119 65','none',oro,6)+disc(81,35,22,marfil)+fila(3,i=>tr('M68 '+(26+i*9)+'q9-5 17 0t10 0','none','#9b532b',3)));break;
 case 'D09':
  figura=anim('avanza',g(14,29,perro(0,0,(a.accesorio||d.accesorio)==='pañuelo'),0,.83))+anim('sube',perno(117,39+3*j,8,oro));break;
 case 'D10':
  figura=fila(3,i=>caja(12+40*i,14,36,49,i===1?color(2):marfil)+tr('M'+(16+40*i)+' 51h27'))+anim('avanza',fila(3,i=>{const x=30+40*i,y=42-(i===1?17:4);return d.objeto.includes('hoja')?hoja(x,y,agua,i*30):d.objeto.includes('aro')?disc(x,y,8,'none'):perno(x,y,8,color(0))}));break;
 case 'A01':{
  const colores={rojo,naranja:'#ff9a37',amarillo:oro,azul,verde:agua,violeta:malva};
  figura=bombilla(70,31,colores[ultimo(a.tintas)]||color(2))+fila(6,i=>caja(11+i*20,53,17,14,Object.values(colores)[i])+caja(10+i*20,50,19,5,marfil,2));break
 }
 case 'A02':
  figura=fila(5,i=>caja(11+24*i,14,22,47,['#fff8e4','#c9cbcb','#929697','#606378','#212740'][i],2))+
   anim('avanza',g(20+8*j,28,perro(0,0),0,.68));break;
 case 'A03':{
  const lado=d.rueda[a.foco]?.[0]??(j%2?1:-1),solX=70+lado*47;
  figura=anim('balancea',sol(solX,19,13))+tr('M70 53 '+(70-lado*55)+' 58 '+(70-lado*37)+' 66 70 59Z',tinta)+arbol(70,35,color(1),1.2);break
 }
 case 'A04':
  figura=tr('M70 4V21','none',marfil,3)+anim('balancea',g(70,22,tr('M-50 0H50','none',oro,5)+tr('M-42 0V24M38 0V23','none',marfil,2)+perno(0,0,7,rojo)+estrella(-42,24,oro,1.12)+hoja(38,24,agua,25),-6+j*3));break;
 case 'A05':
  figura=caja(9,16,122,45,marfil)+anim('avanza',fila(5,i=>i%2?hoja(23+i*23,39,agua,32):estrella(23+i*23,39,color(0),.8)))+fila(8,i=>disc(17+i*15,20,1.6,tinta));break;
 case 'A06':
  figura=tr('M21 64V32Q21 7 70 7T119 32V64Z',color(3))+anim('brilla',tr('M21 38 49 10 70 34 92 10 119 38 93 63 70 39 48 64Z',color(1))+disc(70,37,17,oro)+estrella(70,37,marfil,.8))+tr('M21 39H52M87 39H119');break;
 case 'A07':
  figura=g(47,37,caja(-26,-20,52,40,marfil),-19)+g(78,39,caja(-25,-19,50,38,color(4)),14)+anim('golpea',g(70,36,caja(-28,-20,56,40,rojo),-4)+estrella(71,34,oro))+tr('M107 15 119 40M119 15 107 40','none',marfil,3)+disc(105,46,6,azul)+disc(121,46,6,azul);break;
 case 'A08':
  figura=tr('M70 9V66','none',oro,3)+fila(3,i=>fila(3,h=>{
   const x=10+i*18,y=13+h*18,c=color(i+h);
   return caja(x,y,16,16,c)+anim('brilla',caja(124-x,y,16,16,c))
  }));break;
 case 'A09':
  figura=caja(16,22,108,43,color(2),7)+caja(29,14,27,9,marfil)+caja(91,27,25,12,tinta,3)+anim('brilla',disc(98,33,4,marfil))+
   disc(65,42,24,marfil)+anim('gira',disc(65,42,18,azul)+disc(65,42,11,tinta)+disc(60,37,5,marfil))+anim('sube',g(101,55,caja(-24,-11,48,22,marfil)+txt(0,4,d.incluir[0]||'foto',12),-9));break;
 case 'A10':
  figura=tr('M13 9H127V65H111L92 8H42L27 65H13Z',rojo)+tr('M16 35 32 35M108 35H125','none',oro,5)+caja(11,7,118,9,oro)+
   anim('brilla',tr('M46 18 94 63H27Z',marfil,'none')+tr('M92 18 110 63H54Z',color(2),'none'))+casa(69,49,agua,.7)+estrella(69,22,oro,.65);break;
 }
 const avance=tipo==='serie'?fila(4,i=>caja(42+15*i,74,10,5,i<=fase?oro:tinta,2)):fila(5,i=>disc(44+13*i,76,i===j?4.4:2.5,i===j?oro:marfil,'none'));
 const luces=fila(6,i=>disc(5+(i*41+fase*17)%129,5+(i*23+fase*13)%61,1+i%2,'#ffffff57','none'));
 return '<svg viewBox="0 0 140 84" class="selloLibro" aria-hidden="true" stroke="'+tinta+'" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" font-family="Trebuchet MS, sans-serif" text-anchor="middle" font-weight="bold">'+
  caja(1.5,1.5,137,81,['#175465','#464074','#205858','#633a58'][fase],11)+
  tr('M3 58Q53 '+(16+7*fase)+' 137 29V68H3Z',fondo,'none')+luces+figura+avance+'</svg>'
}
