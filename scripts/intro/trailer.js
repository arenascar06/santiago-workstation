// Composición de la apertura. El juego solo reproduce el archivo MP4 terminado.
function escenaIntro(c,imagenes,segundo){
 const {PI,sin,cos}=Math,ancho=1366,alto=768,azul='#102b42',oro='#ffcc62',marfil='#fff3cf',borde='#102435';
 const limitar=v=>Math.max(0,Math.min(1,v)),suave=x=>limitar(x)**2*(3-2*limitar(x));
 const grupo=(x,y,tamano,giro,dibujar)=>{
  c.save();c.translate(x,y);c.scale(tamano,tamano);c.rotate(giro);dibujar();c.restore()
 };
 const color=(f,b=borde,w=4)=>{
  if(f){c.fillStyle=f;c.fill()}
  if(b){c.strokeStyle=b;c.lineWidth=w;c.stroke()}
 };
 function camino(d,f,b,w){c.beginPath();d.forEach(([x,y],k)=>k?c.lineTo(x,y):c.moveTo(x,y));color(f,b,w)}
 function rect(x,y,w,h,r,f,b=null,l=4){c.beginPath();c.roundRect(x,y,w,h,r);color(f,b,l)}
 function disco(x,y,r,f,b=null,l=3){c.beginPath();c.arc(x,y,r,0,2*PI);color(f,b,l)}
 function luz(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');disco(x,y,r,g)
 }
 function estrella(x,y,r,angulo,col=oro){
  grupo(x,y,r,angulo,()=>{
   const p=Array.from({length:11},(_,i)=>{const a=i*PI/5,L=i%2?.47:1;return [L*sin(a),-L*cos(a)]});
   camino(p,col,'#fff3bc',.055)
  })
 }
 function letras(texto,x,y,tamano,f=marfil,b=azul,anchoBorde=9){
  c.save();c.font='900 '+tamano+'px "Segoe UI Black", "Arial Black", sans-serif';
  c.textAlign='center';c.lineWidth=anchoBorde;c.strokeStyle=b;
  if(b)c.strokeText(texto,x,y);
  c.fillStyle=f;c.fillText(texto,x,y);c.restore()
 }
 function cielo(t){
  const grad=c.createLinearGradient(0,0,0,768);grad.addColorStop(0,'#0d1c43');grad.addColorStop(.5,'#364d83');grad.addColorStop(1,'#ec9361');
  rect(0,0,1366,768,0,grad);
  for(let i=0;i<120;i++){
   const x=(i*279.4+t*35)%1390,y=(i**2*3.83)%650;
   disco(x,y,1.7+1.3*sin(i+t*9),'#ffefbb')
  }
 }
 function fondo(t){
  const w=imagenes.lab.width,h=imagenes.lab.height;
  c.drawImage(imagenes.lab,0,0,w,h,-70-44*t,-45-25*t,1506+88*t,858+50*t)
 }
 function santiago(x,y,tamano,t){
  dibujarSantiago(0,t*17,!!t,1);
  c.drawImage(document.getElementById('santiago'),x-82*tamano,y-194*tamano,164*tamano,204*tamano)
 }
 function casas(t,gris){
  for(let i=-1;i<12;i++){
   const x=i*143-t*102,h=167+i*i*23%176,y=572-h;
   const f=gris?'#e6d9bc':['#ed8259','#43b6a2','#f6bd53','#88afdb','#d65663'][(i+5)%5];
   rect(x,y,144,h+170,3,f,azul);
   camino([[x-8,y],[x+69,y-58],[x+152,y],[x-8,y]],gris?'#b6ada2':'#305174',azul,5);
   for(let k=0;k<2;k++)for(let j=0;j<2;j++){
    const a=x+18+k*61,b=y+21+j*83;
    rect(a,b,45,63,[20,20,0,0],gris?'#f3e5c8':'#ffeba4',azul,3);
    camino([[a+22,b],[a+22,b+62],[a+22,b+23],[a,b+23],[a+45,b+23]],null,azul,2.5)
   }
   rect(x+42,y+h-4,60,113,[26,26,0,0],gris?'#b6ada2':'#704550',azul,5);
   disco(x+89,y+h+54,5,oro)
  }
 }
 function papel(t){
  cielo(t);disco(1080-t*25,234,96,'#ffdd8e');casas(t,false);
  rect(0,605,1366,210,0,'#15334a');
  for(let i=0;i<18;i++)rect(i*90-t*900%90-75,636,54,64,5,'#8a4b35',borde);
  rect(0,632,1366,16,0,'#ffd88b',azul);rect(0,683,1366,11,0,'#88bcbe');
  const pos=-770+2110*t;
  for(let i=0;i<17;i++){
   const u=(t*2+i*.13)%1;
   disco(pos+758-u*415,314-u*217,18+61*u,'rgba(255,244,209,'+(.75*(1-u))+')')
  }
  grupo(pos,545+sin(t*36)*3,1,0,()=>{
   camino([[836,-33],[1610,-223],[1610,76],[830,26]],'#fff39c52',null);
   for(let z=-3;z<=0;z++){
    const a=z*319;
    rect(a,-107,300,130,9,z%2?'#f7d693':'#e9a456',borde,7);
    camino([[a,-107],[a+150,-10],[a+300,-107]],marfil,azul,5);
    disco(a+150,-12,24,'#c84246',azul);estrella(a+150,-12,15,t);
    rect(a+296,-17,27,25,2,oro,azul)
   }
   rect(524,-131,302,146,57,'#1e838b',borde,8);
   rect(719,-212,66,122,12,'#e75038',borde,7);rect(702,-234,103,39,9,oro,borde,6);
   rect(313,-243,246,269,17,'#da513c',borde,8);rect(290,-255,292,36,12,oro,borde,7);
   rect(344,-193,171,131,21,azul,borde,7);
   grupo(414,-76,.69,0,()=>{santiago(0,65,1.19,0)});
   rect(320,-69,242,77,12,'#e6583d',borde,6);
   disco(812,-71,42,oro,borde,7);disco(812,-71,26,marfil);
   rect(308,-7,574,43,8,'#ee9340',borde,7);
   for(const x of [-898,-709,-592,-397,-261,-70,58,239,392,555,702,822]){
    const r=x>315&&x<620?60:46;
    grupo(x,90-r,1,t*24,()=>{
     disco(0,0,r,borde);disco(0,0,r-9,'#b74838',oro);
     for(let i=0;i<6;i++){c.rotate(PI/3);rect(-3,0,6,r-12,2,oro)}
     disco(0,0,12,'#92dad6',borde)
    })
   }
  });
  for(let i=0;i<8;i++){
   const a=(i*211+t*490)%1580-100,b=146+(i*101)%304;
   grupo(a,b+36*sin(i+t*8),.8+.35*sin(i),-.38+.4*sin(t*5+i),()=>{
    rect(-42,-24,84,48,3,marfil,borde,3);camino([[-42,-24],[0,6],[42,-24]],null,'#9b5539',3)
   })
  }
 }
 function tinta(t){
  const x=-140+1690*suave(t);
  rect(0,0,1366,768,0,'#f2dfba');
  casas(t,true);c.save();c.beginPath();
  for(let i=0;i<10;i++){c.moveTo(x-55,90*i);c.arc(x-55+42*sin(i*54+t*6),90*i,92,0,2*PI)}
  c.rect(-500,0,x+417,768);c.clip();
  rect(0,0,1366,768,0,'#69cbcf');disco(1140,191,104,'#ffdf72');casas(t,false);
  c.restore();rect(0,674,1366,94,0,'#133d50');
  for(let i=0;i<18;i++){
   const k=i%4;
   disco(x-23+(i*29%151),i*41+20*sin(i+t*6),7+(i*325%18),['#245275','#ffcd59','#dc574c','#4ca29e'][k])
  }
  const y=364+192*sin(t*8);
  grupo(x,y,1,.52,()=>{
   rect(-30,-520,60,456,27,'#c8533c',borde,6);rect(-38,-137,76,102,6,'#ffce71',borde,5);
   camino([[-36,-34],[36,-34],[41,23],[-43,23],[-36,-34]],azul,borde);
   camino([[-41,0],[2,12],[40,-2],[41,23],[-43,23]],'#53c5c8',null)
  });
 }
 function bolsillo(t){
  cielo(t);
  const ruta=[[253,259],[418,359],[550,281],[685,408],[863,315],[1015,195],[1148,334]];
  for(let i=0;i<ruta.length;i++){
   const [x,y]=ruta[i],esc=suave(t*12-i);
   if(i){const [a,b]=ruta[i-1];camino([[a,b],[a+(x-a)*esc,b+(y-b)*esc]],null,'#ffdf91',4)}
   luz(x,y,105*esc,'#ffb53b9c');estrella(x,y,esc*(29+sin(i+t*7)*7),t+i)
  }
  for(let i=0;i<18;i++){
   const x=i*85-42,y=663-102*(.5+.5*sin(i*5));
   rect(x,y,91,235,0,'#132740');camino([[x-8,y],[x+42,y-48],[x+98,y]],'#132740',null);
   for(let j=0;j<4;j++)rect(x+14+j%2*40,y+16+Math.floor(j/2)*45,19,27,3,(i+j)%3?'#23465d':'#ffce71')
  }
  grupo(370,663,1,0,()=>{
   camino([[0,-49],[985,-640],[486,-645]],'#fff5ae2e',null);
   camino([[-60,110],[0,-34],[80,110]],null,azul,25);
   grupo(0,-51,1,-.58,()=>{
    rect(-34,-48,223,96,20,'#357f8e',borde,8);rect(140,-56,39,112,11,oro,borde,7);
    luz(184,0,139,'#ffd479ee');disco(173,0,16,marfil)
   })
  });
  santiago(244,773,1.86,0);
 }
 function sello(t){
  fondo(1);rect(0,0,1366,768,0,'#071630aa');
  const z=suave(t*4.1);
  grupo(683,380,.72+.28*z+.027*sin(t*16)*Math.exp(-3*t),-.048,()=>{
   c.globalAlpha=z;
   for(const lado of [-1,1]){
    grupo(lado*480,0,1,lado*t*.8,()=>{
     for(let i=0;i<16;i++){c.rotate(PI/8);rect(-18,-160,36,82,6,'#e38932',borde,6)}
     disco(0,0,130,'#fac153',borde,8);disco(0,0,93,'#254559',borde,6);
     for(let j=0;j<12;j++){c.rotate(PI/6);disco(0,111,7,'#ffed9f',borde,2)}
    })
   }
   rect(-496,-156,992,316,74,'#9e5226',borde,12);rect(-496,-172,992,316,74,oro,borde,9);
   rect(-475,-151,950,274,55,'#133a50',borde,5);rect(-458,-134,916,240,39,null,'#378788',3);
   for(const lado of [-1,1])for(let j=-1;j<=1;j++)disco(lado*484,j*73,6,marfil,'#844930',2);
   letras('El taller de los',0,-63,66,marfil,borde,7);
   const grad=c.createLinearGradient(0,-47,0,92);grad.addColorStop(0,'#fffbba');grad.addColorStop(1,'#f9a02f');
   letras('inventos',0,85,173,'#9d4c25',borde,17);letras('inventos',0,74,173,grad,borde,10);
   grupo(0,192+72*(1-suave(t*5-1)),1,.017,()=>{
    camino([[-303,-25],[-472,-25],[-431,18],[-472,68],[-303,68],[-303,-25]],'#ae402b',borde,8);
    camino([[303,-25],[472,-25],[431,18],[472,68],[303,68],[303,-25]],'#ae402b',borde,8);
    rect(-352,-53,704,112,16,'#e35b34',borde,8);rect(-343,-44,686,94,14,null,'#ffb35b',3);
    letras('de Santiago',0,29,83,marfil,'#822923',6)
   });
   estrella(0,-201,61,t*.37);estrella(-111,-191,29,-.3);estrella(111,-191,29,.3)
  });
  for(let i=0;i<46;i++){
   const u=(i*13.132+t)%1;
   estrella((i*317)%1380,768-u*805,3+(i%9),u*7,'#ffde86')
  }
 }
 c.save();c.lineJoin='round';c.lineCap='round';
 if(segundo<1.6){
  const t=segundo/1.6;
  fondo(t);santiago(223+361*t,720,1.48,t);
  const x=348+725*t,y=471-215*sin(t*PI);luz(x,y,173,'#ffb543cf');estrella(x,y,53,t*5);
  for(let i=1;i<18;i++)estrella(x-i*24,y+i*5+12*sin(i+t*4),10-i*.5,t)
 }else if(segundo<3.8)papel((segundo-1.6)/2.2);
 else if(segundo<5.9)tinta((segundo-3.8)/2.1);
 else if(segundo<8)bolsillo((segundo-5.9)/2.1);
 else if(segundo<16)tomaVehiculo(c,(segundo%4)/4,segundo>=12);
 else sello((segundo-16)/4);
 const marco=c.createRadialGradient(683,368,338,683,368,825);
 marco.addColorStop(0,'#07153200');marco.addColorStop(1,'#06133387');rect(0,0,1366,768,0,marco);
 for(const corte of [1.6,3.8,5.9,8,12,16]){
  const t=(segundo-corte)/.17;
  if(Math.abs(t)>=1)continue;
  const x=t*1010+680;
  grupo(x,388,1,.32,()=>{
   for(const [i,col] of ['#0c3446','#ffbc4d','#ffe6a9'].entries())rect(115-i*128-80,-900,150,1800,0,col)
  })
 }
 c.globalAlpha=Math.max(1-suave(segundo*4),suave((segundo-19.72)*3.6));rect(0,0,ancho,alto,0,'#071826');c.restore()
}
