'use strict';
// Cartoons and model experiments, not to scale. See discoveries.js for the NASA
// sources on Juno, Cassini and Voyager 2 behind each of Howard's recordings.
(()=>{
 const {add}=SpaceAdventures;
 const navy='#092037',night='#102e49',ink='#041528',sky='#79dafa',pale='#fffae0',
  green='#6bffd7',gold='#ffd777',coral='#ff8464',steel='#5486a1',ice='#cbf9ff';
 const list=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const mod=(x,n)=>(x%n+n)%n;
 const xy=(x,y,r,a)=>[x+r*Math.cos(a*Math.PI/180),y+r*Math.sin(a*Math.PI/180)].map(Math.round);
 const g=(x,y,art,a=0)=>`<g transform="translate(${x},${y}) rotate(${a})">${art}</g>`;
 const hit=(key,i,art)=>`<g data-sm="${key}" data-id="${i}" class="gj-hit">${art}</g>`;
 const path=(d,c,w=2,fill='none',css='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="${fill}" class="${css}" stroke-linejoin="round" stroke-linecap="round"/>`;
 const line=(x,y,a,b,c,w,css)=>path(`M${x} ${y}L${a} ${b}`,c,w,'none',css);
 const dot=(x,y,r,c,s='none',w=2)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 const ring=(x,y,a,b,c,w=3)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
 const rect=(x,y,w,h,c,s='none',r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="2"/>`;
 const label=(x,y,text,c=pale,size=16)=>`<text x="${x}" y="${y}" font-size="${size}" fill="${c}" stroke="none" text-anchor="middle" font-weight="750">${text}</text>`;
 const badge=(x,y,text,c=gold)=>dot(x,y,12,c,ink)+label(x,y+5,text,navy,15);
 const background=list(28,i=>dot((i*127+29)%360,(i*69+5)%180,i%4?1:1.8,i%3?steel:gold));
 const satellite=g(0,0,rect(-25,-7,50,14,'#326a9e',ice,2)+list(5,i=>line(-20+i*10,-5,-20+i*10,5,sky,1))+rect(-8,-12,16,23,gold,ink,3)+dot(0,0,4,night));
 const sun=(x,y,r)=>g(x,y,dot(0,0,r,'#ffac36',gold,3)+dot(-r*.15,-r*.2,r*.68,gold)+
  '<g class="gj-spin">'+list(12,i=>g(0,0,line(0,r+5,0,r+10,gold,2),i*30))+'</g>');
 const storm=(r,c)=>dot(0,0,r,c,ink,2)+`<g transform="scale(${r/19})"><g class="gj-spin">`+
  path('M-16-3Q-6-19 5-9T-1 2M16 3Q6 19-5 9T1-2',pale,3)+dot(0,0,4,ink)+'</g></g>';
 const rock=(x,y,r)=>g(x,y,path(`M0 ${-r}L${r} ${r*-.34}V${r*.6}L0 ${r}L${-r} ${r*.45}V${r*-.44}Z`,ice,2,'#6eb3d4')+
  path(`M0 ${-r}L${r*.24} ${r*.15}L${-r} ${r*.45}`,pale,1.6,ice));
 const done=(won,miss)=>won?'done':miss?'miss':'tap';
 const progress=(i,n,text)=>`${i}/${n} · ${text}`;

 // Juno's polar mosaic. Plan overlapping fields of view to cover all eight.
 add('jupiter',0,'cyclones',['El mosaico de Juno','Juno’s mosaic','O mosaico da Juno'],
  ['Gira la cámara. Tienes tres fotos para captar los ocho ciclones que rodean al central.',
   'Rotate the camera. Capture all eight storms around the central one in just three photos.',
   'Gire a câmera. Use três fotos para registrar os oito ciclones ao redor do central.'],({t,draw,btn})=>{
  let angle=0;
  const photos=[];
  const shot=a=>[a,(a+1)%8,(a+2)%8];
  return key=>{
   if(key==='left')angle=mod(angle-1,8);
   if(key==='right')angle=(angle+1)%8;
   if(key==='undo')photos.pop();
   if(key==='snap'&&photos.length<3)photos.push(angle);
   const saved=new Set(photos.flatMap(shot)),view=shot(angle),full=photos.length===3,won=saved.size===8;
   const face=dot(127,90,84,'#6f423b','#eba973',3)+ring(127,90,44,44,'#d28256',12)+g(127,90,storm(20,coral))+
    g(127,90,path('M0 0L-74-31A80 80 0 0 1 74-31Z',gold,2,'#ffd77740'),45*(angle+1))+
    list(8,i=>g(...xy(127,90,61,45*i-90),dot(0,0,20,navy,view.includes(i)?gold:steel,3)+
     (saved.has(i)?badge(0,0,'✓',green):storm(16,i%2?'#ee995e':'#bb695e'))));
   draw(face+g(282,39,satellite,-15)+label(282,87,t('Fotos','Photos','Fotos'))+list(3,i=>rect(241+i*29,98,22,27,i<photos.length?green:night,ice,3)+dot(252+i*29,111,6,navy)),
    btn('left','↶')+btn('snap',t('Foto','Photo','Foto'),0,full)+btn('right','↷')+btn('undo',t('Deshacer','Undo','Desfazer'),0,!photos.length),
    progress(saved.size,8,full&&!won?t('Faltan ciclones. Deshaz una foto.','Missed a storm. Undo a photo.','Faltou um ciclone. Desfaça uma foto.'):
     t('La zona amarilla sale en la foto.','The yellow area is in the shot.','A área amarela sai na foto.')));
   return done(won,full&&!won)
  }
 });

 add('jupiter',1,'frost',['Cristales de amoníaco','Ammonia crystals','Cristais de amônia'],
  ['Arma el modelo de amoníaco desde el centro. Cuando esté listo, congela la muestra.',
   'Copy the ammonia model. Start with the center, then freeze your sample.',
   'Copie o modelo de amônia. Comece pelo centro e depois congele a amostra.'],({t,draw,btn})=>{
  const atoms=['N','H','O'],colors=[sky,pale,coral],slots=[[0,0],[-44,-21],[44,-21],[0,45]];
  let filled=0;
  return (key,i)=>{
   const miss=key==='atom'&&i!==Number(filled>0);
   if(key==='atom'&&!miss&&filled<4)filled++;
   const won=key==='freeze'&&filled===4;
   const molecule=(n)=>list(3,k=>line(0,0,...slots[k+1],steel,7))+
    slots.map(([x,y],j)=>dot(x,y,j?15:19,j<n?colors[+!!j]:navy,j<n?ink:gold)+label(x,y+6,j<n?atoms[+!!j]:'?',j<n?navy:gold)).join('');
   draw(rect(8,8,148,164,night,steel)+label(82,33,t('Modelo','Model','Modelo'),gold)+g(82,84,molecule(4))+
    label(252,33,'NH₃',ice,20)+g(252,84,molecule(filled))+(won?list(6,j=>g(252,84,path('M0 0V-75M-12-60L0-48L12-60',ice,3),j*60)):''),
    atoms.map((v,j)=>btn('atom',v,j,filled===4)).join('')+btn('freeze',t('Congelar','Freeze','Congelar'),0,filled<4),
    miss?t('Mira qué letra va en ese lugar.','Check the letter in that spot.','Confira a letra desse lugar.'):
     filled===4?t('¡Enfría la muestra!','Cool the sample!','Esfrie a amostra!'):
     t('N es nitrógeno. H es hidrógeno.','N is nitrogen. H is hydrogen.','N é nitrogênio. H é hidrogênio.'));
   return done(won,miss)
  }
 });

 add('jupiter',2,'red-depth',['El fondo de la tormenta','Storm depths','O fundo da tempestade'],
  ['Usa las flechas y el botón Medir para saber hasta dónde llega la tormenta en tres puntos.',
   'Use the arrows and the Measure button to find the bottom of the storm at three points.',
   'Use as setas e o botão Medir para descobrir até onde a tempestade chega em três pontos.'],({t,draw,btn})=>{
  const depths=[2,5,3],height=n=>39+20*n;
  let step=0,d=0;
  return key=>{
   if(key==='up')d=Math.max(0,d-1);
   if(key==='down')d=Math.min(6,d+1);
   const miss=key==='test'&&d!==depths[step];
   if(key==='test'&&!miss)step++;
   const col=91+Math.min(step,2)*83;
   const chart=list(7,j=>line(45,height(j),300,height(j),steel,1)+label(24,height(j)+5,100*j,ice,14));
   draw(label(23,21,'km',gold)+chart+path('M47 38Q75 77 91 79Q135 86 174 139Q213 125 257 99Q288 84 303 38Z',coral,2,'#ff633941')+
    list(4,j=>ring(174,35,120-j*24,17-j*3,j%2?coral:'#ffb97a',5))+
    list(step,j=>line(91+j*83,39,91+j*83,height(depths[j]),green,4)+badge(91+j*83,height(depths[j]),'✓',green))+
    (step<3?line(col,18,col,height(d),gold,2)+g(col,18,satellite)+dot(col,height(d),8,gold,navy)+label(329,height(d)+5,d*100,gold):''),
    btn('up','↑ 100',0,!d)+btn('test',t('Medir','Measure','Medir'))+btn('down','↓ 100',0,d===6),
    progress(step,3,miss?d<depths[step]?t('Todavía hay viento. Baja.','Still windy. Go deeper.','Ainda venta. Desça.'):
     t('Pasaste el límite. Sube.','Too far. Move up.','Passou do limite. Suba.'):
     t('Busca el borde inferior rojo.','Find the lower red edge.','Ache a borda vermelha de baixo.')));
   return done(step===3,miss)
  }
 });

 // Echo the rhythm recorded by a pretend receiver, not a recording of Io.
 add('jupiter',3,'io-radio',['La llamada de Ío','A call from Io','O chamado de Io'],
  ['Copia dos ritmos de la radio. Un punto es un sonido corto y una raya, uno largo.',
   'Echo two radio rhythms. A dot is a short sound and a dash is a long sound.',
   'Copie dois ritmos do rádio. Um ponto é um som curto e um traço é um som longo.'],({t,draw,btn})=>{
  const beats=[[0,1,0,0],[1,0,1,1,0,1]];
  let round=0,cursor=0;
  return (key,i)=>{
   const miss=key==='beat'&&beats[round][cursor]!==i;
   if(key==='beat'&&!miss){
    if(++cursor===beats[round].length){round++;cursor=0}
   }
   const current=beats[Math.min(round,1)];
   draw(background+dot(51,95,29,'#ffd560',pale)+dot(44,86,9,coral)+dot(65,92,5,navy)+label(51,146,t('Ío','Io','Io'))+
    list(3,j=>path(`M${84+j*9} 73q13 18 0 36`,sky,3,'none','gj-flash'))+g(228,30,satellite,-10)+
    current.map((b,j)=>g(137+j*36,85,rect(-16,-17,32,34,j===cursor?steel:night,j===cursor?gold:steel)+
     (b?line(-10,0,10,0,pale,6):dot(0,0,5,pale))+label(0,51,j<cursor||round===2?'✓':j===cursor?'↑':'·',j===cursor?gold:green,21))).join(''),
    btn('beat',t('• Corto','• Short','• Curto'),0)+btn('beat',t('━ Largo','━ Long','━ Longo'),1),
    progress(round,2,miss?t('Repite solo el sonido marcado.','Retry just the highlighted sound.','Repita apenas o som marcado.'):
     t('Sigue la flecha.','Follow the arrow.','Siga a seta.')));
   return round===2?'done':miss?'miss':i?'pista':'enlace'
  }
 });

 add('jupiter',4,'light-path',['Rayos y espejos','Rays and mirrors','Raios e espelhos'],
  ['Gira los tres espejos para llevar la luz del Sol al panel azul de la estación.',
   'Turn the three mirrors to guide sunlight to the station’s blue solar panel.',
   'Gire os três espelhos para levar a luz do Sol até o painel azul da estação.'],({t,draw,btn})=>{
  const mirrors=[[109,129],[109,47],[262,47]],turned=[0,0,0];
  return (key,i)=>{
   if(key==='mirror')turned[i]^=1;
   const n=turned.indexOf(0),segments=['M52 129H109V172','M52 129H109V47H10','M52 129H109V47H262V5'];
   const beam=segments[n]||'M52 129H109V47H262V126';
   draw(background+sun(32,129,18)+rect(208,124,108,34,n<0?green:'#3277ac',ice)+list(5,j=>line(226+j*18,126,226+j*18,156,navy,2))+
    line(211,141,313,141,navy,2)+path(beam,gold,6)+path(beam,pale,2,'none','gj-ray')+
    mirrors.map(([x,y],j)=>hit('mirror',j,g(x,y,dot(0,0,26,night,steel)+g(0,0,line(-20,0,20,0,ice,8)+line(-18,-2,18,-2,sky,3),
     (turned[j]!==+(j===2))?-45:45)+badge(38,0,j+1)))).join(''),
    list(3,j=>btn('mirror','↻ '+(j+1),j)),t('Sigue el rayo amarillo desde el Sol.','Follow the yellow ray from the Sun.','Siga o raio amarelo desde o Sol.'));
   return done(n<0)
  }
 });

 // Saturn. Drift past moving ice, sort molecules, tilt a camera, analyze radio
 // profiles and steer a tracer along the six-sided polar jet.
 add('saturn',0,'ice-run',['Entre bloques de hielo','Ice slalom','Entre blocos de gelo'],
  ['Avanza entre los bloques. Usa las flechas para llegar a cada estrella.',
   'Pilot through the ice. Pick an arrow to reach the star in the next column.',
   'Passe entre os blocos de gelo. Escolha uma seta para alcançar a estrela na próxima coluna.'],({t,draw,btn})=>{
  const course=[0,1,2,2,1,0,1],rows=[36,90,144];
  let lane=1,step=0;
  return (key,i)=>{
   const miss=key==='pilot'&&lane+i!==course[step];
   if(key==='pilot'&&!miss)lane=course[step++];
   const ship=path('M-21-17L24 0L-21 17L-13 0Z',navy,3,pale)+dot(2,0,7,sky,navy)+path('M-17 0L-32 0',gold,5,'none','gj-flash');
   const gate=dot(0,0,18,night,green)+path('M0-11L3-3L12-2L5 3L7 11L0 6L-7 11L-5 3L-12-2L-3-3Z',gold,1,gold);
   draw(background+list(3,j=>line(5,rows[j],350,rows[j],steel,1,'gj-ray'))+g(37,rows[lane],ship)+
    '<g class="gj-drift">'+list(5,j=>step+j>=course.length?'':list(3,k=>g(96+j*57,rows[k],k===course[step+j]?gate:rock(0,0,17+(step+j+k)%6))))+'</g>',
    ['↗','→','↘'].map((v,j)=>btn('pilot',v,j-1,lane+j<1||lane+j>3)).join(''),
    progress(step,course.length,miss?t('¡Hielo! Prueba otra flecha.','Ice! Try another arrow.','Gelo! Tente outra seta.'):
     t('Sube, sigue recto o baja.','Go up, straight or down.','Suba, siga reto ou desça.')));
   return done(step===course.length,miss)
  }
 });

 add('saturn',1,'helium',['El globo de la estación','The station balloon','O balão da estação'],
  ['Separa los gases. Las parejas van al tanque y las bolitas solas inflan el globo.',
   'Sort the gases. Send pairs to the tank and use single dots to fill the balloon.',
   'Separe os gases. Os pares vão para o tanque e as bolinhas sozinhas enchem o balão.'],({t,draw,btn})=>{
  const samples=[0,1,1,0,1,0,1];
  let step=0;
  return (key,i)=>{
   const miss=key==='sort'&&i!==samples[step];
   if(key==='sort'&&!miss)step++;
   const balloon=samples.slice(0,step).reduce((a,b)=>a+b,0),tank=step-balloon,r=12+balloon*6;
   const atom=k=>k?badge(0,0,'He',gold):badge(-11,0,'H',ice)+badge(11,0,'H',ice);
   draw(rect(32,27,63,113,night,steel,17)+rect(51,17,25,11,steel)+list(tank,j=>g(64,120-j*30,atom(0)))+
    line(280,120-r,280,148,ice,2)+dot(280,120-r*2,r,coral,pale)+dot(280-r*.32,120-r*2-r*.37,r*.19,pale)+
    list(3,j=>step+j>=samples.length?'':g(170,106-40*j,dot(0,0,j?19:32,navy,j?steel:green)+g(0,0,`<g transform="scale(${j ? .65 : 1})">${atom(samples[step+j])}</g>`)))+
    label(64,164,'H₂',ice,20)+label(280,164,'He',gold,20)+path('M111 112L102 106L111 100M229 112L238 106L229 100',green,3),
    btn('sort',t('← Tanque','← Tank','← Tanque'),0)+btn('sort',t('Globo →','Balloon →','Balão →'),1),
    progress(step,7,miss?t('H y H al tanque. He al globo.','H and H to the tank. He to the balloon.','H e H no tanque. He no balão.'):
     t('Clasifica la muestra del círculo verde.','Sort the sample in the green circle.','Separe a amostra no círculo verde.')));
   return done(step===7,miss)
  }
 });

 add('saturn',2,'edge-on',['Anillos de perfil','Rings on edge','Anéis de perfil'],
  ['Inclina la cámara hasta que los anillos coincidan con la guía punteada. Toma tres fotos.',
   'Tilt the camera to fit the rings to the dotted outline. Take three photos.',
   'Incline a câmera até alinhar os anéis ao guia pontilhado. Tire três fotos.'],({t,draw,btn})=>{
  const views=[4,2,0],height=[1,15,30,43,58];
  let step=0,tilt=1;
  return key=>{
   if(key==='more')tilt=Math.min(4,tilt+1);
   if(key==='less')tilt=Math.max(0,tilt-1);
   const miss=key==='photo'&&tilt!==views[step];
   if(key==='photo'&&!miss)step++;
   const h=height[tilt],target=height[views[Math.min(step,2)]],ready=h===target;
   const bands=[gold,'#956e50','#ffebaf'].map((c,j)=>ring(180,89,134-j*9,h*(1-j*.07),c,tilt?6:1)).join('');
   draw(background+bands+dot(180,89,54,'#d8a76a','#f8dc9d',2)+path('M137 65Q175 80 223 65M134 109Q180 126 226 109','#efca90',11)+
    '<svg x="0" y="89" width="360" height="91" overflow="hidden"><g transform="translate(0 -89)">'+bands+'</g></svg>'+
    `<g stroke-dasharray="5 6">${ring(180,89,134,target,ready?green:ice,3)}</g>`+
    path('M15 36V15H38M322 15H345V36M15 144V165H38M322 165H345V144',ready?green:pale,4),
    btn('less','−',0,!tilt)+btn('photo',t('Foto','Photo','Foto'))+btn('more','+',0,tilt===4),
    progress(step,3,ready?t('¡Toma la foto!','Take the shot!','Tire a foto!'):
     h<target?t('Abre los anillos con +','Open the rings with +','Abra os anéis com +'):t('Afina los anillos con −','Narrow the rings with −','Afine os anéis com −')));
   return done(step===3,miss)
  }
 });

 add('saturn',3,'cassini',['El experimento de Cassini','Cassini’s experiment','O experimento da Cassini'],
  ['Envía las ondas. En este modelo, cuantas más se debiliten, más grande es el trozo de hielo.',
   'Send three waves through the ring. In this model, more weak waves mean bigger ice pieces.',
   'Envie três ondas pelo anel. Neste modelo, mais ondas fracas indicam pedaços de gelo maiores.'],({t,draw,btn})=>{
  const scans=[2,1,3];
  let step=0,sent=false;
  return (key,i)=>{
   if(key==='send')sent=true;
   const miss=key==='size'&&(!sent||i!==scans[step]);
   if(key==='size'&&!miss){step++;sent=false}
   const wave=(x,y,k,low)=>path(list(85,j=>(j?'L':'M')+(x+j)+' '+(y+Math.sin(j*Math.PI/(4+k*5))*(low?2:10)).toFixed(1)),low?coral:sky,2,'none','gj-ray');
   draw(background+g(36,88,satellite,90)+list(12,j=>rock(165+Math.sin(j*5)*12,14+j*14,j%2?9:11))+
    list(3,j=>{
     const y=40+j*50,weak=j<scans[step];
     return sent?wave(55,y,j,false)+wave(194,y,j,weak)+label(313,y+6,weak?t('Débil','Weak','Fraca'):t('Fuerte','Strong','Forte'),weak?coral:ice,14):label(310,y+6,'?',gold)
    }),
    btn('send',t('Enviar','Send','Enviar'),0,sent)+[t('Chico','Small','Pequeno'),t('Medio','Medium','Médio'),t('Grande','Large','Grande')].map((v,j)=>btn('size',v,j+1,!sent)).join(''),
    progress(step,3,sent?t('1 débil = chico, 2 = medio, 3 = grande.','1 weak = small, 2 = medium, 3 = large.','1 fraca = pequeno, 2 = médio, 3 = grande.'):
     t('Pulsa Enviar para medir el hielo.','Press Send to measure the ice.','Toque em Enviar para medir o gelo.')));
   return done(step===3,miss)
  }
 });

 add('saturn',4,'hexagon',['El viento de seis lados','Six sides of wind','O vento de seis lados'],
  ['Usa las flechas para mover el punto amarillo de esquina en esquina hasta cerrar la figura.',
   'Use the arrows to move the yellow dot from corner to corner until you close the shape.',
   'Use as setas para mover o ponto amarelo de um canto ao outro até fechar a figura.'],({t,draw,btn})=>{
  const vertices=listIndex=>xy(180,90,80,listIndex*60-120);
  const arrows=['→','↘','↙','←','↖','↗'];
  let step=0;
  return (key,i)=>{
   const miss=key==='steer'&&i!==step;
   if(key==='steer'&&!miss)step++;
   draw(background+dot(180,90,89,'#915a43',gold)+dot(180,90,66,'#c98557')+g(180,90,storm(36,coral))+
    list(6,j=>line(...vertices(j),...vertices(j+1),j<step?green:night,6,j<step?'':'gj-ray'))+
    list(6,j=>dot(...vertices(j),j===step+1||j===0&&step===5?11:5,j<step&&!(j===0&&step===5)?green:pale,navy))+
    dot(...vertices(step),12,gold,night),
    arrows.map((a,j)=>btn('steer',a,j)).join(''),
    progress(step,6,miss?t('Mira hacia el punto blanco grande.','Aim for the big white dot.','Mire no ponto branco maior.'):
     t('Sigue el borde, esquina por esquina.','Trace the edge, corner by corner.','Siga a borda, canto por canto.')));
   return done(step===6,miss)
  }
 });

 // Uranus. Indoor models keep the explorer safe on the orbital platform.
 add('uranus',0,'polar-night',['Invierno en el polo','Polar winter','Inverno no polo'],
  ['Enciende todas las luces. Cada botón prende o apaga su lámpara y las de al lado.',
   'Turn on all the lights. Each button switches its lamp and its neighbors on or off.',
   'Acenda todas as luzes. Cada botão liga ou desliga sua lâmpada e as que estão ao lado.'],({t,draw,btn})=>{
  const lamps=Array(7).fill(false);
  let turns=0;
  return (key,i)=>{
   if(key==='light'){
    for(let j=0;j<7;j++)if(Math.abs(j-i)<=1)lamps[j]=!lamps[j];
    turns++
   }
   const lit=lamps.filter(Boolean).length;
   draw(background+path('M0 87L33 65L71 80L115 29L139 63L206 44L257 65L281 35L360 84V180H0Z',steel,1,night)+
    path('M0 135Q93 120 179 144T360 133V180H0Z',ice,1,'#4380a6')+
    lamps.map((on,j)=>hit('light',j,g(33+49*j,88,
     line(0,12,0,48,ice,6)+(on?path('M-9 5L-22 51H22L9 5Z','none',0,'#ffdf7544'):'')+
     dot(0,0,19,on?gold:navy,on?pale:steel,3)+label(0,6,j+1,on?navy:ice)+
     (on?path('M-16-18L-20-24M0-23V-29M16-18L20-24',gold,3):'')))).join(''),
    list(7,j=>btn('light',String(j+1),j)),
    progress(lit,7,turns>=5?t('Al reiniciar, prueba primero los extremos.','After a reset, try the end lamps first.','Ao reiniciar, comece pelas pontas.'):
     t('Vuelve a tocar una luz para apagarla.','Tap a lit lamp to turn it off.','Toque de novo para apagar.')));
   return done(lit===7)
  }
 });

 add('uranus',1,'methane',['El color perdido','The missing color','A cor perdida'],
  ['Copia las tres barras del modelo. Toca cada color para cambiar su nivel de luz.',
   'Match the three bars in the model. Tap each color to change its light level.',
   'Copie as três barras do modelo. Toque em cada cor para mudar seu nível de luz.'],({t,draw,btn})=>{
  const target=[1,3,3],levels=[3,1,0],colors=[coral,green,sky];
  const names=[t('Rojo','Red','Vermelho'),t('Verde','Green','Verde'),t('Azul','Blue','Azul')];
  const display=(bars,copy)=>dot(0,-18,36,'rgb('+bars.map(v=>v*85).join(',')+')',ice)+ring(0,-18,51,11,ice,2)+
   bars.map((v,j)=>{
    const bar=g(-50+j*50,36,list(3,k=>rect(-20,22-k*15,40,12,k<v?colors[j]:navy,steel,3))+label(0,49,v,ice,15));
    return copy?hit('band',j,bar):bar
   }).join('');
  return (key,i)=>{
   if(key==='band')levels[i]=(levels[i]+1)%4;
   const matches=levels.filter((v,j)=>v===target[j]).length;
   draw(rect(7,6,165,168,night,steel)+rect(188,6,165,168,navy,green)+label(89,26,t('Modelo','Model','Modelo'))+label(270,26,t('Tu luz','Your light','Sua luz'),green)+
    g(89,83,display(target,false))+g(270,83,display(levels,true)),
    names.map((v,j)=>btn('band',v+' '+levels[j],j)).join(''),
    progress(matches,3,t('Después de 3, vuelve a 0.','Each level wraps from 3 to 0.','Depois de 3, volta a 0.')));
   return done(matches===3)
  }
 });

 add('uranus',2,'outer-rings',['Dos anillos de colores','Two colorful rings','Dois anéis coloridos'],
  ['Gira los dos filtros. Lleva el círculo y el cuadrado a la línea amarilla y observa.',
   'Turn both filters. Move the dot and the square onto the yellow line, then observe.',
   'Gire os dois filtros. Leve o círculo e o quadrado até a linha amarela e observe.'],({t,draw,btn})=>{
  const angle=[4,2],radii=[53,78],colors=[coral,'#5798ff'];
  return (key,i)=>{
   if(key==='filter')angle[i]=(angle[i]+1)%6;
   const ready=angle.every(a=>!a);
   draw(background+dot(177,90,30,'#47c4c9',ice)+list(4,j=>ring(177,90,33+j*3,33+j*3,steel,1))+
    line(208,90,276,90,gold,6)+g(298,90,satellite,90)+
    radii.map((r,j)=>{
     const [x,y]=xy(177,90,r,angle[j]*60);
     return ring(177,90,r,r,colors[j],4)+hit('filter',j,dot(x,y,16,'transparent')+
      (j?rect(x-9,y-9,18,18,colors[j],pale,2):dot(x,y,10,colors[j],pale)));
    }).join(''),
    btn('filter',t('● Rojo','● Red','● Vermelho'),0)+btn('filter',t('■ Azul','■ Blue','■ Azul'),1)+btn('look',t('Observar','Observe','Observar')),
    ready?t('¡Alineados! Pulsa Observar.','Aligned! Press Observe.','Alinhados! Toque em Observar.'):
     t('Pon las dos marcas frente al satélite.','Line both marks up with the satellite.','Alinhe as duas marcas com o satélite.'));
   return done(key==='look'&&ready,key==='look'&&!ready)
  }
 });

 add('uranus',3,'voyager',['Las lunas escondidas','Hidden moons','Luas escondidas'],
  ['Compara las fotos de Voyager 2. En cada par, marca las dos lunas que cambiaron de lugar.',
   'Compare Voyager 2’s images. In each pair, mark the two moons that moved.',
   'Compare as fotos da Voyager 2. Em cada par, marque as duas luas que mudaram de lugar.'],({t,draw,btn})=>{
  const pairs=[[0,2],[1,2],[0,3],[2,3],[0,1]],found=new Set();
  let step=0;
  return (key,i)=>{
   const miss=key==='mark'&&!pairs[step].includes(i);
   if(key==='mark'&&!miss){
    found.add(i);
    if(found.size===2&&step<4){found.clear();step++}
   }
   const names='ABCD';
   const board=after=>rect(0,0,164,163,navy,steel)+label(82,23,after?t('Después','After','Depois'):t('Antes','Before','Antes'),ice)+
    list(4,j=>{
     const x=22+40*j,base=(step*11+j*5)%4,y=45+23*(after&&pairs[step].includes(j)?3-base:base);
     return hit('mark',j,rect(x-19,28,38,134,'transparent')+line(x,32,x,123,steel,1,'gj-ray')+
      dot(x,y,10,found.has(j)?green:pale,ink)+dot(x-3,y-2,3,steel)+label(x,148,found.has(j)?'✓':names[j],found.has(j)?green:gold));
    });
   const n=step*2+found.size;
   draw(g(8,8,board(false))+g(188,8,board(true)),
    list(4,j=>btn('mark',names[j],j,found.has(j))),progress(n,10,miss?
     t('Ese punto sigue a la misma altura.','That dot stayed at the same height.','Esse ponto ficou na mesma altura.'):
     t('Compara la altura de cada punto.','Compare the height of each dot.','Compare a altura de cada ponto.')));
   return done(n===10,miss)
  }
 });

 add('uranus',4,'light-clock',['Carrera de la luz','Racing sunlight','Corrida da luz'],
  ['Adelanta el reloj hasta que la luz llegue a la Tierra. Luego sigue hasta Urano.',
   'Advance the clock until sunlight reaches Earth. Then keep going to Uranus.',
   'Avance o relógio até a luz chegar à Terra. Depois continue até Urano.'],({t,draw,btn})=>{
  let time=0;
  const history=[];
  return (key,i)=>{
   if(key==='back'&&history.length)time=history.pop();
   const goal=time>=8?160:8;
   const miss=key==='time'&&time+i>goal;
   if(key==='time'&&!miss){
    history.push(time);
    time+=i
   }
   const end=time<=8?50+5*time:90+(time-8)*1.5;
   draw(background+sun(31,83,19)+line(55,83,318,83,steel,2,'gj-ray')+dot(90,83,15,'#378cc1',green)+
    dot(318,83,20,'#5edadd',ice)+g(318,83,ring(0,0,31,8,pale,2),75)+
    line(50,83,end,83,gold,3)+dot(end,83,7,pale,gold)+
    label(90,44,t('Tierra','Earth','Terra'))+label(318,44,t('Urano','Uranus','Urano'))+
    label(90,133,'8 min',time>=8?green:ice)+label(318,133,'160 min',time===160?green:ice)+
    rect(132,117,104,44,night,steel)+label(184,146,time+' min',gold,20),
    [8,40,60].map(v=>btn('time','+'+v,v)).join('')+btn('back',t('Deshacer','Undo','Desfazer'),0,!history.length),
    (160-time)%8&&160-time<60?t('Deshaz el último salto de una hora.','Undo your last one-hour jump.','Desfaça o último salto de uma hora.'):
     miss?t('¡Te pasas! Elige un salto menor.','Too far! Try a smaller jump.','Vai passar! Tente um salto menor.'):
     t('Faltan ','Time left · ','Faltam ')+(time<8?8-time:160-time)+' min');
   return done(time===160,miss)
  }
 });
})();
