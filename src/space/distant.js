'use strict';
// Instrument scales and paths are illustrations. The simulated exoplanet
// experiments never imply that we have measured surface conditions there.
(()=>{
 const {add}=SpaceAdventures;
 const gold='#ffcf65',mint='#6af6d2',ice='#d5f4ff',hot='#ff8161',blue='#4e8df4',dark='#102339';
 const times=(count,make)=>Array.from({length:count},(_,i)=>make(i)).join('');
 const area=(x,y,w,h,fill,r=6)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}"/>`;
 const dot=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
 const line=(d,stroke=ice,w=2)=>`<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none"/>`;
 const txt=(x,y,text,fill=ice,size=15)=>`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}">${text}</text>`;
 const group=(transform,body)=>`<g transform="${transform}">${body}</g>`;
 const at=(x,y,body)=>group(`translate(${x} ${y})`,body);
 const hit=(key,i,body)=>`<g data-sm="${key}" data-id="${i}">${body}</g>`;
 const stars=times(29,i=>dot((i*79+11)%360,(i*31+7)%176,i%4===1?1.4:.8,'#abddff96'));
 const fx=(name,body)=>`<g class="sd-${name}">${body}</g>`;
 const sun=(x,y,r,color=gold)=>at(x,y,fx('flare',dot(0,0,r*1.22,color+'44')+dot(0,0,r*1.1,color+'66'))+
  dot(0,0,r,color)+dot(-r*.25,-r*.18,r*.6,'#ffffdd45')+dot(-r*.4,-r*.34,r*.18,'#fffddbaa'));
 const ship=(x,y)=>at(x,y,fx('float',area(-13,-9,26,18,ice)+area(-9,-6,13,7,blue)+
  line('M-13 0h-9m35 0h9M0-8v-6',gold,3)+area(-28,-6,10,12,blue,1)+area(18,-6,10,12,blue,1)+dot(0,-14,3,hot)));
 const cloud=(x,y,c)=>at(x,y,fx('float',dot(-12,1,8,c)+dot(0,-4,12,c)+dot(12,0,9,c)+area(-12,0,24,9,c)));
 const clamp=(v,low,high)=>Math.min(high,Math.max(low,v));
 const missed=(v,t)=>v?t('¡Casi! ','Almost! ','Quase! '):'';
 const send=t=>t('Enviar','Send','Enviar'),check=t=>t('Probar','Test','Testar');
 const spin=(n,r)=>n.map((_,i)=>[Math.sin(i*2*Math.PI/n.length)*r,-Math.cos(i*2*Math.PI/n.length)*r]);
 const band=(x,y,n,active,color)=>times(n,i=>area(x+i*19,y,15,10,i<active?color:'#38546d',3));

 // Neptune. https://science.nasa.gov/neptune/neptune-facts/
 add('neptune',0,'watch',['Un día en Neptuno','A day on Neptune','Um dia em Netuno'],
  ['En cuatro horas el punto da un cuarto de vuelta a la derecha. ¿Dónde estará después?',
   'Every four hours the dot turns a quarter circle clockwise. Where will it be next?',
   'Em quatro horas o ponto gira um quarto de volta para a direita. Onde ele vai parar?'],
  ({t,draw,btn})=>{
   const turns=[1,2,3,1],points=[[0,-63],[63,0],[0,63],[-63,0]];
   let step=0,pos=0;
   return (key,v)=>{
    const ok=key==='predict'&&v===(pos+turns[step])%4;
    if(ok){step++;pos=v}
    draw(stars+at(96,90,dot(0,0,55,'#2259ba',blue)+line('M-45-25Q0-40 45-24M-48 17Q0 0 48 17','#5f9dff',7)+
     line('M-40 27Q-12 24-7 29',ice,3)+area(-22,-5,32,12,'#071e60')+
     times(4,i=>group(`rotate(${90*i})`,line('M23-60Q47-53 57-27l-9-5m9 5 3-9',gold,3)))+
     points.map(([x,y],i)=>hit('predict',i,dot(x,y,17,i===pos?mint:dark,ice)+txt(x,y+6,'ABCD'[i],i===pos?dark:ice,18))).join(''))+
     area(190,31,158,118,dark,16)+txt(269,59,t('Dentro de','In','Daqui a'))+txt(269,93,((turns[step]||0)*4)+' h',gold,28)+
     txt(269,117,t('4 h por flecha','4 h per arrow','4 h por seta'),ice,14)+band(232,128,4,step,mint),
     times(4,i=>btn('predict','ABCD'[i],i)),
     key&&!ok?t('Por cada cuatro horas, sigue una flecha amarilla.','Follow one gold arrow for every four hours.','Siga uma seta amarela a cada quatro horas.'):
     t('Empieza en el punto verde.','Start at the green dot.','Comece no ponto verde.')+' '+step+'/4');
    return step===4?'done':ok?'good':key?'miss':'tap'
   }
  });

 add('neptune',1,'drift',['Atrapanubes','Cloud catcher','Caça às nuvens'],
  ['Deja que el viento mueva las nubes. Atrapa cada una cuando pase por el aro de su fila.',
   'Let the wind move the clouds. Catch each one as it passes through the ring in its row.',
   'Deixe o vento mover as nuvens. Pegue cada uma quando passar pelo círculo da sua fila.'],
  ({t,draw,btn})=>{
   const pos=[1,4,0],speed=[1,2,-1],frozen=new Set();
   return (key,v)=>{
    if(key==='wind')pos.forEach((x,i)=>{if(!frozen.has(i))pos[i]=(x+5+speed[i])%5});
    const miss=key==='net'&&pos[v]!==2;
    if(key==='net'&&!miss)frozen.add(v);
    draw(times(3,j=>{
     const y=32+j*57;
     return hit('net',j,area(4,y-26,352,53,['#1856a0','#174478','#12285e'][j],10)+txt(20,y+5,'ABC'[j],gold)+
      at(46,y-5,fx('gust',times(6,q=>line(`M${q*46}-12h21m-10 21h14`,'#99daff55',2))))+
      times(5,i=>dot(66+i*57,y,3,ice))+dot(180,y,24,'none',frozen.has(j)?mint:gold)+
      cloud(66+pos[j]*57,y,frozen.has(j)?mint:ice)+txt(328,y+6,['→','→→','←'][j],ice,16))
    }),btn('wind',t('Viento','Wind','Vento'))+times(3,i=>btn('net','ABC'[i]+(frozen.has(i)?' ✓':''),i,frozen.has(i))),
    miss?t('Espera a que la nube esté dentro del aro.','Wait for the cloud to reach the ring.','Espere a nuvem entrar no círculo.'):
    t('Mueve el viento. Toca la letra de la nube que esté en el centro.','Blow the wind. Tap the letter of a cloud in the center.','Sopre o vento. Toque na letra da nuvem que estiver no centro.'));
    return frozen.size===3?'done':miss?'miss':key==='net'?'good':'tap'
   }
  });

 add('neptune',2,'vanished',['Tormenta fantasma','Ghost storm','Tempestade fantasma'],
  ['Cambia de año. Busca la tormenta que desapareció y mide su ancho con la regla.',
   'Switch years. Find the missing storm and measure its width with the ruler.',
   'Mude o ano. Ache a tempestade que sumiu e meça a largura dela com a régua.'],
  ({t,draw,btn})=>{
   let late=false,seen=false,found=false,w=20;
   const bands=[44,89,134],centers=[112,201,70];
   return (key,v)=>{
    if(key==='year'){late=!late;seen=true}
    if(key==='width')w=clamp(w+v,20,100);
    const miss=key==='spot'&&(!seen||v!==1);
    if(key==='spot'&&!miss)found=true;
    const ellipse=(x,y,r)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="13" fill="#102755" stroke="#367ecd" stroke-width="3"/>`;
    draw(area(6,16,274,150,'#275dae',22)+bands.map((y,i)=>{
     const band=line(`M20 ${y}h243`,'#4c8ad8',25)+(!late||i!==1?ellipse(centers[i],y,[17,35,22][i]):'')+txt(27,y+5,'ABC'[i]);
     return found?band:hit('spot',i,band)
    }).join('')+area(290,20,65,42,dark)+txt(322,47,late?'1994':'1989',gold)+
     dot(322,110,27,'#259cda',ice)+line('M308 98l11 4 2 15 11 4 7-13',mint,10)+
     (found?line(`M${201-w/2} 70v38m0-19h${w}m0-19v38`,gold,3)+ellipse(201,89,35)+line(`M${201-w/2} 109h${w}`,gold,3):''),
     !found?btn('year',late?'1989':'1994')+times(3,i=>btn('spot','ABC'[i],i)):btn('width','−',-10,w===20)+btn('width','+',10,w===100)+btn('read',t('Medir','Measure','Medir')),
     !seen?t('Mira la otra foto antes de elegir.','Look at the other photo first.','Veja a outra foto antes de escolher.'):
     !found?missed(miss,t)+t('¿Qué franja perdió la mancha?','Which band lost a spot?','Qual faixa perdeu a mancha?'):
     w===70?t('¡Ya coincide! Toca Medir.','It fits! Tap Measure.','Encaixou! Toque em Medir.'):
     w<70?t('Alarga la regla con + hasta los bordes.','Use + to reach both edges.','Use + até a régua tocar as bordas.'):
     t('Acorta la regla con − hasta los bordes.','Use − to fit the ruler between the edges.','Use − até a régua caber entre as bordas.'));
    if(key==='read')return w===70?'done':'miss';
    return miss?'miss':'tap'
   }
  });

 add('neptune',3,'windmeter',['Cazavientos','Wind chaser','Caça ao vento'],
  ['El viento empuja la sonda. Ajusta la fuerza del motor en sentido contrario para estabilizarla.',
   'Wind pushes your probe. Balance it with the same thrust in the opposite direction.',
   'O vento empurra a sonda. Equilibre com a mesma força no sentido contrário.'],
  ({t,draw,btn})=>{
   const gusts=[2,-3,4];let power=0,i=0;
   return (key,v)=>{
    if(key==='power')power=clamp(power+v,-4,4);
    let wind=gusts[i];
    const ready=power+wind===0,locked=key==='hold'&&ready;
    if(locked&&++i<3){power=0;wind=gusts[i]}
    const sign=n=>n>0?'→':n<0?'←':'·';
    draw(stars+area(10,8,340,48,dark)+txt(90,28,t('Viento','Wind','Vento'))+txt(270,28,t('Motor','Engine','Motor'))+
     txt(90,48,sign(wind).repeat(Math.abs(wind)),gold,19)+txt(270,48,power?sign(power).repeat(Math.abs(power)):'0',mint,19)+
     line('M180 66V127',mint,2)+times(9,k=>dot(28+k*38,102,4,k===4?mint:'#7094a5'))+
     ship(clamp(180+(wind+power)*19,28,332),97)+txt(180,158,i+'/3 · '+t('Mediciones','Readings','Medições'),gold),
     btn('power','←',-1,power===-4)+btn('hold',t('Medir','Measure','Medir'))+btn('power','→',1,power===4),
     wind+power?t('Usa el motor para volver a la línea verde.','Use the engine to return to the green line.','Use o motor para voltar à linha verde.'):
     t('¡Sonda centrada! Toca Medir.','Centered! Tap Measure.','Sonda no centro! Toque em Medir.'));
    return i===3?'done':locked?'good':key==='hold'?'miss':'tap'
   }
  });

 add('neptune',4,'reserve',['Cuatro horas de luz','Four hours of light','Quatro horas de luz'],
  ['La luz va en camino. Usa tus cuatro cargas para salvar la base hasta que llegue.',
   'Light is on its way. Use four charges to keep the base running until it arrives.',
   'A luz está a caminho. Use quatro cargas para manter a base até ela chegar.'],
  ({t,draw,btn})=>{
   const loads=[[1,0],[0,1],[1,1],[0,0]],names=[t('Calor','Heat','Calor'),t('Radio','Radio','Rádio')];
   let flags=[0,0],h=0;
   return (key,v)=>{
    if(key==='set')flags[v]^=1;
    const match=flags.every((f,i)=>f===loads[h][i]);
    if(key==='hour'&&match){h++;flags=[0,0]}
    draw(stars+sun(28,36,17)+dot(331,36,23,blue,ice)+line('M55 36H303','#527085',3)+
     times(5,i=>dot(56+i*61,36,i===h?9:4,i<=h?gold:ice))+txt(180,66,h+' / 4 h')+
     times(2,i=>hit('set',i,area(18+i*169,80,154,66,dark)+txt(95+i*169,103,names[i])+
      dot(67+i*169,125,9,loads[h]?.[i]?gold:'#445669')+area(99+i*169,116,31,18,flags[i]?mint:'#56667a')+
      dot(108+i*169+13*flags[i],125,7,ice)))+band(142,158,4,[4,3,2,0,0][h],mint),
     names.map((n,i)=>btn('set',n+(flags[i]?' ✓':''),i)).join('')+btn('hour','+1 h'),
     t('Activa solo los equipos con luz amarilla. Avanza una hora.','Switch on only devices with yellow lights. Advance an hour.','Ligue só os aparelhos com luz amarela. Avance uma hora.'));
    return h===4?'done':key==='hour'?match?'good':'miss':'tap'
   }
  });

 // Proxima Centauri b. https://science.nasa.gov/exoplanet-catalog/proxima-centauri-b/
 // https://science.nasa.gov/exoplanets/facts/ (radial velocity)
 add('proxima',0,'parallax',['El salto de la estrella','Star hop','O salto da estrela'],
  ['Mira desde ambos lados de la órbita. La estrella más cercana parece moverse más.',
   'Look from both sides of the orbit. The nearest star seems to shift the most.',
   'Olhe dos dois lados da órbita. A estrela mais próxima parece se mover mais.'],
  ({t,draw,btn})=>{
   let right=false,seen=false,measured=0;
   const shifts=[12,55,27];
   return (key,v)=>{
    if(key==='side'){right=!right;seen=true}
    if(seen&&key==='measure')measured|=1<<v;
    const ready=measured===7;
    draw(stars+line('M93 10V152M294 10V152','#3782a4')+times(3,i=>{
     const y=i*49+31,r=shifts[i];
     return hit(ready?'near':'measure',i,txt(32,y+5,'ABC'[i],gold,20)+line('M51 '+y+'H324','#517595')+
      (measured&(1<<i)?line('M'+(180-r)+' '+y+'h'+(2*r),mint,5)+dot(180-r,y,8,'none',mint)+dot(180+r,y,8,'none',mint):'')+
      sun(180+(right?r:-r),y,10,[ice,hot,gold][i]))
    })+txt(180,173,right?t('Vista derecha','Right view','Vista direita'):t('Vista izquierda','Left view','Vista esquerda'),mint),
     btn('side','⇄ '+t('Vista','View','Vista'))+times(3,i=>btn(ready?'near':'measure','ABC'[i]+(!ready&&(measured&1<<i)?' ✓':''),i,!seen)),
     !seen?t('Cambia la vista del telescopio.','Switch the telescope view.','Mude a vista do telescópio.'):
     !ready?t('Toca cada estrella para medir su salto.','Tap each star to measure its shift.','Toque em cada estrela para medir o salto.'):
     t('¿Cuál tiene el salto más largo?','Which shift is the longest?','Qual é o maior salto?'));
    if(key==='near')return v===1?'done':'miss';
    return 'tap'
   }
  });

 add('proxima',1,'doppler',['El baile de la luz','Dancing starlight','A dança da luz'],
  ['Compara las rayas de la estrella con las de arriba. ¿Se movieron al azul o al rojo?',
   'Compare the star’s lines to the ones above. Did they shift toward blue or red?',
   'Compare as linhas da estrela com as de cima. Foram para o azul ou para o vermelho?'],
  ({t,draw,btn})=>{
   let i=0;
   const seq=[-1,1,1,-1],hues=['#575afa','#278feb','#3fd1d9','#81e2a1','#ffe77d','#ff994b','#fd5148'];
   const spectrum=(y,d)=>times(7,k=>area(40+40*k,y,40,30,hues[k],0))+times(3,k=>area([78,160,260][k]+d*15,y,6,30,dark,0));
   return (key,v)=>{
    const ok=key==='shift'&&v===seq[i];if(ok)i++;
    draw(stars+sun(36,30,14,hot)+txt(188,27,t('Luz de referencia','Reference light','Luz de referência'))+
     spectrum(38,0)+times(3,j=>line(`M${81+[0,82,182][j]} 68v33`,ice,1))+
     spectrum(101,seq[i]||0)+txt(180,151,t('Luz de Próxima','Light from Proxima','Luz de Próxima'),gold)+band(144,162,4,i,mint),
     btn('shift','← '+t('Azul','Blue','Azul'),-1)+btn('shift',t('Rojo','Red','Vermelho')+' →',1),
     key&&!ok?t('Sigue la línea blanca hasta la franja de abajo.','Follow a white line down to the lower band.','Siga a linha branca até a faixa inferior.'):
     i? (seq[i-1]<0?t('¡Se acerca!','Moving toward us!','Está se aproximando!'):t('¡Se aleja!','Moving away!','Está se afastando!'))+' '+i+'/4':
      t('Mira hacia dónde se movió la raya negra.','Which way did the black line move?','Para onde foi a linha preta?'));
    return i===4?'done':ok?'good':'miss'
   }
  });

 add('proxima',2,'dwarf',['Fábrica de estrellas','Star builder','Fábrica de estrelas'],
  ['Arma un modelo de Próxima. Haz una estrella roja, más fría y pequeña que el Sol.',
   'Build a model of Proxima. Make a red star smaller and cooler than the Sun.',
   'Monte um modelo de Próxima. Faça uma estrela vermelha, menor e mais fria que o Sol.'],
  ({t,draw,btn})=>{
   let size=3,heat=3;
   return (key,v)=>{
    if(key==='size')size=clamp(size+v,0,3);
    if(key==='heat')heat=clamp(heat+v,0,3);
    const ok=size===0&&heat===0;
    draw(stars+sun(90,77,43)+txt(90,159,t('Sol','Sun','Sol'),gold)+dot(265,77,17,'none',mint)+
     sun(265,77,[13,30,43,57][size],[hot,'#ffad52',gold,'#b8ecff'][heat])+
     txt(265,159,t('Modelo','Model','Modelo'),mint)+line('M180 19V161','#68b1ba',1),
     btn('size','− '+t('Tamaño','Size','Tamanho'),-1,!size)+btn('size','+ '+t('Tamaño','Size','Tamanho'),1,size===3)+
     btn('heat',t('Enfriar','Cool','Esfriar'),-1,!heat)+btn('heat',t('Calentar','Heat','Aquecer'),1,heat===3)+btn('test',check(t)),
     size?t('Haz que quepa en el círculo verde.','Fit your star inside the green ring.','Faça a estrela caber no círculo verde.'):
     heat?t('Enfría la estrella hasta verla roja.','Cool the star until it turns red.','Esfrie a estrela até ficar vermelha.'):
      t('¡Compara tu modelo! Toca Probar.','Compare your model! Tap Test.','Compare o modelo! Toque em Testar.'));
    return key==='test'?ok?'done':'miss':'tap'
   }
  });

 add('proxima',3,'hello',['Un saludo a casa','Hello, Earth!','Um oi para casa'],
  ['Envía un corazón por radio. Enciende las luces de la fila amarilla y envíala a la Tierra.',
   'Send a heart by radio. Match the lights in the yellow row and send it to Earth.',
   'Envie um coração por rádio. Acenda as luzes da linha amarela e envie para a Terra.'],
  ({t,draw,btn})=>{
   const rows=[10,31,14,4];let lights=0,i=0;
   const pixel=(n,x)=>n&(1<<x);
   return (key,v)=>{
    if(key==='bulb')lights^=1<<v;
    const miss=key==='send'&&lights!==rows[i];
    if(key==='send'&&!miss){lights=0;i++}
    const heart=(x,toEarth)=>at(x,14,times(4,y=>times(5,j=>dot(j*19,y*19,7,
     (!toEarth||y<i)&&pixel(rows[y],j)?hot:'#314b6b')))+
     (!toEarth&&i<4?`<rect x="-11" y="${i*19-10}" width="98" height="20" rx="6" fill="none" stroke="${gold}" stroke-width="2"/>`:''));
    draw(stars+heart(40,false)+heart(247,true)+
     sun(78,104,14,hot)+dot(285,104,18,blue,ice)+line('M274 98l8 8 6-1 5 9',mint,6)+
     fx('gust',line('M124 55h95m-10-8 10 8-10 8',mint,3))+
     txt(180,33,'> 4 '+t('años','years','anos'),ice)+
     times(5,j=>hit('bulb',j,dot(84+j*48,150,19,pixel(lights,j)?hot:dark,ice)+txt(84+j*48,156,j+1,ice))),
     times(5,j=>btn('bulb',j+1+(pixel(lights,j)?' ●':' ○'),j))+btn('send',send(t)),
     miss?t('Compara las luces con los puntos rojos de la fila.','Match the red dots inside the yellow box.','Confira os pontos vermelhos na linha amarela.'):
     t('Cada botón prende o apaga una luz.','Each button switches a light on or off.','Cada botão liga ou desliga uma luz.')+' '+i+'/4');
    return i===4?'done':miss?'miss':key==='send'?'good':'tap'
   }
  });

 add('proxima',4,'flare',['Alerta de llamaradas','Flare alert','Alerta de erupção'],
  ['Consigue tres lecturas. Carga la batería, mide en la calma y protege la sonda de las ráfagas.',
   'Get three readings. Charge up, measure in calm periods and shield the probe during flares.',
   'Faça três leituras. Carregue a bateria, meça na calma e proteja a sonda nas erupções.'],
  ({t,draw,btn})=>{
   let tick=0,charge=1,samples=0;
   const flare=()=>[0,1,0,0,1,1,0,0][tick%8];
   return key=>{
    let miss=false;
    if(key){
     if(flare())miss=key!=='shield';
     else if(key==='charge')charge=Math.min(3,charge+1);
     else if(key==='read'&&charge){charge--;samples++}
     else miss=true;
     if(!miss)tick++
    }
    draw(stars+sun(44,76,39,hot)+times(4,i=>fx('gust',line(`M102 ${42+22*i}q20-18 34 0t39 0`,flare()?hot:'#e3b65960',flare()?6:2)))+
     ship(247,76)+(key==='shield'&&!miss?line('M227 40q-43 37 0 72',mint,5):'')+
     txt(243,23,flare()?t('¡Llamarada!','Flare!','Erupção!'):t('Calma','Calm','Calma'),flare()?hot:mint,18)+
     txt(72,143,t('Batería','Battery','Bateria'))+band(46,155,3,charge,gold)+txt(250,143,t('Datos','Data','Dados'))+band(224,155,3,samples,mint),
     btn('charge',t('Cargar','Charge','Carregar'))+btn('read',t('Medir','Measure','Medir'))+btn('shield',t('Escudo','Shield','Escudo')),
     missed(miss,t)+(flare()?t('¡Levanta el escudo!','Raise the shield!','Levante o escudo!'):
     !charge?t('Carga antes de medir.','Charge before measuring.','Carregue antes de medir.'):
     t('Puedes medir o guardar energía.','Measure or store energy.','Meça ou guarde energia.')));
    return samples===3?'done':miss?'miss':'tap'
   }
  });

 // Kepler-186f. https://science.nasa.gov/resource/kepler-186-and-the-solar-system/
 // https://science.nasa.gov/citizen-science/exoplanet-watch/background/
 add('kepler',0,'neighbors',['Órbitas revueltas','Mixed-up orbits','Órbitas trocadas'],
  ['Ordena los planetas de menor a mayor duración del año. Toca dos para intercambiarlos.',
   'Sort the planets from shortest to longest year. Tap any two to swap them.',
   'Ordene os planetas do ano mais curto ao mais longo. Toque em dois para trocá-los.'],
  ({t,draw,btn})=>{
   const planets=[2,4,1,0,3],years=[4,7,13,22,130];
   let pick=-1;
   return (key,v)=>{
    if(key==='swap'){
     if(pick<0)pick=v;
     else{[planets[pick],planets[v]]=[planets[v],planets[pick]];pick=-1}
    }
    const ready=planets.every((n,i)=>n===i);
    draw(stars+sun(0,80,28,hot)+planets.map((n,i)=>{
     const x=61+64*i;
     return hit('swap',i,line(`M${x-18} 30 Q${x+18} 80 ${x-18} 130`,'#5687a8')+
      dot(x,80,19,[gold,hot,ice,mint,blue][n],pick===i?'white':dark)+txt(x,85,'bcdef'[n],dark,18)+
      area(x-23,120,46,27,pick===i?gold:dark)+txt(x,139,years[n],pick===i?dark:ice))
    }).join('')+txt(185,168,t('Año en días terrestres','Year in Earth days','Ano em dias terrestres')),
     times(5,i=>btn('swap','bcdef'[planets[i]]+(pick===i?' ✓':''),i)),
     pick===-1?t('El año más corto va junto a la estrella.','The shortest year goes next to the star.','O ano mais curto fica perto da estrela.'):
     t('Elige con cuál intercambiarlo.','Pick a planet to swap with.','Escolha outro planeta para trocar.'));
    return ready?'done':'tap'
   }
  });

 add('kepler',1,'panels',['Huerto solar','Solar garden','Horta solar'],
  ['Cada panel recibe un tercio de la energía que recibiría en la Tierra. Conecta tres a cada cultivo.',
   'Each panel gets a third of the energy it would on Earth. Connect three to each crop.',
   'Cada painel recebe um terço da energia que receberia na Terra. Ligue três a cada planta.'],
  ({t,draw,btn})=>{
   const switches=[0,0,0,0,0,0];
   return (key,v)=>{
    if(key==='plug')switches[v]=(switches[v]+1)%3;
    const a=switches.filter(s=>s===1).length,b=switches.filter(s=>s===2).length;
    const plant=(x,y,n,c,letter)=>at(x,y,area(-27,6,54,18,'#ab6644')+line(`M0 5v-${10+Math.min(3,n)*7}`,mint,5)+
     times(Math.min(n,3),i=>at(0,-5-i*7,dot(i%2?-9:9,-4,7,c)))+txt(-38,13,letter,c,18)+txt(0,46,n+'/3',c));
    draw(stars+sun(180,5,24,hot)+plant(65,89,a,mint,'A')+plant(298,89,b,gold,'B')+
     times(6,i=>{
      const x=117+(i%3)*46,y=i<3?47:103,c=[ice,mint,gold][switches[i]];
      return hit('plug',i,area(x,y,37,44,c)+area(x+3,y+3,31,15,'#225795',2)+line(`M${x+18} ${y+3}v15m-15-7h31`,ice,1)+txt(x+18,y+36,(i+1)+['·','A','B'][switches[i]],dark))
     }),
     times(6,i=>btn('plug',i+1+' '+['–','A','B'][switches[i]],i)),
     a>3||b>3?t('Un cultivo tiene energía de más. Cambia un panel.','One crop has too much power. Switch a panel.','Uma planta tem energia demais. Troque um painel.'):
     t('Toca un panel para elegir A, B o apagarlo.','Tap a panel for A, B or off.','Toque no painel para escolher A, B ou desligar.'));
    return a===3&&b===3?'done':'tap'
   }
  });

 add('kepler',2,'ruler',['La regla de soles','A ruler of stars','Régua de estrelas'],
  ['Mide el ancho del Sol con copias de la estrella de Kepler. Ponlas juntas sin superponerlas.',
   'Measure the Sun’s width using copies of Kepler’s star. Place them side by side without overlapping.',
   'Meça a largura do Sol com cópias da estrela de Kepler. Coloque uma ao lado da outra sem sobrepor.'],
  ({t,draw,btn})=>{
   let cursor=0;const placed=[];
   return (key,v)=>{
    if(key==='slide')cursor=clamp(cursor+v,0,6);
    const fits=cursor===2+2*placed.length;
    if(key==='lay'&&fits)placed.push(cursor);
    if(key==='undo')placed.pop();
    draw(stars+sun(180,61,55)+times(2,i=>line(`M${124+112*i} 42v132`,mint,2))+
     line('M40 146H320','#446281')+times(7,i=>dot(96+28*i,146,2,ice))+
     placed.map(i=>sun(96+i*28,146,27,hot)).join('')+dot(96+cursor*28,146,28,'#ffb55133',gold)+
     txt(58,46,t('Sol','Sun','Sol'),gold)+txt(298,43,placed.length+' ×',hot,19),
     btn('slide','←',-1,!cursor)+btn('lay',t('Poner','Place','Colocar'))+btn('slide','→',1,cursor===6)+btn('undo','↶',0,!placed.length),
     !placed.length?t('Alinea el borde izquierdo con la primera línea.','Line up the left edge with the first line.','Alinhe a borda esquerda com a primeira linha.'):
     t('Mueve el círculo hasta que toque la primera estrella.','Move the circle until it touches the first star.','Mova o círculo até encostar na primeira estrela.'));
    return placed.length===2?'done':key==='lay'&&!fits?'miss':'tap'
   }
  });

 add('kepler',3,'transit',['Sombras en la luz','Shadows in starlight','Sombras na luz'],
  ['Cuando pasa el planeta, la estrella se ve menos brillante. Marca dos bajadas y mide los días entre ellas.',
   'The planet dims the star as it passes. Mark two dips and measure the days between them.',
   'O planeta reduz o brilho ao passar. Marque duas quedas e meça os dias entre elas.'],
  ({t,draw,btn})=>{
   let marked=[],cursor=0,answer=100;
   const dips=[1,14];
   return (key,v)=>{
    if(key==='seek')cursor=clamp(cursor+v,0,16);
    if(key==='mark'&&dips.includes(cursor)&&!marked.includes(cursor))marked.push(cursor);
    if(key==='period')answer=clamp(answer+v,100,170);
    const both=marked.length===2,x=30+cursor*18.5;
    draw(stars+sun(180,35,26,hot)+dot(180+(cursor-(cursor<8?1:14))*51,35,8,dark)+
     line('M30 80H326M30 126H326','#2d5373')+
     line('M30 80'+times(17,i=>`L${30+i*18.5} ${dips.includes(i)?126:80}`),gold,3)+
     times(17,i=>dot(30+i*18.5,147,2,ice)+(i%4?'':txt(30+i*18.5,165,i*10)))+
     marked.map(i=>dot(30+i*18.5,126,6,mint)).join('')+line(`M${x} 70V145`,ice)+
     txt(58,30,(both?answer:cursor*10)+' '+t('días','days','dias'),mint,17)+
     (both?txt(276,35,'140 − 10 = ?',ice):''),
     !both?btn('seek','−10',-1,!cursor)+btn('seek','+10',1,cursor===16)+btn('seek','+50',5,cursor>11)+btn('mark',t('Marcar','Mark','Marcar')):
     btn('period','−10',-10,answer===100)+btn('period','+10',10,answer===170)+btn('test',check(t)),
     both?t('Calcula cuánto dura una vuelta.','Find the length of one orbit.','Calcule a duração de uma volta.'):
     t('Mueve la línea blanca a cada bajada.','Move the white line to each dip.','Mova a linha branca até cada queda.')+' '+marked.length+'/2');
    return key==='test'?answer===130?'done':'miss':key==='mark'&&!dips.includes(cursor)?'miss':'tap'
   }
  });

 add('kepler',4,'water',['¿Y si hay agua?','What if there’s water?','E se houver água?'],
  ['Simula dos ambientes. Ajusta el calor y la presión hasta tener agua líquida en ambos.',
   'Try two simulated environments. Change heat and pressure to get liquid water in both.',
   'Simule dois ambientes. Mude o calor e a pressão até ter água líquida em ambos.'],
  ({t,draw,btn})=>{
   let temp=0,pressure=2,step=0;
   return (key,v)=>{
    if(key==='temp')temp=clamp(temp+v,0,4);
    if(key==='air')pressure=clamp(pressure+v,0,2);
    const water=()=>temp>0&&pressure>0&&temp<(pressure===1?2:4);
    const success=key==='test'&&water();
    if(success&&++step===1){temp=4;pressure=0}
    const frozen=!temp&&!!pressure;
    draw(stars+area(18,16,143,148,dark,18)+area(39,34,101,101,'#1d4b6c',13)+
     (water()?area(44,83,91,47,'#36b9ed')+fx('float',line('M45 86q11-8 22 0t22 0t22 0t22 0',ice,3)):
      frozen?times(3,i=>area(48+i*27,99,24,26,ice)):
      times(7,i=>fx('steam',dot(55+(i*31)%72,59+(i*23)%62,6,'#c5ecffaa'))))+
     txt(90,155,water()?t('Líquida','Liquid','Líquida'):frozen?t('Hielo','Ice','Gelo'):t('Vapor','Vapor','Vapor'),ice)+
     txt(253,30,t('Simulación','Simulation','Simulação')+' '+Math.min(2,step+1)+'/2',gold)+
     txt(252,65,t('Calor','Heat','Calor'))+band(206,77,5,temp+1,hot)+txt(252,120,t('Presión','Pressure','Pressão'))+band(226,132,3,pressure+1,mint),
     btn('temp','− '+t('Calor','Heat','Calor'),-1,!temp)+btn('temp','+ '+t('Calor','Heat','Calor'),1,temp===4)+
     btn('air','− '+t('Presión','Pressure','Pressão'),-1,!pressure)+btn('air','+ '+t('Presión','Pressure','Pressão'),1,pressure===2)+btn('test',check(t)),
     water()?t('¡Hay agua líquida! Toca Probar.','Liquid water! Tap Test.','Água líquida! Toque em Testar.'):
     !pressure?t('Agrega presión para retener el agua.','Raise pressure to hold water.','Aumente a pressão para reter a água.'):
     frozen?t('Derrite el hielo con calor.','Use heat to melt the ice.','Derreta o gelo com calor.'):
     t('Enfría el vapor.','Cool the vapor.','Esfrie o vapor.'));
    return step===2?'done':success?'good':key==='test'?'miss':'tap'
   }
  });
})();
