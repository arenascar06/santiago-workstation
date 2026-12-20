'use strict';
function muralListo(){return Boolean(partida.obra?.marcas?.length||partida.obra?.vacia)}

function muralPieza(p,i){
  const c=p.color,x=+(p.x*400).toFixed(2),y=+(p.y*216).toFixed(2);
  const tintas=['#153f4e','#4967ab','#974c89','#ce5147','#ee952d','#f4c84e','#208572','#fbefcd'];
  const paleta=tintas.includes(c)?c:tintas[0];
  if(p.tipo==='trazo'||p.tipo==='trama'){
    const puntos=p.puntos.map(([u,v])=>`${+(u*400).toFixed(2)} ${+(v*216).toFixed(2)}`);
    return `<path data-marca="${i}" d="M${puntos.join(' L')}${puntos.length===1?'l.05 .05':''}" stroke-width="${+p.ancho}" stroke="${paleta}" ${p.tipo==='trama'?'stroke-dasharray=".1 '+(p.ancho*2.3)+'"':''} fill="none"/>`;
  }
  const formas={
    sol:'<path d="M0 -27L6 -16 19 -19 16 -6 27 0 16 6 19 19 6 16 0 27 -6 16 -19 19 -16 6 -27 0 -16 -6 -19 -19 -6 -16Z"/><circle r="11" fill="#ffeab1"/>',
    estrella:'<path d="M0 -26L7 -8 26 -7 12 6 16 25 0 14 -16 25 -12 6 -26 -7 -7 -8Z"/>',
    ventana:'<rect x="-23" y="-23" width="46" height="46" rx="5"/><path d="M0 -22V22M-22 0H22"/><path d="M-15 -14l4 -4M6 15l9 -9" stroke="#ffefb0"/>',
    casa:'<path d="M-20 20V-7L0 -23 20 -7V20Z"/><path d="M-27 -5L0 -27 27 -5M-6 19V5H6V19" fill="#ffecbd"/>',
    flor:'<path d="M0 8V29M0 22Q-14 25 -14 15Q-6 13 0 22" fill="#86c99c"/><path d="M0 -15C12 -39 23 -16 14 -10C43 -9 20 18 10 7C12 31 -17 23 -10 7C-30 20 -36 -11 -16 -9C-29 -24 -8 -34 0 -15Z"/><circle cy="-4" r="7" fill="#f7c045"/>',
    huella:'<path d="M-8 -3Q0 -11 9 -3Q32 21 6 17Q0 14 -6 17Q-31 21 -8 -3Z"/><ellipse cx="-17" cy="-9" rx="5" ry="7"/><ellipse cx="-6" cy="-18" rx="5" ry="7"/><ellipse cx="6" cy="-18" rx="5" ry="7"/><ellipse cx="17" cy="-9" rx="5" ry="7"/>',
    cometa:'<path d="M0 -26L20 -7 0 17 -20 -7Z"/><path d="M0 -24V17Q14 20 2 29M-18 -7H18" fill="none"/><path d="M2 21L-2 17V25L12 17V25Z"/>',
    nube:'<path d="M-19 12C-34 12 -32 -8 -18 -7C-14 -25 10 -26 16 -7C34 -9 33 13 17 12Z"/>'
  };
  return `<g data-marca="${i}" transform="translate(${x} ${y}) scale(${+p.escala})" stroke="#153e4b" stroke-width="2.4" fill="${paleta}">${formas[p.tipo]||''}</g>`;
}
function muralTrazos(obra,capa){
  return obra.marcas.map((p,i)=>p.capa===capa?muralPieza(p,i):'').join('');
}
function muralLamina(i,obra,decisiones,creaciones,continuo=false,editor=false){
  const opcion=n=>decisiones['CI'+String(n).padStart(2,'0')]?.endsWith('-B');
  const muestra=id=> (typeof retoCapitulo==='function'&&creaciones[retoCapitulo(id)])||Object.entries(creaciones).find(([k])=>k.startsWith(id+'-'))?.[1]||{};
  const serie=(n,f)=>Array.from({length:n},(_,j)=>f(j)).join('');
  const tinta='#153f4e',crema='#fff4d4',rojo='#e4644c',oro='#f8b93c',verde='#5ab99b',azul='#5783bd';
  const p=(d,f='none',s=tinta,w=2.5)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}"/>`;
  const caja=(x,y,w,h,f,r=4,b=tinta)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${b}" stroke-width="2.5"/>`;
  const circulo=(x,y,r,f,b=tinta)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${b}" stroke-width="2"/>`;
  const grupo=(x,y,s,arte)=>`<g transform="translate(${x} ${y}) scale(${s})">${arte}</g>`;
  const recorte=(tipo,x,y,color,escala)=>muralPieza({tipo,x:x/400,y:y/216,color,escala},-1).replace('data-marca="-1"','');
  const cielo=['#f8deb3','#c0dedb','#95d4d5','#fffae8'][i], titulos=['La parada del tranvía','La reja de luz','El parque y su ayudante','La esquina de Santiago'];
  const luces=muestra('A10').escenas, encendidas=luces?.[i%luces.length]||['la plaza','la torre'];
  const guirnalda=p('M-1 6 Q200 54 401 6','none',tinta,1.5)+serie(15,j=>{
    const x=18+j*26,y=6+96*(x/400)*(1-x/400),luz=encendidas.includes(['la plaza','el parque','los tejados','la torre','la fuente'][j%5]);
    return j%2?circulo(x,y+5,5,luz?'#fff291':azul):p(`M${x-7} ${y}l7 14 7 -14Z`,[oro,verde,rojo][j%3],tinta,1.3);
  });
  const rieles=p('M-5 187 H405 M-5 199 H405','none',tinta,2)+serie(19,j=>p(`M${j*22+2} 183l-3 20`,'none','#886147',2));
  const edificios=serie(10,j=>{
    const x=j*42-10,y=87+(j*7)%34;
    return caja(x,y,46,87,['#ebb897','#e7d096','#ffefc4','#d0adad'][j%4],0,'#ad8b72')+serie(3,k=>caja(x+5+13*k,y+12,7,13,'#fff1b1',1,'#bb997b'));
  });
  let fondo=caja(-3,-3,406,222,cielo,0,'none'), dibujo='', frente='';
  if(i!==3)fondo+=edificios+caja(-3,159,406,60,'#f6dfb7',0,'#d3a677')+rieles;
  if(i===0){
    const colores={rojo,naranja:'#f09042',amarillo:oro,azul,verde,violeta:'#a18ad5'};
    const carro=colores[muestra('A01').tintas?.[0]]||rojo, curva=muestra('D01').vías?.[0]?.[2];
    dibujo+=caja(244,75,126,90,crema)+caja(295,107,28,58,verde)+serie(2,j=>recorte('ventana',270+j*76,115,'#4967ab',.55));
    dibujo+=opcion(3)?caja(237,68,140,10,rojo)+caja(327,55,20,13,oro)+recorte('flor',337,43,'#ce5147',.42):p('M232 77L307 30 383 77Z',rojo)+circulo(307,60,9,crema);
    dibujo+=p('M24 166V43','none',tinta,5)+(opcion(2)?p('M25 43H98L88 58 98 72H25Z',azul)+p('M35 57l9 -9 9 9 -9 9Z M59 57l9 -9 9 9 -9 9Z',crema):p('M24 45h32v10')+circulo(56,66,15,oro)+p('M55 52Q43 70 69 71Q65 81 53 78Q35 66 55 52Z',crema));
    dibujo+=p(`M75 72Q142 ${curva==='abajo'?95:curva==='arriba'?30:72} 204 72`)+p('M115 101L133 77 152 101')+
      caja(52,92,169,83,carro,13)+caja(48,88,177,13,oro)+serie(4,j=>caja(62+39*j,108,32,32,crema)+p(`M${66+39*j} 129l13 -15`,'none','#79b7bd',3))+
      caja(54,148,164,7,oro)+serie(2,j=>circulo(85+102*j,176,13,tinta)+circulo(85+102*j,176,6,crema));
    frente=recorte('huella',293,184,'#153f4e',.76)+(opcion(1)?p('M273 198l38 -28','none',rojo,4):'')+recorte('huella',336,186,'#153f4e',.42);
  }
  if(i===1){
    const derecha=opcion(4),modulo=muestra('D05').copia?.[1]||12,alto=63+modulo%20;
    dibujo+=circulo(derecha?349:48,65,24,oro)+p(`M${derecha?365:24} 40L${derecha?70:330} 172H${derecha?260:140}Z`,'#fff3b080','none');
    dibujo+=caja(118,53,166,110,'#e59772')+caja(106,47,190,12,oro)+p('M119 74H284 M118 144H284','none','#bb6957',2);
    const lado=opcion(6)?50:86,izq=199-lado/2;
    dibujo+=p(`M${izq} 163v-${alto}q${lado/2} -43 ${lado} 0v${alto}Z`,'#344965');
    if(opcion(6))dibujo+=p('M238 163v-20q14 -17 28 0v20Z',tinta);
    dibujo+=caja(176,65,46,49,'#97dbd7',14)+(opcion(7)?p('M200 89c-7 1 -5 -8 2 -8 13 0 12 20 -1 21 -28 1 -24 -33 3 -31 14 2 17 12 18 17','none',tinta,4):recorte('estrella',199,89,'#f4c84e',.72));
    const largos=muestra('D04').brazos?.map(b=>Math.abs(b[1]))||[2,4,1];
    dibujo+=serie(2,j=>grupo(6+j*283,0,1,p('M0 137H105 M0 156H105')+serie(7,k=>p(`M${7+15*k} 165v-${37+largos[k%largos.length]*3}`,'none',tinta,4))));
    dibujo+=opcion(5)?p('M129 87q-3 -17 13 -8q11 -12 19 -6l-12 11q-3 14 -20 3Z',crema)+p('M239 95q6 -5 6 -15q6 -13 14 0q1 9 6 15Z',oro)+circulo(252,98,3,tinta):
      serie(2,j=>grupo(140+j*122,86,j?-1:1,p('M0 -14Q-26 2 0 15Q-10 -2 0 -14Z',oro)));
    dibujo+=p(`M185 167h28l${derecha?-120:120} 14h-30Z`,'#59487270','none')+
      p('M184 144h31l-5 23h-22Z',crema)+p('M215 149q20 4 -2 11','none',tinta,3);
  }
  if(i===2){
    const alturas=muestra('D07').alturas||[2,5,7],cantidad=muestra('D08').tira?.length||5;
    dibujo+=serie(5,j=>{
      const alto=75+alturas[j%alturas.length]*6;
      return grupo(56+j*78,147,1,caja(-5,-alto+20,12,alto+14,'#c08b55')+circulo(1,19-alto/2,27,j%2?verde:'#a1bf6c')+circulo(-10,8-alto/2,16,'#b1d387','#b1d387'));
    });
    dibujo+=caja(25,108,145,58,'#eeb56e')+serie(cantidad,j=>opcion(9)?serie(5,k=>circulo(38+(118/cantidad)*j,116+k*10,2.3,tinta)):p(`M${35+124*j/cantidad} 112 q12 10 2 23 t1 24`,'none','#935737',2))+
      p('M80 154L70 141Q65 130 76 135L84 141V120Q88 116 91 123V132V117Q95 113 99 119V130L102 118Q107 117 108 125L107 134Q119 119 115 137L108 154Z',crema);
    frente+=opcion(8)?circulo(40,228,50,rojo)+circulo(40,228,35,crema)+p('M40 228V192 M40 228L18 203 M40 228L67 202'):p('M-4 5Q44 38 123 32Q73 55 43 43L7 86Z','#83573b')+serie(5,j=>circulo(12+j*24,10+j*4,23,j%2?verde:'#85ae67'));
    const ayuda=opcion(10),z=muestra('D09').pose?.[0]??1;
    dibujo+=grupo(183,141,.74,perro(0,0,!ayuda))+grupo(263,127+(1-z)*6,1.14,perro(0,0,ayuda));
    dibujo+=serie(2,k=>serie(4,j=>recorte('huella',171+51*j,187+12*k+(j%2?2:-2),'#153f4e',.19)));
    frente+=p('M379 216L400 161V216Z',crema);
  }
  if(i===3){
    const calle=opcion(11);
    fondo+=calle?caja(0,172,406,48,'#efe0c1',0,'none')+rieles:
      p('M0 0H400V216H0ZM14 12V203H386V12Z','#7d5594',tinta,1)+p('M0 0L33 33V182L0 216ZM400 0L367 33V182L400 216Z','#7aafa0');
    if(continuo&&!calle)fondo+=rieles;
    dibujo+=muralTrazos(obra,0)+muralTrazos(obra,1);
  }else frente+=guirnalda;
  return `<svg class="muralLamina" viewBox="0 0 400 216" ${editor?'id="muralHoja" tabindex="0" role="application"':'role="img"'} aria-label="${titulos[i]}" stroke-linejoin="round" stroke-linecap="round"><title>${titulos[i]}</title>${fondo}${dibujo}${frente}${editor?'<g id="muralGesto" pointer-events="none"></g>':''}</svg>`;
}
function muralCartel(modo=partida.decisiones.CI12,indice=-1){
  const calle=modo==='CI12-B', obra={marcas:[],...partida.obra};
  const titulos=['La primera huella','Una entrada con luz','Un amigo en el parque','El sitio de Santiago'];
  return `<div class="muralCuadros ${indice>=0?'muralUno':calle?'muralCalle':'muralLibro'}">`+titulos.map((t,i)=>{
    if(indice!==-1&&indice!==i)return '';
    const lamina=muralLamina(i,obra,partida.decisiones,partida.creaciones,calle);
    return `<figure>${lamina}<figcaption>${i+1} · ${t}</figcaption></figure>`;
  }).join('')+'</div>';
}
function muralRegreso(modo){
  const bandera=partida.decisiones.CI02==='CI02-B';
  const senal=bandera?'la bandera de rombos':'el farol con luna';
  const emblema=bandera?
    '<path fill="#5783bd" d="M197 12h69l-10 14 10 14h-69Z"/><path fill="#fff4d4" d="M205 26l9-9 9 9-9 9Z M229 26l9-9 9 9-9 9Z"/>':
    '<path d="M197 14h35v8" fill="none"/><circle cx="232" cy="38" r="17" fill="#ffc453"/><path fill="#fff4d4" d="M231 23Q217 43 246 44Q240 55 228 51Q211 37 231 23Z"/>';
  const cierre=partida.obra.marcas.length?
    (modo==='CI12-B'?'Gabriela sigue con el dedo su calle de infancia hasta llegar a tu dibujo.':'Gabriela abre el álbum. En una página está su dibujo de niña. En la otra, el tuyo.')+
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
      <path d="M197 102V9" stroke-width="5"/>${emblema}
      <path d="M-300 102H700v37H-300Z" fill="#f5c881"/><path d="M-300 132H0Q231 135 289 101M-300 115H0Q221 120 277 101" fill="none"/>
      <path d="M-300 124H0Q202 131 276 105" fill="none" stroke="#94553f" stroke-width="21" stroke-linecap="butt" stroke-dasharray="3 14"/>
      <g class="muralCarrera">${perro(36,68,true)}${perro(153,65)}</g>
      <svg data-personaje="Gabriela" x="273" y="2" width="129" height="134" viewBox="0 0 180 200" stroke="none">${parent.retratoInvitado('Gabriela')}</svg>
      <path fill="#eb604a" d="M296 49q-27-17-15-24 9-5 14 6 3-12 12-8 13 6-11 26Z"/>
    </svg>
    <div><h3>El vecino que faltaba</h3>
    <p>La vía del tranvía terminaba en el aire. <strong>Tú la completaste, Santiago.</strong> Los perros reconocen ${senal} y siguen los rieles hasta casa.</p>
    <p>${cierre}</p></div>
  </aside>`;
}
function tallerMural(){
  const obra=partida.obra;
  if(!Array.isArray(obra.marcas))obra.marcas=[];
  const tonos=['Petróleo','Azul','Violeta','Coral','Naranja','Amarillo','Verde','Crema'];
  const tintas=['#153f4e','#4967ab','#974c89','#ce5147','#ee952d','#f4c84e','#208572','#fbefcd'];
  const recortes=['sol','estrella','ventana','casa','flor','huella','cometa','nube'];
  let color=tintas[0],tipo='trazo',capa=1,ancho=5,escala=1,tecla=[.5,.5],aviso='';
  const formatos={'CI12-A':'Dos páginas juntas','CI12-B':'Un mural continuo'};
  const estreno=Object.hasOwn(formatos,partida.decisiones.CI12);
  let modo=estreno?partida.decisiones.CI12:'CI12-A',indice=-1;
  const historial=[];
  const $=s=>document.querySelector('#muralMesa '+s);
  const boton=(label,act,v='',on=false,clase='')=>`<button type="button" class="${clase}" data-mural="${act}" data-v="${v}" aria-pressed="${on}">${label}</button>`;
  function guardar(){
    obra.vacia=false;
    obra.revision=(obra.revision||0)+1;
    aviso=guardarHistoria()===false?'Tu dibujo sigue en esta sesión. No se pudo guardar.':'Tu esquina está guardada.';
  }
  function cambiar(marcas){
    historial.push(obra.marcas);
    if(historial.length>72)historial.shift();
    obra.marcas=marcas;
    guardar();
  }
  function cerrar(){
    if(!muralListo()){
      if(!confirm('¿Dejar el espacio abierto para la próxima persona? Puedes volver a dibujar después.'))return;
      obra.vacia=true;
    }
    guardarHistoria();
    capituloVista(11);
  }
  function mostrar(proyeccion,enfocar=''){
    const listo=!!partida.decisiones.CI11;
    const final=partida.decisiones.CI12,previa=estreno&&proyeccion&&modo!==final;
    const pie=previa?boton('Volver a mi final','restaurar',final):
      boton('Guardar','guardar')+boton(estreno?'Ver capítulo 12':listo?'Preparar estreno':'Seguir el cuento',listo?'cerrar':'continuar','',false,'primario');
    const opciones=Object.entries(formatos).map(([id,nombre])=>boton(nombre,'modo',id,modo===id)).join('')+
      (previa?boton('Usar este final','guardar','',false,'primario'):'');
    const ayuda=previa?'Tu final sigue siendo «'+formatos[final]+'». Pulsa «Usar este final» para cambiarlo.':
      estreno&&proyeccion?'Tu final es «'+formatos[final]+'». Toca el otro formato para probarlo.':
      estreno?'Puedes cambiar tu esquina. «Mostrar mural» te lleva a la obra completa.':
      listo?'Dibuja o elige «Preparar estreno» para dejar tu esquina en blanco.':'Ensayo. Vuelve al cuento para descubrir la última esquina del mural.';
    const firma=`<div class="muralFila muralPie"><span role="status">${aviso||ayuda}</span>${pie}</div>`;
    const titulo=previa?'Vista previa del final':estreno?'¡Inauguraste la ciudad de tinta!':'La ciudad de tinta';
    const cabecera=`<div class="muralFila muralTitulo"><h2>${proyeccion?titulo:'Tu esquina del mural'}</h2>${proyeccion?opciones+boton('Editar mi esquina','editar'):boton('Mostrar mural','mostrar','',false,'primario')}</div>`;
    const herramientas=[['trazo','Lápiz'],['trama','Trama'],['mover','Mover'],['goma','Goma']];
    const lateral=`<div class="muralUtiles">
      <div class="muralFila">${herramientas.map(([k,t])=>boton(t,'tipo',k,tipo===k)).join('')}</div>
      <b>Recortes</b>
      <div class="muralMuestrario">${recortes.map(k=>boton(`<svg viewBox="0 0 66 66" aria-hidden="true">${muralPieza({tipo:k,color,x:33/400,y:33/216,escala:1},-1)}</svg>${k}`,'tipo',k,tipo===k)).join('')}</div>
      <div class="muralFila">${tintas.map((x,j)=>`<button type="button" class="muralTinta" style="background:${x}" aria-label="${tonos[j]}" title="${tonos[j]}" data-mural="color" data-v="${j}" aria-pressed="${x===color}"></button>`).join('')}</div>
      <div class="muralFila"><b>Tamaño</b>${['Fino','Medio','Grande'].map((t,j)=>boton(t,'tam',j,ancho===[2,5,11][j])).join('')}</div>
      <div class="muralFila"><b>Capa</b>${['Fondo','Frente'].map((t,j)=>boton(t,'capa',j,j===capa)).join('')}</div>
      <div class="muralFila">${boton('Deshacer','deshacer')+boton('Limpiar esquina','limpiar')}</div>
    </div>`;
    const edicion=`<div class="muralEdicion"><div class="muralPanel">
      <div class="muralMarco">${muralLamina(3,obra,partida.decisiones,partida.creaciones,false,true)}</div>
      <div class="muralConsejo">${tipo==='goma'?'Toca una marca para borrarla.':tipo==='mover'?'Arrastra un recorte o un trazo para cambiarlo de sitio.':recortes.includes(tipo)?'Toca el papel para pegar el recorte.':'Dibuja con el dedo o el ratón.'} Con teclado, usa las flechas y pulsa Espacio.</div>
    </div>${lateral}</div>`;
    const coleccion=proyeccion&&`<div class="muralGaleria${estreno?' conRegreso':''}">${muralCartel(modo,indice)}${estreno?muralRegreso(modo):''}</div>
      <div class="muralFila muralPasos">${boton('← Anterior','paso',-1)}${boton('Las cuatro','todo','',indice===-1)}${[1,2,3,4].map(n=>boton(n,'ir',n-1,indice===n-1)).join('')}${boton('Siguiente →','paso',1)}${estreno?boton('Oír a Gabriela','escuchar'):''}</div>`;
    pagina(`<section id="muralMesa">${cabecera}${proyeccion?coleccion:edicion}${firma}</section>`);
    document.getElementById('muralMesa').onclick=ev=>{
      const b=ev.target.closest('[data-mural]');
      if(!b)return;
      const k=b.dataset.mural,v=b.dataset.v;
      aviso='';
      switch(k){
        case 'tipo':tipo=v;break;
        case 'color':color=tintas[+v];break;
        case 'tam':ancho=[2,5,11][+v];escala=[.55,1,1.65][+v];break;
        case 'capa':capa=+v;break;
        case 'deshacer':
          if(historial.length){obra.marcas=historial.pop();guardar()}
          else aviso='Todavía no hiciste cambios en esta visita.';
          break;
        case 'limpiar':
          if(obra.marcas.length&&confirm('¿Limpiar únicamente tu esquina?'))cambiar([]);
          break;
        case 'guardar':
          if(previa){
            partida.decisiones.CI12=modo;
            partida.version=(partida.version||0)+1;
            parent.anotarActividad?.('La ciudad de tinta','capítulo','CI12','Elegiste «'+formatos[modo]+'».');
            aviso=guardarHistoria()===false?'Tu final cambió solo en esta sesión. No se pudo guardar.':'Final guardado · '+formatos[modo];
          }else aviso=guardarHistoria()===false?'No queda espacio para guardar.':'Mural guardado en este dispositivo.';
          break;
        case 'escuchar':return escucharDecision('CI12',modo);
        case 'restaurar':
        case 'modo':
          if(v===modo)return;
          modo=v;indice=-1;
          mostrar(true,`[data-mural="modo"][data-v="${modo}"]`);
          if(estreno)escucharDecision('CI12',modo);
          return;
        case 'paso':indice=indice===-1?(+v===1?0:3):(indice+4+(+v))%4;break;
        case 'ir':indice=+v;break;
        case 'todo':indice=-1;break;
        case 'mostrar':indice=-1;return mostrar(true);
        case 'editar':if(previa)modo=final;return mostrar(false);
        case 'cerrar':return cerrar();
        case 'continuar':guardarHistoria();return capituloVista();
      }
      mostrar(proyeccion,`[data-mural="${k}"][data-v="${v}"]`);
    };
    if(!proyeccion)prepararHoja();
    if(enfocar)$(enfocar)?.focus({preventScroll:true});
  }
  function prepararHoja(){
    const hoja=$('#muralHoja'),fantasma=$('#muralGesto');
    let gesto=null;
    const limite=x=>Math.min(1,Math.max(0,Math.round(x*10000)/10000));
    const coordenadas=ev=>{
      const r=hoja.getBoundingClientRect();
      return [limite((ev.clientX-r.left)/r.width),limite((ev.clientY-r.top)/r.height)];
    };
    const marca=([x,y])=>({tipo,color,capa,x,y,...(recortes.includes(tipo)?{escala}:{ancho,puntos:[[x,y]]})});
    const mover=(p,dx,dy)=>({...p,x:limite(p.x+dx),y:limite(p.y+dy),...(p.puntos?{puntos:p.puntos.map(([x,y])=>[limite(x+dx),limite(y+dy)])}:{})});
    const cancelar=()=>{
      if(gesto?.nodo)gesto.nodo.style.opacity='';
      gesto=null;
      fantasma.innerHTML='';
      window.removeEventListener('blur',cancelar);
    };
    hoja.onpointerdown=ev=>{
      if(gesto||ev.button!==0)return;
      ev.preventDefault();
      const pos=coordenadas(ev),nodo=ev.target.closest('[data-marca]'),i=nodo?Number(nodo.dataset.marca):-1;
      const manipular=tipo==='goma'||tipo==='mover';
      if(manipular&&i<0)return;
      hoja.setPointerCapture(ev.pointerId);
      gesto={id:ev.pointerId,pos,nodo:manipular?nodo:null,i,p:manipular?obra.marcas[i]:marca(pos)};
      if(manipular)nodo.style.opacity='.22';
      if(tipo!=='goma')fantasma.innerHTML=muralPieza(gesto.p,-1);
      window.addEventListener('blur',cancelar,{once:true});
    };
    function avanzar(ev){
      if(!gesto||ev.pointerId!==gesto.id||tipo==='goma')return;
      const q=coordenadas(ev);
      if(tipo==='mover')gesto.p=mover(obra.marcas[gesto.i],q[0]-gesto.pos[0],q[1]-gesto.pos[1]);
      else if(gesto.p.puntos){
        const pts=gesto.p.puntos,t=pts.at(-1);
        if(Math.hypot((q[0]-t[0])*400,(q[1]-t[1])*216)<.8)return;
        pts.push(q);
        if(pts.length>1024)gesto.p.puntos=pts.filter((_,j)=>j%2===0);
      }else gesto.p=marca(q);
      fantasma.innerHTML=muralPieza(gesto.p,-1);
    }
    hoja.onpointermove=avanzar;
    hoja.onpointercancel=hoja.onlostpointercapture=cancelar;
    hoja.onpointerup=ev=>{
      if(!gesto||ev.pointerId!==gesto.id)return;
      avanzar(ev);
      const {i,p}=gesto;
      cancelar();
      cambiar(tipo==='goma'?obra.marcas.filter((_,j)=>i!==j):tipo==='mover'?obra.marcas.map((q,j)=>j===i?p:q):[...obra.marcas,p]);
      mostrar(false);
    };
    const cursor=()=>{
      fantasma.innerHTML=`<circle cx="${tecla[0]*400}" cy="${tecla[1]*216}" r="7" fill="none" stroke="#ec6354" stroke-width="2"/>`;
    };
    hoja.onfocus=cursor;
    hoja.onblur=()=>{if(!gesto)fantasma.innerHTML=''};
    hoja.onkeydown=ev=>{
      if(gesto)return;
      const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[ev.key];
      if(dir){
        ev.preventDefault();
        tecla=tecla.map((x,j)=>limite(x+dir[j]*(ev.shiftKey ? .01 : .05)));
        cursor();
      }
      if(!['Enter',' '].includes(ev.key)||ev.repeat)return;
      ev.preventDefault();
      const ultimo=obra.marcas.at(-1);
      if(tipo==='goma'){if(ultimo)cambiar(obra.marcas.slice(0,-1))}
      else if(tipo==='mover'){if(ultimo)cambiar([...obra.marcas.slice(0,-1),mover(ultimo,tecla[0]-ultimo.x,tecla[1]-ultimo.y)])}
      else cambiar([...obra.marcas,marca(tecla)]);
      mostrar(false,'#muralHoja');
    };
  }
  mostrar(estreno);
  // pagina() detiene el diálogo al cambiar de vista. Reproducirlo aquí una sola vez.
  if(estreno)escucharDecision('CI12',modo);
}
