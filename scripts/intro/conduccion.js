// Dos planos de cuatro segundos para la introducción. El tiempo es absoluto, sin depender de cuadros anteriores.
function tomaVehiculo(c,t,avion){
 const {sin,cos,PI}=Math, tau=2*PI, a=t*tau;
 const tinta='#143343',negro='#0e2837',blanco='#fff3d4',amarillo='#ffbe41',rojo='#ee5031',mar='#157d90',piel='#ffba77';
 const v=avion?1:0;
 function grupo(x,y,r,s,fn){
  c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);fn();c.restore();
 }
 function acabado(p,color,borde,g){
  if(color){c.fillStyle=color;c.fill(p)}
  if(borde){c.strokeStyle=borde;c.lineWidth=g;c.stroke(p)}
 }
 function forma(d,color,borde=tinta,g=4){acabado(new Path2D(d),color,borde,g)}
 function linea(d,color=tinta,g=4){forma(d,null,color,g)}
 function ovalo(x,y,w,h,color,borde=tinta,g=4){
  const p=new Path2D();p.ellipse(x,y,w,h,0,0,tau);acabado(p,color,borde,g)
 }
 function disco(x,y,r,color,borde=tinta,g=4){ovalo(x,y,r,r,color,borde,g)}
 function caja(x,y,w,h,r,color,borde=tinta,g=4){
  const p=new Path2D();p.roundRect(x,y,w,h,r);acabado(p,color,borde,g)
 }
 function fondo(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function grad(y,h,...colores){
  const g=c.createLinearGradient(0,y,0,y+h);colores.forEach((k,j)=>g.addColorStop(j/(colores.length-1),k));return g
 }
 const acero=(y,h)=>grad(y,h,'#f5f4d5','#a6c8c7','#567781','#324855');
 const oro=(y,h)=>grad(y,h,'#ffed9a','#ffbc38','#d57522');
 const coral=(y,h)=>grad(y,h,'#ff9462','#ef4e2d','#ce3627','#932633');
 const turquesa=(y,h)=>grad(y,h,'#79f1d1','#1fb2aa','#0c7c8c','#164559');
 function tornillo(x,y,r=5){disco(x,y,r,'#ffe7a4',tinta,2);linea('M'+(x-r*.45)+' '+(y+r*.36)+'l'+r*.9+' '+(-r*.72),tinta,1.6)}
 function repetir(ancho,distancia,fn){
  for(let j=Math.floor((distancia-380)/ancho);j*ancho-distancia<1730;j++)fn(j*ancho-distancia,j);
 }
 function nube(x,y,s){
  grupo(x,y,0,s,()=>{
   forma('M-125 0Q-141-28-95-31Q-86-64-52-53C-43-123 48-105 46-57Q83-77 91-30Q141-31 127 1Z','#fff8dd',null);
   forma('M-126-8Q-96-3-74-18Q-48-3-17-22Q9-1 41-19Q62-8 96-28Q126-26 128 0H-125Z','#ccece4',null);
   linea('M-82 13H63M83 13H100','#e7fff6',6);
  })
 }
 function montanas(y,escala,desplazamiento){
  grupo(0,y,0,escala,()=>{
   repetir(268,desplazamiento,(x,j)=>{
    const h=126+58*cos(j*13.1);
    grupo(x,0,0,1,()=>{
     c.scale(1,h/150);
     forma('M-224 16L-68-98-47-99-13-143Q-5-150 9-138L28-121 55-108 189 17Z','#6799a7',null);
     forma('M-200 8L-42-111-8-141-36-62-74-50-57-35-88 9Z','#94c6c4',null);
     forma('M-71-96L-49-101-14-143Q-4-153 8-141L29-122 55-108 87-77 44-93 31-88 5-108-2-89-32-105-46-90Z','#fffbeb',null);
    });
   })
  })
 }
 function paisaje(){
  const horizonte=v?515+66*sin(a-.35):424;
  fondo(0,0,1366,768,grad(0,650,'#358eb5','#75d7df','#ffedbf'));
  const halo=c.createRadialGradient(1100,142,55,1100,142,330);
  halo.addColorStop(0,'#fff3a4ae');halo.addColorStop(1,'#fff39d00');
  fondo(0,0,1366,768,halo);
  disco(1100,142,62,'#fff4be',null);
  repetir(415,176*t,(x,j)=>nube(x+110,115+65*sin(j*7.8)+v*60*sin(a),.6+.21*cos(j*2)));
  for(let j=0;j<4;j++)grupo(368+78*j-124*t,95+45*sin(j*2.2)+v*32*sin(a),.11*sin(a+j),1,()=>{
   const batir=Math.round(10*sin(3*a+j));
   linea('M-14 '+batir+'Q-4-6 0 2Q6-5 15 '+batir,'#2c687b',2.8)
  });
  montanas(horizonte-39,1.3,270*t);
  repetir(360,470*t,(x,j)=>grupo(x,horizonte,0,1,()=>{
   forma('M-280 20Q-64-217 135-71L280 25Z',j%2?'#3b8c87':'#337780',null);
   forma('M-171-26Q-62-165 73-105Q-20-112-76-59Z','#80b590',null)
  }));
  fondo(0,horizonte-10,1366,768-horizonte+10,grad(horizonte,260,'#7fd8cc','#258eab','#147086'));
  for(let k=0;k<12;k++){
   const y=horizonte+14+k*k*1.8;
   repetir(166+k*10,t*(416+93*k),(x,j)=>fondo(x+13*sin(k*5),y,39+28*cos(j+k),2+k*.16,k%3?'#ebfff674':'#195e8655'));
  }
  if(v){
   repetir(820,t*743,(x,j)=>grupo(x,horizonte+60+38*cos(j),0,.75,()=>{
    ovalo(0,0,156,30,'#afe3c5',null);ovalo(0,0,142,25,'#e1cf92',null);
    forma('M-136-4Q-111-66-59-38Q-26-136 56-47Q98-57 136-2Q90 25-136-4Z','#348779',null);
    forma('M-113-18Q-104-51-65-39Q-42-116 40-65Q-18-76-29-14Z','#87bb76',null);
    caja(29,-81,23,62,2,blanco,tinta,2);caja(29,-70,23,13,0,rojo,null);
    caja(25,-98,31,16,3,amarillo,tinta,2);forma('M21-98L41-112 60-98Z',rojo,tinta,3)
   }));
   repetir(720,t*920,(x,j)=>nube(x+150,300+90*sin(j*5.36)+90*sin(a-.2),1.18));
   return
  }
  repetir(44,610*t,(x,j)=>{
   const h=36+22*cos(j*12.9)+22*sin(j*51);
   const color=['#f4d59a','#83c0bb','#ffae74','#def0d4'][(j%4+4)%4];
   caja(x,horizonte-h,43,h+2,3,color,'#376b79',2);
   forma('M'+(x-3)+' '+(horizonte-h)+'l23-14 25 14Z',j%2?'#bb634a':'#38788a','#3b6364',2);
   for(let u=0;u<2;u++)for(let y=horizonte-h+7;y<horizonte-11;y+=17)fondo(x+7+u*17,y,9,10,'#458092');
  });
  repetir(820,t*904,(x,j)=>grupo(x,338,0,.85,()=>{
   forma('M-17 104L-10-31H10L21 104Z',blanco,'#31637a',3);
   caja(-14,16,27,23,0,'#c95e46',null);caja(-15,-21,30,20,4,amarillo,tinta,2);
   forma('M-21-22L0-37 21-22Z',rojo,tinta,2);
   linea('M0-36V-74',tinta,3);forma('M1-74L46-62 1-51Z',rojo,null)
  }));
  repetir(448,t*1120,(x,j)=>grupo(x,horizonte+47+8*sin(a+j),.06*sin(2*a+j),.85,()=>{
   forma('M-52 0H46L24 13H-33Z',j%2?'#ab4d36':'#19546a',null);
   linea('M-6 0V-82','#346071',3);forma('M-10-78L-50-5H-9ZM-2-61L35-5H-2Z','#ffefd7',null)
  }))
 }
 function piloto(){
  // El cuerpo se apoya en el asiento. La mano izquierda acompaña el volante o la palanca.
  const giro=.26*sin(2*a-.8),brisa=sin(7*a);
  grupo(-51,-86,0,1,()=>{
   caja(-85,-31,124,143,25,'#814538',tinta,6);
   caja(-76,-24,105,122,21,'#b27349');
   linea('M-64-12V78','#efb46e',5);
   grupo(25,55,giro*.2,1,()=>{
    forma('M-8-28Q11-46 28-22L78-5 74 21 8 15Z','#125368');
    disco(83,6,15,piel)
   });
   forma('M-59 37Q-57-2-21-13L20-4Q59 8 55 116H-52Z',grad(-10,125,'#3badb3','#207491','#133f63'),tinta,6);
   forma('M-28 9L-7 28 16 6 42 102H-15Z',oro(0,92));
   linea('M-2 28L21 104','#863f30',3);
   forma('M-49 2L34 83 27 95-61 19Z','#263d51');
   caja(-21,40,26,18,4,oro(40,18),tinta,3);
   grupo(-29,5,-.12+brisa*.055,1,()=>{
    forma('M3-6Q-78 2-119 '+(-10-12*brisa)+'T-221-6L-201-26-224-37Q-133 '+(-52-9*brisa)+'-88-30T5-28Z','#f46038');
    linea('M-196-29L-193-17M-186-31L-183-21','#ffce6d',4)
   });
   forma('M-48-13Q0-3 37-15L36 5-1 21-54 3Z',rojo,tinta,5);
   linea('M-44 0L-6 11 29-1','#ffb445',5);
   // Las proporciones y los colores de la cara conservan los del laboratorio.
   grupo(-5,-164+2.7*sin(a*4),.042*sin(2*a)-.018,1.85,()=>{
    const borde='#352633';
    forma('M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z',grad(36,60,'#ffe7ad','#ffbc7a','#ef975d'),borde,3);
    ovalo(-28,65,9,11,'#eb975e',borde,3);
    linea('M-32 63Q-28 60-26 67','#a04d35',2);
    forma('M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z',grad(5,60,'#753f2d','#4c2b25','#301d29'),borde,3);
    linea('M-30 26Q-16 15 2 22M22 24Q35 19 37 28','#ac6036',3.2);
    linea('M-31 48Q-2 34 43 41','#2f4858',8);
    const parpadeo=Math.abs(t-(avion?.31:.6))<.021;
    for(const x of [-1,28]){
     ovalo(x,39,14,13,oro(26,26),borde,3);
     ovalo(x,39,9,8,grad(30,18,'#41adbc','#155069'),borde,2);
     linea('M'+(x-5)+' 40l6-6','#abf8ff',3);
     disco(x+3,42,1.3,'#e0fdfb',null);
     if(parpadeo)linea('M'+x+' 63q4-3 8 0',borde,2.5);
     else{ovalo(x+4,63,4,7,borde,null);ovalo(x+5,60,1.5,2,'white',null)}
    }
    ovalo(-6,73,7,3.5,'#ed875f',null);
    linea('M9 75Q17 83 25 74','#8b3e2d',2.7);
    linea('M15 66l4 3h-4','#bb6038',2)
   });
   const x=100+giro*22,y=(avion?26:34)+giro*22;
   if(avion){
    linea('M135 114L'+x+' '+y,tinta,17);
    linea('M135 114L'+x+' '+y,'#87a9ae',8);
    linea('M'+x+' '+(y-28)+'v42',tinta,20);
    disco(x,y-21,14,coral(y-36,29));
    disco(x-4,y-26,4,blanco,null)
   }else{
    linea('M113 39L175 80',tinta,18);
    grupo(112,36,-.34+giro*.24,1,()=>{
     ovalo(0,0,21,42,null,negro,10);linea('M-18 2L16-3M1-38V37','#81a9b3',5);
     linea('M-13-29Q-1-48 12-29','#cf984d',4);
     disco(0,0,8,amarillo,tinta,3)
    })
   }
   forma('M-52 21Q-31 5-8 34L16 59 '+(x-12)+' '+(y-10)+'l8 27Q24 101-5 93L-56 62Q-67 38-52 21Z',grad(25,74,'#359eb2','#236b84','#134466'),tinta,5);
   linea('M-49 33Q-37 18-19 43','#63c7c9',5);
   grupo(x,y,giro,1,()=>{
    forma('M-18-7Q-12-24-2-18Q9-21 15-10Q24 13 1 15L-20 16Z',piel,tinta,4);
    linea('M5-8l9 1M7 1h9','#b76540',2.6);
    forma('M-32-11L-15-13-10 20-27 23Z',amarillo,tinta,4)
   })
  })
 }
 function insignia(x,y,s){
  grupo(x,y,0,s,()=>{
   disco(0,0,41,blanco,tinta,4);disco(0,0,32,null,'#c47830',3);
   forma('M3-30L-23 3H-4L-11 28 23-9H5L15-30Z',oro(-30,55),tinta,3)
  })
 }
 function parabrisas(){
  forma('M82-30L49-151Q68-154 89-124Q126-86 131-27Z',grad(-150,120,'#bffff8cc','#2b8499b5'),tinta,5);
  linea('M58-141L78-71','#f2ffed',5);
  linea('M49-151L47-161 94-30',tinta,8);
  linea('M50-156L89-35','#f3c57b',4)
 }
 function rueda(x,y,rotacion){
  grupo(x,y,0,1,()=>{
   disco(0,0,82,grad(-82,164,'#465464','#122e3e','#071b2b'),negro,6);
   disco(0,0,63,negro,'#536878',4);
   disco(0,0,55,acero(-55,110),blanco,6);
   disco(0,0,43,'#6a2b2c');
   grupo(0,0,rotacion,1,()=>{
    for(let j=0;j<10;j++){
     c.rotate(tau/10);
     forma('M-3-10L-8-43H6L4-10Z',j%2?amarillo:'#e9f2df',tinta,2.2);
     linea('M-4-78L4-70M11-75L19-69M26-72L32-63','#627682',3)
    }
    disco(0,0,19,amarillo);disco(0,0,10,rojo,tinta,3);
    for(let j=0;j<5;j++){c.rotate(tau/5);disco(0,14,1.8,tinta,null)}
   });
   linea('M-49-30Q-14-72 35-47','#fff9ca',4)
  })
 }
 function carretera(){
  const avance=t*4630,pendiente=.025*sin(a*1.1),piso=628+12*cos(a*1.85),x=510+305*t+53*sin(a*1.25),escala=1.03+.12*sin(t*PI);
  grupo(x,piso,pendiente,1,()=>{
   fondo(-1600,-56,3100,365,grad(-56,280,'#667888','#405262','#233b4c'));
   fondo(-1600,-64,3100,13,'#99a3a2');fondo(-1600,-51,3100,7,blanco);
   repetir(155,avance,(u,j)=>{
    const dx=u-x;
    caja(dx,-136,15,73,3,'#54818b',tinta,3);
    fondo(dx,-65,78,11,j%2?'#ec6740':blanco);
    linea('M'+dx+' 10h80','#849598',3)
   });
   fondo(-1600,-132,3100,21,tinta);fondo(-1600,-129,3100,13,'#7a9ca5');fondo(-1600,-129,3100,5,'#d4ebd7');
   repetir(1240,avance,(u,j)=>grupo(u-x,-177,0,1,()=>{
    caja(-7,-50,14,100,4,acero(-50,100),tinta,3);
    grupo(0,-42,.785,1,()=>caja(-36,-36,72,72,6,amarillo,tinta,5));
    linea('M-13-63L11-42-13-21',tinta,10)
   }));
   repetir(351,avance*1.16,(u,j)=>{
    const dx=u-x;forma('M'+dx+' 58h194l-6 13h-196Z',blanco,null);
    linea('M'+(dx-70)+' 31h39M'+(dx+180)+' 90h138','#83969c',3)
   });
   fondo(-1600,107,3100,8,amarillo);
   ovalo(0,0,410*escala,25,'#04152478',null);
   grupo(0,-133*escala,0,escala,()=>{
    for(let i=0;i<15;i++){
     const q=(i*.137+t*5.1)%1;
     ovalo(-268-q*301,119-(45+31*sin(i))*q,9+31*q,6+14*q,'rgba(255,229,172,'+(.43*(1-q))+')',null)
    }
    const salto=2.6*sin(a*7.1)+1.2*cos(a*19);
    grupo(0,salto,.006*sin(a*4),1,()=>{
     caja(-364,6,706,58,17,negro,tinta,6);
     caja(-150,-42,263,103,25,'#204452',negro,7);
     piloto();parabrisas();
     forma('M-324-6L-382-104-342-105-260-12Z',acero(-110,110));
     forma('M-431-122Q-366-121-252-90L-263-71-425-94Z',coral(-125,50),tinta,6);
     linea('M-419-113L-279-88',blanco,5);
     forma('M-409-16Q-378-73-240-83L-150-93Q-130-94-124-74L-117-31Q-108-13-67-15L65-25Q80-60 127-63L303-64Q391-60 414-7L411 47Q380 58 308 62H-314L-403 45Z',coral(-95,165),tinta,7);
     forma('M-397-19Q-339-49-143-48L-132-32Q-241-38-397-5Z',blanco,null);
     forma('M-147 5L411-36 415-18-129 24Z',blanco,null);
     linea('M-381-40Q-323-72-160-81M95-49Q205-61 335-52','#ffd7a6',6);
     caja(-155,49,308,15,5,acero(49,15),tinta,4);
     caja(-106,36,206,10,4,oro(36,10),'#9a3b23',2);
     for(let i=0;i<4;i++)linea('M'+(68+i*17)+'-11l-9 30',tinta,7);
     caja(-420,18,56,20,6,acero(18,20));
     caja(372,30,54,21,6,acero(30,21));
     caja(-409,-11,24,20,5,amarillo);
     for(const x of [-260,260])grupo(x,48,0,1,()=>{
      forma('M-109 9C-100-139 98-147 109 8L89 8C76-110-77-106-90 8Z',coral(-111,115),tinta,6);
      linea('M-96-29Q-34-147 79-61','#fff2bc',6)
     });
     for(const x of [164,202,240]){
      caja(x,-89,25,34,5,acero(-89,34));caja(x-4,-93,34,13,4,oro(-93,13));ovalo(x+12,-93,14,4,negro,tinta,2)
     }
     insignia(-32,1,1);
     ovalo(395,-13,21,24,oro(-35,45),tinta,5);
     ovalo(400,-13,13,16,'#fff5c1',tinta,2);
     linea('M396-19l5-5','#fff',5);
     caja(338,-87,22,30,7,acero(-87,30));linea('M343-81V-65M350-81V-65',tinta,3);
    });
    for(const x of [-260,260])rueda(x,48,avance/85);
   });
  });
 }
 function vuelo(){
  const x=535+244*t+30*sin(1.3*a),y=429-91*t+42*sin(a+1.2),banco=sin(1.3*a+.4);
  grupo(x,y,-.09+.16*cos(a+1.25),1.02+.10*sin(PI*t),()=>{
   // El borde del ala opuesta aparece y desaparece cuando el avión se inclina.
   grupo(120,-9,0,1,()=>{
    c.scale(1,.53+.31*banco);
    forma('M-65-24L-164-198Q-164-235-117-236H-19L115-19Z',turquesa(-233,208),tinta,6);
    forma('M-143-160L-162-197Q-167-225-142-229H-24L20-160Z',oro(-226,69),tinta,4)
   });
   forma('M-425 7L-468-168Q-466-189-404-180L-253-8Z',turquesa(-180,185),tinta,6);
   forma('M-448-99L-458-137-360-130-330-94Z',amarillo,tinta,4);
   linea('M-413-160L-372-22','#155269',4);
   caja(-145,-71,247,83,35,negro);
   piloto();parabrisas();
   forma('M-451-27Q-351-16-200-46L-134-55Q-109-10-13-17L68-30Q96-65 167-69L295-62L306 72Q167 138-103 75L-434 22Z',turquesa(-65,161),tinta,7);
   forma('M-439-5Q-254-16-140-27Q-52 23 94-12L274-38V-6Q52 34-77 19Z',blanco,null);
   linea('M-397-19Q-327-11-159-47M107-48L225-59','#a6fff1',5);
   forma('M-393-8L-465 20Q-487 35-456 39H-353L-288-1Z',oro(-10,55),tinta,5);
   linea('M-445 22L-371 19','#fff6cd',5);
   insignia(-225,4,.88);
   for(let i=0;i<7;i++)tornillo(-190+24*i,37,3);
   grupo(34,33,.036*banco,1,()=>{
    c.scale(1,.68-.28*banco);
    forma('M-130-6L-230 211Q-238 244-212 251L-34 264Q-12 264 4 242L166 5Q181-8 161-14Q42-23-130-6Z',turquesa(-14,277),tinta,7);
    forma('M-182 112L69 138 29 201-209 177Z',blanco,tinta,4);
    forma('M-222 204L18 221 5 242Q-10 265-34 264L-211 252Q-237 247-230 219Z',oro(202,62),tinta,5);
    linea('M-118 17L-207 202','#b7f8df',7);
    linea('M99 13L-31 210','#066171',4);
    caja(-58,-6,188,20,9,acero(-6,20));
   });
   caja(213,-76,130,166,45,coral(-76,164),tinta,7);
   caja(205,-76,29,164,10,oro(-76,167),tinta,5);
   for(let j=0;j<4;j++)caja(245+j*16,-38,9,81,4,negro,tinta,2);
   linea('M250-60H302','#ffbf80',5);
   for(const y of [-54,-20,15,53])tornillo(220,y,4);
   caja(333,-16,40,45,8,acero(-16,45));
   grupo(372,5,.036+banco*.08,1,()=>{
    ovalo(0,0,34,165,'#fffde42c','#fffae880',3);
    for(let k=0;k<3;k++){
     const fase=19.4*a+tau*k/3;
     for(let j=4;j>=0;j--){
      const giro=fase-j*.115;
      c.save();c.globalAlpha=j?.12:.96;c.scale(.195,1);c.rotate(giro);
      forma('M-23 2Q-51-94-14-157Q0-169 20-145L27-60 21 4Z',j?blanco:amarillo,j?null:tinta,5);
      if(!j)linea('M-25-130H19',rojo,15);
      c.restore()
     }
    }
    forma('M-20-26Q41-31 50 3Q36 32-20 25Z',coral(-26,52),tinta,5);
    linea('M-8-16Q15-18 28-6','#ffe9b8',5);
   });
  });
  repetir(810,t*2350,(x,j)=>nube(x+211,789+52*cos(j*4),1.82));
 }
 c.save();c.lineCap='round';c.lineJoin='round';
 paisaje();if(avion)vuelo();else carretera();
 c.restore();
}
