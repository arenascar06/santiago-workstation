// Workbench thumbnails use the instructions and starting data for each challenge.
function thumbnailSky(e,type='reto'){
 const id=e.id.slice(0,3),level=Number(e.id.slice(4))-1,phase=Math.floor(level/5),d=e.datos;
 const ink='#143248',paper='#fff5d6',gold='#ffca50',mint='#6ee7bb',coral='#ff8566',blue='#77cff7',purple='#c1a0f8';
 const palette=[gold,coral,mint,blue,purple],color=i=>palette[(i+level)%5];
 const row=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const amount=(n,unit)=>n+' '+unit+(n===1?'':'s');
 const group=(x,y,fig,rotationAngle=0,k=1)=>'<g transform="translate('+x+' '+y+') rotate('+rotationAngle+') scale('+k+')">'+fig+'</g>';
 const disk=(x,y,r,c,b=ink,w=2)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const itemBox=(x,y,w,h,c,r=4,b=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="2"/>';
 const stroke=(p,c='none',b=ink,w=2)=>'<path d="'+p+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'"/>';
 const text=(x,y,t,s=15,c=ink)=>'<text x="'+x+'" y="'+y+'" fill="'+c+'" font-size="'+s+'">'+esc(t)+'</text>';
 const star=(x,y,r,c=gold)=>group(x,y,stroke('M0-10 3-3 10-3 5 2 6 9 0 6-6 9-5 2-10-3-3-3Z',c,ink,1.4),0,r/10);
 const bolt=(x,y,r,c)=>disk(x,y,r,c)+disk(x-r*.28,y-r*.3,r*.21,paper,'none');
 const arrow=(x,y)=>group(x,y,stroke('M-11-4H0V-10L12 0 0 10V4H-11Z',gold));
 const slots=(x,y,n,inc)=>row(n,i=>disk(x+inc*i,y,2,paper,ink,1));
 const lookupKey=(x,y)=>group(x,y,disk(0,0,10,gold)+stroke('M8-3H32V6H27V2H23V7H18V3H8Z',gold)+disk(-2,0,3,ink),-20);
 const lens=(x,y)=>group(x,y,stroke('M10 12L28 29', 'none',ink,10)+stroke('M10 12L28 29','none',coral,5)+disk(0,0,19,blue)+disk(0,0,14,paper,ink,1.6));
 const gear=(x,y,r,c)=>group(x,y,row(8,i=>group(0,0,itemBox(-4,-23,8,10,c,1),i*45))+disk(0,0,18,c)+disk(0,0,8,paper)+disk(0,0,3,ink),level*12,r/23);
 const bell=(x,y,c)=>group(x,y,bolt(0,-18,5,coral)+disk(0,15,6,gold)+stroke('M-20 14Q-13 8-13-1Q-13-17 0-17Q13-17 13-1Q13 8 20 14Z',c)+stroke('M-7-2Q-7-9-1-10','none',paper,3)+itemBox(-21,10,42,6,gold,3));
 const bottle=(x,h,c)=>group(x,9,itemBox(-13,2,26,54,paper,9)+itemBox(-10,52-h,20,h,c,6,'none')+itemBox(-16,0,32,7,blue,3)+stroke('M-7 13V28','none','#fff',3)+stroke('M6 18h6M6 28h6M6 38h6'));
 const bars=(values,max=8)=>{const a=values.slice(0,max),w=83/a.length,m=Math.max(1,...a);
  return itemBox(9,10,99,56,ink,8)+row(a.length,i=>{
   const h=4+35*a[i]/m;
   return itemBox(17+w*i,59-h,w-3,h,color(i),2)+(!a[i]?text(17+w*(i+.5),51,'?',14,paper):'')
  })
 };
 function strip(symbols){
  const a=[...symbols].slice(0,5),w=Math.min(31,99/a.length);
  return row(a.length,i=>group(56+(i-(a.length-1)/2)*w,38,itemBox(-w/2+1,-17,w-2,34,color(i),5)+text(0,6,a[i],17),i%2?4:-4))
 }
 // Stamps shown on the press, magnet and postcard cards.
 function motif(name){
  switch(name){
   case 'pez':return stroke('M-13-9L-7-3Q2-13 13 0Q4 13-7 3L-13 8Z',blue)+disk(6,-1,1.5,ink);
   case 'árbol':return itemBox(-3,0,6,14,coral)+disk(0,-4,10,mint);
   case 'pera':return stroke('M0-9Q-5-10-6-3C-20 16 19 16 6-3Q4-9 0-9L2-14',gold);
   case 'flor':return row(5,i=>group(0,0,disk(0,-7,5,coral),72*i))+disk(0,0,5,gold);
   case 'mesa':return itemBox(-13,-9,26,6,coral)+stroke('M-9-3V9M9-3V9','none',ink,4);
   case 'silla':case 'banco':return itemBox(-12,-2,24,6,gold)+stroke('M-10 10V-11H10V-3M10 4V10','none',ink,3);
   case 'cesta':return stroke('M-12-3H12L9 9H-9Z',gold)+stroke('M-8-3Q0-20 8-3');
   case 'uva':return row(3,i=>disk(i*9-9,-5,5,purple))+disk(0,7,5,purple)+disk(-5,1,5,purple)+disk(5,1,5,purple);
   case 'red':return stroke('M-11-10L10-10 8 9H-7ZM-4-9V9M4-9V9M-10-3H10M-10 3H10',blue);
   case 'sol':return bolt(0,0,10,gold);
   case 'luna':return stroke('M3-12A12 12 0 1 0 11 7Q-5 9 3-12Z',gold);
   case 'nube':return stroke('M-10 8Q-20-1-9-4Q0-18 7-4Q20-4 11 8Z',paper);
   case 'ave':return stroke('M-13-5Q-5-7 0 4Q9-10 14-3','none',ink,4);
   case 'oso':return disk(-8,-7,5,coral)+disk(8,-7,5,coral)+disk(0,1,10,coral)+disk(0,4,3,ink);
   case 'sobre':return itemBox(-13,-8,26,16,paper,2)+stroke('M-12-7L0 2 12-7');
   case 'gota':return stroke('M0-13Q-16 9 0 11Q16 9 0-13Z',blue);
   case 'ojo':return stroke('M-13 0Q0-15 13 0Q0 15-13 0Z',paper)+bolt(0,0,5,ink);
   case 'casita':return itemBox(-9,-3,18,13,paper)+stroke('M-12-3L0-12 12-3Z',coral);
   case 'pausa':return stroke('M-5-9V9M5-9V9','none',ink,5);
   case 'barras':return stroke('M-12-8H12M-12 0H12M-12 8H12','none',ink,4);
   case 'vuelta':return stroke('M-9 0H6Q17 0 11 9M-3-7L-10 0 -3 7','none',ink,4);
   default:return star(0,0,13)
  }
 }
 function plate(drawing,up,down){
  const texts=[up,down].map(t=>String(t??'?'));
  const chalkboard=itemBox(111,14,66,48,ink,10)+stroke('M119 38H169','none','#4f7e87',1.5)+
   row(2,i=>text(144,32+i*23,texts[i],Math.min(17,Math.round(92/Math.max(1,texts[i].length))),i?paper:gold));
  const stamp=[
   lens(-4,-5)+star(-4,-5,11),
   itemBox(-20,-22,40,44,paper,5)+itemBox(-10,-25,20,9,coral)+stroke('M-12-5l4 4 5-7M-12 8l4 4 5-7M2-4H12M2 9H12','none',ink,3),
   gear(-9,6,18,gold)+gear(12,-10,14,mint),
   disk(0,-6,17,gold)+itemBox(-9,9,18,11,blue)+star(0,-6,11,paper)+stroke('M-23-20l-4-4M22-20l5-4M-24 0l-5 1M24 0l5 1','none',gold,3)
  ];
  const tones=['#236562','#8c4534','#2d6085','#634b88','#315383'];
  const background=tones[('MFQPI'.indexOf(id[0])+(type==='juego'?Number(id.slice(1)):phase))%5];
  const sky=row(9,i=>disk((22+i*67+level*17)%180,4+(7*i+level*11)%43,i%2?1:1.7,paper,'none'));
  // The five-dot indicator shows the challenge's position within the mission.
  const buttons=row(5,i=>i===level%5?star(121+i*12,68,6,palette[phase]):disk(121+i*12,68,2.4,paper,ink,1));
  const badges={
   M:['+2','½','1:2','x,y','cm²','90°','x=?','%','1,2,3','3D'],
   F:['m/s','N','cm','↻','−1','Hz','A·B','↗','×2','RVA'],
   Q:['❄','H₂O','O₂','g','N·S','+','≡','A/B','X₂','RV'],
   P:['→↓','×3','x+1','<','01','t+1','[1]','x★','T→L','?'],
   I:['●','k','Y','A·B','≥','%','abc','♫','✓','?']
  };
  const theme=type==='mision'?group(145,38,stamp[phase],-8,.91):type==='juego'?
   group(145,39,disk(0,0,21,paper,ink,2)+disk(0,0,17,gold)+text(0,6,badges[id[0]][Number(id.slice(1))-1],15),-8):chalkboard+buttons;
  return '<svg class="postalCielo" data-arte="'+id+'" viewBox="0 '+(type==='juego'?'-18 180 106':'0 180 76')+'" style="background:'+background+'" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" text-anchor="middle" font-family="Segoe UI,sans-serif" font-weight="800">'+
   sky+'<path d="M0 62Q35 43 83 61T180 53V90H0Z" fill="#071e35" opacity=".39"/><ellipse cx="56" cy="65" rx="45" ry="5" fill="#08243e" opacity=".46"/>'+
   '<g class="figuraCielo">'+drawing+'</g>'+theme+'</svg>'
 }
 switch(id){
 case 'M01':{
  const stamp=['chispa','nube','barras','cesta','pausa','gota','sobre','árbol','ojo','barras','sol','gota','estrella','vuelta','sobre','cesta','pausa','luna','ave','casita'][level];
  return plate(itemBox(9,53,95,12,color(2))+itemBox(13,15,12,42,blue)+itemBox(87,15,12,42,blue)+itemBox(9,5,95,20,color(1))+
   itemBox(43,25,24,8,paper)+itemBox(28,30,56,9,gold)+row(Math.min(d.ranuras,4),i=>star(56+(i-(d.ranuras-1)/2)*15,47,7))+slots(18,15,2,76)+group(56,15,motif(stamp),0,.7),d.inicio+' → '+d.meta,d.sellos.join(' ').length>9?amount(d.sellos.length,'sello'):d.sellos.join(' '));
 }
 case 'M02':{
  const [a,b]=d.metas[0].split('/').map(Number),g=360/b;
  return plate(disk(54,38,31,paper)+row(b,i=>group(54,38,stroke('M0 0V-28A28 28 0 '+(g>180?1:0)+' 1 '+(28*Math.sin(g*Math.PI/180))+' '+(-28*Math.cos(g*Math.PI/180))+'Z',i<a?color(i):paper),g*i))+bolt(54,38,5,gold),d.metas.join(' · '),d.bandeja[0])
 }
 case 'M03':{
  const [a,b]=d.moldes[0];
  return plate(itemBox(9,11,98,54,paper,8)+row(2,j=>itemBox(15+j*46,17,40,42,[blue,purple][j])+row(Math.min(6,[a,b][j]),i=>star(26+j*46+18*(i%2),26+13*Math.floor(i/2),7))),a+' : '+b,d.copias?'× '+d.copias:(d.pedido||d.stock).join(' · '))
 }
 case 'M04':{
  const [x,y]=d.inicio||d.puntos?.[0]||[d.columna,d.altura];
  return plate(itemBox(11,9,95,57,blue)+row(6,i=>stroke('M'+(18+i*16)+' 12V63','none','#438eae',1))+row(4,i=>stroke('M14 '+(16+i*14)+'H103','none','#438eae',1))+stroke('M57 12V63M14 38H103')+star(57+7*x,38-5*y,9),x+' · '+y,d.eje?'espejo':d.saltos?amount(d.saltos.length,'paso'):'x · y')
 }
 case 'M05':{
  const w=Math.min(d.ancho||5,7),h=Math.min(d.alto||4,5);
  return plate(itemBox(10,8,98,59,gold)+row(w,i=>row(h,j=>itemBox(16+86*i/w,14+47*j/h,86/w,47/h,d.hueco&&i<d.hueco.ancho&&j<d.hueco.alto?ink:(i+j)%2?paper:mint,1))),d.ancho?d.ancho+' × '+d.alto:d.meta_cm2+' cm²',d.meta_cm?d.meta_cm+' cm':d.modo)
 }
 case 'M06':
  return plate(disk(55,39,31,gold)+disk(55,39,25,paper)+row(12,i=>group(55,39,stroke('M0-23V-19'),i*30))+group(55,39,stroke('M0-23L7 0 0 21-7 0Z',coral)+stroke('M-7 0H7L0 21Z',blue),d.origen)+bolt(55,39,4,gold),d.origen+'°',d.marcas?amount(d.marcas,'marca'):(d.giros||[d.destino]).join(' · ')+'°');
 case 'M07':
  return plate(row(Math.min(3,d.izquierda[0]),i=>group(12+28*i,28,itemBox(0,0,30,34,gold)+stroke('M0 0L15-9 30 0M15-8V0',coral)+text(15,24,'?',22)))+slots(20,17,Math.min(d.izquierda[1],8),10),d.izquierda[0]+'x + '+d.izquierda[1],d.derecha?d.derecha[0]+'x + '+d.derecha[1]:'x = '+d.x);
 case 'M08':
  return plate(itemBox(15,23,84,38,mint)+row(5,i=>itemBox(11+18*i,12,18,20,i%2?paper:coral,5))+row(3,i=>bolt(35+i*21,47,9,color(i))),d.original??d.pago??d.A[0],(d.descuento_pct??d.A[1])+' %');
 case 'M09':
  return plate(bars(d.pruebas),d.pruebas.map(v=>v??'?').join(' '),d.modo);
 case 'M10':{
  const plant=d.planta.flat(),p=plant.slice(0,5);
  return plate(row(p.length,i=>group(56+19*(i-(p.length-1)/2),62,row(Math.min(p[i]||1,4),j=>group(0,-12*j,stroke('M-9-12L1-17 9-12V0L0 4 -9 0Z',p[i]?color(i):paper)+stroke('M-9-12L0-7 9-12M0-7V4')))+(!p[i]?text(0,-2,'?',13):''))),d.cubos?amount(d.cubos,'cubo'):amount(d.planta.length,'fila'),d.modo)
 }
 case 'F01':{
  const [m,s]=d.ventanas_m_s[0];
  return plate(stroke('M10 59H106','none',paper,4)+group(18+(m*3)%42,15,itemBox(0,20,44,16,coral)+itemBox(9,3,24,18,gold)+bolt(9,39,7,mint)+bolt(35,39,7,mint))+stroke('M95 58V10L108 16L95 23',gold),m+' m',(s??'?')+' s')
 }
 case 'F02':
  return plate(stroke('M39 64L57 33 75 64Z',coral)+itemBox(7,31,100,9,gold)+bolt(57,36,5,mint)+row(d.pesas_hueco_N.length,i=>{const [x,v]=d.pesas_hueco_N[i];return group(16+5*(x??12),19,bolt(0,0,11,color(i))+text(0,5,v??'?',13))}),d.pesas_hueco_N[0][1]+' N','▲ '+(d.apoyo??'?'));
 case 'F03':
  return plate(stroke('M13 64V11H91L14 27Z',gold)+stroke('M20 63L14 49 24 38 14 27')+bolt(79,16,11,coral)+stroke('M69 15V39M89 15V39','none',paper,3)+itemBox(56,37,46,27,mint)+text(79,56,d.peso_N+' N',14),d.altura_cm+' cm',d.carrete_cm+' cm');
 case 'F04':
  return plate(gear(38,36,27,gold)+gear(76,48,19,mint)+text(82,30,d.sentido_entrada==='horario'?'↻':'↺',23,paper),d.entrada_dientes+' ⚙',d.entrada_vueltas+' vuelta'+(d.entrada_vueltas>1?'s':''));
 case 'F05':
  return plate(row(d.costes.length,i=>itemBox(9+i*97/d.costes.length,51,97/d.costes.length,13,[paper,mint,gold,coral][d.costes[i]||0],3))+stroke('M18 17v21H62Q74 38 74 27L71 24H45L35 17Z',coral)+bolt(28,44,7,blue)+bolt(60,44,7,blue)+arrow(92,24),d.inicio??'?',d.costes.map(c=>c??'?').join(' · '));
 case 'F06':{
  const h=d.amplitud??Math.abs(d.extremos?.[0]||2),c=d.ciclos_objetivo??(d.frecuencia_Hz*d.ventana_ms/1000);
  return plate(itemBox(8,10,100,55,ink,9)+stroke('M11 37H104','none',paper,1)+stroke('M12 37'+row(64,i=>'L'+(12+(i+1)*1.42)+' '+(37-4*h*Math.sin((i+1)*Math.PI*c/32)).toFixed(1)),'none',mint,2.5),d.frecuencia_Hz?d.frecuencia_Hz+' Hz':amount(c,'ciclo'),(d.ventana_ms??'?')+' ms')
 }
 case 'F07':
  return plate(row(Math.min(Object.keys(d.rutas).length,3),i=>group(56+(i-(Object.keys(d.rutas).length-1)/2)*31,11,itemBox(-14,19,28,30,paper)+stroke('M-16 20L0 2 16 20Z',coral)+itemBox(-8,24,16,17,d.meta_encendidas.includes(Object.keys(d.rutas)[i])?gold:ink,3)))+slots(31,63,Math.min(d.palancas.length,6),11),d.palancas.join(' '),d.meta_encendidas.join(' · ')||'—');
 case 'F08':{
  const y=10+7*d.entrada_fila,mirrors=d.fijos.length?d.fijos:d.soportes;
  return plate(itemBox(10,6,96,60,ink)+row(mirrors.length,i=>group(12+12*mirrors[i][0],10+7*mirrors[i][1],stroke('M-5 5L5-5','none',blue,4),mirrors[i][2]==='\\'?90:0))+stroke('M11 '+y+'H'+(12+12*(mirrors[0]?.[0]||3)),'none',gold,3)+bolt(11,y,5,coral),'Fila '+d.entrada_fila,d.sensor_meta?.join(' · ')||'?')
 }
 case 'F09':{
  const x=17+Math.min(62,62*(d.distancia_figura??4)/(d.distancia_pantalla||9));
  return plate(itemBox(87,6,20,62,paper)+stroke('M18 39L87 10V65Z',gold,'none')+stroke('M12 28H22V49H12Z',coral)+bolt(22,38,7,gold)+star(x,38,10,mint)+star(95,38,13,ink),(d.alto_figura??'?')+' cm',(d.distancia_figura??'?')+' cm')
 }
 case 'F10':{
  const values=d.meta||d.entrada;
  return plate(row(3,i=>group(24,18+i*20,stroke('M0 0L65 '+(20-i*20),'none',[coral,mint,blue][i],5)+bolt(0,0,10,[coral,mint,blue][i])))+disk(83,38,22,'rgb('+values.map(n=>Math.round(n*255/d.niveles.at(-1))).join(',')+')',paper,4),'R V A',values.join('  '))
 }
 case 'Q01':{
  const states=['hielo','agua líquida','vapor'],col=[blue,mint,purple];
  return plate(row(3,i=>group(25+32*i,40,itemBox(-15,-21,30,42,d.inicio===states[i]?gold:paper)+[itemBox(-10,-10,20,20,col[0])+stroke('M-5 0L0-5'),stroke('M0-15Q19 8 0 12Q-19 8 0-15Z',col[1]),bolt(-4,7,5,col[2])+bolt(5,-3,5,col[2])+bolt(-4,-12,4,col[2])][i])),'× '+d.pasos,d.marcas[d.pasos]||d.inicio||'?')
 }
 case 'Q02':{
  const atoms=[...d.formula.matchAll(/([A-Z])(\d*)/g)].flatMap(([,k,n])=>Array(Number(n||1)).fill(k)).slice(0,5);
  return plate(row(atoms.length,i=>group(56+(i-(atoms.length-1)/2)*20,i%2?44:31,bolt(0,0,15,({H:paper,C:purple,O:coral,N:blue})[atoms[i]]||gold)+text(0,5,atoms[i],14))),d.formula,d.copias==='máximo'?'máximo':'× '+d.copias)
 }
 case 'Q03':
  return plate(itemBox(11,10,96,55,paper)+row(Math.min(d.motas.length,8),i=>group(25+21*(i%4),26+24*Math.floor(i/4),bolt(-4,-1,6,d.motas[i][0]==='O'?coral:blue)+bolt(4,1,6,d.motas[i].includes('O')?coral:blue),i*45)),d.motas[0],amount(d.motas.length,'mota'));
 case 'Q04':
  return plate(stroke('M15 23H100L88 37H28Z',mint)+itemBox(26,37,63,27,coral)+itemBox(34,42,48,17,paper)+text(58,55,'? g')+row(3,i=>bolt(39+i*19,16,8,color(i))), (d.bruto_g??d.antes_g??d.carga_g??d.piezas_g[0])+' g',d.forma||'masa');
 case 'Q05':
  return plate(group(41,32,stroke('M-24-20V7A24 24 0 0 0 24 7V-20H9V7A9 9 0 0 1-9 7V-20Z',coral)+itemBox(-24,-20,15,11,blue,2)+itemBox(9,-20,15,11,blue,2),-27)+row(d.meta.length,i=>group(85+14*(i%2),14+i*15,motif(d.meta[i]),0,.59)),d.meta[0],amount(d.pasos,'paso'));
 case 'Q06':
  return plate(stroke('M19 11H95L85 64H30Z',paper)+stroke('M27 31H87L82 60H33Z',blue)+row(Math.min(18,d.cuentas??d.max_cuentas),i=>bolt(37+8*(i%6),55-8*Math.floor(i/6),4,color(i))),'× '+(d.vasitos??d.max_vasitos),d.cupo+' / vaso');
 case 'Q07':
  return plate(row(3,i=>group(23+33*i,6,itemBox(-13,0,26,64,paper)+row(6,j=>itemBox(-10,53-9*j,20,6,j+1===d.fila_oculta?ink:d.bandas_visibles.includes(j+1)?[coral,gold,mint,blue,purple,'#dd709e'][j]:'#dddac9',2,'none')),i*6-6)),d.bandas_visibles.join('·'),d.fila_oculta?'? '+d.fila_oculta:'tinta');
 case 'Q08':{
  const a=d.A||d.original||d.cartuchos?.[0]||d,b=d.B||d.cartuchos?.[1];
  return plate(bottle(31,Math.min(41,9+4*a.volumen),purple)+bottle(77,Math.min(41,9+4*(b?.volumen??d.volumen_nuevo??d.volumen)),mint),a.tinte+' / '+a.volumen,b?b.tinte+' / '+b.volumen:'¿tinte?')
 }
 case 'Q09':
  return plate(itemBox(10,14,95,47,paper)+text(31,43,d.antes[0])+arrow(57,38)+text(87,43,d.despues[0]),d.antes.join('+'),d.despues.join('+'));
 case 'Q10':
  return plate(row(3,i=>group(17+i*21,18+i*4,itemBox(0,0,38,40,[coral,mint,blue][i])+stroke('M8 25L26 7M20 23L29 14','none',paper,3),-9)),d.salida||'—',amount(d.capas,'capa'));
 case 'P01':{
  const pin=([x,y],fig)=>group(14+14*x,3+11*y,fig);
  return plate(itemBox(16,6,80,62,ink)+row(25,i=>disk(28+14*(i%5),14+11*Math.floor(i/5),2,'#698992'))+d.muros.map(p=>pin(p,itemBox(-6,-5,12,10,coral,1))).join('')+d.anillas.map(p=>pin(p,disk(0,0,4,ink,mint))).join('')+pin(d.origen,star(0,0,9))+pin(d.meta,stroke('M-4 5V-7L6-3-4 1Z',mint)),d.meta.join(' · '),amount(d.maximo,'paso'))
 }
 case 'P02':
  return plate(stroke('M22 15Q54-4 92 15M92 61Q54 80 22 61','none',gold,4)+strip(d.modelo),d.modelo.length+' luces',amount(d.marcos.length,'marco'));
 case 'P03':{
  const v=d.inicio??d.pruebas?.[0].inicio??'?';
  return plate(gear(38,38,30,gold)+disk(38,38,16,paper)+text(38,44,v,17)+itemBox(68,22,37,34,mint)+text(86,44,d.bloques[0]),d.bloques.join(' '),v+' → '+(d.meta??'?'))
 }
 case 'P04':
  return plate(stroke('M29 37H54L75 18M54 37L75 57','none',paper,4)+bolt(25,37,14,blue)+text(25,42,d.entradas[0])+star(86,18,15,gold)+disk(86,55,13,gold)+disk(92,49,11,ink),d.signo||d.averia||'?',d.limite??d.entradas[1]);
 case 'P05':
  return plate(itemBox(13,18,86,41,mint,17)+group(56,9,disk(0,0,5,coral)+stroke('M0 5V9'))+row(2,i=>disk(39+i*34,37,14,paper)+disk(36+i*36,36,7,d.invertir==='AB'[i]?coral:ink)+disk(34+i*36,33,2,paper,'none')),d.puerta||'?',amount(d.filas.length,'fila'));
 case 'P06':{
  const belt=d.toques||d.objetivo;
  return plate(bell(36,34,gold)+bell(80,42,mint)+stroke('M8 17L15 21M67 8L63 16M99 12L92 20','none',paper,3),belt.map(a=>a[1]).join(' '),belt.map(a=>a[0]).join('·'))
 }
 case 'P07':
  return plate(itemBox(10,8,96,59,coral)+stroke('M16 13Q35 9 58 17Q80 9 100 13V58Q80 53 58 61Q35 53 16 58Z',paper)+stroke('M58 17V61')+text(36,43,d.album[0],25)+text(78,43,d.album[1]||'?',25),d.album,d.modo);
 case 'P08':
  return plate(group(35,33,itemBox(-14,-22,28,23,coral,10)+stroke('M-20 2H20L23 16H-23Z',gold)+itemBox(-24,16,48,8,mint),-15)+itemBox(66,21,39,40,paper)+text(85,48,(d.entradas||d.pedidos[0])[0],24),d.F||'F → G',d.entradas||d.pedidos[0]);
 case 'P09':
  return plate(stroke('M13 12L37 19Q58 12 77 19L99 12V39Q56 94 13 39Z',color(1))+row(2,i=>disk(37+i*38,35,15,paper)+bolt(37+i*38,35,d.inicio==='D'?4:8,ink))+stroke('M51 48H62L56 56Z',gold),d.inicio+' → '+(d.meta??'?'),d.cinta||d.botones);
 case 'P10':
  return plate(gear(41,34,27,coral)+stroke('M26 60L74 14Q81 7 93 12L81 23 88 31 100 21Q102 40 83 41L46 66Z',blue)+disk(42,57,4,paper),d.plano.umbral+' / '+(d.prototipo?.umbral??'?'),d.modo);
 case 'I01':
  return plate(itemBox(12,14,59,47,mint)+lens(58,32)+row(Math.min(6,d.criterio.puntos||d.sellos.A.puntos||1),i=>disk(49+9*(i%3),28+8*Math.floor(i/3),3,ink)),d.criterio.borde||'puntos',d.criterio.puntos??d.criterio.fondo);
 case 'I02':{
  const pin=([x,y],s)=>group(20+8*x,59-y*4,s);
  return plate(itemBox(11,7,95,59,paper)+Object.values(d.ejemplos).map(p=>pin(p,bolt(0,0,5,p[2]==='ala'?coral:blue))).join('')+pin(d.consulta,star(0,0,10)),d.consulta.join(' · '),'k = '+d.k)
 }
 case 'I03':
  return plate(stroke('M55 10V35L28 53M55 35L84 53','none',paper,5)+bolt(55,17,13,mint)+row(2,i=>group(28+i*55,52,disk(0,0,14,color(i))+stroke('M-6-2h4M3-2h4M-4 4q4 4 9-1','none',ink,2))),d.preguntas?.[0]||'rasgos',amount(d.pisos,'piso'));
 case 'I04':
  return plate(row(3,i=>group(12+i*21,11+i*5,itemBox(0,0,47,38,paper)+group(23,19,motif(d.postales.A[1])),i*7-7)),d.postales.A[0],d.postales.A[1]);
 case 'I05':
  return plate(bell(37,33,gold)+star(81,20,13)+row(3,i=>itemBox(62+i*13,60-d.pasadas['ABC'[i]][0]*3,11,d.pasadas['ABC'[i]][0]*3,color(i),2)),d.umbral?'≥ '+d.umbral:'¿límite?',d.modo);
 case 'I06':{
  const groups=d.muestras||d.resultados||d.modelos.A;
  return plate(row(3,i=>group(10+33*i,13,itemBox(0,0,29,49,[paper,ink,'#96baca'][i])+star(15,19,10,color(i))+stroke('M3 33H25M14 33V47'))),amount(Object.keys(groups).length,'grupo'),d.modo)
 }
 case 'I07':{
  const word=d.palabra||d.inicio||d.borrador[0];
  return plate(stroke('M13 9Q37 5 62 14L86 9V58L58 65Q40 53 13 62Z',paper)+stroke('M21 19H49M21 48H49')+text(42,39,word,15)+stroke('M62 56Q63 14 103 8Q107 23 91 33L81 34L78 45Z',mint)+stroke('M57 65L95 18'),word,d.incluir||'?')
 }
 case 'I08':
  return plate(stroke('M15 26L61 7','none',paper,3)+itemBox(9,19,96,46,coral,9)+disk(33,42,17,ink)+disk(33,42,10,purple)+bolt(33,42,4,paper)+itemBox(55,27,43,14,paper)+stroke('M58 34H94M'+(60+7*(level%5))+' 29v10')+row(4,i=>disk(62+10*i,53,Math.max(2,2+Object.values(d.perfil)[i]),color(i))),amount(d.pistas.A.length,'ritmo'),d.cupos?amount(d.cupos,'pista'):d.modo);
 case 'I09':
  return plate(itemBox(13,12,60,47,coral)+itemBox(21,7,58,57,paper)+stroke('M30 18H68M30 26H57M30 36H47')+lens(73,32)+text(73,39,'?',22),d['función'],d.modo);
 case 'I10':
  return plate(itemBox(14,11,55,49,mint)+stroke('M23 22H51M23 30H44M23 38H37')+bolt(53,44,9,purple)+lookupKey(71,48),d.uso||'datos',d.modo);
 }
}
