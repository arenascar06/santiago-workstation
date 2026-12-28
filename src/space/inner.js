'use strict';
// Rocky worlds. Each discovery in discoveries.js has a matching expedition here.
// Maps, trajectories and time steps are simplified models, not to scale.
(()=>{
 const {add}=SpaceAdventures;
 const ink='#092538',milk='#fff7cf',gold='#ffc64c',mint='#75f7cc',red='#ff8765',ice='#b7e6ff';
 const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const path=(d,fill='none',stroke=ink,w=2,cls='')=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" class="${cls}"/>`;
 const box=(x,y,w,h,fill,r=5,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const dot=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const label=(x,y,s,fill=milk,size=16)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="750" text-anchor="middle" fill="${fill}" stroke="none">${s}</text>`;
 const at=(x,y,art,cls='')=>`<g transform="translate(${x} ${y})"><g class="${cls}">${art}</g></g>`;
 const tap=(key,i,art)=>`<g data-sm="${key}" data-id="${i}" style="cursor:pointer">${art}</g>`;
 const stars=many(35,i=>dot(i*47%360,i*101%148,i%3===0?1.6:.85,'#a4d5ed'));
 const wheel=x=>dot(x,0,8,ink)+dot(x,0,4,ice);
 const rover=box(-22,-16,44,14,gold)+box(-11,-29,22,14,ice)+dot(5,-22,4,ink)+path('M-13-15L-21-35',ink,ice,3)+dot(-21,-35,4,red)+wheel(-15)+wheel(0)+wheel(15);
 const orb=dot(0,0,15,gold)+dot(-3,-3,10,'#ffeb84')+many(8,i=>`<g transform="rotate(${i*45})">${path('M0-19V-24','none',gold,3)}</g>`);
 const crater=r=>dot(0,0,r,'#c0a895','#755f5c')+dot(0,2,r*.77,'#64545a')+dot(0,4,r*.54,'#857677');
 const outcome=(won,wrong)=>won?'done':wrong?'miss':'tap';
 const forward=t=>t('Avanzar','Go','Avançar');

 add('mercury',0,'caloris',['Cruza Caloris','Cross Caloris','Cruze Caloris'],
  ['Lleva el robot hasta la bandera. Elige cuántos espacios saltar. Evita los agujeros.',
   'Guide the rover to the flag. Choose how many spaces to jump. Avoid the holes.',
   'Leve o robô até a bandeira. Escolha quantas casas pular. Evite os buracos.'],
  ({t,draw,btn})=>{
   const holes=[1,3,4,6,8,9];
   let x=0;
   return (key,jump)=>{
    const miss=key&&(x+jump>10||holes.includes(x+jump));
    if(key&&!miss)x+=jump;
    const terrain=box(0,0,360,180,'#797887',0)+many(10,i=>at(17+i*39,20+i*63%152,crater(i%3*6+10)));
    const track=many(11,i=>at(25+31*i,98,holes.includes(i)?crater(14)+label(0,6,'×',milk,20):dot(0,0,11,i<=x?mint:milk,ink)));
    draw(terrain+box(120,9,120,29,ink)+label(180,30,'Caloris')+path('M25 98H335','none',ink,7)+track+
     path('M335 90V47L310 57L335 68',gold)+at(25+x*31,79,rover,miss?'ri-shake':'ri-hop')+
     box(102,134,156,32,ink)+label(180,156,x*155+' / 1550 km',gold),
     many(3,i=>btn('jump','+'+(i+1),i+1)),miss?t('¡Peligro! Busca suelo claro.','Careful! Aim for light ground.','Cuidado! Procure chão claro.'):
     t('Cuenta los espacios desde el robot.','Count spaces from the rover.','Conte as casas a partir do robô.'));
    return outcome(x===10,miss)
   }
  });

 add('mercury',1,'ejecta',['Rocas voladoras','Flying rocks','Rochas voadoras'],
  ['Simula un impacto. Ajusta la fuerza para lanzar una roca a cada caja.',
   'Simulate an impact. Adjust the force to launch one rock into each box.',
   'Simule um impacto. Ajuste a força e lance uma rocha em cada caixa.'],
  ({t,draw,btn})=>{
   const bins=[1,3,5],filled=new Set();
   let force=2;
   return (key,v)=>{
    if(key==='power')force+=v;
    const fire=key==='launch',miss=fire&&(!bins.includes(force)||filled.has(force));
    if(fire&&!miss)filled.add(force);
    const arc=`M38 128q${force*28} -${60+force*26} ${force*56} 0`;
    const shot=fire?`<circle r="7" fill="${milk}" cx="0" cy="0" class="ri-rock"><animateMotion dur=".48s" path="${arc}" fill="freeze"/></circle>`:'';
    const targets=bins.map(b=>at(38+b*56,128,path('M-18 0H18L13 25H-13Z',filled.has(b)?mint:gold)+label(0,18,filled.has(b)?'✓':b,ink))).join('');
    draw(stars+path('M0 143Q80 121 360 144V180H0Z','#776b69')+at(38,133,crater(24))+
     many(5,i=>box(12+i*16,12,12,19,i<force?gold:'#374960',2))+path(arc,'none',ice,2,'ri-arc')+targets+shot,
     btn('power','−',-1,force===1)+btn('launch',t('Lanzar','Launch','Lançar'))+btn('power','+',1,force===5),
     filled.size+'/3 · '+(miss?t('Busca una caja vacía.','Aim for an empty box.','Mire em uma caixa vazia.'):t('Sigue la línea punteada.','Follow the dotted line.','Siga a linha pontilhada.')));
    return outcome(filled.size===3,miss)
   }
  });

 // Three real crater names from MESSENGER; the album illustrations are symbolic.
 // https://science.nasa.gov/photojournal/five-new-crater-names-for-mercury/
 add('mercury',2,'portrait',['Álbum de cráteres','Crater album','Álbum de crateras'],
  ['Mira el dibujo de arriba. Busca el mismo grupo de cráteres abajo y tócalo para tomar la foto.',
   'Look at the sketch on top. Tap the matching group of craters below to take a photo.',
   'Veja o desenho de cima. Toque no mesmo grupo de crateras abaixo para tirar uma foto.'],
  ({t,draw,btn})=>{
   const names=['Rivera','Carolan','Enheduanna'],patterns=[1,3,0],layout=[[3,0,1],[2,3,1],[0,2,3]];
   const picture=p=>crater(21)+at(p%2?-22:22,-13,crater(10))+at(p<2?20:-20,16,crater(8));
   let s=0;
   return (key,v)=>{
    const miss=key&&layout[s][v]!==patterns[s];
    if(key&&!miss&&++s===3)return 'done';
    const scene=box(0,0,360,180,'#6b6779',0)+box(0,0,360,75,ink,0)+at(56,37,picture(patterns[s]))+
     label(220,32,names[s],gold,20)+label(220,55,[t('Pintor','Painter','Pintor'),t('Músico','Musician','Músico'),t('Poeta','Poet','Poeta')][s],ice);
    const shots=many(3,i=>tap('snap',i,at(64+i*116,114,box(-50,-34,100,93,'#3f4657',8)+picture(layout[s][i])+label(0,53,i+1,ice))));
    draw(scene+shots,many(3,i=>btn('snap',t('Foto ','Photo ','Foto ')+(i+1),i)),(s+1)+'/3 · '+(miss?t('Compara los dos cráteres pequeños.','Compare the two small craters.','Compare as duas crateras pequenas.'):t('Encuentra el mismo dibujo.','Find the same pattern.','Encontre o mesmo desenho.')));
    return outcome(false,miss)
   }
  });

 add('mercury',4,'dawn',['Dos amaneceres','Two sunrises','Dois amanheceres'],
  ['Programa el reloj de la base. Suma días de la Tierra hasta llegar a cada marca sin pasarte.',
   'Set the base clock. Add Earth days to reach each mark without going past it.',
   'Ajuste o relógio da base. Some dias da Terra até cada marca sem ultrapassá-la.'],
  ({t,draw,btn})=>{
   const marks=[44,88,176],days=t('días','days','dias');
   let now=0,s=0;
   return (key,v)=>{
    const miss=key&&now+v>marks[s];
    if(key&&!miss)now+=v;
    if(now===marks[s])s++;
    const angle=now/88*Math.PI;
    const sky=box(0,0,360,180,now<88?'#2b5367':'#101f39',0)+stars+at(180-136*Math.cos(angle),97-69*Math.sin(angle),orb)+
     path('M0 104L58 91L116 105L190 95L260 107L305 89L360 99V180H0Z','#555265');
    const dial=box(28,133,304,9,ink)+box(28,133,304*now/176,9,mint)+many(3,i=>at(28+marks[i]*304/176,137,dot(0,0,7,i<s?mint:i===s?gold:ice,ink)+label(0,29,marks[i])));
    draw(sky+dial+label(180,121,now+' '+days),[11,22,55].map(v=>btn('day','+'+v,v)).join(''),
     (miss?t('Prueba un salto más corto.','Try a shorter step.','Tente um passo menor.'):t('Próxima marca','Next mark','Próxima marca'))+' · '+(marks[s]||176)+' '+days);
    return outcome(now===176,miss)
   }
  });

 const cloud=path('M-21 9C-35 8-30-11-17-8Q-9-25 7-11Q29-15 24-3C36-3 33 11 20 9Z','#f1ce95','#bf8544');
 const hill=(x,y)=>path(`M${x-55} 180L${x-10} ${y}h20L${x+55} 180Z`,'#aa533f','#542d3a')+
  path(`M${x-10} ${y}h19l5 13-12-4-9 13-8-7Z`,gold,'#ff8547');
 add('venus',0,'balloon',['Sobre las cumbres','Over the peaks','Sobre os picos'],
  ['Guía el globo. Sube o baja hasta la altura del próximo aro y avanza sin tocar las nubes.',
   'Fly the balloon. Rise or drop to the height of the next ring, then move through the clouds.',
   'Guie o balão. Suba ou desça até a altura do próximo aro e avance sem tocar nas nuvens.'],
  ({t,draw,btn})=>{
   const route=[2,3,1,2];
   let s=0,h=1;
   return (key,v)=>{
    if(key==='air')h+=v;
    const miss=key==='go'&&h!==route[s];
    if(key==='go'&&!miss)s++;
    const field=box(0,0,360,180,'#ae632d',0)+many(4,i=>hill(104+i*72,177-route[i]*38))+
     many(4,i=>many(4,j=>at(104+i*72,142-38*j,j===route[i]?dot(0,0,17,'#13364988',i<s?mint:milk)+label(0,5,i<s?'✓':'→'):j>route[i]?cloud:'')));
    const balloon=path('M-11 0L-6 20H6L11 0Z',ink)+dot(0,-6,15,'#ff634a',ink)+path('M0-19Q-12-7 0 8Q12-7 0-19',gold)+box(-6,13,12,8,'#bff8f7',2);
    draw(field+path(`M14 ${142-h*38}H342`,'none',milk,2,'ri-arc')+at(32+s*72,142-h*38,balloon,miss?'ri-shake':'ri-float'),
     btn('air','↑',1,h===3)+btn('air','↓',-1,h===0)+btn('go',forward(t)),
     s+'/4 · '+(miss?t('Alinea la línea con el aro.','Line up with the ring.','Alinhe a linha com o aro.'):t('Cruza los cuatro aros.','Fly through all four rings.','Passe pelos quatro aros.')));
    return outcome(s===4,miss)
   }
  });

 add('venus',1,'lava',['Puente de lava','Lava bridge','Ponte de lava'],
  ['Usa las dos compuertas para guiar la lava a cada grieta. Enfríala para formar dos puentes.',
   'Use two gates to guide lava into both gaps. Cool it down to build two bridges.',
   'Use as duas comportas para levar lava a cada buraco. Deixe esfriar para formar duas pontes.'],
  ({t,draw,btn})=>{
   let gate=0,hot=-1;
   const solid=new Set(),spots=[49,134,226,311];
   return (key,v)=>{
    if(key==='gate')gate^=v;
    const ready=gate===1||gate===2;
    const miss=key==='flow'&&(!ready||solid.has(gate));
    if(key==='flow'&&!miss)hot=gate;
    if(key==='cool'){solid.add(hot);hot=-1}
    const source=hill(180,6)+box(0,30,360,150,'#4a2d38',0)+path('M170 8L152 29H208L190 8Z','#f87428','none');
    const stream=(d,on)=>path(d,'none',ink,16)+path(d,'none',on?'#ff712c':'#99604d',10)+(on?path(d,'none','#ffe274',4,'ri-flow'):'');
    const route=stream('M180 17V41',true)+many(2,i=>stream('M180 41L'+(92+i*176)+' 79',gate>>1===i))+
     many(4,i=>stream(`M${i<2?92:268} 79L${spots[i]} 119`,i===gate));
    const road=box(0,136,360,36,'#955545')+path('M2 154H358','none',milk,2,'ri-arc')+
     spots.map((x,i)=>at(x,128,i===0||i===3?box(-17,-29,34,22,ink)+label(0,-12,'×',red,20):
      box(-23,-10,46,47,solid.has(i)?'#647d91':hot===i?'#ff712c':ink)+label(0,22,solid.has(i)?'✓':hot===i?'≈':'↓',milk,23))).join('');
    const gates=[[180,41],[92+(gate>>1)*176,79]].map(([x,y],i)=>dot(x,y,13,ink,milk)+label(x,y+6,i+1)).join('');
    draw(source+route+road+gates+at(28,157,rover),btn('gate','1 '+(gate&2?'←':'→'),2,hot>=0)+btn('gate','2 '+(gate&1?'←':'→'),1,hot>=0)+
     btn('flow',t('Lava','Lava','Lava'),0,hot>=0)+btn('cool',t('Enfriar','Cool','Esfriar'),0,hot<0),
     solid.size+'/2 · '+(hot>=0?t('¡Ahora enfría la lava!','Cool the lava now!','Esfrie a lava agora!'):miss?t('Apunta a una flecha.','Aim for an arrow.','Mire em uma seta.'):t('1 cambia el primer desvío. 2 cambia el segundo.','1 turns the first gate. 2 turns the second.','1 muda o primeiro desvio. 2 muda o segundo.')));
    return outcome(solid.size===2,miss)
   }
  });

 const probe=box(-31,-8,62,16,'#367cba',1)+many(5,i=>path('M'+(-24+i*12)+' -7v14','none',ice,1.5))+box(-9,-13,18,26,gold)+path('M-11 11Q0 31 11 11Z',milk);
 add('venus',2,'magellan',['Bajo las nubes','Beneath the clouds','Sob as nuvens'],
  ['El radar puede ver a través de las nubes. Explora dos zonas a la vez y encuentra tres pares.',
   'Radar can see through the clouds. Scan two areas at a time to find three matching pairs.',
   'O radar enxerga através das nuvens. Explore duas áreas por vez e encontre três pares iguais.'],
  ({t,draw,btn})=>{
   const map=[1,0,2,0,2,1],locked=new Set();
   let open=[];
   return (key,v)=>{
    let miss=false;
    if(key){
     if(open.length===2)open=[];
     open.push(v);
     if(open.length===2){
      miss=map[open[0]]!==map[v];
      if(!miss){open.forEach(i=>locked.add(i));open=[]}
     }
    }
    const views=[path('M-26 11L-11-15L0 2L10-9L26 11Z',gold),crater(15),path('M-23-8L-10-8L-4 4H6L14-8H23V14H-23Z',red)];
    const scan=key?path(`M180 28L${30+v*60} 71h1Z`,'none',mint,3,'ri-flow'):'';
    const tiles=many(6,i=>tap('ping',i,at(30+i*60,104,box(-27,-41,54,81,locked.has(i)?'#176458':'#28435d')+
     (locked.has(i)||open.includes(i)?views[map[i]]:at(0,0,cloud,'ri-float'))+label(0,33,(i+1)+(locked.has(i)?' ✓':'')))));
    draw(stars+at(180,24,probe)+scan+tiles,many(6,i=>btn('ping',i+1,i,locked.has(i)||(open.length===1&&open[0]===i))),
     locked.size/2+'/3 · '+(miss?t('Recuerda dónde están y busca otro par.','Remember these spots and try another pair.','Lembre destes locais e tente outro par.'):t('Busca dos paisajes iguales.','Find two matching landscapes.','Encontre duas paisagens iguais.')));
    return outcome(locked.size===6,miss)
   }
  });

 // Maat Mons, February to October 1991. These are three views of one change.
 add('venus',3,'vent',['El volcán cambió','A changing volcano','O vulcão mudou'],
  ['Compara los dos mapas. Toca la abertura que creció. Confírmala en tres vistas distintas.',
   'Compare the maps. Tap the opening that grew. Check it from three different views.',
   'Compare os mapas. Toque na abertura que cresceu. Confira em três vistas diferentes.'],
  ({t,draw,btn})=>{
   const positions=[[39,49],[111,48],[41,110],[112,109]];
   let angle=0;
   return (key,v)=>{
    const miss=key&&v!==angle;
    if(key&&!miss&&++angle===3)return 'done';
    const map=after=>box(-2,18,158,149,'#784a47')+label(77,15,after?t('Oct','Oct','Out')+' 1991':t('Feb','Feb','Fev')+' 1991')+
     positions.map(([x,y],i)=>{
      const n=(i-angle+4)%4,r=[10,16,12,14][n];
      const vent=after&&n===0?path('M-17 4Q-26-12-8-11Q3-21 15-9Q25 11 6 15Q-5 16-17 4Z','#271f32','#ffb452',4):dot(0,0,r,'#271f32','#ffb452');
      return tap('spot',i,at(x,y,box(-33,-29,66,61,'transparent',6,'none')+dot(0,0,r+7,'#a0684c')+vent+label(0,30,i+1)));
     }).join('');
    draw(at(12,6,map(false))+at(196,6,map(true)),many(4,i=>btn('spot',i+1,i)),
     (angle+1)+'/3 · '+(miss?t('Busca el círculo que cambió de forma.','Find the circle that changed shape.','Procure o círculo que mudou de forma.'):t('Mismo lugar, ocho meses después.','Same place, eight months later.','Mesmo lugar, oito meses depois.')));
    return outcome(false,miss)
   }
  });

 const moon=dot(0,0,18,ice)+dot(8,-5,18,'#142d44');
 const water=h=>path(`M0 ${h}${'q15 8 30 0t30 0'.repeat(6)}V180H0Z`,'#1878a3',ice);
 const lighthouse=path('M-14 0L-8-43H8L14 0Z',milk)+path('M-10-31H10L12-20H-12Z',red)+box(-9,-53,18,11,gold,2)+path('M-13-54L0-64L13-54Z',red);
 add('earth',0,'tide',['Puerto de mareas','Tidal harbor','Porto das marés'],
  ['Haz avanzar el tiempo. Pasa sobre las rocas con la marea alta y bajo el puente con la baja.',
   'Move time forward. Sail over the rocks at high tide and under the bridge at low tide.',
   'Avance o tempo. Passe pelas pedras na maré alta e sob a ponte na maré baixa.'],
  ({t,draw,btn})=>{
   let hour=0,s=0;
   const sea=[134,104,74,104],goal=[2,0,2];
   return (key)=>{
    if(key==='wait')hour=(hour+1)%4;
    const miss=key==='sail'&&hour!==goal[s];
    if(key==='sail'&&!miss)s++;
    const boat=path('M-24-6H24L15 6H-16Z',red)+path('M0-6V-44L19-12H0Z',milk);
    const quay=path('M75 180L116 94L144 180M255 180L297 102L326 180Z','#7f6a6d')+
     path('M163 180V80H247V180','none',gold,12)+box(155,65,100,16,ice);
    const level=[t('Marea baja','Low tide','Maré baixa'),'↑',t('Marea alta','High tide','Maré alta'),'↓'][hour];
    draw(stars+at(318,31,moon)+quay+water(sea[hour])+label(86,27,level)+
     at(34+86*s,sea[hour]-3,boat,miss?'ri-shake':'ri-float'),
     btn('wait',t('Esperar','Wait','Esperar'))+btn('sail',t('Navegar','Sail','Navegar')),
     s+'/3 · '+(miss?(s===1?t('Espera la marea baja para pasar bajo el puente.','Wait for low tide to sail under the bridge.','Espere a maré baixa para passar sob a ponte.'):
      t('Espera la marea alta para pasar sobre las rocas.','Wait for high tide to clear the rocks.','Espere a maré alta para passar pelas pedras.')):
      s===1?t('El mástil debe pasar bajo el puente.','The mast must clear the bridge.','O mastro deve passar sob a ponte.'):
     t('El mar debe cubrir las rocas.','The rocks must be underwater.','O mar precisa cobrir as pedras.')));
    return outcome(s===3,miss)
   }
  });

 add('earth',1,'rain',['Del mar a la nube','From sea to cloud','Do mar à nuvem'],
  ['Lleva agua a la planta. Calienta el mar, enfría el vapor, mueve la nube y haz llover.',
   'Water the plant. Heat the ocean, cool the vapor, move the cloud, then make it rain.',
   'Regue a planta. Aqueça o mar, esfrie o vapor, mova a nuvem e faça chover.'],
  ({t,draw,btn})=>{
   let s=0,x=75;
   const wind=[-1,1],destinations=[75,167,259];
   return (key,v)=>{
    const miss=key&&![['heat'],['cool'],['wind','rain']][s]?.includes(key);
    let dry=false;
    if(key&&!miss){
     if(key==='wind')x+=v*92;
     else if(key==='rain'&&x!==259)dry=true;
     else s++
    }
    const ground=path('M0 0H360V180H0Z','#316fa0')+water(119)+path('M134 180Q165 121 225 121H360V180Z','#62894c')+
     at(41,35,orb)+path('M259 135V96M259 118q25-3 23-23q-23 3-23 23M259 122q-22 0-23-17q21 0 23 17',s===3?mint:'#bcbc47')+
     many(3,i=>path('M'+destinations[i]+' 64V93','none',milk,2,'ri-arc'));
    const vapor=many(3,i=>path(`M${61+i*14} 114q10-12 0-25t0-25`,'none',milk,4,'ri-flow'));
    const drops=many(5,i=>path(`M${x-28+i*14} 47v46`,'none',ice,3,'ri-flow'));
    const hints=[t('El Sol evapora el agua.','The Sun evaporates water.','O Sol evapora a água.'),t('Enfría el vapor para formar gotitas.','Cool the vapor to make droplets.','Esfrie o vapor para formar gotinhas.'),t('Pon la nube sobre la planta.','Move the cloud above the plant.','Leve a nuvem até a planta.')];
    draw(ground+(s===1?vapor:s>=2?at(x,37,cloud,'ri-float'):'')+(dry||s===3?drops:''),
     btn('heat',t('Calentar','Heat','Aquecer'))+btn('cool',t('Enfriar','Cool','Esfriar'))+btn('rain',t('Lluvia','Rain','Chuva'))+
     wind.map(d=>btn('wind',d<0?'←':'→',d,s<2||!destinations.includes(x+d*92))).join(''),
     hints[s]||'✓');
    return outcome(s===3,miss||dry)
   }
  });

 add('earth',3,'sonar',['Montañas submarinas','Underwater peaks','Montanhas submarinas'],
  ['Usa el sonar. Por cada segundo que tarda el eco, cuenta 750 metros de profundidad.',
   'Use sonar. For every second the echo takes to return, count 750 meters of depth.',
   'Use o sonar. Para cada segundo que o eco leva para voltar, conte 750 metros de profundidade.'],
  ({t,draw,btn})=>{
   const depths=[4,2,1,3];
   let s=0,ping=false;
   return (key,v)=>{
    if(key==='echo')ping=true;
    const miss=key==='depth'&&v!==depths[s];
    if(key==='depth'&&!miss){ping=false;if(++s===4)return 'done'}
    const x=45+90*s,bottom=44+depths[s]*30;
    const seafloor=many(4,i=>i<s||i===s&&ping?at(45+i*90,44+depths[i]*30,path('M-45 130V25L0 0L45 25V130Z','#897e6a',gold)):'');
    const sonar=ping?path(`M${x-8} 44V${bottom}h16V44`,'none',mint,4,'ri-flow')+label(x,17,depths[s]+' s',mint):'';
    draw(water(38)+seafloor+at(x,38,path('M-30-8H30L20 7H-20Z',red)+box(-16,-17,26,9,milk,2))+sonar,
     btn('echo',t('Sonar','Sonar','Sonar'))+many(4,i=>btn('depth',750*(i+1)+' m',i+1,!ping)),
     miss?Array(depths[s]).fill(750).join(' + ')+' = ? m':
      ping?depths[s]+' × 750 m = ?':t('Toca Sonar para medir el eco.','Tap Sonar to time the echo.','Toque em Sonar para medir o eco.'));
    return outcome(false,miss)
   }
  });

 add('earth',4,'beacon',['El faro de la isla','Island lighthouse','Farol da ilha'],
  ['Memoriza el orden de las luces de la costa. Repite la señal para encender el faro.',
   'Remember the order of the lights along the coast. Repeat the signal to light the beacon.',
   'Memorize a ordem das luzes da costa. Repita o sinal para acender o farol.'],
  ({t,draw,btn})=>{
   const pattern=[2,4,1,3,2];
   let size=3,pos=0,show=true;
   return (key,v)=>{
    const miss=key==='light'&&v!==pattern[pos];
    if(key==='start'||miss){show=miss||!show;pos=0}
    if(key==='light'&&!miss&&++pos===size){size++;pos=0;show=true}
    const city=many(4,i=>tap('light',i+1,at(37+68*i,133-i*13,
     (show?pattern.slice(0,size).map((n,k)=>n===i+1?`<circle class="ri-light" cx="0" cy="-20" r="36" fill="#ffda4599" style="animation-delay:${k*.85}s"/>`:'').join(''):'')+
     box(-24,-46,48,52,'#163347')+many(6,j=>box(-16+12*(j%3),-37+Math.floor(j/3)*12,8,9,i+1===v?mint:gold,1))+label(0,0,i+1))));
    draw(stars+path('M0 104L360 50V180H0Z','#35504f')+water(142)+city+at(309,134,lighthouse)+
     (size>5?path('M303 90L0 36V72Z','#ffe57691','none'):label(180,32,pattern.slice(0,size).map((n,i)=>show||i<pos?n:'?').join('　'),gold,22)),
     many(4,i=>btn('light',i+1,i+1,show))+btn('start',show?t('Listo','Ready','Pronto'):t('Ver','Show','Ver')),
     Math.min(3,size-2)+'/3 · '+(miss?t('Mira el orden otra vez.','Look again at the order.','Veja a ordem de novo.'):show?t('Memoriza y toca Listo.','Memorize, then tap Ready.','Memorize e toque em Pronto.'):t('Repite los números.','Repeat the numbers.','Repita os números.')));
    return outcome(size>5,miss)
   }
  });

 const desert=box(0,0,360,180,'#b95c44',0)+path('M0 110L79 45L163 116L246 62L360 134V180H0Z','#d17754','#e89365');
 add('mars',2,'dunes',['Arena oscura','Dark sand','Areia escura'],
  ['Usa las flechas para mover arena de una duna a otra. Ajusta cada duna a su marca.',
   'Use the arrows to blow sand between dunes. Make each dune reach its mark.',
   'Use as setas para mover areia de uma duna para outra. Ajuste cada duna à sua marca.'],
  ({t,draw,btn})=>{
   const piles=[5,2,0],targets=[2,1,4];
   return (key,v)=>{
    const a=Math.floor(v/10),b=v%10;
    if(key){piles[a]--;piles[b]++}
    const field=many(3,i=>at(67+i*113,150,
     many(piles[i],j=>at(0,-j*20,path('M-48 0Q-35-22-17-18Q10-25 48 0Z','#424363','#262841')))+
     path('M-49 -'+(targets[i]*20)+'h98','none',milk,3,'ri-arc')+
     box(-39,0,78,28,ink)+label(0,20,(i+1)+' · '+piles[i]+'/'+targets[i],piles[i]===targets[i]?mint:gold)));
    const gust=key?path(`M${67+a*113} 27q${56*(b-a)} -28 ${113*(b-a)} 0`,'none',ice,4,'ri-flow'):'';
    draw(desert+field+gust,[1,10,12,21].map(n=>{
     const i=Math.floor(n/10),j=n%10;
     return btn('gust',i<j?(i+1)+' → '+(j+1):(j+1)+' ← '+(i+1),n,!piles[i]||piles[j]===6)
    }).join(''),t('La flecha indica adónde va la arena.','The arrow shows where the sand goes.','A seta indica para onde vai a areia.'));
    return outcome(piles.every((h,i)=>h===targets[i]))
   }
  });

 add('mars',3,'relay',['Correo a la Tierra','Mail to Earth','Correio para a Terra'],
  ['Envía la foto del robot a la Tierra. Usa las naves como puentes sin atravesar el planeta.',
   'Send the rover’s photo to Earth. Relay it between spacecraft without crossing the planet.',
   'Envie a foto do robô para a Terra. Passe pelas naves sem cruzar o planeta.'],
  ({t,draw,btn})=>{
   const nodes=[[48,108],[142,31],[259,149],[251,65],[329,39]];
   // Each valid hop is above the Martian horizon. The last relay is optional.
   const range=138,route=[0];
   return (key,v)=>{
    const [x,y]=nodes[route.at(-1)], [u,w]=nodes[v]||[0,0];
    const miss=key==='send'&&(Math.hypot(x-u,y-w)>range||route.includes(v));
    if(key==='send'&&!miss)route.push(v);
    const signal=many(route.length-1,i=>path('M'+nodes[route[i]].join(' ')+'L'+nodes[route[i+1]].join(' '),'none',mint,4,'ri-flow'));
    const icons=nodes.map(([cx,cy],i)=>at(cx,cy,i===0?rover:tap('send',i,(i===4?dot(0,0,22,'#3897cd',milk)+path('M-18-8L-1-17L9-8L-4 5L-2 15L-11 8Z',mint):probe)+
     label(0,i===2?-22:37,i===4?t('Tierra','Earth','Terra'):i)))).join('');
    const loc=nodes[route.at(-1)];
    draw(stars+dot(115,229,134,'#e9815d','#fcac68')+path('M0 132L47 118L92 124L145 125L205 174H0Z','#c4583e')+
     dot(...loc,range,'#87ecfe21','#81c6d8')+signal+icons+at(loc[0]+24,Math.max(14,loc[1]-26),box(-12,-9,24,18,milk,2)+path('M-9 5L-1-5L9 5Z',red), 'ri-float'),
     many(3,i=>btn('send',i+1,i+1,route.includes(i+1)))+btn('send',t('Tierra','Earth','Terra'),4),
     miss?t('Elige una nave en el espacio dentro del círculo.','Choose a spacecraft inside the circle, above Mars.','Escolha uma nave dentro do círculo, acima de Marte.'):
      t('El círculo marca el alcance de la señal.','The circle shows the radio range.','O círculo mostra o alcance do sinal.'));
    return outcome(route.at(-1)===4,miss)
   }
  });

 add('mars',4,'dust',['Rescata al robot','Rescue the rover','Resgate o robô'],
  ['Limpia el panel solar en tres pasadas. Toca una fila o una columna para quitarle el polvo.',
   'Clean the solar panel in three strokes. Tap a row or column to sweep away its dust.',
   'Limpe o painel solar com três passadas. Toque em uma linha ou coluna para tirar a poeira.'],
  ({t,draw,btn})=>{
   const start=[1,3,4,5,6,7,9,11],dust=new Set(start);
   let moves=0;
   const swept=(i,v)=>v<3?Math.floor(i/4)===v:i%4===v-3;
   return (key,v)=>{
    if(key){
     for(const i of dust)if(swept(i,v))dust.delete(i);
     moves++
    }
    const miss=moves===3&&dust.size>0;
    if(miss){moves=0;start.forEach(i=>dust.add(i))}
    const cells=many(12,i=>at(30+52*(i%4),36+44*Math.floor(i/4),
     box(0,0,50,42,'#265593',3,ice)+path('M25 1V41M1 21H49','none',ice,1)+
     (dust.has(i)?box(1,1,48,40,'#d78661',4,'none')+many(6,j=>dot(7+j*7,7+j*13%28,3,'#ab5335')):'')));
    const marks=many(7,i=>i<3?tap('wipe',i,label(15,62+44*i,'ABC'[i])):tap('wipe',i,label(55+(i-3)*52,27,i-2)));
    const brush=key&&!miss?(v<3?at(31,37+44*v,box(0,0,9,42,milk),'ri-brush-x'):at(30+52*(v-3),36,box(0,0,50,9,milk),'ri-brush-y')):'';
    draw(desert+at(300,34,orb)+box(7,5,239,171,ink)+cells+marks+brush+at(300,151,rover)+box(262,72,76,23,ink)+box(265,75,70*(12-dust.size)/12,17,mint,3),
     many(7,i=>btn('wipe',i<3?'ABC'[i]:i-2,i,!Array.from(dust).some(n=>swept(n,i)))),
     miss?t('Prueba de nuevo. Busca líneas completas.','Try again. Look for full lines.','Tente de novo. Procure linhas completas.'):
      moves+'/3 · '+t('Letras para filas. Números para columnas.','Letters for rows. Numbers for columns.','Letras para linhas. Números para colunas.'));
    return outcome(!dust.size,miss)
   }
  });
})();
