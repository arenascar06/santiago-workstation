// La ciudad de tinta. The square, the two neighbors in the mural and the first choice.
function drawStoryFrame(c,resources,t){
 const {sin,cos,PI}=Math,tau=PI*2;
 const blue='#1b233e',sea='#144254',cream='#fff5d8',gold='#ffc551',coral='#ff6851',mint='#82e3d0';
 const between=x=>Math.min(1,Math.max(0,x)),soft=x=>between(x)**2*(3-2*between(x));
 const step=(s,d)=>soft((t-s)/d);
 function en(x,y,esc=1,r=0){c.save();c.translate(x,y);c.scale(esc,esc);c.rotate(r)}
 const end=()=>c.restore();
 function color(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function itemBox(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);color(f,b,l)}
 function disk(x,y,r,f,b,l=3,h=r){c.beginPath();c.ellipse(x,y,r,h,0,0,tau);color(f,b,l)}
 function line(x,y,u,v,b=blue,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);color(null,b,w)}
 function stroke(d,f,b=blue,w=3){
  const p=new Path2D(d);
  if(f){c.fillStyle=f;c.fill(p)}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke(p)}
 }
 function background(a,b,y=0,down=540){
  const g=c.createLinearGradient(0,y,0,down);g.addColorStop(0,a);g.addColorStop(1,b);return g
 }
 function text(s,x,y,size,f=cream,b=blue,w=6){
  c.font='900 '+size+'px "Segoe UI",sans-serif';c.textAlign='center';
  if(b){c.strokeStyle=b;c.lineWidth=w;c.strokeText(s,x,y)}
  c.fillStyle=f;c.fillText(s,x,y)
 }
 function spark(x,y,r,f=cream){
  en(x,y,r/10);stroke('M0 -13Q0 0 10 0Q0 0 0 13Q0 0 -10 0Q0 0 0 -13',f,null);end()
 }
 function localHash(x,y,esc,dash,rot=0){
  en(x,y,esc,rot);disk(0,12,27,sea,null,0,22);
  for(let j=0;j<4;j++)disk(-30+j*20,Math.abs(j-1.5)*13-28,8,sea,null,0,11);
  if(dash){line(-24,32,29,-12,cream,10);line(-24,32,29,-12,coral,7)}
  end()
 }
 // Each dog has a distinct trot, accessory and mark on the paper.
 function dog(x,y,esc,other,runTest,rotationAngle=0,look=1){
  const a=t*(other?17.5:15)+(other?1:0),jump=runTest?Math.abs(sin(a))*6:1.2*cos(4*t);
  const hair='#352c46',ear='#a6644a';
  en(x,y,esc,rotationAngle);c.scale(look,1);
  disk(0,0,55,'#16112c4d',null,0,5);
  c.translate(0,-jump);c.rotate(.022*cos(a));
  for(const k of [-1,1])for(const j of [-1,1]){
   en(k*30,-21);c.rotate((runTest?sin(a)*.89:.06)*k*j);
   itemBox(-5,-4,10,23,5,j<0?'#69506c':hair,blue,2.6);
   itemBox(-6,14,15,7,3,hair,blue,2.6);end()
  }
  en(-41,-33,1,.47*sin(t*13));
  stroke('M0 5Q-22 2-23-17Q-19-25-17-13Q-14-5 2-1Z',hair);end();
  stroke('M-30-16Q-48-16-47-30Q-47-43-30-41L16-40L27-63L49-51L33-21Q30-14 17-16Z',hair);
  line(-38,-35,-21,-35,'#675671',3);
  en(36,-55,1,.06*sin(6*t));
  stroke('M-16 3Q-16-20 3-20Q14-20 19-9L36-6Q39 7 19 7H7L-5 16Z',hair);
  disk(36,-5,5,blue);disk(37,-7,1.8,cream);
  if(sin(t*2+(other?1:0))<.985){disk(11,-9,5,cream);disk(13,-9,2.6,blue)}
  else line(8,-9,15,-9,cream,2);
  stroke('M15 1Q19 4 24 2',null,cream,1.7);
  if(other){
   stroke('M-13 10L10 9L-1 28L-16 15L-27 19L-22 11L-29 5Z',coral);
   disk(-3,15,2,cream)
  }else{
   stroke('M-16-19Q-11-38 5-32Q13-30 15-20L28-16L25-12L-17-16Z',gold);
   line(-9,-18,12,-17,'#f78940',3)
  }
  en(-9,-10,1,-.23+sin(t*13)*.16+(runTest?.7:0));
  stroke('M-2-4Q-11 1-11 14Q-9 27 2 20Q9 14 6-3Z',ear);
  end();end();end()
 }
 function portrait(name,x,y,l,speech){
  const eyes=Number(sin(t*2.36)>.992),mouth=Number(speech&&sin(29*t)+.66*cos(9*t)>-.12);
  en(x,y+3*cos(3*t),l,.025*sin(t*2));
  c.drawImage(resources[name+eyes+mouth],-90,-100,180,200);end()
 }
 // Neighborhood painted on the wall. A scaled version appears in Gabriela's photo.
 function district(){
  itemBox(0,0,960,420,0,background('#1a5275','#63c7c1',0,290));
  disk(710,104,91,'#fae79f2c');disk(710,104,64,'#ffecac');
  for(let j=0;j<50;j++)spark(j*233%960,j*39%173,2.3+j%4+.72*sin(t*4+j));
  stroke('M0 142Q80 49 169 143Q302 26 480 178Q623 91 723 168Q843 42 960 131V337H0Z','#487e93',null);
  const heights=[136,181,103,157,110,171,128,159,119];
  for(let i=0;i<9;i++){
   const h=heights[i],y=317-h,f=['#f18858','#f5ca71','#62bcab','#d6575e','#9c87b2'][i%5];
   en(i*110-18,y);
   itemBox(0,0,112,h,0,f,blue,4);
   itemBox(14,-32,16,34,2,'#b85e45',blue,4);
   stroke('M-9 0L53-52L121 0Z','#353751',blue,4);line(-9,-1,53,-52,'#e89464',4);
   disk(55,-18,8,gold,blue,3);
   for(const u of [33,79]){
    itemBox(u-14,14,28,43,[14,14,0,0],'#ffe9ac',blue,3);
    line(u,14,u,57);line(u-14,35,u+14,35)
   }
   line(0,63,109,63,'#fff5d494',4);
   itemBox(40,h-53,32,54,[16,16,0,0],'#6c4154',blue,3);
   disk(64,h-21,3,gold);
   if(i%3===1){
    line(54,-52,54,-91,blue,4);
    en(55,-91);c.scale(.91+.09*sin(t*5),1);stroke('M0 0L36 10L0 25Z',coral);end()
   }
   end()
  }
  itemBox(0,317,960,105,0,'#423b57');
  itemBox(0,314,960,12,1,'#efc091',blue);
  for(const y of [351,383])line(0,y,960,y,'#e89658',6);
  for(const x of [51,621,911]){
   line(x,315,x,233,blue,8);disk(x,229,13,cream,blue,4);
   disk(x,229,31,'#ffe06b36')
  }
  en(482,317);
  line(-45,-70,0,-94,blue,4);line(0,-94,23,-71,blue,4);
  itemBox(-93,-75,186,82,14,'#e86949',blue,5);itemBox(-100,-80,200,13,6,blue);
  for(let i=0;i<4;i++)itemBox(-81+i*42,-59,35,36,7,'#fff0b7',blue,3);
  line(-89,-14,89,-14,cream,5);
  for(const u of [-54,54]){disk(u,7,14,'#c45049',blue,4);disk(u,7,6,gold)}
  end()
 }
 function cover(){
  en(-35-5*t,-19+t*2,1.09);district();end();
  itemBox(0,390,960,150,0,'#423b57');line(0,435,960,435,'#e89658',6);
  const q=step(.15,.74);
  en(480,159,.8+.2*q,-.047);c.globalAlpha=q;
  for(let i=0;i<9;i++)line(-288+12*sin(i*8),-96+23*i,291+16*cos(i*5),-96+23*i,blue,37);
  text('La ciudad',0,-7,84,cream,null);
  text('de tinta',0,83,95,gold,null);
  for(let j=0;j<2;j++){
   spark(231*(j?1:-1),41,19+5*cos(t*4));spark(265*(j?1:-1),14,9,mint)
  }
  end();
  dog(82+t*116,411,1.27,false,true);dog(862-t*98,417,1.28,true,true,0,-1)
 }
 function square(){
  const rain=step(5.03,.55),progressState=step(4.87,1.21);
  en(-90*progressState,-61*progressState,1+.16*progressState);
  itemBox(0,0,960,540,0,'#773846');
  for(let j=0;j<13;j++)for(let i=-1;i<10;i++)
   itemBox(109*i+55*(j%2),j*45,106,42,3,(i+j)%3?'#b2614e':'#cc7152');
  itemBox(87,27,786,346,6,'#f0bd8e',blue,5);
  en(96,33,.8);district();
  if(rain){
   c.beginPath();c.rect(0,0,960,420);c.clip();
   itemBox(0,0,960,420,0,'rgba(12,26,76,'+.51*rain+')');
   for(let i=-1;i<42;i++){
    const q=step(5.22+.18*sin(i*2.4),1.72);
    if(q>0)itemBox(i*24,-50,28,596*q,14,'#d8b993')
   }
  }
  end();
  itemBox(-20,372,1000,280,0,'#59506a',blue,5);
  for(const u of [402,461,537])line(0,u,960,u,'#35324e',4);
  if(t<5.34){
   en(136-150*step(4.84,.5),199,1.05);
   disk(0,0,122,sea,gold,6);c.beginPath();c.arc(0,0,119,0,tau);c.clip();
   portrait('Gabriela',0,-1,1.27,t<5.23);end()
  }
  if(rain){
   c.save();c.globalAlpha=rain;
   itemBox(-20,-20,1000,600,0,'#14245162');
   if(t>5.42&&t<5.8){
    const r=1-(t-5.42)/.38;
    c.globalAlpha=r;stroke('M654 0L562 82L611 79L554 147L673 60L617 67L692 0Z',cream,null);
    itemBox(0,0,960,540,0,'#ffffff30');c.globalAlpha=rain
   }
   for(let i=0;i<104;i++){
    const x=(i*137.87)%1150-75,y=(i*67.13+t*(632+i%5*42))%624-40;
    line(x,y,x-11,y+26,'#c0ecffaa',2.2)
   }
   end()
  }
  for(let j=0;j<2;j++){
   const a=step(6.41-j*.22,.91);
   const x=220+72*(t-3.1)+j*216+450*a;
   dog(x,316+j*16+113*a-91*sin(PI*a),1.19+.92*a,j,true,-sin(PI*a)*.28)
  }
  end()
 }
 function workshop(){
  c.drawImage(resources.lab,0,0,960,540);
  itemBox(0,0,960,540,0,'#10183773')
 }
 function belt(){
  workshop();
  const arrival=step(7.38,2.08);
  itemBox(-20,269,1000,280,0,'#d27743',blue,5);
  itemBox(-20,272,1000,84,0,'#efcf9a',blue,5);
  itemBox(-20,359,1000,81,0,sea,blue,5);
  for(let j=-1;j<14;j++){
   en(j*86+(t*59)%86,399,1,2*t);
   disk(0,0,32,'#6cb6af',blue,5);
   for(let k=0;k<4;k++){line(0,0,27,0,blue,5);c.rotate(PI/2)}
   disk(0,0,11,gold,blue,4);end()
  }
  for(let j=0;j<2;j++){
   const x=-385+241*j+904*arrival,y=300+j*39;
   for(let k=0;k<11;k++){
    if(30+k*75<x-115)localHash(30+k*75,y-4, .49,j,PI/2+.27*cos(k*4));
   }
   dog(x,y,1.83,j,arrival<1,0)
  }
  for(let j=0;j<3;j++){
   const q=step(9.46+j*.064,.19);
   en(757,160,q,-.54+.59*j);
   line(0,-22,0,-55,blue,15);line(0,-22,0,-55,gold,8);end()
  }
 }
 function photo(){
  workshop();
  portrait('Gabriela',173,201,1.95,t<16.4&&!(t>13.5&&t<13.85));
  itemBox(-12,369,1000,194,0,'#ac5d40',blue,6);
  itemBox(-12,369,1000,25,2,'#f0ab5f',blue,4);
  const v=step(10.59,.54),cut=step(12.13,.5);
  en(604,196+223*(1-v)+5*cos(t*3),v,-.055+.016*cos(t*2));
  const border='M-267-145H267V45L246 39L227 66L203 62L191 79L169 85L154 112L141 108L115 147H-267Z';
  const photo=new Path2D(border);
  c.save();c.translate(7,9);stroke(border,'#0a153566',null);end();
  stroke(border,cream,blue,5);
  c.save();c.clip(photo);en(-249,-122,.52);district();
  dog(220,360,1.18,false,false);dog(434,382,1.18,true,false);
  itemBox(0,0,960,420,0,'#ffc14933');end();
  itemBox(-204,-158,93,34,2,'#e4bd82c9');
  text('Gabriela',-133,131,27,'#7e3f47',null);end();
  c.save();c.globalAlpha=cut;c.setLineDash([12,10]);c.lineDashOffset=-t*35;
  stroke('M267 50V147H116',null,gold,6);end();
  if(cut)text('?',218,132,54,gold);
  end();
  if(t>13.8){
   const q=step(13.8,.53);
   dog(334,490-128*q,1.15,false,false);
   dog(617,490-128*q,1.16,true,false,0,-1)
  }
 }
 function notepad(cx,cy,l){
  en(cx,cy,l,-.024);
  itemBox(-308,-162,622,335,22,'#974546',blue,5);
  itemBox(-300,-170,604,332,18,'#e7b27d',blue,4);
  itemBox(-300,-176,600,327,16,cream,blue,4);
  for(let j=-6;j<6;j++)line(-285,24*j,282,24*j,'#acd1ceaa',1.4);
  for(let j=-11;j<=11;j++)line(24*j,-157,24*j,135,'#acd1ceaa',1.4);
  line(0,-165,0,145,'#e0bf97',5);
  for(let j=0;j<10;j++){
   const y=-141+j*30;
   for(const k of [-1,1])disk(k*15,y,6,blue);
   line(-15,y,15,y,'#d8964a',6)
  }
  end()
 }
 function cues(){
  workshop();
  const pickItem=t>28.8,ali=t<24.5;
  const x=pickItem?480:631,y=pickItem?273:196,l=pickItem?1.08:.94;
  if(ali)portrait('Alí',165,218,1.74,t<24.27&&!(t>18.47&&t<18.78||t>21.48&&t<21.82));
  if(!pickItem&&!ali){
   drawSantiago(0,t*10,false,1);
   c.drawImage($('santiago'),-2,42,331,412)
  }
  if(!pickItem){
   itemBox(-10,374,1000,180,0,'#994539',blue,5);
   itemBox(-10,371,1000,26,5,'#ed9253',blue,5)
  }
  notepad(x,y,l);
  en(x,y,l,-.024);
  for(let j=0;j<2;j++){
   const u=j?149:-149,q=pickItem?step(29+j*.38,.38):step(16.75+j*.33,.4);
   if(!q)continue;
   const dest=ali?(j?step(19.89,.21)-step(21.54,.34):step(18.64,.22)-step(19.67,.32)):0;
   const k=1+.21*dest;
   disk(u,-20,(64+7*dest)*q,dest>.05?'#ffe395':'#a4e2d7',sea,3);
   localHash(u,-19,1.34*k*q,j);
   const dogs=pickItem?0:step(21.74+j*.31,.43);
   if(dogs)dog(u,133,1.19*dogs,j,false,.015,j?-1:1);
   if(pickItem)text(j?'La huella con raya':'La huella redonda',u,84,27,sea,null)
  }
  if(!pickItem&&!ali){
   const q=step(24.61,.57),pos=step(25.81,1.56);
   en(-149+298*pos,-20-45*sin(PI*pos),q);
   line(-50,50,-121,121,blue,31);line(-50,50,-121,121,gold,19);
   disk(0,0,83,'#b2ecff39',blue,18);disk(0,0,83,null,gold,9);
   stroke('M-60-12Q-56-43-24-56',null,'#fff',9);end()
  }
  end();
  if(pickItem){
   text('¿Qué huella seguimos primero?',480,58,46,cream,blue,11);
   for(let j=0;j<2;j++){
    const q=step(28.87+j*.15,.61);
    dog(j?835:129,513,1.54*q,j,false,.01,j?-1:1)
   }
  }
 }
 function subtitles(){
  const cues=[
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
  const localHint=cues.find(([a,b])=>a<=t&&t<b);
  if(!localHint)return;
  const name=t<16.6?'Gabriela':t<24.4?'Alí':'Santiago';
  const lines=localHint.slice(2),y=lines.length===1?434:400;
  c.font='700 27px "Segoe UI",sans-serif';
  const width=Math.max(...lines.map(s=>c.measureText(s).width))+64;
  itemBox(480-width/2,y-34,width,52+(lines.length-1)*34,14,'#08182bf5','#f4bd69',2);
  itemBox(485-width/2,y-59,129,31,9,name==='Santiago'?mint:gold,blue,3);
  text(name,550-width/2,y-36,21,blue,null);
  c.font='700 27px "Segoe UI",sans-serif';c.fillStyle='#fff9e9';
  lines.forEach((s,i)=>c.fillText(s,480,y+i*34))
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(t<2.95)cover();
 else if(t<7.38)square();
 else if(t<10.58)belt();
 else if(t<16.63)photo();
 else cues();
 const border=c.createRadialGradient(480,242,255,480,242,582);
 border.addColorStop(0,'#110f2e00');border.addColorStop(1,'#0a112b88');
 itemBox(0,0,960,540,0,border);
 // Brush strokes mark transitions like turning a page in the album.
 for(const cut of [2.95,7.38,10.58,16.63,24.5,28.8]){
  const q=(t-cut)/.31;
  if(Math.abs(q)>=1)continue;
  en(480+q*861,270,1,.19);
  for(const [k,col] of [sea,mint,cream,gold,coral].entries()){
   line(k*52-104,-432,k*52-104,432,col,56);
   disk(k*52-128,151,9,col);
   disk(k*52-142,-90,4,col)
  }
  localHash(0,0,1.07,false,-.54);
  end()
 }
 subtitles();
 c.globalAlpha=Math.max(1-step(0,.3),step(31.62,.38));
 itemBox(0,0,960,540,0,'#081932');end()
}
