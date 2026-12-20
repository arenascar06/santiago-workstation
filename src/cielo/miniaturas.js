// Viñetas de cada mesa. Se dibujan a partir de la consigna y de los datos iniciales del reto.
function miniaturaCielo(e,tipo='reto'){
 const id=e.id.slice(0,3),nivel=Number(e.id.slice(4))-1,fase=Math.floor(nivel/5),d=e.datos;
 const tinta='#143248',papel='#fff5d6',oro='#ffca50',menta='#6ee7bb',coral='#ff8566',azul='#77cff7',lila='#c1a0f8';
 const paleta=[oro,coral,menta,azul,lila],color=i=>paleta[(i+nivel)%5];
 const fila=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const cantidad=(n,unidad)=>n+' '+unidad+(n===1?'':'s');
 const grupo=(x,y,fig,giro=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+giro+') scale('+k+')">'+fig+'</g>';
 const disco=(x,y,r,c,b=tinta,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const caja=(x,y,w,h,c,r=4,b=tinta)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="2"/>';
 const trazo=(p,c='none',b=tinta,w=2)=>'<path d="'+p+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const texto=(x,y,t,s=15,c=tinta)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'">'+esc(t)+'</text>';
 const estrella=(x,y,r,c=oro)=>grupo(x,y,trazo('M0-10 3-3 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-3Z',c,tinta,1.4),0,r/10);
 const perno=(x,y,r,c)=>disco(x,y,r,c)+disco(x-r*.28,y-r*.3,r*.21,papel,'none');
 const flecha=(x,y)=>grupo(x,y,trazo('M-11-4H0V-10L12 0 0 10V4H-11Z',oro));
 const ranuras=(x,y,n,inc)=>fila(n,i=>disco(x+inc*i,y,2,papel,tinta,1));
 const llave=(x,y)=>grupo(x,y,disco(0,0,10,oro)+trazo('M8-3H32V6H27V2H23V7H18V3H8Z',oro)+disco(-2,0,3,tinta),-20);
 const lente=(x,y)=>grupo(x,y,trazo('M10 12L28 29', 'none',tinta,10)+trazo('M10 12L28 29','none',coral,5)+disco(0,0,19,azul)+disco(0,0,14,papel,tinta,1.6));
 const engrane=(x,y,r,c)=>grupo(x,y,fila(8,i=>grupo(0,0,caja(-4,-23,8,10,c,1),i*45))+disco(0,0,18,c)+disco(0,0,8,papel)+disco(0,0,3,tinta),nivel*12,r/23);
 const campana=(x,y,c)=>grupo(x,y,perno(0,-18,5,coral)+disco(0,15,6,oro)+trazo('M-20 14Q-13 8-13-1Q-13-17 0-17Q13-17 13-1Q13 8 20 14Z',c)+trazo('M-7-2Q-7-9-1-10','none',papel,3)+caja(-21,10,42,6,oro,3));
 const frasco=(x,h,c)=>grupo(x,9,caja(-13,2,26,54,papel,9)+caja(-10,52-h,20,h,c,6,'none')+caja(-16,0,32,7,azul,3)+trazo('M-7 13V28','none','#fff',3)+trazo('M6 18h6M6 28h6M6 38h6'));
 const barras=(valores,max=8)=>{const a=valores.slice(0,max),w=83/a.length,m=Math.max(1,...a);
  return caja(9,10,99,56,tinta,8)+fila(a.length,i=>{
   const h=4+35*a[i]/m;
   return caja(17+w*i,59-h,w-3,h,color(i),2)+(!a[i]?texto(17+w*(i+.5),51,'?',14,papel):'')
  })
 };
 function tira(simbolos){
  const a=[...simbolos].slice(0,5),w=Math.min(31,99/a.length);
  return fila(a.length,i=>grupo(56+(i-(a.length-1)/2)*w,38,caja(-w/2+1,-17,w-2,34,color(i),5)+texto(0,6,a[i],17),i%2?4:-4))
 }
 // Estampas que aparecen en las tarjetas de la prensa, los imanes y las postales.
 function motivo(nombre){
  switch(nombre){
   case 'pez':return trazo('M-13-9L-7-3Q2-13 13 0Q4 13-7 3L-13 8Z',azul)+disco(6,-1,1.5,tinta);
   case 'árbol':return caja(-3,0,6,14,coral)+disco(0,-4,10,menta);
   case 'pera':return trazo('M0-9Q-5-10-6-3C-20 16 19 16 6-3Q4-9 0-9L2-14',oro);
   case 'flor':return fila(5,i=>grupo(0,0,disco(0,-7,5,coral),72*i))+disco(0,0,5,oro);
   case 'mesa':return caja(-13,-9,26,6,coral)+trazo('M-9-3V9M9-3V9','none',tinta,4);
   case 'silla':case 'banco':return caja(-12,-2,24,6,oro)+trazo('M-10 10V-11H10V-3M10 4V10','none',tinta,3);
   case 'cesta':return trazo('M-12-3H12L9 9H-9Z',oro)+trazo('M-8-3Q0-20 8-3');
   case 'uva':return fila(3,i=>disco(i*9-9,-5,5,lila))+disco(0,7,5,lila)+disco(-5,1,5,lila)+disco(5,1,5,lila);
   case 'red':return trazo('M-11-10L10-10 8 9H-7ZM-4-9V9M4-9V9M-10-3H10M-10 3H10',azul);
   case 'sol':return perno(0,0,10,oro);
   case 'luna':return trazo('M3-12A12 12 0 1 0 11 7Q-5 9 3-12Z',oro);
   case 'nube':return trazo('M-10 8Q-20-1-9-4Q0-18 7-4Q20-4 11 8Z',papel);
   case 'ave':return trazo('M-13-5Q-5-7 0 4Q9-10 14-3','none',tinta,4);
   case 'oso':return disco(-8,-7,5,coral)+disco(8,-7,5,coral)+disco(0,1,10,coral)+disco(0,4,3,tinta);
   case 'sobre':return caja(-13,-8,26,16,papel,2)+trazo('M-12-7L0 2 12-7');
   case 'gota':return trazo('M0-13Q-16 9 0 11Q16 9 0-13Z',azul);
   case 'ojo':return trazo('M-13 0Q0-15 13 0Q0 15-13 0Z',papel)+perno(0,0,5,tinta);
   case 'casita':return caja(-9,-3,18,13,papel)+trazo('M-12-3L0-12 12-3Z',coral);
   case 'pausa':return trazo('M-5-9V9M5-9V9','none',tinta,5);
   case 'barras':return trazo('M-12-8H12M-12 0H12M-12 8H12','none',tinta,4);
   case 'vuelta':return trazo('M-9 0H6Q17 0 11 9M-3-7L-10 0 -3 7','none',tinta,4);
   default:return estrella(0,0,13)
  }
 }
 function plato(dibujo,arriba,abajo){
  const textos=[arriba,abajo].map(t=>String(t??'?'));
  const pizarra=caja(111,14,66,48,tinta,10)+trazo('M119 38H169','none','#4f7e87',1.5)+
   fila(2,i=>texto(144,32+i*23,textos[i],Math.min(17,Math.round(92/Math.max(1,textos[i].length))),i?papel:oro));
  const sello=[
   lente(-4,-5)+estrella(-4,-5,11),
   caja(-20,-22,40,44,papel,5)+caja(-10,-25,20,9,coral)+trazo('M-12-5l4 4 5-7M-12 8l4 4 5-7M2-4H12M2 9H12','none',tinta,3),
   engrane(-9,6,18,oro)+engrane(12,-10,14,menta),
   disco(0,-6,17,oro)+caja(-9,9,18,11,azul)+estrella(0,-6,11,papel)+trazo('M-23-20l-4-4M22-20l5-4M-24 0l-5 1M24 0l5 1','none',oro,3)
  ];
  const tonos=['#236562','#8c4534','#2d6085','#634b88','#315383'];
  const fondo=tonos[('MFQPI'.indexOf(id[0])+(tipo==='juego'?Number(id.slice(1)):fase))%5];
  const cielo=fila(9,i=>disco((22+i*67+nivel*17)%180,4+(7*i+nivel*11)%43,i%2?1:1.7,papel,'none'));
  // El marcador de cinco puntos sitúa el reto dentro de la misión.
  const botones=fila(5,i=>i===nivel%5?estrella(121+i*12,68,6,paleta[fase]):disco(121+i*12,68,2.4,papel,tinta,1));
  const insignias={
   M:['+2','½','1:2','x,y','cm²','90°','x=?','%','1,2,3','3D'],
   F:['m/s','N','cm','↻','−1','Hz','A·B','↗','×2','RVA'],
   Q:['❄','H₂O','O₂','g','N·S','+','≡','A/B','X₂','RV'],
   P:['→↓','×3','x+1','<','01','t+1','[1]','x★','T→L','?'],
   I:['●','k','Y','A·B','≥','%','abc','♫','✓','?']
  };
  const tema=tipo==='mision'?grupo(145,38,sello[fase],-8,.91):tipo==='juego'?
   grupo(145,39,disco(0,0,21,papel,tinta,2)+disco(0,0,17,oro)+texto(0,6,insignias[id[0]][Number(id.slice(1))-1],15),-8):pizarra+botones;
  return '<svg class="postalCielo" data-arte="'+id+'" viewBox="0 '+(tipo==='juego'?'-18 180 106':'0 180 76')+'" style="background:'+fondo+'" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" text-anchor="middle" font-family="Segoe UI,sans-serif" font-weight="800">'+
   cielo+'<path d="M0 62Q35 43 83 61T180 53V90H0Z" fill="#071e35" opacity=".39"/><ellipse cx="56" cy="65" rx="45" ry="5" fill="#08243e" opacity=".46"/>'+
   '<g class="figuraCielo">'+dibujo+'</g>'+tema+'</svg>'
 }
 switch(id){
 case 'M01':{
  const sello=['chispa','nube','barras','cesta','pausa','gota','sobre','árbol','ojo','barras','sol','gota','estrella','vuelta','sobre','cesta','pausa','luna','ave','casita'][nivel];
  return plato(caja(9,53,95,12,color(2))+caja(13,15,12,42,azul)+caja(87,15,12,42,azul)+caja(9,5,95,20,color(1))+
   caja(43,25,24,8,papel)+caja(28,30,56,9,oro)+fila(Math.min(d.ranuras,4),i=>estrella(56+(i-(d.ranuras-1)/2)*15,47,7))+ranuras(18,15,2,76)+grupo(56,15,motivo(sello),0,.7),d.inicio+' → '+d.meta,d.sellos.join(' ').length>9?cantidad(d.sellos.length,'sello'):d.sellos.join(' '));
 }
 case 'M02':{
  const [a,b]=d.metas[0].split('/').map(Number),g=360/b;
  return plato(disco(54,38,31,papel)+fila(b,i=>grupo(54,38,trazo('M0 0V-28A28 28 0 '+(g>180?1:0)+' 1 '+(28*Math.sin(g*Math.PI/180))+' '+(-28*Math.cos(g*Math.PI/180))+'Z',i<a?color(i):papel),g*i))+perno(54,38,5,oro),d.metas.join(' · '),d.bandeja[0])
 }
 case 'M03':{
  const [a,b]=d.moldes[0];
  return plato(caja(9,11,98,54,papel,8)+fila(2,j=>caja(15+j*46,17,40,42,[azul,lila][j])+fila(Math.min(6,[a,b][j]),i=>estrella(26+j*46+18*(i%2),26+13*Math.floor(i/2),7))),a+' : '+b,d.copias?'× '+d.copias:(d.pedido||d.stock).join(' · '))
 }
 case 'M04':{
  const [x,y]=d.inicio||d.puntos?.[0]||[d.columna,d.altura];
  return plato(caja(11,9,95,57,azul)+fila(6,i=>trazo('M'+(18+i*16)+' 12V63','none','#438eae',1))+fila(4,i=>trazo('M14 '+(16+i*14)+'H103','none','#438eae',1))+trazo('M57 12V63M14 38H103')+estrella(57+7*x,38-5*y,9),x+' · '+y,d.eje?'espejo':d.saltos?cantidad(d.saltos.length,'paso'):'x · y')
 }
 case 'M05':{
  const w=Math.min(d.ancho||5,7),h=Math.min(d.alto||4,5);
  return plato(caja(10,8,98,59,oro)+fila(w,i=>fila(h,j=>caja(16+86*i/w,14+47*j/h,86/w,47/h,d.hueco&&i<d.hueco.ancho&&j<d.hueco.alto?tinta:(i+j)%2?papel:menta,1))),d.ancho?d.ancho+' × '+d.alto:d.meta_cm2+' cm²',d.meta_cm?d.meta_cm+' cm':d.modo)
 }
 case 'M06':
  return plato(disco(55,39,31,oro)+disco(55,39,25,papel)+fila(12,i=>grupo(55,39,trazo('M0-23V-19'),i*30))+grupo(55,39,trazo('M0-23L7 0 0 21-7 0Z',coral)+trazo('M-7 0H7L0 21Z',azul),d.origen)+perno(55,39,4,oro),d.origen+'°',d.marcas?cantidad(d.marcas,'marca'):(d.giros||[d.destino]).join(' · ')+'°');
 case 'M07':
  return plato(fila(Math.min(3,d.izquierda[0]),i=>grupo(12+28*i,28,caja(0,0,30,34,oro)+trazo('M0 0L15-9 30 0M15-8V0',coral)+texto(15,24,'?',22)))+ranuras(20,17,Math.min(d.izquierda[1],8),10),d.izquierda[0]+'x + '+d.izquierda[1],d.derecha?d.derecha[0]+'x + '+d.derecha[1]:'x = '+d.x);
 case 'M08':
  return plato(caja(15,23,84,38,menta)+fila(5,i=>caja(11+18*i,12,18,20,i%2?papel:coral,5))+fila(3,i=>perno(35+i*21,47,9,color(i))),d.original??d.pago??d.A[0],(d.descuento_pct??d.A[1])+' %');
 case 'M09':
  return plato(barras(d.pruebas),d.pruebas.map(v=>v??'?').join(' '),d.modo);
 case 'M10':{
  const planta=d.planta.flat(),p=planta.slice(0,5);
  return plato(fila(p.length,i=>grupo(56+19*(i-(p.length-1)/2),62,fila(Math.min(p[i]||1,4),j=>grupo(0,-12*j,trazo('M-9-12L1-17 9-12V0L0 4 -9 0Z',p[i]?color(i):papel)+trazo('M-9-12L0-7 9-12M0-7V4')))+(!p[i]?texto(0,-2,'?',13):''))),d.cubos?cantidad(d.cubos,'cubo'):cantidad(d.planta.length,'fila'),d.modo)
 }
 case 'F01':{
  const [m,s]=d.ventanas_m_s[0];
  return plato(trazo('M10 59H106','none',papel,4)+grupo(18+(m*3)%42,15,caja(0,20,44,16,coral)+caja(9,3,24,18,oro)+perno(9,39,7,menta)+perno(35,39,7,menta))+trazo('M95 58V10L108 16L95 23',oro),m+' m',(s??'?')+' s')
 }
 case 'F02':
  return plato(trazo('M39 64L57 33 75 64Z',coral)+caja(7,31,100,9,oro)+perno(57,36,5,menta)+fila(d.pesas_hueco_N.length,i=>{const [x,v]=d.pesas_hueco_N[i];return grupo(16+5*(x??12),19,perno(0,0,11,color(i))+texto(0,5,v??'?',13))}),d.pesas_hueco_N[0][1]+' N','▲ '+(d.apoyo??'?'));
 case 'F03':
  return plato(trazo('M13 64V11H91L14 27Z',oro)+trazo('M20 63L14 49 24 38 14 27')+perno(79,16,11,coral)+trazo('M69 15V39M89 15V39','none',papel,3)+caja(56,37,46,27,menta)+texto(79,56,d.peso_N+' N',14),d.altura_cm+' cm',d.carrete_cm+' cm');
 case 'F04':
  return plato(engrane(38,36,27,oro)+engrane(76,48,19,menta)+texto(82,25,d.sentido_entrada==='horario'?'↻':'↺',26,papel),d.entrada_dientes+' ⚙',d.entrada_vueltas+' vuelta'+(d.entrada_vueltas>1?'s':''));
 case 'F05':
  return plato(fila(d.costes.length,i=>caja(9+i*97/d.costes.length,51,97/d.costes.length,13,[papel,menta,oro,coral][d.costes[i]||0],3))+trazo('M18 17v21H62Q74 38 74 27L71 24H45L35 17Z',coral)+perno(28,44,7,azul)+perno(60,44,7,azul)+flecha(92,24),d.inicio??'?',d.costes.map(c=>c??'?').join(' · '));
 case 'F06':{
  const h=d.amplitud??Math.abs(d.extremos?.[0]||2),c=d.ciclos_objetivo??(d.frecuencia_Hz*d.ventana_ms/1000);
  return plato(caja(8,10,100,55,tinta,9)+trazo('M11 37H104','none',papel,1)+trazo('M12 37'+fila(64,i=>'L'+(12+(i+1)*1.42)+' '+(37-4*h*Math.sin((i+1)*Math.PI*c/32)).toFixed(1)),'none',menta,2.5),d.frecuencia_Hz?d.frecuencia_Hz+' Hz':cantidad(c,'ciclo'),(d.ventana_ms??'?')+' ms')
 }
 case 'F07':
  return plato(fila(Math.min(Object.keys(d.rutas).length,3),i=>grupo(56+(i-(Object.keys(d.rutas).length-1)/2)*31,11,caja(-14,19,28,30,papel)+trazo('M-16 20L0 2 16 20Z',coral)+caja(-8,24,16,17,d.meta_encendidas.includes(Object.keys(d.rutas)[i])?oro:tinta,3)))+ranuras(31,63,Math.min(d.palancas.length,6),11),d.palancas.join(' '),d.meta_encendidas.join(' · ')||'—');
 case 'F08':{
  const y=10+7*d.entrada_fila,espejos=d.fijos.length?d.fijos:d.soportes;
  return plato(caja(10,6,96,60,tinta)+fila(espejos.length,i=>grupo(12+12*espejos[i][0],10+7*espejos[i][1],trazo('M-5 5L5-5','none',azul,4),espejos[i][2]==='\\'?90:0))+trazo('M11 '+y+'H'+(12+12*(espejos[0]?.[0]||3)),'none',oro,3)+perno(11,y,5,coral),'Fila '+d.entrada_fila,d.sensor_meta?.join(' · ')||'?')
 }
 case 'F09':{
  const x=17+Math.min(62,62*(d.distancia_figura??4)/(d.distancia_pantalla||9));
  return plato(caja(87,6,20,62,papel)+trazo('M18 39L87 10V65Z',oro,'none')+trazo('M12 28H22V49H12Z',coral)+perno(22,38,7,oro)+estrella(x,38,10,menta)+estrella(95,38,13,tinta),(d.alto_figura??'?')+' cm',(d.distancia_figura??'?')+' cm')
 }
 case 'F10':{
  const valores=d.meta||d.entrada;
  return plato(fila(3,i=>grupo(24,18+i*20,trazo('M0 0L65 '+(20-i*20),'none',[coral,menta,azul][i],5)+perno(0,0,10,[coral,menta,azul][i])))+disco(83,38,22,'rgb('+valores.map(n=>Math.round(n*255/d.niveles.at(-1))).join(',')+')',papel,4),'R V A',valores.join('  '))
 }
 case 'Q01':{
  const estados=['hielo','agua líquida','vapor'],col=[azul,menta,lila];
  return plato(fila(3,i=>grupo(25+32*i,40,caja(-15,-21,30,42,d.inicio===estados[i]?oro:papel)+[caja(-10,-10,20,20,col[0])+trazo('M-5 0L0-5'),trazo('M0-15Q19 8 0 12Q-19 8 0-15Z',col[1]),perno(-4,7,5,col[2])+perno(5,-3,5,col[2])+perno(-4,-12,4,col[2])][i])),'× '+d.pasos,d.marcas[d.pasos]||d.inicio||'?')
 }
 case 'Q02':{
  const atomos=[...d.formula.matchAll(/([A-Z])(\d*)/g)].flatMap(([,k,n])=>Array(Number(n||1)).fill(k)).slice(0,5);
  return plato(fila(atomos.length,i=>grupo(56+(i-(atomos.length-1)/2)*20,i%2?44:31,perno(0,0,15,({H:papel,C:lila,O:coral,N:azul})[atomos[i]]||oro)+texto(0,5,atomos[i],14))),d.formula,d.copias==='máximo'?'máximo':'× '+d.copias)
 }
 case 'Q03':
  return plato(caja(11,10,96,55,papel)+fila(Math.min(d.motas.length,8),i=>grupo(25+21*(i%4),26+24*Math.floor(i/4),perno(-4,-1,6,d.motas[i][0]==='O'?coral:azul)+perno(4,1,6,d.motas[i].includes('O')?coral:azul),i*45)),d.motas[0],cantidad(d.motas.length,'mota'));
 case 'Q04':
  return plato(trazo('M15 23H100L88 37H28Z',menta)+caja(26,37,63,27,coral)+caja(34,42,48,17,papel)+texto(58,55,'? g')+fila(3,i=>perno(39+i*19,16,8,color(i))), (d.bruto_g??d.antes_g??d.carga_g??d.piezas_g[0])+' g',d.forma||'masa');
 case 'Q05':
  return plato(grupo(41,32,trazo('M-24-20V7A24 24 0 0 0 24 7V-20H9V7A9 9 0 0 1-9 7V-20Z',coral)+caja(-24,-20,15,11,azul,2)+caja(9,-20,15,11,azul,2),-27)+fila(d.meta.length,i=>grupo(85+14*(i%2),14+i*15,motivo(d.meta[i]),0,.59)),d.meta[0],cantidad(d.pasos,'paso'));
 case 'Q06':
  return plato(trazo('M19 11H95L85 64H30Z',papel)+trazo('M27 31H87L82 60H33Z',azul)+fila(Math.min(18,d.cuentas??d.max_cuentas),i=>perno(37+8*(i%6),55-8*Math.floor(i/6),4,color(i))),'× '+(d.vasitos??d.max_vasitos),d.cupo+' / vaso');
 case 'Q07':
  return plato(fila(3,i=>grupo(23+33*i,6,caja(-13,0,26,64,papel)+fila(6,j=>caja(-10,53-9*j,20,6,j+1===d.fila_oculta?tinta:d.bandas_visibles.includes(j+1)?[coral,oro,menta,azul,lila,'#dd709e'][j]:'#dddac9',2,'none')),i*6-6)),d.bandas_visibles.join('·'),d.fila_oculta?'? '+d.fila_oculta:'tinta');
 case 'Q08':{
  const a=d.A||d.original||d.cartuchos?.[0]||d,b=d.B||d.cartuchos?.[1];
  return plato(frasco(31,Math.min(41,9+4*a.volumen),lila)+frasco(77,Math.min(41,9+4*(b?.volumen??d.volumen_nuevo??d.volumen)),menta),a.tinte+' / '+a.volumen,b?b.tinte+' / '+b.volumen:'¿tinte?')
 }
 case 'Q09':
  return plato(caja(10,14,95,47,papel)+texto(31,43,d.antes[0])+flecha(57,38)+texto(87,43,d.despues[0]),d.antes.join('+'),d.despues.join('+'));
 case 'Q10':
  return plato(fila(3,i=>grupo(17+i*21,18+i*4,caja(0,0,38,40,[coral,menta,azul][i])+trazo('M8 25L26 7M20 23L29 14','none',papel,3),-9)),d.salida||'—',cantidad(d.capas,'capa'));
 case 'P01':{
  const pin=([x,y],fig)=>grupo(14+14*x,3+11*y,fig);
  return plato(caja(16,6,80,62,tinta)+fila(25,i=>disco(28+14*(i%5),14+11*Math.floor(i/5),2,'#698992'))+d.muros.map(p=>pin(p,caja(-6,-5,12,10,coral,1))).join('')+d.anillas.map(p=>pin(p,disco(0,0,4,tinta,menta))).join('')+pin(d.origen,estrella(0,0,9))+pin(d.meta,trazo('M-4 5V-7L6-3-4 1Z',menta)),d.meta.join(' · '),cantidad(d.maximo,'paso'))
 }
 case 'P02':
  return plato(trazo('M22 15Q54-4 92 15M92 61Q54 80 22 61','none',oro,4)+tira(d.modelo),d.modelo.length+' luces',cantidad(d.marcos.length,'marco'));
 case 'P03':{
  const v=d.inicio??d.pruebas?.[0].inicio??'?';
  return plato(engrane(38,38,30,oro)+disco(38,38,16,papel)+texto(38,44,v,17)+caja(68,22,37,34,menta)+texto(86,44,d.bloques[0]),d.bloques.join(' '),v+' → '+(d.meta??'?'))
 }
 case 'P04':
  return plato(trazo('M29 37H54L75 18M54 37L75 57','none',papel,4)+perno(25,37,14,azul)+texto(25,42,d.entradas[0])+estrella(86,18,15,oro)+disco(86,55,13,oro)+disco(92,49,11,tinta),d.signo||d.averia||'?',d.limite??d.entradas[1]);
 case 'P05':
  return plato(caja(13,18,86,41,menta,17)+grupo(56,9,disco(0,0,5,coral)+trazo('M0 5V9'))+fila(2,i=>disco(39+i*34,37,14,papel)+disco(36+i*36,36,7,d.invertir==='AB'[i]?coral:tinta)+disco(34+i*36,33,2,papel,'none')),d.puerta||'?',cantidad(d.filas.length,'fila'));
 case 'P06':{
  const cinta=d.toques||d.objetivo;
  return plato(campana(36,34,oro)+campana(80,42,menta)+trazo('M8 17L15 21M67 8L63 16M99 12L92 20','none',papel,3),cinta.map(a=>a[1]).join(' '),cinta.map(a=>a[0]).join('·'))
 }
 case 'P07':
  return plato(caja(10,8,96,59,coral)+trazo('M16 13Q35 9 58 17Q80 9 100 13V58Q80 53 58 61Q35 53 16 58Z',papel)+trazo('M58 17V61')+texto(36,43,d.album[0],25)+texto(78,43,d.album[1]||'?',25),d.album,d.modo);
 case 'P08':
  return plato(grupo(35,33,caja(-14,-22,28,23,coral,10)+trazo('M-20 2H20L23 16H-23Z',oro)+caja(-24,16,48,8,menta),-15)+caja(66,21,39,40,papel)+texto(85,48,(d.entradas||d.pedidos[0])[0],24),d.F||'F → G',d.entradas||d.pedidos[0]);
 case 'P09':
  return plato(trazo('M13 12L37 19Q58 12 77 19L99 12V39Q56 94 13 39Z',color(1))+fila(2,i=>disco(37+i*38,35,15,papel)+perno(37+i*38,35,d.inicio==='D'?4:8,tinta))+trazo('M51 48H62L56 56Z',oro),d.inicio+' → '+(d.meta??'?'),d.cinta||d.botones);
 case 'P10':
  return plato(engrane(41,34,27,coral)+trazo('M26 60L74 14Q81 7 93 12L81 23 88 31 100 21Q102 40 83 41L46 66Z',azul)+disco(42,57,4,papel),d.plano.umbral+' / '+(d.prototipo?.umbral??'?'),d.modo);
 case 'I01':
  return plato(caja(12,14,59,47,menta)+lente(58,32)+fila(Math.min(6,d.criterio.puntos||d.sellos.A.puntos||1),i=>disco(49+9*(i%3),28+8*Math.floor(i/3),3,tinta)),d.criterio.borde||'puntos',d.criterio.puntos??d.criterio.fondo);
 case 'I02':{
  const pin=([x,y],s)=>grupo(16+10*x,62-y*6,s);
  return plato(caja(11,7,95,59,papel)+Object.values(d.ejemplos).map(p=>pin(p,perno(0,0,5,p[2]==='ala'?coral:azul))).join('')+pin(d.consulta,estrella(0,0,10)),d.consulta.join(' · '),'k = '+d.k)
 }
 case 'I03':
  return plato(trazo('M55 10V35L28 53M55 35L84 53','none',papel,5)+perno(55,17,13,menta)+fila(2,i=>grupo(28+i*55,52,disco(0,0,14,color(i))+trazo('M-6-2h4M3-2h4M-4 4q4 4 9-1','none',tinta,2))),d.preguntas?.[0]||'rasgos',cantidad(d.pisos,'piso'));
 case 'I04':
  return plato(fila(3,i=>grupo(12+i*21,11+i*5,caja(0,0,47,38,papel)+grupo(23,19,motivo(d.postales.A[1])),i*7-7)),d.postales.A[0],d.postales.A[1]);
 case 'I05':
  return plato(campana(37,33,oro)+estrella(81,20,13)+fila(3,i=>caja(62+i*13,60-d.pasadas['ABC'[i]][0]*3,11,d.pasadas['ABC'[i]][0]*3,color(i),2)),d.umbral?'≥ '+d.umbral:'¿límite?',d.modo);
 case 'I06':{
  const grupos=d.muestras||d.resultados||d.modelos.A;
  return plato(fila(3,i=>grupo(10+33*i,13,caja(0,0,29,49,[papel,tinta,'#96baca'][i])+estrella(15,19,10,color(i))+trazo('M3 33H25M14 33V47'))),cantidad(Object.keys(grupos).length,'grupo'),d.modo)
 }
 case 'I07':{
  const palabra=d.palabra||d.inicio||d.borrador[0];
  return plato(trazo('M13 9Q37 5 62 14L86 9V58L58 65Q40 53 13 62Z',papel)+trazo('M21 19H49M21 48H49')+texto(42,39,palabra,15)+trazo('M62 56Q63 14 103 8Q107 23 91 33L81 34L78 45Z',menta)+trazo('M57 65L95 18'),palabra,d.incluir||'?')
 }
 case 'I08':
  return plato(trazo('M15 26L61 7','none',papel,3)+caja(9,19,96,46,coral,9)+disco(33,42,17,tinta)+disco(33,42,10,lila)+perno(33,42,4,papel)+caja(55,27,43,14,papel)+trazo('M58 34H94M'+(60+7*(nivel%5))+' 29v10')+fila(4,i=>disco(62+10*i,53,Math.max(2,2+Object.values(d.perfil)[i]),color(i))),cantidad(d.pistas.A.length,'ritmo'),d.cupos?cantidad(d.cupos,'pista'):d.modo);
 case 'I09':
  return plato(caja(13,12,60,47,coral)+caja(21,7,58,57,papel)+trazo('M30 18H68M30 26H57M30 36H47')+lente(73,32)+texto(73,39,'?',22),d['función'],d.modo);
 case 'I10':
  return plato(caja(14,11,55,49,menta)+trazo('M23 22H51M23 30H44M23 38H37')+perno(53,44,9,lila)+llave(71,48),d.uso||'datos',d.modo);
 }
}
