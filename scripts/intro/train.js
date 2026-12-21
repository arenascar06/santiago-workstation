// El tren de papel · 960 × 540. Dialogue from chapter TR01.
function drawStoryFrame(c,resources,t){
 const {sin,cos,PI}=Math,tau=PI*2,blue='#13243c',gold='#ffc559',cream='#fff3cb',red='#e45d45',green='#298f91';
 const one=x=>Math.min(1,Math.max(0,x)),soft=x=>one(x)**2*(3-2*one(x)),progressState=(a,b)=>soft((t-a)/(b-a));
 function site(x,y,l=1,a=0){c.save();c.translate(x,y);c.scale(l,l);c.rotate(a)}
 const end=()=>c.restore();
 function ink(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function itemBox(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);ink(f,b,l)}
 function oval(x,y,r,f,b,w=3,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);ink(f,b,w)}
 function line(x,y,u,v,f=blue,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);ink(null,f,w)}
 function shape(p,f,b,w=3){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();ink(f,b,w)}
 function background(y0,y1,a,b,d){const g=c.createLinearGradient(0,y0,0,y1);g.addColorStop(0,a);g.addColorStop(1,b);if(d)g.addColorStop(.66,d);return g}
 function light(x,y,r,f){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,f);g.addColorStop(1,f.slice(0,7)+'00');oval(x,y,r,g)
 }
 function brightness(x,y,r,a=0,col=cream){
  shape(Array.from({length:8},(_,i)=>{const q=a+i*PI/4,k=i%2?r*.29:r;return[x+k*cos(q),y+k*sin(q)]}),col)
 }
 function text(s,x,y,z,f=cream,b=blue,w=4){
  c.font='900 '+z+'px "Segoe UI",sans-serif';c.textAlign='center';
  if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(s,x,y)}
  c.fillStyle=f;c.fillText(s,x,y)
 }
 function city(inMotion=0){
  itemBox(0,0,960,540,0,background(0,455,'#142a54','#ffac68','#5555a1'));
  for(let i=0;i<90;i++)brightness((137*i+85)%971,((i+13)*61)%314,2.6+sin(i+t*2.8)*1.9);
  light(804,103,160,'#ffe3aab7');oval(804,103,65,'#ffdf92');oval(814,95,54,'#ffedb0');
  for(let j=0;j<2;j++)for(let i=0;i<15;i++){
   const x=((i*92+1380-inMotion*(j+1)*20)%1380)-110,y=285+j*89+65*sin(7*i+j*4);
   itemBox(x,y,95,330,0,j?'#283458':'#444476');
   shape([[x-6,y],[x+47,y-46],[x+101,y]],j?'#192e4e':'#3b3b6b');
   for(let k=0;k<6;k++)itemBox(x+13+k%3*24,y+16+Math.floor(k/3)*34,15,22,7,(k+i)%3===0?'#ca7360':'#ffc86a');
   if((i+j)%3===2){
    line(x+47,y-42,x+47,y-82,'#162941',4);
    shape([[x+48,y-82],[x+76,y-73+3*sin(t*4+i)],[x+48,y-64]],red)
   }
  }
 }
 function wheel(x,r,vel){
  site(x,-r,1,vel);oval(0,0,r,blue);oval(0,0,r*.77,'#bb453d',gold,4);
  for(let i=0;i<3;i++){line(-r*.72,0,r*.72,0,gold,4);c.rotate(PI/3)}
  oval(0,0,r*.26,cream,blue);end()
 }
 function dog(x,y,l,cap,rotationAngle=1,jump=0){
  site(x,y,l,jump*.15);c.scale(rotationAngle,1);
  const hair=cap?'#3c3044':'#64404b';
  site(-44,-38,1,.44*sin(t*13));
  line(0,0,-17,-16,hair,9);line(-17,-16,-16,-26,hair,8);end();
  for(const dir of [-1,1]){
   for(const legPart of [-1,1])line(dir*31+legPart*6,-23,dir*(31+jump*9)+legPart*8,-6,legPart<0?blue:hair,12)
  }
  itemBox(-53,-48,98,33,17,hair,blue);
  site(32,-43+2*sin(t*6),1,.07*sin(t*5));
  oval(6,-15,24,hair,blue);
  itemBox(12,-20,36,19,10,hair,blue);oval(45,-18,6,blue);
  oval(15,-22,5,cream);oval(17,-22,3,blue);oval(-12,-13,11,'#92594a',blue,3,21);
  if(cap){
   oval(8,-36,21,gold,blue,3,12);itemBox(-12,-37,52,7,4,gold,blue,2);oval(7,-49,3,red)
  }else shape([[-11,0],[18,5],[-7,25],[-13,11]],red,blue,2);
  end();end()
 }
 // The same locomotive as in the story, made of folded cardstock with rivets.
 function train(x,y,l,vel,travelers=true){
  site(x,y,l);
  itemBox(-46,-57,108,14,6,blue);
  c.translate(0,Math.sin(vel*1.7)*1.6);
  itemBox(-264,-162,225,113,7,'#ac4147',blue,6);
  itemBox(-276,-174,249,22,6,'#265266',blue,5);
  for(let i=0;i<2;i++){
   const u=-250+i*101;itemBox(u,-150,95,71,9,background(-151,-76,'#ffb348','#fff2ad'),blue,4);
   if(travelers)dog(u+42,-79,.71,i===0)
  }
  shape([[-258,-74],[-49,-74],[-49,-53]],'#df6549');
  itemBox(-9,-222,184,178,6,red,blue,5);
  shape([[-9,-42],[175,-213],[175,-42]],'#b34139');
  shape([[-25,-220],[-25,-242],[72,-264],[189,-241],[189,-220]],'#1b6474',blue,6);
  itemBox(12,-204,132,88,10,'#ffdc8e',blue,5);
  shape([[17,-126],[17,-198],[103,-198]],'#fff2c580');
  for(let j=0;j<3;j++)line(34+j*14,-142,59+j*14,-175,'#fff4c6',6);
  itemBox(204,-151,48,60,2,'#266079',blue,5);
  shape([[207,-140],[188,-161],[188,-180],[268,-180],[268,-161],[250,-140]],'#255469',blue,5);
  line(192,-173,264,-173,gold,7);
  itemBox(139,-140,204,104,17,background(-140,-36,'#419f9c','#16516a'),blue,6);
  for(const i of [165,291])itemBox(i,-146,15,109,5,gold,blue,4);
  for(let i=0;i<5;i++)oval(197+19*i,-115,3,'#7adacd');
  shape([[320,-77],[379,-29],[315,-29]],gold,blue,5);
  itemBox(-270,-59,614,17,5,'#ef8f4f',blue,4);
  shape([[344,-130],[693,-230],[693,-16],[344,-98]],'#ffde6f32');
  oval(340,-112,17,cream,blue,4);light(344,-112,79,'#fff89a9a');
  for(const u of [-215,-90,56,184,284])wheel(u,u===56?52:33,vel);
  line(56+15*cos(vel),-52+15*sin(vel),284+14*cos(vel),-33+14*sin(vel),cream,6);
  for(let i=0;i<9;i++){
   const q=(t*.75+i/9)%1;c.globalAlpha=(1-q)*.78;
   oval(228-201*q*q,-191-170*q,10+q*42,cream)
  }
  end()
 }
 function cover(){
  city(t*2);
  itemBox(0,459,960,81,0,'#17243c');
  for(let i=0;i<25;i++)itemBox(i*44-(t*164)%44,469,29,17,3,'#a4594c');
  line(0,458,960,458,gold,7);line(0,485,960,485,'#cf784d',6);
  train(-52+292*t,456,.81,t*8);
  const q=progressState(.04,.5);
  site(467,136+34*(1-q),.85+.15*q,-.043);c.globalAlpha=q;
  text('El tren',0,-3,103,cream,blue,14);
  text('de papel',0,100,116,'#b8513d',blue,17);
  text('de papel',0,91,116,background(-12,99,'#fff6b1','#ffb443'),blue,9);
  for(const s of [-1,1]){
   brightness(212*s,-47,32+sin(t*6)*6,t*.4,gold);brightness(249*s,-25,13);
   line(262*s,43,328*s,43,gold,7);line(269*s,61,309*s,61,cream,5)
  }
  end()
 }
 function portraitFace(id,x,y,l){
  const eyes=Number(sin(t*2.28+l)>.99);
  const speech=[[2.55,3.47],[3.55,4.21],[4.72,6.96],[7.32,7.73],[7.98,9.58],[9.94,11.88],[12.14,13.11],[13.57,15.35],[15.86,17.04],[17.38,19.95],[20.23,20.81],[21.08,22.24],[22.95,23.49],[23.74,25.2],[25.65,28.04],[28.43,30.41]].some(([u,v])=>u<=t&&t<v);
  const mouth=Number(speech&&sin(32*t)+.54*sin(19*t)>-.15);
  site(x,y+3*cos(t*4),l,.024*sin(3*t));
  c.drawImage(resources[id+eyes+mouth],-90,-100,180,200);end()
 }
 function studio(left=0){
  city();
  for(const x of [-30,222,737,887]){
   itemBox(x,-8,23,412,0,'#513043',blue,5);line(x+16,0,x+16,334,'#955050',4)
  }
  itemBox(0,0,960,305,0,'#15153547');
  for(let i=0;i<7;i++){
   const x=407+i*85;itemBox(x,-8,85,382,2,'#612f40',blue,4);
   for(let j=0;j<5;j++)itemBox(x+9,-32+j*82,67,72,9,'#95414a','#452539',3)
  }
  site(0,25,left||1);c.translate(0,-25);
  itemBox(43,43,193,73,17,'#692e37',blue,7);
  itemBox(55,54,168,49,11,'#cc3942','#ffb068',3);
  light(140,77,145,'#ff902854');text('AL AIRE',139,91,32,cream,'#9f2532');end();
  itemBox(691,35,233,97,13,'#244c59',blue,6);
  for(let i=0;i<16;i++){
   const h=7+55*(.5+.5*sin(i*2+t*13)*sin(i*4+t*7));itemBox(708+i*13,116-h,8,h,3,i>13?red:i>10?gold:'#7ce2b4')
  }
  itemBox(0,319,960,232,0,background(319,510,'#dfa265','#934b41'),blue,6);
  for(let i=0;i<6;i++)line(0,341+45*i,960,341+45*i,'#a8594448',3)
 }
 function microphone(x,y,l){
  site(x,y,l);
  oval(0,0,55,'#225063',blue,5,10);line(0,-78,0,-11,blue,17);line(-2,-78,-2,-11,'#98d4c2',5);
  itemBox(-48,-140,96,80,33,'#356c77',blue,4);
  itemBox(-37,-193,74,120,34,background(-190,-73,'#ffeca9','#c8874f'),blue,5);
  for(let j=0;j<6;j++)line(-22,-165+13*j,22,-165+13*j,'#25475a',6);
  oval(0,-67,6,gold,blue,2);end()
 }
 function sheet(x,y,l,a,written=false){
  site(x,y,l,a);
  itemBox(-104,-122,217,257,4,'#3a152846');
  shape([[-108,-129],[66,-129],[108,-87],[108,129],[-108,129]],'#fff4cc','#613948',4);
  shape([[66,-129],[66,-87],[108,-87]],'#efa256','#613948',4);
  if(written)for(let i=0;i<7;i++)line(-77,-81+i*24,40+37*sin(i*7),-81+i*24,'#a2644b',6);
  end()
 }
 function benchView(){
  itemBox(-10,330,990,36,3,'#994037',blue,5);line(0,336,960,336,'#ffbf69',6);
  for(let i=0;i<19;i++)oval(i*53,351,4,gold)
 }
 function voiceActress(){
  studio(.9);portraitFace('Vanessa',337,172,1.76);benchView();microphone(174,337,.87);
  const k=progressState(7.32,8.4);
  itemBox(484,312,426,44,9,'#be5642',blue,6);
  sheet(591,246,.79,-.1,true);sheet(769,246,.79,.1,true);
  if(k>0){
   sheet(769-206*k,246-92*sin(PI*k)-21*k,.79,.08-k*.3,true);
   const m=progressState(8.22,8.57);
   site(773,239,m,.06*sin(t*6));
   oval(0,0,71,'#66273e',gold,5);text('?',0,42,119,cream,null);end()
  }
  if(t>4.65&&t<7.34){
   site(699,186,Math.sin(PI*one((t-4.65)/2.69))**.42,-.084);
   itemBox(-174,-125,348,245,24,cream,blue,5);
   itemBox(-163,-114,326,223,16,'#23607a');train(-27,92,.46,t*5);end()
  }
 }
 function finding(){
  studio(.83);portraitFace('Germán',327,171,1.78);benchView();microphone(151,335,.69);
  const k=progressState(9.74,11.04),highlight=sin(PI*progressState(12.07,12.69));
  sheet(581+93*k,512-325*k-7*highlight,1.12+.12*highlight,k*.075+.025*sin(4*t));
  for(let j=0;j<5;j++){
   const s=j<3?1:-1,r=progressState(12.03+j*.048,12.46+j*.048);
   if(r)brightness(677+s*(157+6*cos(t*5)),90+95*(j%3),r*(18+5*sin(t*6)),0,gold)
  }
 }
 function workshop(){
  c.drawImage(resources.lab,0,0,960,540);
  itemBox(0,0,960,540,0,'#07162b90');
  itemBox(0,271,960,269,0,background(270,513,'#efa65c','#8c4d49'),blue,4);
  for(let i=0;i<5;i++)line(0,296+i*56,960,296+i*56,'#72364a4a',3)
 }
 function radio(x,y,l){
  site(x,y,l);
  line(117,-63,188,-195,blue,10);line(117,-63,188,-195,'#9ad3cb',5);oval(188,-195,7,gold,blue,3);
  itemBox(-133,-124,266,67,18,null,blue,18);
  itemBox(-133,-124,266,67,18,null,'#c07649',8);
  itemBox(-185,-94,370,205,33,'#993f3a',blue,7);
  itemBox(-185,-108,370,205,33,red,blue,7);
  itemBox(-165,-88,330,165,20,'#ffbb54',blue,4);
  oval(-79,-7,69,'#245262',blue,6);oval(-79,-7,55,'#102b42','#58b2aa',5);
  for(let j=0;j<9;j++){
   const w=45-1.3*(j-4)**2;line(-79-w,-47+j*10,-79+w,-47+j*10,'#436682',4)
  }
  itemBox(4,-65,141,55,4,cream,blue,4);
  for(let j=0;j<20;j++)line(11+j*6.6,-62,11+j*6.6,-(j%3?51:45),blue,2);
  line(28+90*progressState(13.13,14.33),-61,28+90*progressState(13.13,14.33),-14,red,5);
  for(const u of [39,108]){
   oval(u,33,26,blue);oval(u,33,18,green);line(u,33,u+9,18,cream,5)
  }
  end()
 }
 function appears(){
  workshop();radio(270,204,1.06);
  const k=progressState(13.62,16.77),a=progressState(13.49,14.4);
  light(187,198,172*a+.01,'#fff281ef');
  for(let i=0;i<14;i++){
   const h=(t+i/14)%1;const x=187+146*h*cos(i*7),y=198+146*h*sin(i*7);
   brightness(x,y,16*a*sin(h*PI),h*3)
  }
  if(k)train(187+526*k,198+139*k-.5*sin(k*PI)*84,.85*k,t*10)
 }
 function bundle(x,y,l,a=0){
  site(x,y,l,a);
  itemBox(-53,-89,106,89,5,'#d07941','#482238',4);
  shape([[-51,-84],[51,-84],[51,-43]],'#f59e50');
  itemBox(-58,-95,116,24,4,'#fcb860','#482238',4);
  line(0,-91,0,-3,cream,10);line(-50,-40,50,-40,cream,7);
  for(const s of [-1,1]){
   site(16*s,-105,1,-s*.47);oval(0,0,19,red,'#482238',3,10);end()
  }
  oval(0,-96,8,red,'#482238');site(25,-40,1,.23);itemBox(-14,-20,28,40,2,cream,'#482238');text('?',0,10,29,blue,null);end();end()
 }
 function travelers(){
  workshop();portraitFace('Carlos',176,155,1.39);
  itemBox(-24,272,322,71,11,'#255464',blue,5);
  for(let i=0;i<3;i++){oval(37+i*68,307,23,'#1e374b',gold,4);line(37+i*68,307,37+i*68+sin(i*4)*17,307-cos(i*4)*17,cream,5)}
  for(let i=0;i<3;i++)oval(248,290+17*i,6,i<(t*8%4)?'#83f6c2':blue);
  train(640,271,.88,0,t<17.13);
  if(t<17.13)return;
  const r=[19.74,20.94,22.33].reduce((v,s)=>v+sin(PI*progressState(s,s+.5)),0),u=progressState(17.98,19.18);
  const x=545+76*u,y=227+124*u-112*sin(PI*u)-r*7;
  for(let j=0;j<2;j++){
   const s=1-2*j,q=progressState(17.13+j*.45,18.11+j*.45);
   const px=(523-j*89)*(1-q)+(617+s*167)*q,py=202+149*q-116*sin(q*PI);
   oval(px,351,85*q,'#46223661',null,0,9*q);
   dog(px,py,.65+.61*q,j===1,-s,s*sin(q*PI))
  }
  if(u){
   oval(x,353,75*u,'#46223661',null,0,9*u);
   bundle(x+r*6*sin(44*t),y,u*(1+.035*r),r*.1*sin(t*22)-sin(PI*u)*.45);
   if(r)for(const s of [-1,1]){
    line(x+s*73,y-97,x+s*(78+26*r),y-106,cream,6);line(x+s*63,y-117,x+s*(68+12*r),y-133,cream,6)
   }
  }
 }
 function santiago(x,y,l){
  drawSantiago(0,0,false,1);c.drawImage($('santiago'),x-l*82,y-l*194,l*164,l*204)
 }
 function signal(){
  workshop();santiago(132,367,1.70+.012*sin(t*5));radio(359,218,.58);bundle(294,361,.74,.02*sin(6*t));
  site(480,0);
  c.beginPath();c.rect(0,0,490,550);c.clip();
  site(-9,0);studio(.72);portraitFace('Vanessa',271,170,1.7);benchView();microphone(111,336,.79);end();
  end();
  line(487,0,487,546,blue,12);line(487,0,487,546,gold,5);
  for(let k=0;k<3;k++){
   const q=(t*1.04+k/3)%1;
   site(299,215,1);c.globalAlpha=1-q;
   c.beginPath();c.arc(0,0,28+q*70,2.6,3.84);ink(null,gold,5);end()
  }
  for(let j=0;j<6;j++){
   const q=one((t-25.36-j*.6)/2.02),x=213+338*q,y=180-sin(q*PI)*105+j%2*15;
   if(q>0&&q<1){
    site(x,y,sin(q*PI)**.57,-.12*cos(t*5));
    light(0,0,75,'#ffcb5699');
    if(j%2===0){
     oval(-7,12,12,gold,blue,3,9);line(4,10,4,-28,blue,10);line(4,10,4,-28,gold,5);
     shape([[4,-29],[28,-17],[27,-4],[4,-15]],gold,blue,3)
    }else{
     itemBox(-39,-20,78,43,18,cream,blue,3);shape([[-17,18],[-20,35],[2,19]],cream);
     for(const i of [-1,0,1])oval(i*16,0,5,blue)
    }
    end()
   }
  }
 }
 function choice(){
  city(t*.15);itemBox(0,0,960,540,0,'#10163450');
  santiago(124,453,1.75+.015*sin(t*4));
  for(let j=0;j<2;j++){
   const s=progressState(30.74+j*.2,31.36+j*.2),startPoint=j?34.11:32.38;
   if(!s)continue;
   const q=sin(PI*progressState(startPoint,startPoint+.28))+sin(PI*progressState(startPoint+.31,startPoint+.59));
   site(399+343*j,265+18*(1-s),s*(1+.045*q),.029*(j?1:-1));
   itemBox(-156,-125,312,264,22,'#823c3c',blue,6);
   itemBox(-156,-135,312,264,22,cream,blue,5);
   itemBox(-143,-122,286,190,14,j?'#256772':'#b95242',blue,4);
   if(j){
    sheet(0,-20,.54,-.26+.31*q,true);sheet(12,-24-8*q,.58,.27-.47*q)
   }else{
    itemBox(-57,-102,114,168,1,'#8c3d36',blue,4);itemBox(-47,-91,94,151,2,'#e99a55',blue,4);
    itemBox(-37,-80,74,50,3,'#cd693f','#93402f');itemBox(-37,-1,74,50,3,'#cd693f','#93402f');
    oval(30,-15,8,gold,blue,4)
   }
   for(const a of [-1,1])for(let i=-1;i<=1;i++){
    if(q)line(88*a,-29+i*18,(101+q*23)*a,-29+i*38,cream,6)
   }
   text(j?'Una hoja de papel':'Dos golpes en la puerta',0,105,j?26:23,blue,null);
   end()
  }
  const v=progressState(30.71,31.05);
  site(480,67,v);
  text('¡Voy a inventar el final del cuento de mamá!',0,13,39,cream,blue,10);
  end();
  if(t>=31.42){
   c.globalAlpha=progressState(31.42,31.77);
   text('Elige el primer sonido del programa',524,475,39,gold,blue,8);c.globalAlpha=1
  }
 }
 function subtitles(){
  const cues=[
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
  const localHint=cues.find(([a,b])=>a<=t&&t<b);
  if(!localHint)return;
  const [,,name,s]=localHint;
  c.font='700 28px "Segoe UI",sans-serif';
  const w=Math.max(200,c.measureText(s).width+65),x=480-w/2;
  itemBox(x,401,w,57,14,'#08182bf5','#f4bd69',2);
  const esMother=name==='Vanessa',spanLength=esMother?307:129;
  itemBox(x+6,375,spanLength,32,9,esMother?'#ffb175':name==='Germán'?gold:'#7ae2d3',blue,3);
  text(esMother?'Vanessa · Mamá de Santiago':name,x+6+spanLength/2,398,20,blue,null);
  c.font='700 28px "Segoe UI",sans-serif';c.fillStyle='#fff9e9';c.fillText(s,480,438)
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 const cuts=[2.44,9.78,13.3,16.78,22.58,30.72];
 [cover,voiceActress,finding,appears,travelers,signal,choice][cuts.filter(x=>t>=x).length]();
 const border=c.createRadialGradient(480,250,249,480,250,566);
 border.addColorStop(0,'#110f2e00');border.addColorStop(1,'#0a112b78');itemBox(0,0,960,540,0,border);
 for(const cut of cuts){
  const q=(t-cut)/.39;
  if(Math.abs(q)<1){
   site(480+q*852,270,1,.17);
   itemBox(-127,-420,254,840,1,blue);itemBox(-116,-420,232,840,1,gold);
   itemBox(-105,-420,210,840,1,red);
   for(let i=-4;i<=4;i++)itemBox(-87,i*177-66,174,134,16,cream,blue,8);
   dog(-8,36,1.05,cut<13);end()
  }
 }
 subtitles();
 c.globalAlpha=Math.max(1-progressState(0,.23),progressState(35.54,36));
 itemBox(0,0,960,540,0,'#081932');end()
}
