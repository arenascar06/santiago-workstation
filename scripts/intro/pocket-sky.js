// El cielo de bolsillo. A 960 × 540 animation for Amanda's first letter.
function drawStoryFrame(c,resources,t){
 const {sin,cos,PI}=Math, tau=PI*2, blue='#112139',gold='#ffd069',cream='#fff4ca';
 const between=x=>Math.min(1,Math.max(0,x)),soft=x=>between(x)**2*(3-2*between(x));
 const curve=(x,y,l=1,rot=0)=>{c.save();c.translate(x,y);c.scale(l,l);c.rotate(rot)};
 const back=()=>c.restore();
 function renderImage(f,b,w){if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}}
 function rect(x,y,w,h,r,f,b,l=3){c.beginPath();c.roundRect(x,y,w,h,r);renderImage(f,b,l)}
 function disk(x,y,r,f,b,l=3,height=r){c.beginPath();c.ellipse(x,y,r,height,0,0,tau);renderImage(f,b,l)}
 function line(x,y,u,v,col=blue,w=3){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);renderImage(null,col,w)}
 function shape(p,f,b,w=3){c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();renderImage(f,b,w)}
 function gradient(y,h,a,b,d){const g=c.createLinearGradient(0,y,0,h);g.addColorStop(0,a);if(d)g.addColorStop(.59,d);g.addColorStop(1,b);return g}
 function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disk(x,y,r,g)
 }
 function star(x,y,r,a=0,f=gold,b=null,w=2,n=5){
  shape(Array.from({length:n*2},(_,k)=>{
   const rad=a+k*PI/n,radio=r*(k%2?(n===4?.28:.48):1);
   return [x+sin(rad)*radio,y-cos(rad)*radio]
  }),f,b,w)
 }
 function text(s,x,y,size,col=cream,stroke=blue,w=5){
  c.font='900 '+size+'px "Segoe UI","Trebuchet MS",sans-serif';c.textAlign='center';
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.strokeText(s,x,y)}
  c.fillStyle=col;c.fillText(s,x,y)
 }
 function night(){
  rect(-40,-40,1040,620,0,gradient(-50,480,'#0c1941','#ffab68','#5254a4'));
  for(let i=0;i<90;i++){
   const x=(i*177.35)%1000, y=(i*i*13.17)%325;
   star(x,y,1.8+(i%5)*.52+1.2*sin(i+t*2),0,i%5===1?'#ffdd89':'#fff5d9',null,1,4)
  }
  halo(817,94,119,'#fffabb60');
  c.beginPath();c.arc(817,94,43,-.2,4.46);c.arc(836,74,39,4.01,1.05,true);c.closePath();renderImage('#fff8be');
  for(let j=0;j<2;j++)for(let i=-1;i<18;i++){
   const x=i*73-27*j+(t*2%35),y=325+58*j+39*sin(i*4.2+j*3);
   const f=j?'#24345a':'#45417c';
   rect(x,y,74,250,0,f);
   shape([[x-9,y+1],[x+35,y-35],[x+81,y+1]],f);
   for(let h=0;h<6;h++)rect(x+14+h%3*17,y+11+29*Math.floor(h/3),8,14,2,(i+h)%3===0?'#df8970':gold)
  }
 }
 function wheel(x,y,r){
  curve(x,y,r/100);
  for(const k of [-1,1])line(0,0,k*48,158,'#283052',16);
  disk(0,0,99,null,'#33294e',11);disk(0,0,82,null,'#ea7261',6);
  for(let i=0;i<12;i++){
   const a=i*tau/12+t*.14,u=99*sin(a),v=99*cos(a);
   line(0,0,u,v,'#ffc562',3);disk(u,v,5,'#fffbbf');
   rect(u-12,v+5,24,21,6,i%2?'#4ec4c0':'#f87965',blue,3);
   rect(u-7,v+9,14,8,3,cream)
  }
  disk(0,0,22,gold,'#c74e5b',6);star(0,0,15,t*.14,'#b94059');back()
 }
 function fair(x,y,l){
  curve(x,y,l);
  rect(-176,0,352,139,2,'#9c3549',blue,6);
  for(let i=0;i<9;i++)rect(-176+39*i,0,39,136,0,i%2?'#ffb875':'#ed655d');
  rect(-59,11,118,138,52,'#3a2856');
  halo(0,89,96,'#ffcf593f');line(0,-105,0,-177,cream,4);
  shape([[1,-175],[52,-159+sin(t*4)*4],[0,-146]],'#ff6f54',blue,3);
  for(let i=0;i<9;i++){
   const u=-193+43*i;
   shape([[0,-121],[u-1,0],[u+44,0]],i%2?'#fff1b2':'#f45255');
   rect(u,0,43,28,10,i%2?'#ffc281':'#bf3447');
   disk(u+22,11,5,'#ffffc3')
  }
  shape([[-193,0],[0,-121],[194,0]],null,'#8c3547',4);star(0,-123,19,.1,'#ffed89','#b45a39');
  back()
 }
 function garland(x,y,r,l,flags=false){
  curve(x,y,l);
  for(let i=0;i<16;i++){
   const a=i/16,b=(i+1)/16,u=r*a,v=64*sin(PI*a);
   line(u,v,r*b,64*sin(PI*b),blue,3);
   if(flags){
    shape([[u,v],[u+r/16-6,64*sin(PI*b)],[u+r/32+6*sin(t*3+i),v+30]],['#e86661','#59ceb7','#ffcc58'][i%3])
   }else{
    rect(u-4,v,8,11,2,blue);halo(u,v+14,24,'#ffd04f97');disk(u,v+14,6.2,cream)
   }
  }
  back()
 }
 function cover(){
  night();wheel(210,383,121);fair(653,417,1.05);garland(-64,359,1112,1.03);garland(-90,420,1200,.98,true);
  const v=soft(t/1.55),x=-40+830*v,y=245-180*sin(v*PI);
  if(t<1.5)for(let k=0;k<15;k++)star(x-16*k,y+2*k,12-k*.72,t*3,cream,null,1,4);
  curve(456,156+39*(1-soft((t-.14)*1.7)),.9+.1*soft(t*1.8),-.047);
  c.globalAlpha=soft((t-.1)*2.7);
  text('El cielo',0,-13,96,cream,blue,12);
  text('de bolsillo',0,97,107,'#a4553f',blue,15);
  text('de bolsillo',0,89,107,gradient(11,100,'#fff3a9','#ffad36'),blue,9);
  for(const k of [-1,1]){star(k*211,-52,24+sin(t*3)*4,k*.2,gold,blue,4);star(k*249,-39,10,0,cream,null,1,4)}
  back()
 }
 function portrait(id,x,y,l,speech=false){
  const tab=sin(t*2.84+(id==='Amanda'?0:1.4))>.99;
  const mouth=speech&&sin(t*33)+cos(t*9)*.66>-.08;
  const img=resources[id+Number(tab)+Number(mouth)];
  curve(x,y+2*cos(t*4),l,.029*sin(t*2));c.drawImage(img,-90,-100,180,200);back()
 }
 function envelope(x,y,l,angle){
  curve(x,y,l,angle);
  rect(-118,-69,236,149,10,'#42214051');
  rect(-120,-76,240,148,7,'#efd8ac','#8d452e',4);
  shape([[-118,70],[0,-18],[118,70]],'#fff0c4','#d5aa74');
  shape([[-118,-73],[0,18],[118,-73]],'#fff9df','#d5aa74');
  disk(0,13,23,'#ed7047','#b64132',4);star(0,12,15,.08,cream);
  back()
 }
 function floor(){
  rect(-60,366,1080,340,0,gradient(367,561,'#cc7d48','#854145'));
  for(let i=-5;i<6;i++)line(480+i*102,367,480+i*205,702,'#8e4843');
  for(const y of [378,410,470,557,661])line(-60,y,1020,y,'#94513a')
 }
 function santiago(x,y,l,walking){
  drawSantiago(0,t*10,walking,1);c.drawImage($('santiago'),x-l*82,y-l*194,l*164,l*204)
 }
 function threshold(){
  c.drawImage(resources.lab,0,0,960,540);
  rect(0,0,960,540,0,'#16193780');curve(0,-110);floor();
  rect(436,-110,488,479,16,'#492a35',blue,8);
  for(let i=0;i<6;i++)rect(453+75*i,-95,75,453,0,i%2?'#a35842':'#b86444','#743a35',4);
  for(const y of [38,277])for(const l of [464,861]){
   rect(l,y,32,50,4,'#91634a','#532e38',4);disk(l+16,y+25,6,gold)
  }
  rect(466,150,196,71,15,'#194757','#622f30',8);rect(473,157,182,57,11,null,'#fbc474',4);
  text('TALLER',564,200,37);disk(505,263,21,gold,'#763d39',5);disk(500,256,6,cream);
  rect(454,356,449,10,1,'#fff8b8');
  shape([[454,366],[903,366],[1178,720],[173,720]],'#ffdd7353');
  halo(658,369,199,'#fff67d64');
  const step=soft((t-4.34)/2.83),v=soft((t-5.58)/1.28);
  santiago(-88+387*step,423,1.48,step>0&&step<1);
  if(v>0){
   c.save();c.beginPath();c.rect(0,357,960,185);c.clip();c.translate(658-v*129,337+v*65);c.scale(1,.52);envelope(0,0, .36+.55*v,-.21*v);back()
  }
  for(let i=0;i<2;i++) {
   const q=(t-3.27-i*.29)*2.1;
   if(q>=0&&q<1){
    curve(838,236,1);c.globalAlpha=1-q;
    for(let j=0;j<3;j++){line(12+16*q,0,36+32*q,0,cream,6);c.rotate(-.6)}
    back()
   }
  }
  if(t>=7.96){
   const v=soft((t-7.96)*1.6);curve(779,259,v*.84);
   disk(0,0,128,'#225573',gold,6);c.beginPath();c.arc(0,0,124,0,tau);c.clip();
   portrait('Amanda',0,5,1.18,t<10.76);back()
  }
  back()
 }
 function roof(){
  night();
  shape([[-24,56],[480,-87],[988,56],[988,316],[680,313],[480,296],[201,313],[-24,320]],gradient(20,309,'#151640','#40518d'));
  for(const i of [-1,1]){
   line(480+359*i,202,480+425*i,560,'#8c4346',44);
   line(480+352*i,202,480+418*i,560,'#ed8351',18);
   line(480,-35,480+535*i,237,'#a34b53',27);
   line(480,-35,480+535*i,237,gold,9)
  }
  garland(-90,193,1140,1);garland(132,-35,745,.97,true);
  curve(0,-57);
  const focusArea=soft((t-11.29)*2);
  for(let i=0;i<9;i++){
   const v=soft((t-11.46-i*.16)*2.3),x=480+326*sin(i*.88+t*.36),y=194+sin(i*.88+t*.72)*62;
   if(!v)continue;
   shape([[480,352],[x-v*26,y-21],[x+v*26,y+21]],'#fffeb716');
   halo(x,y,72*v,'#ffde7195');
   star(x,y,(17+i%3*8)*v,t*.51+i,cream,gold)
  }
  halo(480,353,145,'#ffe690aa');rect(389,384,182,229,7,'#1c394c',blue,6);
  rect(405,352,150,58,11,'#318893',blue,6);
  rect(425,337,109,18,8,focusArea>.5?cream:'#769d93',blue,4);
  for(let i=0;i<5;i++)line(450+i*15,372,445+i*15,390,blue,5);
  rect(93,319,221,75,11,'#9e3c45',blue,6);
  text('FERIA',203,374,47,cream,'#5f2640');
  back();
  portrait('Amanda',790,288,1.45,t<14.42);
  rect(-40,416,1040,155,14,'#973454',blue,6);
  for(let i=0;i<17;i++)rect(i*60,434,60,127,0,i%2?'#d75656':'#ffb466');
  rect(-20,408,1000,23,8,gold,'#572c45',4)
 }
 function house(){
  night();
  for(const x of [-12,767])rect(x,0,205,540,2,'#b15450');
  rect(0,5,960,58,0,'#993b47');
  wheel(528,283,104);fair(586,353,.62);
  rect(198,76,565,321,10,null,'#632846',35);rect(202,77,559,328,4,null,'#f6a65c',8);
  line(482,75,482,400,'#773846',14);
  for(const k of [-1,1]){
   curve(480+k*263,0);c.scale(k,1);
   shape([[-104,0],[-86,53],[-69,156],[-3,252],[-86,441],[111,441],[108,0]],'#b13850','#662440',6);
   for(const x of [11,47,81])line(x-42,0,x,254,'#e4615a',14);
   rect(-7,231,115,25,12,gold,'#833844',4);back()
  }
  rect(0,394,960,172,0,'#903f36');rect(104,367,749,35,5,'#e19054','#743536');
  halo(425,251,399,'#ffd4774b');
  rect(22,211,336,282,43,'#2f666b',blue,6);
  rect(34,231,312,189,36,'#3c8084',blue,4);
  portrait('Carmen',210,248,1.84);portrait('Amanda',750,284,1.56,(t>14.88&&t<18.53)||(t>18.94&&t<21.05));
  rect(0,401,960,149,0,'#d17b47','#863e37',5);
  rect(0,401,960,7,2,'#f7bd66');
  const v=soft((t-17.6)*1.15);
  curve(479,313,.77,-.035);
  rect(-122,-60,244,106,10,'#ffebaf','#7d4438',4);
  for(let i=0;i<3;i++){
   const q=soft((t-16.03-i*.46)*3);
   star(i*76-76,-11,q*[22,35,22][i],i*.24,'#f9b044','#aa5231',2)
  }
  back();
  for(let i=0;i<5;i++){
   const f=between((t-17.93-i*.33)/2.21),x=484+sin(i+f*5)*145*f,y=306-f*220;
   if(f>0&&f<1){
    const r=sin(PI*f);halo(x,y,64*r,'#fff793b3');star(x,y,28*r,-t*.52,cream)
   }
  }
  if(v)halo(480,301,120*v,'#ffe78e95')
 }
 function idea(){
  c.drawImage(resources.lab,0,0,960,540);
  rect(0,0,960,540,0,'#0a1f4252');
  santiago(228,462,2.05,false);
  const v=soft((t-21.43)*1.68);
  if(!v)return;
  for(let i=0;i<2;i++)disk(365+42*i,169-30*i,(9+6*i)*v,cream,blue);
  curve(633,202,v,-.038);
  rect(-208,-153,416,306,53,cream,blue,6);
  rect(-196,-141,392,282,45,'#104a69');
  for(let i=-8;i<=8;i++)line(i*20,-130,i*20,130,'#235e77',1);
  for(let i=-5;i<=5;i++)line(-184,i*20,184,i*20,'#235e77',1);
  const q=soft((t-22.17)*2);
  curve(-65,42,v,-.14);rect(-80,-61,142,98,10,'#25878c',cream,4);
  rect(-65,-74,88,13,6,'#db7746',cream,3);
  for(let i=0;i<4;i++)line(-56+i*14,-38,-60+i*14,-8,cream,5);
  for(const x of [-53,33])line(x,38,x,54,cream,10);
  rect(62,-57,24,72,3,gold,cream,4);back();
  shape([[25,26],[155*q+25,26-136*q],[155*q+25,26+81*q]],'#fff2916b');
  for(let i=0;i<3;i++){
   const x=[121,73,136][i],y=[-55,0,34][i],r=soft((t-22.4-i*.33)*2.3);
   if(r){halo(x,y,65*r,'#ffee999e');star(x,y,(26+sin(t*4)*3)*r,i*.6,gold,cream)}
  }
  back()
 }
 function dismiss(){
  night();wheel(116,449,132);fair(853,458,.84);
  garland(-122,4,1200,1.07);garland(-44,64,1030,1.03,true);
  const a=soft((t-24.77)*1.9);
  envelope(480,231+9*cos(t*3),1.56*a,-.08+.023*sin(t*4));
  for(let k=0;k<9;k++){
   const f=k*tau/9+t*.2,x=480+256*cos(f),y=240+141*sin(f);
   star(x,y,9+5*sin(t*5+k),f,cream,null,2,4)
  }
  text('Abre la carta de Amanda',480,427,44,cream,blue,10)
 }
 function subtitle(){
  const cues=[
   [3.78,5.44,'¡Santiago! Soy Amanda.'],
   [5.44,8.21,'Te dejé una carta debajo de la puerta.'],
   [8.21,11.13,'¿Me ayudas con una sorpresa','para mi abuela Carmen?'],
   [11.24,14.73,'Esta noche van a proyectar estrellas','en el techo de la feria.'],
   [14.73,18.86,'Mi abuela Carmen no puede ir','y le prometí que las veríamos juntas.'],
   [18.86,21.26,'¿Cómo podemos hacer que brillen en su cuarto?'],
   [21.41,24.72,'¿Y si construyo un proyector pequeño','para llevarle las estrellas a Carmen?']
  ];
  const localHint=cues.find(([a,b])=>a<=t&&t<b);
  if(!localHint)return;
  const lines=localHint.slice(2),y=lines.length===1?434:400;
  c.font='700 27px "Segoe UI",sans-serif';
  const width=Math.max(...lines.map(s=>c.measureText(s).width))+64;
  rect(480-width/2,y-34,width,52+(lines.length-1)*34,14,'#08182bf5','#f4bd69',2);
  const voice=t<=21.26;
  rect(485-width/2,y-59,129,31,9,voice?'#fbb967':'#7ae2d3',blue,3);
  text(voice?'Amanda':'Santiago',550-width/2,y-36,21,blue,null);
  c.font='700 27px "Segoe UI",sans-serif';c.fillStyle='#fff9e9';
  lines.forEach((s,i)=>c.fillText(s,480,y+i*34))
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(t<3.1)cover();
 else if(t<11.15)threshold();
 else if(t<14.69)roof();
 else if(t<21.26)house();
 else if(t<24.77)idea();
 else dismiss();
 const border=c.createRadialGradient(480,242,255,480,242,582);
 border.addColorStop(0,'#110f2e00');border.addColorStop(1,'#0a112b84');
 rect(0,0,960,540,0,border);
 for(const cut of [3.1,11.15,14.69,21.26,24.77]){
  const q=(t-cut)/.42;
  if(Math.abs(q)<1){
   curve(480+q*790,270,1,.19);
   for(const [k,col] of [blue,gold,cream,'#e06955'].entries())rect(k*58-116,-470,61,940,0,col);
   star(0,0,63,q,gold,blue,5);back()
  }
 }
 subtitle();
 c.globalAlpha=Math.max(1-soft(t*2.8),soft((t-27.64)/.36));
 rect(0,0,960,540,0,'#081932');back()
}
