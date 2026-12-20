// El tren de papel · 960 × 540. Los parlamentos corresponden al capítulo TR01.
function cuadroTren(c,recursos,t){
 const {sin,cos,PI}=Math,tau=PI*2,azul='#13243c',oro='#ffc559',crema='#fff3cb',rojo='#e45d45',verde='#298f91';
 const uno=x=>Math.min(1,Math.max(0,x)),suave=x=>uno(x)**2*(3-2*uno(x)),avance=(a,b)=>suave((t-a)/(b-a));
 function sitio(x,y,l=1,a=0){c.save();c.translate(x,y);c.scale(l,l);c.rotate(a)}
 const fin=()=>c.restore();
 function tinta(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function caja(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);tinta(f,b,l)}
 function oval(x,y,r,f,b,w=3,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);tinta(f,b,w)}
 function linea(x,y,u,v,f=azul,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);tinta(null,f,w)}
 function forma(p,f,b,w=3){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();tinta(f,b,w)}
 function fondo(y0,y1,a,b,d){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);if(d)g.addColorStop(.66,d);return g}
 function luz(x,y,r,f){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(x,y,r,g)
 }
 function brillo(x,y,r,a=0,col=crema){
  forma(Array.from({length:8},(_,i)=>{const q=a+i*PI/4,k=i%2?r*.29:r;return[x+k*cos(q),y+k*sin(q)]}),col)
 }
 function texto(s,x,y,z,f=crema,b=azul,w=4){
  c.font='900 '+z+'px "Segoe UI",sans-serif';c.textAlign='center';
  if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(s,x,y)}
  c.fillStyle=f;c.fillText(s,x,y)
 }
 function ciudad(marcha=0){
  caja(0,0,960,540,0,fondo(0,455,'#142a54','#ffac68','#5555a1'));
  for(let i=0;i<90;i++)brillo((137*i+85)%971,((i+13)*61)%314,2.6+sin(i+t*2.8)*1.9);
  luz(804,103,160,'#ffe3aab7');oval(804,103,65,'#ffdf92');oval(814,95,54,'#ffedb0');
  for(let j=0;j<2;j++)for(let i=0;i<15;i++){
   const x=((i*92+1380-marcha*(j+1)*20)%1380)-110,y=285+j*89+65*sin(7*i+j*4);
   caja(x,y,95,330,0,j?'#283458':'#444476');
   forma([[x-6,y],[x+47,y-46],[x+101,y]],j?'#192e4e':'#3b3b6b');
   for(let k=0;k<6;k++)caja(x+13+k%3*24,y+16+Math.floor(k/3)*34,15,22,7,(k+i)%3===0?'#ca7360':'#ffc86a');
   if((i+j)%3===2){
    linea(x+47,y-42,x+47,y-82,'#162941',4);
    forma([[x+48,y-82],[x+76,y-73+3*sin(t*4+i)],[x+48,y-64]],rojo)
   }
  }
 }
 function rueda(x,r,vel){
  sitio(x,-r,1,vel);oval(0,0,r,azul);oval(0,0,r*.77,'#bb453d',oro,4);
  for(let i=0;i<3;i++){linea(-r*.72,0,r*.72,0,oro,4);c.rotate(PI/3)}
  oval(0,0,r*.26,crema,azul);fin()
 }
 function perro(x,y,l,gorra,giro=1,salto=0){
  sitio(x,y,l,salto*.15);c.scale(giro,1);
  const pelo=gorra?'#3c3044':'#64404b';
  sitio(-44,-38,1,.44*sin(t*13));
  linea(0,0,-17,-16,pelo,9);linea(-17,-16,-16,-26,pelo,8);fin();
  for(const dir of [-1,1]){
   for(const pata of [-1,1])linea(dir*31+pata*6,-23,dir*(31+salto*9)+pata*8,-6,pata<0?azul:pelo,12)
  }
  caja(-53,-48,98,33,17,pelo,azul);
  sitio(32,-43+2*sin(t*6),1,.07*sin(t*5));
  oval(6,-15,24,pelo,azul);
  caja(12,-20,36,19,10,pelo,azul);oval(45,-18,6,azul);
  oval(15,-22,5,crema);oval(17,-22,3,azul);oval(-12,-13,11,'#92594a',azul,3,21);
  if(gorra){
   oval(8,-36,21,oro,azul,3,12);caja(-12,-37,52,7,4,oro,azul,2);oval(7,-49,3,rojo)
  }else forma([[-11,0],[18,5],[-7,25],[-13,11]],rojo,azul,2);
  fin();fin()
 }
 // La misma locomotora de la historia, de cartulina con dobleces y remaches.
 function tren(x,y,l,vel,viajeros=true){
  sitio(x,y,l);
  caja(-46,-57,108,14,6,azul);
  c.translate(0,Math.sin(vel*1.7)*1.6);
  caja(-264,-162,225,113,7,'#ac4147',azul,6);
  caja(-276,-174,249,22,6,'#265266',azul,5);
  for(let i=0;i<2;i++){
   const u=-250+i*101;caja(u,-150,95,71,9,fondo(-151,-76,'#ffb348','#fff2ad'),azul,4);
   if(viajeros)perro(u+42,-79,.71,i===0)
  }
  forma([[-258,-74],[-49,-74],[-49,-53]],'#df6549');
  caja(-9,-222,184,178,6,rojo,azul,5);
  forma([[-9,-42],[175,-213],[175,-42]],'#b34139');
  forma([[-25,-220],[-25,-242],[72,-264],[189,-241],[189,-220]],'#1b6474',azul,6);
  caja(12,-204,132,88,10,'#ffdc8e',azul,5);
  forma([[17,-126],[17,-198],[103,-198]],'#fff2c580');
  for(let j=0;j<3;j++)linea(34+j*14,-142,59+j*14,-175,'#fff4c6',6);
  caja(204,-151,48,60,2,'#266079',azul,5);
  forma([[207,-140],[188,-161],[188,-180],[268,-180],[268,-161],[250,-140]],'#255469',azul,5);
  linea(192,-173,264,-173,oro,7);
  caja(139,-140,204,104,17,fondo(-140,-36,'#419f9c','#16516a'),azul,6);
  for(const i of [165,291])caja(i,-146,15,109,5,oro,azul,4);
  for(let i=0;i<5;i++)oval(197+19*i,-115,3,'#7adacd');
  forma([[320,-77],[379,-29],[315,-29]],oro,azul,5);
  caja(-270,-59,614,17,5,'#ef8f4f',azul,4);
  forma([[344,-130],[693,-230],[693,-16],[344,-98]],'#ffde6f32');
  oval(340,-112,17,crema,azul,4);luz(344,-112,79,'#fff89a9a');
  for(const u of [-215,-90,56,184,284])rueda(u,u===56?52:33,vel);
  linea(56+15*cos(vel),-52+15*sin(vel),284+14*cos(vel),-33+14*sin(vel),crema,6);
  for(let i=0;i<9;i++){
   const q=(t*.75+i/9)%1;c.globalAlpha=(1-q)*.78;
   oval(228-201*q*q,-191-170*q,10+q*42,crema)
  }
  fin()
 }
 function portada(){
  ciudad(t*2);
  caja(0,459,960,81,0,'#17243c');
  for(let i=0;i<25;i++)caja(i*44-(t*164)%44,469,29,17,3,'#a4594c');
  linea(0,458,960,458,oro,7);linea(0,485,960,485,'#cf784d',6);
  tren(-52+292*t,456,.81,t*8);
  const q=avance(.04,.5);
  sitio(467,136+34*(1-q),.85+.15*q,-.043);c.globalAlpha=q;
  texto('El tren',0,-3,103,crema,azul,14);
  texto('de papel',0,100,116,'#b8513d',azul,17);
  texto('de papel',0,91,116,fondo(-12,99,'#fff6b1','#ffb443'),azul,9);
  for(const s of [-1,1]){
   brillo(212*s,-47,32+sin(t*6)*6,t*.4,oro);brillo(249*s,-25,13);
   linea(262*s,43,328*s,43,oro,7);linea(269*s,61,309*s,61,crema,5)
  }
  fin()
 }
 function rostro(id,x,y,l){
  const ojos=Number(sin(t*2.28+l)>.99);
  const habla=[[2.55,3.47],[3.55,4.21],[4.72,6.96],[7.32,7.73],[7.98,9.58],[9.94,11.88],[12.14,13.11],[13.57,15.35],[15.86,17.04],[17.38,19.95],[20.23,20.81],[21.08,22.24],[22.95,23.49],[23.74,25.2],[25.65,28.04],[28.43,30.41]].some(([u,v])=>u<=t&&t<v);
  const boca=Number(habla&&sin(32*t)+.54*sin(19*t)>-.15);
  sitio(x,y+3*cos(t*4),l,.024*sin(3*t));
  c.drawImage(recursos[id+ojos+boca],-90,-100,180,200);fin()
 }
 function estudio(izquierda=0){
  ciudad();
  for(const x of [-30,222,737,887]){
   caja(x,-8,23,412,0,'#513043',azul,5);linea(x+16,0,x+16,334,'#955050',4)
  }
  caja(0,0,960,305,0,'#15153547');
  for(let i=0;i<7;i++){
   const x=407+i*85;caja(x,-8,85,382,2,'#612f40',azul,4);
   for(let j=0;j<5;j++)caja(x+9,-32+j*82,67,72,9,'#95414a','#452539',3)
  }
  sitio(0,25,izquierda||1);c.translate(0,-25);
  caja(43,43,193,73,17,'#692e37',azul,7);
  caja(55,54,168,49,11,'#cc3942','#ffb068',3);
  luz(140,77,145,'#ff902854');texto('AL AIRE',139,91,32,crema,'#9f2532');fin();
  caja(691,35,233,97,13,'#244c59',azul,6);
  for(let i=0;i<16;i++){
   const h=7+55*(.5+.5*sin(i*2+t*13)*sin(i*4+t*7));caja(708+i*13,116-h,8,h,3,i>13?rojo:i>10?oro:'#7ce2b4')
  }
  caja(0,319,960,232,0,fondo(319,510,'#dfa265','#934b41'),azul,6);
  for(let i=0;i<6;i++)linea(0,341+45*i,960,341+45*i,'#a8594448',3)
 }
 function microfono(x,y,l){
  sitio(x,y,l);
  oval(0,0,55,'#225063',azul,5,10);linea(0,-78,0,-11,azul,17);linea(-2,-78,-2,-11,'#98d4c2',5);
  caja(-48,-140,96,80,33,'#356c77',azul,4);
  caja(-37,-193,74,120,34,fondo(-190,-73,'#ffeca9','#c8874f'),azul,5);
  for(let j=0;j<6;j++)linea(-22,-165+13*j,22,-165+13*j,'#25475a',6);
  oval(0,-67,6,oro,azul,2);fin()
 }
 function hoja(x,y,l,a,escrita=false){
  sitio(x,y,l,a);
  caja(-104,-122,217,257,4,'#3a152846');
  forma([[-108,-129],[66,-129],[108,-87],[108,129],[-108,129]],'#fff4cc','#613948',4);
  forma([[66,-129],[66,-87],[108,-87]],'#efa256','#613948',4);
  if(escrita)for(let i=0;i<7;i++)linea(-77,-81+i*24,40+37*sin(i*7),-81+i*24,'#a2644b',6);
  fin()
 }
 function mesa(){
  caja(-10,330,990,36,3,'#994037',azul,5);linea(0,336,960,336,'#ffbf69',6);
  for(let i=0;i<19;i++)oval(i*53,351,4,oro)
 }
 function locutora(){
  estudio(.9);rostro('Vanessa',337,172,1.76);mesa();microfono(174,337,.87);
  const k=avance(7.32,8.4);
  caja(484,312,426,44,9,'#be5642',azul,6);
  hoja(591,246,.79,-.1,true);hoja(769,246,.79,.1,true);
  if(k>0){
   hoja(769-206*k,246-92*sin(PI*k)-21*k,.79,.08-k*.3,true);
   const m=avance(8.22,8.57);
   sitio(773,239,m,.06*sin(t*6));
   oval(0,0,71,'#66273e',oro,5);texto('?',0,42,119,crema,null);fin()
  }
  if(t>4.65&&t<7.34){
   sitio(699,186,Math.sin(PI*uno((t-4.65)/2.69))**.42,-.084);
   caja(-174,-125,348,245,24,crema,azul,5);
   caja(-163,-114,326,223,16,'#23607a');tren(-27,92,.46,t*5);fin()
  }
 }
 function hallazgo(){
  estudio(.83);rostro('Germán',327,171,1.78);mesa();microfono(151,335,.69);
  const k=avance(9.74,11.04),resalto=sin(PI*avance(12.07,12.69));
  hoja(581+93*k,512-325*k-7*resalto,1.12+.12*resalto,k*.075+.025*sin(4*t));
  for(let j=0;j<5;j++){
   const s=j<3?1:-1,r=avance(12.03+j*.048,12.46+j*.048);
   if(r)brillo(677+s*(157+6*cos(t*5)),90+95*(j%3),r*(18+5*sin(t*6)),0,oro)
  }
 }
 function taller(){
  c.drawImage(recursos.lab,0,0,960,540);
  caja(0,0,960,540,0,'#07162b90');
  caja(0,271,960,269,0,fondo(270,513,'#efa65c','#8c4d49'),azul,4);
  for(let i=0;i<5;i++)linea(0,296+i*56,960,296+i*56,'#72364a4a',3)
 }
 function radio(x,y,l){
  sitio(x,y,l);
  linea(117,-63,188,-195,azul,10);linea(117,-63,188,-195,'#9ad3cb',5);oval(188,-195,7,oro,azul,3);
  caja(-133,-124,266,67,18,null,azul,18);
  caja(-133,-124,266,67,18,null,'#c07649',8);
  caja(-185,-94,370,205,33,'#993f3a',azul,7);
  caja(-185,-108,370,205,33,rojo,azul,7);
  caja(-165,-88,330,165,20,'#ffbb54',azul,4);
  oval(-79,-7,69,'#245262',azul,6);oval(-79,-7,55,'#102b42','#58b2aa',5);
  for(let j=0;j<9;j++){
   const w=45-1.3*(j-4)**2;linea(-79-w,-47+j*10,-79+w,-47+j*10,'#436682',4)
  }
  caja(4,-65,141,55,4,crema,azul,4);
  for(let j=0;j<20;j++)linea(11+j*6.6,-62,11+j*6.6,-(j%3?51:45),azul,2);
  linea(28+90*avance(13.13,14.33),-61,28+90*avance(13.13,14.33),-14,rojo,5);
  for(const u of [39,108]){
   oval(u,33,26,azul);oval(u,33,18,verde);linea(u,33,u+9,18,crema,5)
  }
  fin()
 }
 function aparece(){
  taller();radio(270,204,1.06);
  const k=avance(13.62,16.77),a=avance(13.49,14.4);
  luz(187,198,172*a+.01,'#fff281ef');
  for(let i=0;i<14;i++){
   const h=(t+i/14)%1;const x=187+146*h*cos(i*7),y=198+146*h*sin(i*7);
   brillo(x,y,16*a*sin(h*PI),h*3)
  }
  if(k)tren(187+526*k,198+139*k-.5*sin(k*PI)*84,.85*k,t*10)
 }
 function paquete(x,y,l,a=0){
  sitio(x,y,l,a);
  caja(-53,-89,106,89,5,'#d07941','#482238',4);
  forma([[-51,-84],[51,-84],[51,-43]],'#f59e50');
  caja(-58,-95,116,24,4,'#fcb860','#482238',4);
  linea(0,-91,0,-3,crema,10);linea(-50,-40,50,-40,crema,7);
  for(const s of [-1,1]){
   sitio(16*s,-105,1,-s*.47);oval(0,0,19,rojo,'#482238',3,10);fin()
  }
  oval(0,-96,8,rojo,'#482238');sitio(25,-40,1,.23);caja(-14,-20,28,40,2,crema,'#482238');texto('?',0,10,29,azul,null);fin();fin()
 }
 function viajeros(){
  taller();rostro('Carlos',176,155,1.39);
  caja(-24,272,322,71,11,'#255464',azul,5);
  for(let i=0;i<3;i++){oval(37+i*68,307,23,'#1e374b',oro,4);linea(37+i*68,307,37+i*68+sin(i*4)*17,307-cos(i*4)*17,crema,5)}
  for(let i=0;i<3;i++)oval(248,290+17*i,6,i<(t*8%4)?'#83f6c2':azul);
  tren(640,271,.88,0,t<17.13);
  if(t<17.13)return;
  const r=[19.74,20.94,22.33].reduce((v,s)=>v+sin(PI*avance(s,s+.5)),0),u=avance(17.98,19.18);
  const x=545+76*u,y=227+124*u-112*sin(PI*u)-r*7;
  for(let j=0;j<2;j++){
   const s=1-2*j,q=avance(17.13+j*.45,18.11+j*.45);
   const px=(523-j*89)*(1-q)+(617+s*167)*q,py=202+149*q-116*sin(q*PI);
   oval(px,351,85*q,'#46223661',null,0,9*q);
   perro(px,py,.65+.61*q,j===1,-s,s*sin(q*PI))
  }
  if(u){
   oval(x,353,75*u,'#46223661',null,0,9*u);
   paquete(x+r*6*sin(44*t),y,u*(1+.035*r),r*.1*sin(t*22)-sin(PI*u)*.45);
   if(r)for(const s of [-1,1]){
    linea(x+s*73,y-97,x+s*(78+26*r),y-106,crema,6);linea(x+s*63,y-117,x+s*(68+12*r),y-133,crema,6)
   }
  }
 }
 function santiago(x,y,l){
  dibujarSantiago(0,0,false,1);c.drawImage($('santiago'),x-l*82,y-l*194,l*164,l*204)
 }
 function senal(){
  taller();santiago(132,367,1.70+.012*sin(t*5));radio(359,218,.58);paquete(294,361,.74,.02*sin(6*t));
  sitio(480,0);
  c.beginPath();c.rect(0,0,490,550);c.clip();
  sitio(-9,0);estudio(.72);rostro('Vanessa',271,170,1.7);mesa();microfono(111,336,.79);fin();
  fin();
  linea(487,0,487,546,azul,12);linea(487,0,487,546,oro,5);
  for(let k=0;k<3;k++){
   const q=(t*1.04+k/3)%1;
   sitio(299,215,1);c.globalAlpha=1-q;
   c.beginPath();c.arc(0,0,28+q*70,2.6,3.84);tinta(null,oro,5);fin()
  }
  for(let j=0;j<6;j++){
   const q=uno((t-25.36-j*.6)/2.02),x=213+338*q,y=180-sin(q*PI)*105+j%2*15;
   if(q>0&&q<1){
    sitio(x,y,sin(q*PI)**.57,-.12*cos(t*5));
    luz(0,0,75,'#ffcb5699');
    if(j%2===0){
     oval(-7,12,12,oro,azul,3,9);linea(4,10,4,-28,azul,10);linea(4,10,4,-28,oro,5);
     forma([[4,-29],[28,-17],[27,-4],[4,-15]],oro,azul,3)
    }else{
     caja(-39,-20,78,43,18,crema,azul,3);forma([[-17,18],[-20,35],[2,19]],crema);
     for(const i of [-1,0,1])oval(i*16,0,5,azul)
    }
    fin()
   }
  }
 }
 function eleccion(){
  ciudad(t*.15);caja(0,0,960,540,0,'#10163450');
  santiago(124,453,1.75+.015*sin(t*4));
  for(let j=0;j<2;j++){
   const s=avance(30.74+j*.2,31.36+j*.2),inicio=j?34.11:32.38;
   if(!s)continue;
   const q=sin(PI*avance(inicio,inicio+.28))+sin(PI*avance(inicio+.31,inicio+.59));
   sitio(399+343*j,265+18*(1-s),s*(1+.045*q),.029*(j?1:-1));
   caja(-156,-125,312,264,22,'#823c3c',azul,6);
   caja(-156,-135,312,264,22,crema,azul,5);
   caja(-143,-122,286,190,14,j?'#256772':'#b95242',azul,4);
   if(j){
    hoja(0,-20,.54,-.26+.31*q,true);hoja(12,-24-8*q,.58,.27-.47*q)
   }else{
    caja(-57,-102,114,168,1,'#8c3d36',azul,4);caja(-47,-91,94,151,2,'#e99a55',azul,4);
    caja(-37,-80,74,50,3,'#cd693f','#93402f');caja(-37,-1,74,50,3,'#cd693f','#93402f');
    oval(30,-15,8,oro,azul,4)
   }
   for(const a of [-1,1])for(let i=-1;i<=1;i++){
    if(q)linea(88*a,-29+i*18,(101+q*23)*a,-29+i*38,crema,6)
   }
   texto(j?'Una hoja de papel':'Dos golpes en la puerta',0,105,j?26:23,azul,null);
   fin()
  }
  const v=avance(30.71,31.05);
  sitio(480,67,v);
  texto('¡Voy a inventar el final del cuento de mamá!',0,13,39,crema,azul,10);
  fin();
  if(t>=31.42){
   c.globalAlpha=avance(31.42,31.77);
   texto('Elige el primer sonido del programa',524,475,39,oro,azul,8);c.globalAlpha=1
  }
 }
 function subtitulos(){
  const pistas=[
   [2.47,4.63,'Vanessa','Aquí Vanessa, en la radio.'],
   [4.63,7.29,'Vanessa','Hoy termina el cuento del tren de papel.'],
   [7.29,9.77,'Vanessa','Pero… ¿dónde está la última página?'],
   [9.84,12.09,'Germán','Encontré la última página, Vanessa.'],
   [12.09,13.43,'Germán','¡Está en blanco!'],
   [13.43,15.56,'Germán','No sabemos dónde termina el viaje.'],
   [15.77,17.26,'Carlos','¡Santiago!'],
   [17.26,20.11,'Carlos','Del tren bajaron dos perros con un paquete.'],
   [20.11,22.51,'Carlos','¡Escucha! Algo se mueve adentro.'],
   [22.74,25.51,'Vanessa','Santiago, ayúdame a inventar el final.'],
   [25.51,28.29,'Vanessa','Tú eliges los sonidos y lo que pasa en el viaje.'],
   [28.29,30.62,'Vanessa','Yo contaré tu historia por la radio.']
  ];
  const pista=pistas.find(([a,b])=>a<=t&&t<b);
  if(!pista)return;
  const [,,nombre,s]=pista;
  c.font='700 28px "Segoe UI",sans-serif';
  const w=Math.max(200,c.measureText(s).width+65),x=480-w/2;
  caja(x,401,w,57,14,'#08182bf5','#f4bd69',2);
  const esMama=nombre==='Vanessa',largo=esMama?307:129;
  caja(x+6,375,largo,32,9,esMama?'#ffb175':nombre==='Germán'?oro:'#7ae2d3',azul,3);
  texto(esMama?'Vanessa · Mamá de Santiago':nombre,x+6+largo/2,398,20,azul,null);
  c.font='700 28px "Segoe UI",sans-serif';c.fillStyle='#fff9e9';c.fillText(s,480,438)
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 const cortes=[2.44,9.78,13.3,16.78,22.58,30.72];
 [portada,locutora,hallazgo,aparece,viajeros,senal,eleccion][cortes.filter(x=>t>=x).length]();
 const borde=c.createRadialGradient(480,250,249,480,250,566);
 borde.addColorStop(0,'#110f2e00');borde.addColorStop(1,'#0a112b78');caja(0,0,960,540,0,borde);
 for(const corte of cortes){
  const q=(t-corte)/.39;
  if(Math.abs(q)<1){
   sitio(480+q*852,270,1,.17);
   caja(-127,-420,254,840,1,azul);caja(-116,-420,232,840,1,oro);
   caja(-105,-420,210,840,1,rojo);
   for(let i=-4;i<=4;i++)caja(-87,i*177-66,174,134,16,crema,azul,8);
   perro(-8,36,1.05,corte<13);fin()
  }
 }
 subtitulos();
 c.globalAlpha=Math.max(1-avance(0,.23),avance(35.54,36));
 caja(0,0,960,540,0,'#081932');fin()
}
