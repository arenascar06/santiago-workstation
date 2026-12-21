'use strict';
function muralReady(){return Boolean(gameSave.obra?.marcas?.length||gameSave.obra?.vacia)}

function muralPiece(p,i){
  const c=p.color,x=+(p.x*400).toFixed(2),y=+(p.y*216).toFixed(2);
  const inks=['#153f4e','#4967ab','#974c89','#ce5147','#ee952d','#f4c84e','#208572','#fbefcd'];
  const palette=inks.includes(c)?c:inks[0];
  if(p.tipo==='trazo'||p.tipo==='trama'){
    const points=p.puntos.map(([u,v])=>`${+(u*400).toFixed(2)} ${+(v*216).toFixed(2)}`);
    return `<path data-marca="${i}" d="M${points.join(' L')}${points.length===1?'l.05 .05':''}" stroke-width="${+p.ancho}" stroke="${palette}" ${p.tipo==='trama'?'stroke-dasharray=".1 '+(p.ancho*2.3)+'"':''} fill="none"/>`;
  }
  const shapes={
    sol:'<path d="M0 -27L6 -16 19 -19 16 -6 27 0 16 6 19 19 6 16 0 27 -6 16 -19 19 -16 6 -27 0 -16 -6 -19 -19 -6 -16Z"/><circle r="11" fill="#ffeab1"/>',
    estrella:'<path d="M0 -26L7 -8 26 -7 12 6 16 25 0 14 -16 25 -12 6 -26 -7 -7 -8Z"/>',
    ventana:'<rect x="-23" y="-23" width="46" height="46" rx="5"/><path d="M0 -22V22M-22 0H22"/><path d="M-15 -14l4 -4M6 15l9 -9" stroke="#ffefb0"/>',
    casa:'<path d="M-20 20V-7L0 -23 20 -7V20Z"/><path d="M-27 -5L0 -27 27 -5M-6 19V5H6V19" fill="#ffecbd"/>',
    flor:'<path d="M0 8V29M0 22Q-14 25 -14 15Q-6 13 0 22" fill="#86c99c"/><path d="M0 -15C12 -39 23 -16 14 -10C43 -9 20 18 10 7C12 31 -17 23 -10 7C-30 20 -36 -11 -16 -9C-29 -24 -8 -34 0 -15Z"/><circle cy="-4" r="7" fill="#f7c045"/>',
    huella:'<path d="M-8 -3Q0 -11 9 -3Q32 21 6 17Q0 14 -6 17Q-31 21 -8 -3Z"/><ellipse cx="-17" cy="-9" rx="5" ry="7"/><ellipse cx="-6" cy="-18" rx="5" ry="7"/><ellipse cx="6" cy="-18" rx="5" ry="7"/><ellipse cx="17" cy="-9" rx="5" ry="7"/>',
    cometa:'<path d="M0 -26L20 -7 0 17 -20 -7Z"/><path d="M0 -24V17Q14 20 2 29M-18 -7H18" fill="none"/><path d="M2 21L-2 17V25L12 17V25Z"/>',
    nube:'<path d="M-19 12C-34 12 -32 -8 -18 -7C-14 -25 10 -26 16 -7C34 -9 33 13 17 12Z"/>'
  };
  return `<g data-marca="${i}" transform="translate(${x} ${y}) scale(${+p.escala})" stroke="#153e4b" stroke-width="2.4" fill="${palette}">${shapes[p.tipo]||''}</g>`;
}
function muralStrokes(artwork,layer){
  return artwork.marcas.map((p,i)=>p.capa===layer?muralPiece(p,i):'').join('');
}
function muralSheet(i,artwork,decisions,creations,continuous=false,editor=false){
  const option=n=>decisions['CI'+String(n).padStart(2,'0')]?.endsWith('-B');
  const sample=id=> (typeof challengeChapter==='function'&&creations[challengeChapter(id)])||Object.entries(creations).find(([k])=>k.startsWith(id+'-'))?.[1]||{};
  const series=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
  const ink='#153f4e',cream='#fff4d4',red='#e4644c',gold='#f8b93c',green='#5ab99b',blue='#5783bd';
  const p=(d,f='none',s=ink,w=2.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const itemBox=(x,y,w,h,f,r=4,b=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${b}" stroke-width="2.5"/>`;
  const circle=(x,y,r,f,b=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}" stroke-width="2"/>`;
  const group=(x,y,s,art)=>`<g transform="translate(${x} ${y}) scale(${s})">${art}</g>`;
  const crop=(type,x,y,color,scale)=>muralPiece({tipo:type,x:x/400,y:y/216,color,escala:scale},-1).replace('data-marca="-1"','');
  const sky=['#f8deb3','#c0dedb','#95d4d5','#fffae8'][i], titles=['La parada del tranvía','La reja de luz','El parque y su ayudante','La esquina de Santiago'];
  const lights=sample('A10').escenas, litItems=lights?.[i%lights.length]||['la plaza','la torre'];
  const garland=p('M-1 6 Q200 54 401 6','none',ink,1.5)+series(15,j=>{
    const x=18+j*26,y=6+96*(x/400)*(1-x/400),light=litItems.includes(['la plaza','el parque','los tejados','la torre','la fuente'][j%5]);
    return j%2?circle(x,y+5,5,light?'#fff291':blue):p(`M${x-7} ${y}l7 14 7 -14Z`,[gold,green,red][j%3],ink,1.3);
  });
  const rails=p('M-5 187 H405 M-5 199 H405','none',ink,2)+series(19,j=>p(`M${j*22+2} 183l-3 20`,'none','#886147',2));
  const buildings=series(10,j=>{
    const x=j*42-10,y=87+(j*7)%34;
    return itemBox(x,y,46,87,['#ebb897','#e7d096','#ffefc4','#d0adad'][j%4],0,'#ad8b72')+series(3,k=>itemBox(x+5+13*k,y+12,7,13,'#fff1b1',1,'#bb997b'));
  });
  let background=itemBox(-3,-3,406,222,sky,0,'none'), drawing='', front='';
  if(i!==3)background+=buildings+itemBox(-3,159,406,60,'#f6dfb7',0,'#d3a677')+rails;
  if(i===0){
    const colors={rojo:red,naranja:'#f09042',amarillo:gold,azul:blue,verde:green,violeta:'#a18ad5'};
    const cart=colors[sample('A01').tintas?.[0]]||red, curve=sample('D01').vías?.[0]?.[2];
    drawing+=itemBox(244,75,126,90,cream)+itemBox(295,107,28,58,green)+series(2,j=>crop('ventana',270+j*76,115,'#4967ab',.55));
    drawing+=option(3)?itemBox(237,68,140,10,red)+itemBox(327,55,20,13,gold)+crop('flor',337,43,'#ce5147',.42):p('M232 77L307 30 383 77Z',red)+circle(307,60,9,cream);
    drawing+=p('M24 166V43','none',ink,5)+(option(2)?p('M25 43H98L88 58 98 72H25Z',blue)+p('M35 57l9 -9 9 9 -9 9Z M59 57l9 -9 9 9 -9 9Z',cream):p('M24 45h32v10')+circle(56,66,15,gold)+p('M55 52Q43 70 69 71Q65 81 53 78Q35 66 55 52Z',cream));
    drawing+=p(`M75 72Q142 ${curve==='abajo'?95:curve==='arriba'?30:72} 204 72`)+p('M115 101L133 77 152 101')+
      itemBox(52,92,169,83,cart,13)+itemBox(48,88,177,13,gold)+series(4,j=>itemBox(62+39*j,108,32,32,cream)+p(`M${66+39*j} 129l13 -15`,'none','#79b7bd',3))+
      itemBox(54,148,164,7,gold)+series(2,j=>circle(85+102*j,176,13,ink)+circle(85+102*j,176,6,cream));
    front=crop('huella',293,184,'#153f4e',.76)+(option(1)?p('M273 198l38 -28','none',red,4):'')+crop('huella',336,186,'#153f4e',.42);
  }
  if(i===1){
    const right=option(4),moduleData=sample('D05').copia?.[1]||12,height=63+moduleData%20;
    drawing+=circle(right?349:48,65,24,gold)+p(`M${right?365:24} 40L${right?70:330} 172H${right?260:140}Z`,'#fff3b080','none');
    drawing+=itemBox(118,53,166,110,'#e59772')+itemBox(106,47,190,12,gold)+p('M119 74H284 M118 144H284','none','#bb6957',2);
    const side=option(6)?50:86,leftEdge=199-side/2;
    drawing+=p(`M${leftEdge} 163v-${height}q${side/2} -43 ${side} 0v${height}Z`,'#344965');
    if(option(6))drawing+=p('M238 163v-20q14 -17 28 0v20Z',ink);
    drawing+=itemBox(176,65,46,49,'#97dbd7',14)+(option(7)?p('M200 89c-7 1 -5 -8 2 -8 13 0 12 20 -1 21 -28 1 -24 -33 3 -31 14 2 17 12 18 17','none',ink,4):crop('estrella',199,89,'#f4c84e',.72));
    const long=sample('D04').brazos?.map(b=>Math.abs(b[1]))||[2,4,1];
    drawing+=series(2,j=>group(6+j*283,0,1,p('M0 137H105 M0 156H105')+series(7,k=>p(`M${7+15*k} 165v-${37+long[k%long.length]*3}`,'none',ink,4))));
    drawing+=option(5)?p('M129 87q-3 -17 13 -8q11 -12 19 -6l-12 11q-3 14 -20 3Z',cream)+p('M239 95q6 -5 6 -15q6 -13 14 0q1 9 6 15Z',gold)+circle(252,98,3,ink):
      series(2,j=>group(140+j*122,86,j?-1:1,p('M0 -14Q-26 2 0 15Q-10 -2 0 -14Z',gold)));
    drawing+=p(`M185 167h28l${right?-120:120} 14h-30Z`,'#59487270','none')+
      p('M184 144h31l-5 23h-22Z',cream)+p('M215 149q20 4 -2 11','none',ink,3);
  }
  if(i===2){
    const heights=sample('D07').alturas||[2,5,7],amount=sample('D08').tira?.length||5;
    drawing+=series(5,j=>{
      const height=75+heights[j%heights.length]*6;
      return group(56+j*78,147,1,itemBox(-5,-height+20,12,height+14,'#c08b55')+circle(1,19-height/2,27,j%2?green:'#a1bf6c')+circle(-10,8-height/2,16,'#b1d387','#b1d387'));
    });
    drawing+=itemBox(25,108,145,58,'#eeb56e')+series(amount,j=>option(9)?series(5,k=>circle(38+(118/amount)*j,116+k*10,2.3,ink)):p(`M${35+124*j/amount} 112 q12 10 2 23 t1 24`,'none','#935737',2))+
      p('M80 154L70 141Q65 130 76 135L84 141V120Q88 116 91 123V132V117Q95 113 99 119V130L102 118Q107 117 108 125L107 134Q119 119 115 137L108 154Z',cream);
    front+=option(8)?circle(40,228,50,red)+circle(40,228,35,cream)+p('M40 228V192 M40 228L18 203 M40 228L67 202'):p('M-4 5Q44 38 123 32Q73 55 43 43L7 86Z','#83573b')+series(5,j=>circle(12+j*24,10+j*4,23,j%2?green:'#85ae67'));
    const localHelp=option(10),z=sample('D09').pose?.[0]??1;
    drawing+=group(183,141,.74,dog(0,0,!localHelp))+group(263,127+(1-z)*6,1.14,dog(0,0,localHelp));
    drawing+=series(2,k=>series(4,j=>crop('huella',171+51*j,187+12*k+(j%2?2:-2),'#153f4e',.19)));
    front+=p('M379 216L400 161V216Z',cream);
  }
  if(i===3){
    const street=option(11);
    background+=street?itemBox(0,172,406,48,'#efe0c1',0,'none')+rails:
      p('M0 0H400V216H0ZM14 12V203H386V12Z','#7d5594',ink,1)+p('M0 0L33 33V182L0 216ZM400 0L367 33V182L400 216Z','#7aafa0');
    if(continuous&&!street)background+=rails;
    drawing+=muralStrokes(artwork,0)+muralStrokes(artwork,1);
  }else front+=garland;
  return `<svg class="muralLamina" viewBox="0 0 400 216" ${editor?'id="muralHoja" tabindex="0" role="application"':'role="img"'} aria-label="${titles[i]}" stroke-linejoin="round" stroke-linecap="round"><title>${titles[i]}</title>${background}${drawing}${front}${editor?'<g id="muralGesto" pointer-events="none"></g>':''}</svg>`;
}
function muralSign(mode=gameSave.decisiones.CI12,index=-1){
  const street=mode==='CI12-B', artwork={marcas:[],...gameSave.obra};
  const titles=['La primera huella','Una entrada con luz','Un amigo en el parque','El sitio de Santiago'];
  return `<div class="muralCuadros ${index>=0?'muralUno':street?'muralCalle':'muralLibro'}">`+titles.map((t,i)=>{
    if(index!==-1&&index!==i)return '';
    const drawingSheet=muralSheet(i,artwork,gameSave.decisiones,gameSave.creaciones,street);
    return `<figure>${drawingSheet}<figcaption>${i+1} · ${t}</figcaption></figure>`;
  }).join('')+'</div>';
}
function muralReturnTrip(mode){
  const flag=gameSave.decisiones.CI02==='CI02-B';
  const signal=flag?'la bandera de rombos':'el farol con luna';
  const emblem=flag?
    '<path fill="#5783bd" d="M197 12h69l-10 14 10 14h-69Z"/><path fill="#fff4d4" d="M205 26l9-9 9 9-9 9Z M229 26l9-9 9 9-9 9Z"/>':
    '<path d="M197 14h35v8" fill="none"/><circle cx="232" cy="38" r="17" fill="#ffc453"/><path fill="#fff4d4" d="M231 23Q217 43 246 44Q240 55 228 51Q211 37 231 23Z"/>';
  const ending=gameSave.obra.marcas.length?
    (mode==='CI12-B'?'Gabriela sigue con el dedo su calle de infancia hasta llegar a tu dibujo.':'Gabriela abre el álbum. En una página está su dibujo de niña. En la otra, el tuyo.')+
    ' Te abraza con los ojos brillantes. ¡Tú eres el vecino que tanto esperó!':
    'Gabriela te abraza con los ojos brillantes. Por fin tiene un vecino que dibuja con ella. Y tú reservaste la esquina para que llegue otro.';
  return `<aside class="muralRegreso" aria-label="El regreso a casa">
    <svg viewBox="0 0 400 136" aria-hidden="true" stroke="#153f4e" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-300 108V71h170V41h54v19h33V31h24v45H469V49h42v13h51V39h84v26h54v43Z" fill="#d79079" stroke="#bf7862"/>
      <path d="M-116 53v14m22-14v14m35 4v14m546-25v14m18-14v14m29-1v14m50-33v14" stroke="#ffefc1" stroke-width="9" stroke-linecap="butt"/>
      <path d="M-31 108v-42m467 42v-39" stroke-width="7"/>
      <path d="M-31 80c-40 0-29-34-21-34q-2-29 23-28 22 0 19 25C16 64-13 83-31 80ZM437 80q-36-1-20-32-9-26 20-26 21 0 19 26Q480 81 437 80Z" fill="#73b893"/>
      <circle cx="94" cy="42" r="31" fill="#fff5bd" stroke="none"/>
      <path fill="#eda780" d="M-3 100V47l37-19 32 22v11h45V45l31-17 35 19v53Z"/>
      <path fill="#ffedba" d="M5 56h14v24H5Z M34 56h14v24H34Z M78 71h21v12H78Z M128 56h14v24h-14Z"/>
      <path fill="#fff2c9" d="M260 107V47h144v60Z"/><path d="M248 47l83-42 84 42Z" fill="#d55847"/>
      <path d="M270 103V81a17 17 0 0 1 34 0v22Z" fill="#64436d"/>
      <path d="M197 102V9" stroke-width="5"/>${emblem}
      <path d="M-300 102H700v37H-300Z" fill="#f5c881"/><path d="M-300 132H0Q231 135 289 101M-300 115H0Q221 120 277 101" fill="none"/>
      <path d="M-300 124H0Q202 131 276 105" fill="none" stroke="#94553f" stroke-width="21" stroke-linecap="butt" stroke-dasharray="3 14"/>
      <g class="muralCarrera">${dog(36,68,true)}${dog(153,65)}</g>
      <svg data-personaje="Gabriela" x="273" y="2" width="129" height="134" viewBox="0 0 180 200" stroke="none">${parent.portraitGuest('Gabriela')}</svg>
      <path fill="#eb604a" d="M296 49q-27-17-15-24 9-5 14 6 3-12 12-8 13 6-11 26Z"/>
    </svg>
    <div><h3>El vecino que faltaba</h3>
    <p>La vía del tranvía terminaba en el aire. <strong>Tú la completaste, Santiago.</strong> Los perros reconocen ${signal} y siguen los rieles hasta casa.</p>
    <p>${ending}</p></div>
  </aside>`;
}
function workshopMural(){
  const artwork=gameSave.obra;
  if(!Array.isArray(artwork.marcas))artwork.marcas=[];
  const tones=['Petróleo','Azul','Violeta','Coral','Naranja','Amarillo','Verde','Crema'];
  const inks=['#153f4e','#4967ab','#974c89','#ce5147','#ee952d','#f4c84e','#208572','#fbefcd'];
  const cutouts=['sol','estrella','ventana','casa','flor','huella','cometa','nube'];
  let color=inks[0],type='trazo',layer=1,width=5,scale=1,keyPress=[.5,.5],notice='';
  const formats={'CI12-A':'Dos páginas juntas','CI12-B':'Un mural continuo'};
  const premiere=Object.hasOwn(formats,gameSave.decisiones.CI12);
  let mode=premiere?gameSave.decisiones.CI12:'CI12-A',index=-1;
  const historyLog=[];
  const $=s=>document.querySelector('#muralMesa '+s);
  const button=(label,act,v='',on=false,className='')=>`<button type="button" class="${className}" data-mural="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  function save(){
    artwork.vacia=false;
    artwork.revision=(artwork.revision||0)+1;
    notice=saveStory()===false?'Tu dibujo sigue en esta sesión. No se pudo guardar.':'Tu esquina está guardada.';
  }
  function changeTo(marks){
    historyLog.push(artwork.marcas);
    if(historyLog.length>72)historyLog.shift();
    artwork.marcas=marks;
    save();
  }
  function dismiss(){
    if(!muralReady()){
      if(!confirm('¿Dejar el espacio abierto para la próxima persona? Puedes volver a dibujar después.'))return;
      artwork.vacia=true;
    }
    saveStory();
    chapterView(11);
  }
  function show(projection,setFocus=''){
    const ready=!!gameSave.decisiones.CI11;
    const final=gameSave.decisiones.CI12,preview=premiere&&projection&&mode!==final;
    const foot=preview?button('Volver a mi final','restaurar',final):
      button('Guardar','guardar')+button(premiere?'Ver capítulo 12':ready?'Preparar estreno':'Seguir el cuento',ready?'cerrar':'continuar','',false,'primario');
    const options=Object.entries(formats).map(([id,name])=>button(name,'modo',id,mode===id)).join('')+
      (preview?button('Usar este final','guardar','',false,'primario'):'');
    const localHelp=preview?'Tu final sigue siendo «'+formats[final]+'». Pulsa «Usar este final» para cambiarlo.':
      premiere&&projection?'Tu final es «'+formats[final]+'». Toca el otro formato para probarlo.':
      premiere?'Puedes cambiar tu esquina. «Mostrar mural» te lleva a la obra completa.':
      ready?'Dibuja o elige «Preparar estreno» para dejar tu esquina en blanco.':'Ensayo. Vuelve al cuento para descubrir la última esquina del mural.';
    const signature=`<div class="muralFila muralPie"><span role="status">${notice||localHelp}</span>${foot}</div>`;
    const title=preview?'Vista previa del final':premiere?'¡Inauguraste la ciudad de tinta!':'La ciudad de tinta';
    const header=`<div class="muralFila muralTitulo"><h2>${projection?title:'Tu esquina del mural'}</h2>${projection?options+button('Editar mi esquina','editar'):button('Mostrar mural','mostrar','',false,'primario')}</div>`;
    const tools=[['trazo','Lápiz'],['trama','Trama'],['mover','Mover'],['goma','Goma']];
    const sidePanel=`<div class="muralUtiles">
      <div class="muralFila">${tools.map(([k,t])=>button(t,'tipo',k,type===k)).join('')}</div>
      <b>Recortes</b>
      <div class="muralMuestrario">${cutouts.map(k=>button(`<svg viewBox="0 0 66 66" aria-hidden="true">${muralPiece({tipo:k,color,x:33/400,y:33/216,escala:1},-1)}</svg>${k}`,'tipo',k,type===k)).join('')}</div>
      <div class="muralFila">${inks.map((x,j)=>`<button type="button" class="muralTinta" style="background:${x}" aria-label="${tones[j]}" title="${tones[j]}" data-mural="color" data-v="${j}" aria-pressed="${x===color}"></button>`).join('')}</div>
      <div class="muralFila"><b>Tamaño</b>${['Fino','Medio','Grande'].map((t,j)=>button(t,'tam',j,width===[2,5,11][j])).join('')}</div>
      <div class="muralFila"><b>Capa</b>${['Fondo','Frente'].map((t,j)=>button(t,'capa',j,j===layer)).join('')}</div>
      <div class="muralFila">${button('Deshacer','deshacer')+button('Limpiar esquina','limpiar')}</div>
    </div>`;
    const edition=`<div class="muralEdicion"><div class="muralPanel">
      <div class="muralMarco">${muralSheet(3,artwork,gameSave.decisiones,gameSave.creaciones,false,true)}</div>
      <div class="muralConsejo">${type==='goma'?'Toca una marca para borrarla.':type==='mover'?'Arrastra un recorte o un trazo para cambiarlo de sitio.':cutouts.includes(type)?'Toca el papel para pegar el recorte.':'Dibuja con el dedo o el ratón.'} Con teclado, usa las flechas y pulsa Espacio.</div>
    </div>${sidePanel}</div>`;
    const collection=projection&&`<div class="muralGaleria${premiere?' conRegreso':''}">${muralSign(mode,index)}${premiere?muralReturnTrip(mode):''}</div>
      <div class="muralFila muralPasos">${button('← Anterior','paso',-1)}${button('Las cuatro','todo','',index===-1)}${[1,2,3,4].map(n=>button(n,'ir',n-1,index===n-1)).join('')}${button('Siguiente →','paso',1)}${premiere?button('Oír a Gabriela','escuchar'):''}</div>`;
    pageData(`<section id="muralMesa">${header}${projection?collection:edition}${signature}</section>`);
    document.getElementById('muralMesa').onclick=ev=>{
      const b=ev.target.closest('[data-mural]');
      if(!b)return;
      const k=b.dataset.mural,v=b.dataset.v;
      notice='';
      switch(k){
        case 'tipo':type=v;break;
        case 'color':color=inks[+v];break;
        case 'tam':width=[2,5,11][+v];scale=[.55,1,1.65][+v];break;
        case 'capa':layer=+v;break;
        case 'deshacer':
          if(historyLog.length){artwork.marcas=historyLog.pop();save()}
          else notice='Todavía no hiciste cambios en esta visita.';
          break;
        case 'limpiar':
          if(artwork.marcas.length&&confirm('¿Limpiar únicamente tu esquina?'))changeTo([]);
          break;
        case 'guardar':
          if(preview){
            gameSave.decisiones.CI12=mode;
            gameSave.version=(gameSave.version||0)+1;
            parent.logActivity?.('La ciudad de tinta','capítulo','CI12','Elegiste «'+formats[mode]+'».');
            notice=saveStory()===false?'Tu final cambió solo en esta sesión. No se pudo guardar.':'Final guardado · '+formats[mode];
          }else notice=saveStory()===false?'No queda espacio para guardar.':'Mural guardado en este dispositivo.';
          break;
        case 'escuchar':return listenDecision('CI12',mode);
        case 'restaurar':
        case 'modo':
          if(v===mode)return;
          mode=v;index=-1;
          show(true,`[data-mural="modo"][data-v="${mode}"]`);
          if(premiere)listenDecision('CI12',mode);
          return;
        case 'paso':index=index===-1?(+v===1?0:3):(index+4+(+v))%4;break;
        case 'ir':index=+v;break;
        case 'todo':index=-1;break;
        case 'mostrar':index=-1;return show(true);
        case 'editar':if(preview)mode=final;return show(false);
        case 'cerrar':return dismiss();
        case 'continuar':saveStory();return chapterView();
      }
      show(projection,`[data-mural="${k}"][data-v="${v}"]`);
    };
    if(!projection)prepareSheet();
    if(setFocus)$(setFocus)?.focus({preventScroll:true});
  }
  function prepareSheet(){
    const sheet=$('#muralHoja'),ghost=$('#muralGesto');
    let gesture=null;
    const limit=x=>Math.min(1,Math.max(0,Math.round(x*10000)/10000));
    const coordinates=ev=>{
      const r=sheet.getBoundingClientRect();
      return [limit((ev.clientX-r.left)/r.width),limit((ev.clientY-r.top)/r.height)];
    };
    const marker=([x,y])=>({tipo:type,color,capa:layer,x,y,...(cutouts.includes(type)?{escala:scale}:{ancho:width,puntos:[[x,y]]})});
    const move=(p,dx,dy)=>({...p,x:limit(p.x+dx),y:limit(p.y+dy),...(p.puntos?{puntos:p.puntos.map(([x,y])=>[limit(x+dx),limit(y+dy)])}:{})});
    const cancel=()=>{
      if(gesture?.nodo)gesture.nodo.style.opacity='';
      gesture=null;
      ghost.innerHTML='';
      window.removeEventListener('blur',cancel);
    };
    sheet.onpointerdown=ev=>{
      if(gesture||ev.button!==0)return;
      ev.preventDefault();
      const pos=coordinates(ev),node=ev.target.closest('[data-marca]'),i=node?Number(node.dataset.marca):-1;
      const handle=type==='goma'||type==='mover';
      if(handle&&i<0)return;
      sheet.setPointerCapture(ev.pointerId);
      gesture={id:ev.pointerId,pos,nodo:handle?node:null,i,p:handle?artwork.marcas[i]:marker(pos)};
      if(handle)node.style.opacity='.22';
      if(type!=='goma')ghost.innerHTML=muralPiece(gesture.p,-1);
      window.addEventListener('blur',cancel,{once:true});
    };
    function localAdvance(ev){
      if(!gesture||ev.pointerId!==gesture.id||type==='goma')return;
      const q=coordinates(ev);
      if(type==='mover')gesture.p=move(artwork.marcas[gesture.i],q[0]-gesture.pos[0],q[1]-gesture.pos[1]);
      else if(gesture.p.puntos){
        const pts=gesture.p.puntos,t=pts.at(-1);
        if(Math.hypot((q[0]-t[0])*400,(q[1]-t[1])*216)<.8)return;
        pts.push(q);
        if(pts.length>1024)gesture.p.puntos=pts.filter((_,j)=>j%2===0);
      }else gesture.p=marker(q);
      ghost.innerHTML=muralPiece(gesture.p,-1);
    }
    sheet.onpointermove=localAdvance;
    sheet.onpointercancel=sheet.onlostpointercapture=cancel;
    sheet.onpointerup=ev=>{
      if(!gesture||ev.pointerId!==gesture.id)return;
      localAdvance(ev);
      const {i,p}=gesture;
      cancel();
      changeTo(type==='goma'?artwork.marcas.filter((_,j)=>i!==j):type==='mover'?artwork.marcas.map((q,j)=>j===i?p:q):[...artwork.marcas,p]);
      show(false);
    };
    const cursor=()=>{
      ghost.innerHTML=`<circle cx="${keyPress[0]*400}" cy="${keyPress[1]*216}" r="7" fill="none" stroke="#ec6354" stroke-width="2"/>`;
    };
    sheet.onfocus=cursor;
    sheet.onblur=()=>{if(!gesture)ghost.innerHTML=''};
    sheet.onkeydown=ev=>{
      if(gesture)return;
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];
      if(dir){
        ev.preventDefault();
        keyPress=keyPress.map((x,j)=>limit(x+dir[j]*(ev.shiftKey ? .01 : .05)));
        cursor();
      }
      if(!['Enter',' '].includes(ev.key)||ev.repeat)return;
      ev.preventDefault();
      const last=artwork.marcas.at(-1);
      if(type==='goma'){if(last)changeTo(artwork.marcas.slice(0,-1))}
      else if(type==='mover'){if(last)changeTo([...artwork.marcas.slice(0,-1),move(last,keyPress[0]-last.x,keyPress[1]-last.y)])}
      else changeTo([...artwork.marcas,marker(keyPress)]);
      show(false,'#muralHoja');
    };
  }
  show(premiere);
  // pageData() stops dialogue when switching views. Play it only once here.
  if(premiere)listenDecision('CI12',mode);
}
