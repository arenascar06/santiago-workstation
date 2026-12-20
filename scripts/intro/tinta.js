// La ciudad de tinta. La plaza, los dos vecinos del mural y la primera elección.
function cuadroTinta(c,recursos,t){
 const {sin,cos,PI}=Math,tau=PI*2;
 const azul='#1b233e',mar='#144254',crema='#fff5d8',oro='#ffc551',coral='#ff6851',menta='#82e3d0';
 const entre=x=>Math.min(1,Math.max(0,x)),suave=x=>entre(x)**2*(3-2*entre(x));
 const paso=(s,d)=>suave((t-s)/d);
 function en(x,y,esc=1,r=0){c.save();c.translate(x,y);c.scale(esc,esc);c.rotate(r)}
 const fin=()=>c.restore();
 function color(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function caja(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);color(f,b,l)}
 function disco(x,y,r,f,b,l=3,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);color(f,b,l)}
 function linea(x,y,u,v,b=azul,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);color(null,b,w)}
 function trazo(d,f,b=azul,w=3){
  const p=new Path2D(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
 }
 function fondo(a,b,y=0,abajo=540){
  const g=c.createLinearGradient(0,y,0,abajo);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function texto(s,x,y,size,f=crema,b=azul,w=6){
  c.font='900 '+size+'px "Segoe UI",sans-serif';c.textAlign='center';
  if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(s,x,y)}
  c.fillStyle=f;c.fillText(s,x,y)
 }
 function chispa(x,y,r,f=crema){
  en(x,y,r/10);trazo('M0 -13Q0 0 10 0Q0 0 0 13Q0 0 -10 0Q0 0 0 -13',f,null);fin()
 }
 function huella(x,y,esc,raya,rot=0){
  en(x,y,esc,rot);disco(0,12,27,mar,null,0,22);
  for(let j=0;j<4;j++)disco(-30+j*20,Math.abs(j-1.5)*13-28,8,mar,null,0,11);
  if(raya){linea(-24,32,29,-12,crema,10);linea(-24,32,29,-12,coral,7)}
  fin()
 }
 // Cada perro tiene su propio trote, un accesorio y una marca en el papel.
 function perro(x,y,esc,otro,corre,giro=0,mira=1){
  const a=t*(otro?17.5:15)+(otro?1:0),salto=corre?Math.abs(sin(a))*6:1.2*cos(4*t);
  const pelo='#352c46',oreja='#a6644a';
  en(x,y,esc,giro);c.scale(mira,1);
  disco(0,0,55,'#16112c4d',null,0,5);
  c.translate(0,-salto);c.rotate(.022*cos(a));
  for(const k of [-1,1])for(const j of [-1,1]){
   en(k*30,-21);c.rotate((corre?sin(a)*.89:.06)*k*j);
   caja(-5,-4,10,23,5,j<0?'#69506c':pelo,azul,2.6);
   caja(-6,14,15,7,3,pelo,azul,2.6);fin()
  }
  en(-41,-33,1,.47*sin(t*13));
  trazo('M0 5Q-22 2-23-17Q-19-25-17-13Q-14-5 2-1Z',pelo);fin();
  trazo('M-30-16Q-48-16-47-30Q-47-43-30-41L16-40L27-63L49-51L33-21Q30-14 17-16Z',pelo);
  linea(-38,-35,-21,-35,'#675671',3);
  en(36,-55,1,.06*sin(6*t));
  trazo('M-16 3Q-16-20 3-20Q14-20 19-9L36-6Q39 7 19 7H7L-5 16Z',pelo);
  disco(36,-5,5,azul);disco(37,-7,1.8,crema);
  if(sin(t*2+(otro?1:0))<.985){disco(11,-9,5,crema);disco(13,-9,2.6,azul)}
  else linea(8,-9,15,-9,crema,2);
  trazo('M15 1Q19 4 24 2',null,crema,1.7);
  if(otro){
   trazo('M-13 10L10 9L-1 28L-16 15L-27 19L-22 11L-29 5Z',coral);
   disco(-3,15,2,crema)
  }else{
   trazo('M-16-19Q-11-38 5-32Q13-30 15-20L28-16L25-12L-17-16Z',oro);
   linea(-9,-18,12,-17,'#f78940',3)
  }
  en(-9,-10,1,-.23+sin(t*13)*.16+(corre?.7:0));
  trazo('M-2-4Q-11 1-11 14Q-9 27 2 20Q9 14 6-3Z',oreja);
  fin();fin();fin()
 }
 function retrato(nombre,x,y,l,habla){
  const ojos=Number(sin(t*2.36)>.992),boca=Number(habla&&sin(29*t)+.66*cos(9*t)>-.12);
  en(x,y+3*cos(3*t),l,.025*sin(t*2));
  c.drawImage(recursos[nombre+ojos+boca],-90,-100,180,200);fin()
 }
 // Barrio pintado en la pared. Reaparece a escala en la foto de Gabriela.
 function barrio(){
  caja(0,0,960,420,0,fondo('#1a5275','#63c7c1',0,290));
  disco(710,104,91,'#fae79f2c');disco(710,104,64,'#ffecac');
  for(let j=0;j<50;j++)chispa(j*233%960,j*39%173,2.3+j%4+.72*sin(t*4+j));
  trazo('M0 142Q80 49 169 143Q302 26 480 178Q623 91 723 168Q843 42 960 131V337H0Z','#487e93',null);
  const alturas=[136,181,103,157,110,171,128,159,119];
  for(let i=0;i<9;i++){
   const h=alturas[i],y=317-h,f=['#f18858','#f5ca71','#62bcab','#d6575e','#9c87b2'][i%5];
   en(i*110-18,y);
   caja(0,0,112,h,0,f,azul,4);
   caja(14,-32,16,34,2,'#b85e45',azul,4);
   trazo('M-9 0L53-52L121 0Z','#353751',azul,4);linea(-9,-1,53,-52,'#e89464',4);
   disco(55,-18,8,oro,azul,3);
   for(const u of [33,79]){
    caja(u-14,14,28,43,[14,14,0,0],'#ffe9ac',azul,3);
    linea(u,14,u,57);linea(u-14,35,u+14,35)
   }
   linea(0,63,109,63,'#fff5d494',4);
   caja(40,h-53,32,54,[16,16,0,0],'#6c4154',azul,3);
   disco(64,h-21,3,oro);
   if(i%3===1){
    linea(54,-52,54,-91,azul,4);
    en(55,-91);c.scale(.91+.09*sin(t*5),1);trazo('M0 0L36 10L0 25Z',coral);fin()
   }
   fin()
  }
  caja(0,317,960,105,0,'#423b57');
  caja(0,314,960,12,1,'#efc091',azul);
  for(const y of [351,383])linea(0,y,960,y,'#e89658',6);
  for(const x of [51,621,911]){
   linea(x,315,x,233,azul,8);disco(x,229,13,crema,azul,4);
   disco(x,229,31,'#ffe06b36')
  }
  en(482,317);
  linea(-45,-70,0,-94,azul,4);linea(0,-94,23,-71,azul,4);
  caja(-93,-75,186,82,14,'#e86949',azul,5);caja(-100,-80,200,13,6,azul);
  for(let i=0;i<4;i++)caja(-81+i*42,-59,35,36,7,'#fff0b7',azul,3);
  linea(-89,-14,89,-14,crema,5);
  for(const u of [-54,54]){disco(u,7,14,'#c45049',azul,4);disco(u,7,6,oro)}
  fin()
 }
 function portada(){
  en(-35-5*t,-19+t*2,1.09);barrio();fin();
  caja(0,390,960,150,0,'#423b57');linea(0,435,960,435,'#e89658',6);
  const q=paso(.15,.74);
  en(480,159,.8+.2*q,-.047);c.globalAlpha=q;
  for(let i=0;i<9;i++)linea(-288+12*sin(i*8),-96+23*i,291+16*cos(i*5),-96+23*i,azul,37);
  texto('La ciudad',0,-7,84,crema,null);
  texto('de tinta',0,83,95,oro,null);
  for(let j=0;j<2;j++){
   chispa(231*(j?1:-1),41,19+5*cos(t*4));chispa(265*(j?1:-1),14,9,menta)
  }
  fin();
  perro(82+t*116,411,1.27,false,true);perro(862-t*98,417,1.28,true,true,0,-1)
 }
 function plaza(){
  const lluvia=paso(5.03,.55),avance=paso(4.87,1.21);
  en(-90*avance,-61*avance,1+.16*avance);
  caja(0,0,960,540,0,'#773846');
  for(let j=0;j<13;j++)for(let i=-1;i<10;i++)
   caja(109*i+55*(j%2),j*45,106,42,3,(i+j)%3?'#b2614e':'#cc7152');
  caja(87,27,786,346,6,'#f0bd8e',azul,5);
  en(96,33,.8);barrio();
  if(lluvia){
   c.beginPath();c.rect(0,0,960,420);c.clip();
   caja(0,0,960,420,0,'rgba(12,26,76,'+.51*lluvia+')');
   for(let i=-1;i<42;i++){
    const q=paso(5.22+.18*sin(i*2.4),1.72);
    if(q>0)caja(i*24,-50,28,596*q,14,'#d8b993')
   }
  }
  fin();
  caja(-20,372,1000,280,0,'#59506a',azul,5);
  for(const u of [402,461,537])linea(0,u,960,u,'#35324e',4);
  if(t<5.34){
   en(136-150*paso(4.84,.5),199,1.05);
   disco(0,0,122,mar,oro,6);c.beginPath();c.arc(0,0,119,0,tau);c.clip();
   retrato('Gabriela',0,-1,1.27,t<5.23);fin()
  }
  if(lluvia){
   c.save();c.globalAlpha=lluvia;
   caja(-20,-20,1000,600,0,'#14245162');
   if(t>5.42&&t<5.8){
    const r=1-(t-5.42)/.38;
    c.globalAlpha=r;trazo('M654 0L562 82L611 79L554 147L673 60L617 67L692 0Z',crema,null);
    caja(0,0,960,540,0,'#ffffff30');c.globalAlpha=lluvia
   }
   for(let i=0;i<104;i++){
    const x=(i*137.87)%1150-75,y=(i*67.13+t*(632+i%5*42))%624-40;
    linea(x,y,x-11,y+26,'#c0ecffaa',2.2)
   }
   fin()
  }
  for(let j=0;j<2;j++){
   const a=paso(6.41-j*.22,.91);
   const x=220+72*(t-3.1)+j*216+450*a;
   perro(x,316+j*16+113*a-91*sin(PI*a),1.19+.92*a,j,true,-sin(PI*a)*.28)
  }
  fin()
 }
 function taller(){
  c.drawImage(recursos.lab,0,0,960,540);
  caja(0,0,960,540,0,'#10183773')
 }
 function cinta(){
  taller();
  const llegada=paso(7.38,2.08);
  caja(-20,269,1000,280,0,'#d27743',azul,5);
  caja(-20,272,1000,84,0,'#efcf9a',azul,5);
  caja(-20,359,1000,81,0,mar,azul,5);
  for(let j=-1;j<14;j++){
   en(j*86+(t*59)%86,399,1,2*t);
   disco(0,0,32,'#6cb6af',azul,5);
   for(let k=0;k<4;k++){linea(0,0,27,0,azul,5);c.rotate(PI/2)}
   disco(0,0,11,oro,azul,4);fin()
  }
  for(let j=0;j<2;j++){
   const x=-385+241*j+904*llegada,y=300+j*39;
   for(let k=0;k<11;k++){
    if(30+k*75<x-115)huella(30+k*75,y-4, .49,j,PI/2+.27*cos(k*4));
   }
   perro(x,y,1.83,j,llegada<1,0)
  }
  for(let j=0;j<3;j++){
   const q=paso(9.46+j*.064,.19);
   en(757,160,q,-.54+.59*j);
   linea(0,-22,0,-55,azul,15);linea(0,-22,0,-55,oro,8);fin()
  }
 }
 function foto(){
  taller();
  retrato('Gabriela',173,201,1.95,t<16.4&&!(t>13.5&&t<13.85));
  caja(-12,369,1000,194,0,'#ac5d40',azul,6);
  caja(-12,369,1000,25,2,'#f0ab5f',azul,4);
  const v=paso(10.59,.54),corte=paso(12.13,.5);
  en(604,196+223*(1-v)+5*cos(t*3),v,-.055+.016*cos(t*2));
  const borde='M-267-145H267V45L246 39L227 66L203 62L191 79L169 85L154 112L141 108L115 147H-267Z';
  const foto=new Path2D(borde);
  c.save();c.translate(7,9);trazo(borde,'#0a153566',null);fin();
  trazo(borde,crema,azul,5);
  c.save();c.clip(foto);en(-249,-122,.52);barrio();
  perro(220,360,1.18,false,false);perro(434,382,1.18,true,false);
  caja(0,0,960,420,0,'#ffc14933');fin();
  caja(-204,-158,93,34,2,'#e4bd82c9');
  texto('Gabriela',-133,131,27,'#7e3f47',null);fin();
  c.save();c.globalAlpha=corte;c.setLineDash([12,10]);c.lineDashOffset=-t*35;
  trazo('M267 50V147H116',null,oro,6);fin();
  if(corte)texto('?',218,132,54,oro);
  fin();
  if(t>13.8){
   const q=paso(13.8,.53);
   perro(334,490-128*q,1.15,false,false);
   perro(617,490-128*q,1.16,true,false,0,-1)
  }
 }
 function cuaderno(cx,cy,l){
  en(cx,cy,l,-.024);
  caja(-308,-162,622,335,22,'#974546',azul,5);
  caja(-300,-170,604,332,18,'#e7b27d',azul,4);
  caja(-300,-176,600,327,16,crema,azul,4);
  for(let j=-6;j<6;j++)linea(-285,24*j,282,24*j,'#acd1ceaa',1.4);
  for(let j=-11;j<=11;j++)linea(24*j,-157,24*j,135,'#acd1ceaa',1.4);
  linea(0,-165,0,145,'#e0bf97',5);
  for(let j=0;j<10;j++){
   const y=-141+j*30;
   for(const k of [-1,1])disco(k*15,y,6,azul);
   linea(-15,y,15,y,'#d8964a',6)
  }
  fin()
 }
 function pistas(){
  taller();
  const elige=t>28.8,ali=t<24.5;
  const x=elige?480:631,y=elige?273:196,l=elige?1.08:.94;
  if(ali)retrato('Alí',165,218,1.74,t<24.27&&!(t>18.47&&t<18.78||t>21.48&&t<21.82));
  if(!elige&&!ali){
   dibujarSantiago(0,t*10,false,1);
   c.drawImage($('santiago'),-2,42,331,412)
  }
  if(!elige){
   caja(-10,374,1000,180,0,'#994539',azul,5);
   caja(-10,371,1000,26,5,'#ed9253',azul,5)
  }
  cuaderno(x,y,l);
  en(x,y,l,-.024);
  for(let j=0;j<2;j++){
   const u=j?149:-149,q=elige?paso(29+j*.38,.38):paso(16.75+j*.33,.4);
   if(!q)continue;
   const dest=ali?(j?paso(19.89,.21)-paso(21.54,.34):paso(18.64,.22)-paso(19.67,.32)):0;
   const k=1+.21*dest;
   disco(u,-20,(64+7*dest)*q,dest>.05?'#ffe395':'#a4e2d7',mar,3);
   huella(u,-19,1.34*k*q,j);
   const perros=elige?0:paso(21.74+j*.31,.43);
   if(perros)perro(u,133,1.19*perros,j,false,.015,j?-1:1);
   if(elige)texto(j?'La huella con raya':'La huella redonda',u,84,27,mar,null)
  }
  if(!elige&&!ali){
   const q=paso(24.61,.57),pos=paso(25.81,1.56);
   en(-149+298*pos,-20-45*sin(PI*pos),q);
   linea(-50,50,-121,121,azul,31);linea(-50,50,-121,121,oro,19);
   disco(0,0,83,'#b2ecff39',azul,18);disco(0,0,83,null,oro,9);
   trazo('M-60-12Q-56-43-24-56',null,'#fff',9);fin()
  }
  fin();
  if(elige){
   texto('¿Qué huella seguimos primero?',480,58,46,crema,azul,11);
   for(let j=0;j<2;j++){
    const q=paso(28.87+j*.15,.61);
    perro(j?835:129,513,1.54*q,j,false,.01,j?-1:1)
   }
  }
 }
 function subtitulos(){
  const pistas=[
   [3.04,5.45,'Dibujé ese barrio cuando era chica.'],
   [5.45,7.38,'La lluvia borró el mural de la plaza'],
   [7.38,10.45,'y ahora sus vecinos andan sueltos por el taller.'],
   [10.73,13.75,'Tengo una foto vieja, pero le falta una esquina.'],
   [13.75,16.49,'Santiago, ¿me ayudas a devolverles una calle?'],
   [16.79,18.63,'Veo dos huellas distintas.'],
   [18.63,21.78,'Una es redonda y la otra tiene una raya.'],
   [21.78,24.33,'Cada perro dejó su propia marca.'],
   [24.54,28.76,'¡Con mi lupa seguiré las huellas','y les dibujaré un camino a casa!']
  ];
  const pista=pistas.find(([a,b])=>a<=t&&t<b);
  if(!pista)return;
  const nombre=t<16.6?'Gabriela':t<24.4?'Alí':'Santiago';
  const lineas=pista.slice(2),y=lineas.length===1?434:400;
  c.font='700 27px "Segoe UI",sans-serif';
  const ancho=Math.max(...lineas.map(s=>c.measureText(s).width))+64;
  caja(480-ancho/2,y-34,ancho,52+(lineas.length-1)*34,14,'#08182bf5','#f4bd69',2);
  caja(485-ancho/2,y-59,129,31,9,nombre==='Santiago'?menta:oro,azul,3);
  texto(nombre,550-ancho/2,y-36,21,azul,null);
  c.font='700 27px "Segoe UI",sans-serif';c.fillStyle='#fff9e9';
  lineas.forEach((s,i)=>c.fillText(s,480,y+i*34))
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(t<2.95)portada();
 else if(t<7.38)plaza();
 else if(t<10.58)cinta();
 else if(t<16.63)foto();
 else pistas();
 const borde=c.createRadialGradient(480,242,255,480,242,582);
 borde.addColorStop(0,'#110f2e00');borde.addColorStop(1,'#0a112b88');
 caja(0,0,960,540,0,borde);
 // Pinceladas de transición, como un cambio de página en el álbum.
 for(const corte of [2.95,7.38,10.58,16.63,24.5,28.8]){
  const q=(t-corte)/.31;
  if(Math.abs(q)>=1)continue;
  en(480+q*861,270,1,.19);
  for(const [k,col] of [mar,menta,crema,oro,coral].entries()){
   linea(k*52-104,-432,k*52-104,432,col,56);
   disco(k*52-128,151,9,col);
   disco(k*52-142,-90,4,col)
  }
  huella(0,0,1.07,false,-.54);
  fin()
 }
 subtitulos();
 c.globalAlpha=Math.max(1-paso(0,.3),paso(31.62,.38));
 caja(0,0,960,540,0,'#081932');fin()
}
