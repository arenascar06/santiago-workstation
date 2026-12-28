
const el=id=>document.getElementById(id),zone=el('escena'),fieldKey='cielo.v1';
let player,temporary=false,blocked=false,tones=false,door='M',generation=0,timer,current,trial,practiceMode=false,sounds;
function boot(){
 const destination=parent.entradaCielo;
 delete parent.entradaCielo;
 const extra=el('sonido');
 extra.disabled=parent.readSession('efectos.v1',true)===false;
 extra.title=extra.disabled?'Activa Efectos en el laboratorio para escuchar las notas.':'Notas musicales al elegir una sala o mover la manivela.';
 const saved=parent.readSession(fieldKey,null);
 player=profile(saved);
 if(saved!==null&&(saved?.version!==1||!groups.every(k=>Array.isArray(saved[k])&&saved[k].every(id=>levels.has(id))))){
  blocked=true;
  const prior=parent.readSession('cielo.copia',null);
  sceneScreen(`<article class="carta"><h2>Necesitamos otra copia</h2><p>No se pudo leer el perfil. Puedes explorar sin cambiarlo.</p><div class="fila">${prior?.version===1?`<button onclick="restore()">Recuperar copia anterior</button>`:''}<button onclick="square()">Seguir sin guardar</button></div></article>`);return
 }
 door=player.ultimo[0];
 if(!player.abierto&&!parent.readSession('cielo.intro.v1',false)&&typeof seeIntroSky==='function')return seeIntroSky(complete=>storyLetter(0,complete));
 if(!player.abierto||destination==='carta')return storyLetter();
 if(destination==='logros')return board();
 if(destination==='obra')return benchView();
 if(destination==='continuar'&&levels.has(saved?.ultimo)&&player.borradores[saved.ultimo])return localPlay(saved.ultimo);
 square();
 if(destination==='recorrido')storyTimeline()
}
function restore(){player=profile(parent.readSession('cielo.copia',null));blocked=false;save();square()}
function save(){
 if(!blocked){
  const old=parent.readSession(fieldKey,null);
  temporary=!parent.saveSession(fieldKey,structuredClone(player));
  if(!temporary&&old?.version===1&&old.resueltos?.length!==player.resueltos.length)parent.saveSession('cielo.copia',old)
 }
 counter()
}
function counter(){el('estado').textContent=(blocked||temporary?'Temporal · ':'')+summary(player).puntos+' puntos'}
function sound(n=0){
 if(!tones)return;
 try{
  sounds??=new AudioContext();
  const osc=sounds.createOscillator(),g=sounds.createGain(),t=sounds.currentTime;
  osc.frequency.value=[392,440,523,587,659][n%5];osc.connect(g);g.connect(sounds.destination);
  g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.37);osc.start();osc.stop(t+.38)
 }catch{}
}
function audio(){tones=!tones;el('sonido').textContent='Sonidos extra · '+(tones?'Sí':'No');sound()}
function stopPlayback(){clearTimeout(timer);generation++}
let readingActive=null,linesDialogue=[];
// Keep narration attached to the original script records, even when a caption changes.
const skyCues=new Map(missions.map(m=>[m.escena_de_cierre,'memory.'+m.id]));
scriptData.cartas_y_desenlace.forEach((letter,i)=>letter.tomas.forEach((line,j)=>skyCues.set(line,'letter.'+i+'.'+j)));
skyCues.set(scriptData.apertura[1].tomas[2],'opening.light');
skyCues.set(scriptData.apertura[1].tomas[7],'opening.card');
const speaker=t=>t.canal==='Abuela'?'Carmen':t.canal==='Bitácora'?'Howard':t.voz||t.canal;
function markPhrase(index=-1){
 for(const p of zone.querySelectorAll('[data-frase]'))p.classList.toggle('leyendoCielo',Number(p.dataset.frase)===index)
}
function silenceReading(){
 markPhrase();
 const turn=readingActive;
 readingActive=null;
 if(turn)parent.muteVoice?.();
 const notice=el('vozActual');
 if(notice)notice.textContent=''
}
// Each turn belongs to one screen. A late response cannot resume earlier narration.
function narrate(takes,sourceOrigin=null,from=0){
 silenceReading();
 linesDialogue=takes;
 if(from>=takes.length)return;
 const turn={origen:sourceOrigin};
 readingActive=turn;
 if(!parent.playDialogue){
  const oldEntry=takes.slice(from).find(t=>t.clave);
  if(oldEntry)parent.howardHint?.(oldEntry.clave);
  return
 }
 function localNext(i){
  if(turn!==readingActive)return;
  const notice=el('vozActual'),t=takes[i];
  markPhrase(t?i:-1);
  if(!t){
   if(notice)notice.textContent='';
   readingActive=null;return
  }
  if(notice)notice.textContent=t.canal==='Bitácora'?'Bitácora · Howard':speaker(t);
  if(!parent.playDialogue(t.cue||skyCues.get(t),()=>localNext(i+1)))localNext(i+1)
 }
 localNext(from)
}
function repeatDialogue(button){narrate(linesDialogue,button?.closest('details'))}
function controlsVoice(id){
 return `<button id="${id}" onclick="repeatDialogue(this)">Escuchar otra vez</button><button onclick="silenceReading()">Detener voz</button><small id="vozActual"></small>`
}
function exitSky(){silenceReading();stopPlayback();parent.home()}
function portrait(name){return '<div class="invitada" data-personaje="'+name+'">'+(parent.portraitGuest?.(name)||'')+'</div>'}
function sceneScreen(html){
 silenceReading();
 stopPlayback();current=null;practiceMode=false;zone.innerHTML=html;counter();window.scrollTo(0,0)
}
// Choose the next step by completed missions, never by adding up unrelated challenges.
function headingSky(r,roomChosen){
 const facts=new Set(player.resueltos);
 let best;
 for(const m of missions){
  if(roomChosen?m.id[0]!==roomChosen:r.modulos.includes(m.id[0]))continue;
  const missingCount=m.escenarios.filter(id=>!facts.has(id));
  if(!missingCount.length)continue;
  const course=player.intento&&m.escenarios.includes(player.ultimo);
  const n=m.escenarios.length-missingCount.length,priority=n*2+Number(!!course);
  if(best&&priority<=best.prioridad)continue;
  const id=missingCount.find(id=>id===player.ultimo&&!player.aplazados.includes(id))||missingCount.find(id=>!player.aplazados.includes(id))||missingCount[0];
  best={id,n,prioridad:priority}
 }
 return best
}
function pathwaySky(){
 const r=summary(player),isOpen=player.abierto||r.m.resueltos>0;
 const stepList=[{
  titulo:'La carta de Amanda',estado:isOpen?'hecho':'actual',accion:isOpen?'Releer la carta':'Abrir la carta',
  detalle:isOpen?'Con una tarjeta y una luz descubriste cómo hacer una estrella.':'Descubre qué le prometió Amanda a su abuela Carmen.',
  abrir:()=>storyLetter()
 }];
 // Completion order preserves the first row that earned each part, even in older saves.
 const rowFor=id=>scriptData.juegos[id.slice(0,3)].misiones.find(m=>m.escenarios.includes(id));
 const correctHits=new Set(),winsList=new Map();
 for(const id of player.resueltos){
  correctHits.add(id);
  if(winsList.has(id[0]))continue;
  const row=rowFor(id);
  if(row.escenarios.every(k=>correctHits.has(k)))winsList.set(id[0],row)
 }
 const id=player.ultimo;
 const inProgress=player.borradores[id]&&!correctHits.has(id)&&!player.aplazados.includes(id)&&!winsList.has(id[0]);
 const localNext=isOpen&&(inProgress?{id,n:rowFor(id).escenarios.filter(k=>correctHits.has(k)).length}:headingSky(r));
 const order=new Set(winsList.keys());
 if(localNext)order.add(localNext.id[0]);
 for(const s of rooms)order.add(s);
 for(const s of order){
  const {nombre:name,modulo:moduleData}=scriptData.salas[s],isWon=winsList.get(s);
  const pending=localNext&&localNext.id[0]===s;
  if(!isWon&&!pending){
   stepList.push({titulo:moduleData,estado:'bloqueado',detalle:'Sala de '+name+'. En la plaza puedes elegir otro orden.'});
   continue
  }
  const row=isWon||rowFor(localNext.id);
  const tasks=row.retos.map(({nombre:name,id})=>({
   titulo:name,hecha:correctHits.has(id),abrir:()=>localPlay(id)
  }));
  stepList.push({
   titulo:moduleData,estado:isWon?'hecho':'actual',
   detalle:name+' · '+testPocketSky(row)+' · '+(isWon?5:localNext.n)+' de 5 retos.',
   accion:isWon?'Ver mi fila':localNext.n||inProgress?'Continuar mi fila':'Empezar la fila',
   abrir:isWon?()=>bench(row.id.slice(0,3),row.id):()=>localPlay(localNext.id),tareas:tasks
  })
 }
 const ready=winsList.size===rooms.length;
 stepList.push({
  titulo:'El estreno en casa de Carmen',estado:player.estreno?'hecho':ready?'actual':'bloqueado',
  accion:player.estreno?'Volver al proyector':'Preparar el estreno',abrir:ready?()=>benchView():undefined,
  detalle:player.estreno?'¡Gracias a ti, Carmen vio las estrellas sin salir de casa!':
   ready?'Elige cómo se encenderán las luces y pulsa Estrenar.':'Reúne las cinco piezas del proyector para llevarlo a casa de Carmen.'
 });
 return {pasos:stepList,orden:[...order]}
}
function storyTimeline(){
 silenceReading();
 if(projectorRunning&&el('proyeccion'))pauseLight();
 if(current&&result&&!result.pausa&&el('previa')?.disabled)pause();
 const {pasos:stepList,orden:order}=pathwaySky();
 showTour({titulo:'El cielo de bolsillo',tema:'cielo',pasos:stepList,intro:()=>seeIntroSky(),
  ilustrar:i=>i===0||i===stepList.length-1?sceneLetter(i===0?0:2):effectProjector(order[i-1])})
}
function stepsSky(){
 const {pasos:stepList,orden:order}=pathwaySky();
 const pieces={M:'Disco',F:'Manivela',Q:'Colores',P:'Luces',I:'Figuras'};
 const names=['Carta',...order.map(s=>pieces[s]),'Estreno'];
 const padlock='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V4a3 3 0 0 1 6 0v3M8 10v2"/></svg>';
 return `<nav id="pasosCielo" aria-label="Mi recorrido por El cielo de bolsillo">${stepList.map((p,i)=>{
  const current=p.estado==='actual',done=p.estado==='hecho';
  const detail=p.titulo+' · '+(p.accion||p.detalle);
  return `<button data-estado="${p.estado}" ${current?'aria-current="step"':''} ${p.abrir?`onclick="pathwaySky().pasos[${i}].abrir()"`:'disabled'}
   title="${esc(detail)}" aria-label="${i+1} de 7 · ${p.estado} · ${esc(detail)}"><b aria-hidden="true">${done?'✓':current?i+1:padlock}</b>${names[i]}</button>`
 }).join('')}</nav>`
}
function orderSky(){
 const f=parent.encargoFeria;
 if(!f||!parent.returnToFairMission)return;
 const ids=scriptData.juegos[f.grupo].misiones[0].escenarios.slice(0,f.cantidad);
 return {ids,pendiente:ids.find(id=>!player.resueltos.includes(id))}
}
function returnToFair(){
 silenceReading();stopPlayback();parent.returnToFairMission()
}
function buttonFair(f){
 return f.pendiente?`<button id="seguirFeria" onclick="localPlay('${f.pendiente}')">Feria · ${f.pendiente} →</button>`:
  '<button id="volverMision" class="oro" onclick="returnToFair()">Volver a mi misión</button>'
}
function continuePlaySky(r,s){
 const step=headingSky(r,r.modulos.includes(s)?undefined:s);
 if(!step)return `<button id="seguirCielo" class="oro" onclick="benchView()">${r.m.estreno?'Volver a proyectar':'Estrenar con Carmen'} →</button>`;
 const {id,n}=step;
 return `<button id="seguirCielo" class="oro" onclick="localPlay('${id}')">${thumbnailSky(levels.get(id))}<span>${scriptData.salas[id[0]].modulo}<small>${n}/5 · Ir a ${id} →</small></span></button>`
}
function sceneLetter(step,resume){
 const drawing=`<svg class="ventanaCarta" viewBox="0 0 620 306" role="img" aria-label="${['La feria de noche y el sobre de Amanda','Una lámpara y una tarjeta con un agujero frente a la ventana','La luz pasa por la tarjeta y forma una estrella en la ventana'][step]}">
 <defs><linearGradient id="cieloPostal" x2="0" y2="1"><stop stop-color="#112a4b"/><stop offset="1" stop-color="#5c5883"/></linearGradient></defs>
 <rect width="620" height="306" rx="18" fill="url(#cieloPostal)"/>
 ${series(48).map(i=>`<circle cx="${(127*i+26)%608}" cy="${(17*i+7)%173}" r="${i%4===0?2:1}" fill="#ffe699"/>`).join('')}
 <path fill="#ffdfa1" d="M67 23a32 32 0 1 0 39 39A35 35 0 0 1 67 23"/>
 <path d="M0 271V180l61-54 75 68 97-90 112 105 70-70 84 48 36-24 85 52v56Z" fill="#122840"/>
 <g fill="#f4c67a">${series(8).map(i=>`<rect x="${21+i*45}" y="192" width="11" height="19" rx="2"/>`).join('')}</g>
 <path d="M2 85Q185 130 391 28" stroke="#251b40" stroke-width="3" fill="none"/>
 ${series(13).map(i=>`<path transform="translate(${10+30*i} ${88+6*i-.9*i*i})" d="M0 0h18L8 24Z" fill="${['#ef8b65','#68e3d3','#ffcf70'][i%3]}"/>`).join('')}
 <path d="M0 253H620V290Q620 306 604 306H16Q0 306 0 290Z" fill="#925036"/><path d="M0 253H620" stroke="#dda768" stroke-width="9"/>
 <g transform="translate(409 26)" stroke="#c38450" stroke-width="9"><rect width="179" height="200" rx="7" fill="#f3bc78"/><path d="M90 0v200M0 81h179"/><path d="M1 6q76 49 4 183M174 6q-69 49 0 188" fill="#c55355" stroke="#ac4c53"/><path d="M-9 204h198" stroke-width="15"/></g>
 <path d="M501 183q-83-28-65-78 39 1 65 72-19-80 22-95 14 29-22 98 25-69 63-48-18 41-63 51" fill="#26756f" stroke="#165559" stroke-width="4"/><path fill="#b8533a" d="M467 166h70l-12 58h-46Z"/><rect x="461" y="162" width="81" height="16" rx="4" fill="#e58958"/>
 ${step===0?`<g class="sobreDibujo"><g transform="rotate(-7 235 170)" stroke-linejoin="round" stroke-width="4"><rect x="102" y="101" width="256" height="162" rx="7" fill="#ede0ba" stroke="#e0c284"/><path d="m104 261 124-99 128 99Z" fill="#fff4d8" stroke="#ebc985"/><path d="M102 103 231 201 358 103Z" fill="#fff8de" stroke="#dbb780"/><circle cx="231" cy="192" r="23" fill="#da6840" stroke="#b44034"/><text x="217" y="201" font-size="29" fill="#fff8cb">★</text></g></g>`:`
 <path d="M128 182 486 35 518 136 128 220Z" fill="#ffed9c" opacity=".16"/>
 <path d="M126 200 481 84" stroke="#ffed9c" stroke-width="4" stroke-dasharray="9 7" opacity=".84"/>
 <g transform="translate(123 191) rotate(-18)"><path d="M-64 59 -33 9M-42 64l-16-55" stroke="#eead63" stroke-width="11"/>
 <rect x="-79" y="-22" width="65" height="55" rx="11" fill="#4badac" stroke="#203853" stroke-width="6"/>
 <path d="M-35-14 7-28V39L-35 26Z" fill="#e77c41" stroke="#793c3a" stroke-width="5"/>
 <ellipse cx="7" cy="5" rx="10" ry="29" fill="#ffe68d"/></g>
 <g transform="rotate(-14 262 157)"><rect x="235" y="94" width="55" height="123" stroke="#ffffdb" stroke-width="3" fill="none" stroke-dasharray="7 7"/>
 <g class="${step===1?'tarjetaPendiente':'tarjetaPuesta'}"><rect x="235" y="94" width="55" height="123" rx="6" fill="#f6ce81" stroke="#aa5c3a" stroke-width="4"/><circle cx="262" cy="156" r="10" fill="${step===1?'#173355':'#fffbd9'}" stroke="#875630" stroke-width="3"/></g></g>
 ${step===1?'<path d="M311 229Q364 203 324 168l4 19-4-19 22 3" fill="none" stroke="#ffe37f" stroke-width="5" stroke-linecap="round"/>':'<g class="estrellaPostal"><path d="M267 156 459 54 510 118Z" fill="#fffad0" opacity=".56"/><path d="m475 40 10 29 31 8-30 11-11 34-11-34-31-11 31-8Z" fill="#fff9b9" stroke="#fffbe2" stroke-width="4"/></g>'}`}</svg>`;
 if(!resume)return drawing.replaceAll('cieloPostal','cieloRecorrido');
 return step===2?drawing:`<button class="tocarCarta" aria-label="${step===0?'Tocar el sobre':'Tocar la tarjeta'}" onclick="${resume}">${drawing}</button>`
}
function proposalsSky(){
 const localChallenge=(b,title,text,idea)=>{
  const ids=scriptData.juegos[b].misiones[0].escenarios;
  const id=ids.find(x=>!player.resueltos.includes(x))||ids[0];
  return `<button data-idea="${idea}" onclick="localPlay('${id}')">${thumbnailSky(levels.get(id))}<span>${title}<small>${text}</small></span></button>`
 };
 return `<h3>¿Qué probará primero Santiago?</h3><div class="planesCarta">
 ${localChallenge('M01','Probar la prensa','Usa sellos para llegar al número.','prensa')}
 ${localChallenge('F08','Guiar la luz','Sigue el rayo en los espejos.','luz')}
 <button data-idea="mesa" onclick="benchView()"><svg viewBox="0 0 96 74" aria-hidden="true"><rect width="96" height="74" rx="11" fill="#204961"/><path d="M50 39 91 6v40Z" fill="#fff696"/><rect x="8" y="22" rx="8" width="44" height="35" fill="#eda247"/><circle cx="29" cy="39" r="12" fill="#fff7cd"/><path d="M29 31v16m-8-8h16" stroke="#20656d" stroke-width="4"/><path d="M51 30h7v19h-7" fill="#8fd9d0"/></svg><span>Probar la caja<small>Ensaya con el proyector.</small></span></button></div>`
}
function storyLetter(step=0,alreadyHeard=false){
 if(step===2&&!player.abierto){player.abierto=true;save()}
 const resume=step===2?'square()':step===1?'storyLetter(2)':alreadyHeard?'storyLetter(1,true)':'storyLetter(1)';
 const texts=scriptData.apertura[0].tomas.filter(t=>t.canal==='Amanda');
 const takes=[
  [{...texts[0],cue:'opening.envelope',clave:'amanda-sobre'}],
  [{canal:'Amanda',texto:texts.slice(1,4).map(t=>t.texto).join(' '),cue:'opening.promise',clave:'amanda-carta'},scriptData.apertura[1].tomas[2]],
  [scriptData.apertura[1].tomas[7]]
 ][step];
 const title=['La promesa de Amanda','¿Cómo llevamos las estrellas a casa de Carmen?','¡Una estrella en la ventana!'];
 const detail=['Santiago encuentra un sobre al entrar al taller. Ábrelo para descubrir qué quiere hacer Amanda por su abuela Carmen.','Dentro del sobre hay una tarjeta con un agujerito. ¿Qué aparecerá en la ventana si la luz pasa por él?','Santiago propone una caja con una luz y agujeritos para las estrellas. Completa una fila de cinco retos por sala para armarla.'];
 sceneScreen(`${stepsSky()}<article class="carta sobre cuentoCielo"><small>CARTA DE AMANDA　·　${step+1} DE 3</small>
 <h2>${title[step]}</h2>
 <div class="paginaCarta"><div>${sceneLetter(step,resume)}<p class="detalleCarta">${detail[step]}</p></div>
 <div class="mensajeCarta">${portrait('Amanda')}<div><strong>Amanda</strong><p data-frase="0">${takes[0].texto}</p>${step===1?`<p data-frase="1" class="bitacoraCarta"><b>Howard</b>　${takes[1].texto}</p>`:''}</div>
 <div class="fila mandosVoz">${controlsVoice('repetirCarta')}</div></div></div>
 ${step===2?proposalsSky():''}
 <div class="fila accionesCarta"><button class="primario" id="carta" onclick="${resume}">${['Abrir la carta','Colocar la tarjeta','Explorar la plaza'][step]}</button>${step<2?'<button onclick="square()">Omitir</button>':'<button onclick="storyLetter(1)">Ver cómo pasa la luz</button>'}</div></article>`)
 // The video already covered the promise. “Escuchar otra vez” keeps all the voices.
 narrate(takes,null,alreadyHeard&&step<2?1:0)
}
function emblem(s){
 const drawing={
 M:'<ellipse cx="95" cy="112" rx="65" ry="16" stroke-dasharray="5 6"/><path d="M54 115 94 38l45 79M94 22v17M61 70q31 22 67 0"/><circle cx="94" cy="38" r="12" fill="#e48857"/>',
 F:'<circle cx="97" cy="81" r="46"/><circle cx="97" cy="81" r="10" fill="#ffce70"/><path d="M97 37v33m0 21v34M51 81h34m23 0h34M66 50l62 62m-62 0 62-62M97 81l47-21h21"/><circle cx="162" cy="60" r="7" fill="#e48857"/>',
 Q:'<path d="M68 56l26 54 34-51Z"/><circle cx="68" cy="56" r="23" fill="#cd724c"/><circle cx="94" cy="110" r="25" fill="#3ca6a0"/><circle cx="128" cy="59" r="19" fill="#b3a2e9"/>',
 P:'<path d="M71 39v20h48v40h29m-53 0h-39v17"/><rect x="38" y="19" width="65" height="26" rx="6" fill="#e17343"/><rect x="86" y="62" width="62" height="26" rx="6" fill="#1e8e84"/><rect x="23" y="109" width="65" height="26" rx="6" fill="#5582aa"/>',
 I:'<circle cx="83" cy="70" r="44" fill="#214665"/><path d="m115 102 32 30" stroke-width="14"/><path d="M55 70l24-19 28 25-34 13Z" stroke-width="2"/><circle cx="55" cy="70" r="5"/><circle cx="79" cy="51" r="5"/><circle cx="107" cy="76" r="5"/><circle cx="73" cy="89" r="5"/>'
 };
 return `<svg viewBox="0 0 190 154" aria-hidden="true"><g fill="none" stroke="#ffe2a1" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">${drawing[s]}</g></svg>`
}
function listenPortal(){narrate([{canal:'Howard',texto:scriptData.salas[door].entrada,cue:'portal.'+door}])}
function hintPortal(s){
 const v=scriptData.salas[s];
 return `${effectProjector(s)}<div class="efectoSala"><small>${v.modulo.toUpperCase()}</small><h3>${usesSky[s]}</h3><p data-frase="0">${v.entrada}</p><div class="fila mandosVoz"><button id="oirPortal" onclick="listenPortal()">Oír a Howard</button><button onclick="silenceReading()">Detener voz</button><small id="vozActual"></small></div></div>`
}
function showPortal(s){
 if(door===s)return;
 silenceReading();
 door=s;
 for(const button of zone.querySelectorAll('[data-portal]'))button.toggleAttribute('data-destacado',button.dataset.portal===s);
 el('pistaPortal').innerHTML=hintPortal(s)
}
function square(s=door){
 door=s;const r=summary(player);
 if(!player.abierto){player.abierto=true;save()}
 const fair=orderSky();
 sceneScreen(`${stepsSky()}<div class="barra barraPlaza"><div><small>LA PLAZA DE LOS CINCO PORTALES</small><h2>El regalo para Carmen</h2></div><div class="fila"><button onclick="storyLetter()">Carta de Amanda</button>${fair?buttonFair(fair):player.intento&&!player.resueltos.includes(player.ultimo)&&player.ultimo!==headingSky(r,r.modulos.includes(s)?undefined:s)?.id?`<button onclick="localPlay('${player.ultimo}')">Retomar ${player.ultimo}</button>`:''}${continuePlaySky(r,s)}</div></div>
 <section class="portales">${rooms.map((k,i)=>{
  const x=scriptData.salas[k],own=r.modulos.includes(k);return `<button data-portal="${k}" class="puerta" style="--fondo:${x.color}" ${s===k?'data-destacado':''} onmouseenter="showPortal('${k}')" onfocus="showPortal('${k}')" onclick="sound(${i});room('${k}')">${emblem(k)}<strong>${x.nombre}</strong><span>${x.materia}</span>${own?'✓ En la caja':x.modulo}</button>`
 }).join('')}</section>
 <div class="panel linea" id="pistaPortal">${hintPortal(s)}</div>
 <div class="barra"><p>${r.modulos.length} de 5 piezas propias · ${r.modulos.length===5?player.estreno?'¡Carmen ya vio tu regalo! Prueba otro cielo o sigue jugando.':'¡Todo listo! Abre Mi invento para estrenar el regalo.':'Toca cualquier carpa para ver sus juegos. Completa una fila de cinco retos en cada carpa.'}</p><button class="oscuro" onclick="lettersList()">Cartas y recuerdos</button></div>`)
}
function room(s){
 door=s;const r=summary(player),v=scriptData.salas[s],own=r.modulos.includes(s);
 const row=headingSky(r,s),startPoint=row?.id||s+'01-01';
 sceneScreen(`<section class="mapaCielo"><div class="barra"><h2>${v.nombre}</h2><span>${v.materia} · ${v.modulo}</span></div><p><b>${usesSky[s]}</b> ${own?'Ya tienes la pieza. Elige otro juego para seguir practicando.':'Elige un juego y completa una fila de cinco retos.'}</p>
 <div class="bancosCielo">${games.filter(b=>b.id[0]===s).map(b=>`<button class="tarjetaCielo" data-banco="${b.id}" onclick="bench('${b.id}')">
 ${thumbnailSky(b.misiones[0].retos[0],'juego')}<strong>${esc(b.nombre)}</strong><small>${r.piezas.includes(b.id)?'✓ ':''}${esc(b.pieza)}</small>
 <span class="avanceCielo">${b.id}　${r.m['resueltos_'+b.id]} / 20</span></button>`).join('')}</div>
 <div class="fila"><button class="oro" onclick="localPlay('${startPoint}')">${row?row.n===0?'Empezar una fila':'Continuar mi fila':'Jugar otra vez'} → ${startPoint}</button><button onclick="square()">Ver las cinco salas</button></div></section>`)
}
function marker(id){
 return player.resueltos.includes(id)?'✓ Resuelto':player.aplazados.includes(id)?'Aplazado':player.demostrados.includes(id)?'Practicado':player.borradores[id]?'En curso':'Nuevo'
}
function bench(k,row){
 door=k[0];
 const b=scriptData.juegos[k];
 sceneScreen(`<section class="mapaCielo"><div class="barra"><button onclick="room('${k[0]}')">← ${scriptData.salas[k[0]].nombre}</button><h2>${esc(b.nombre)}</h2><small>${scriptData.salas[k[0]].modulo} · ${esc(b.pieza)}</small></div>
 <p>${esc(projectsSky[k][0])} ${summary(player).modulos.includes(k[0])?'La pieza ya está en la caja. Elige otra prueba.':'Toca un botón dorado y completa los cinco retos de su fila.'}</p><div class="misionesCielo">`+b.misiones.map(m=>{
  const freeItems=m.retos.filter(e=>!player.resueltos.includes(e.id)),startPoint=freeItems[0]||m.retos[0];
  const phase=m.nombre.split(' · ')[0];
  return `<div class="rondaCielo"><button class="tarjetaCielo misionCielo" data-mision="${m.id}" onclick="localPlay('${startPoint.id}')" title="Ir a ${startPoint.id} · ${esc(startPoint.nombre)}">
  ${thumbnailSky(m.retos[2],'mision')}<strong>${esc(phase)} →</strong><small>${esc(testPocketSky(m))} · ${5-freeItems.length}/5</small></button>`+
  m.retos.map(e=>`<button class="tarjetaCielo ${player.resueltos.includes(e.id)?'activo':''}" data-reto="${e.id}" title="${esc(e.consigna)}" onclick="localPlay('${e.id}')">
  ${thumbnailSky(e)}<strong>${esc(e.nombre)}</strong><small>${e.id} · ${marker(e.id)}</small></button>`).join('')+'</div>'
 }).join('')+'</div></section>');
 if(row)zone.querySelector('[data-mision="'+row+'"]').focus()
}
function board(){
 const r=summary(player);
 sceneScreen(`<div class="barra"><h2>Mi avance · ${r.modulos.length}/5 piezas del proyector</h2><div class="fila"><button onclick="lettersList()">Cartas y recuerdos</button>${continuePlaySky(r)}</div></div>
 <div class="panel"><h3>${player.resueltos.length} / 1.000 retos · ${r.cerradas.length} / 200 misiones · ${r.piezas.length} / 50 piezas de juego · ${r.logros.length} / 70 logros</h3>
 <p>${player.sin_ayuda.length} sin ayuda · ${player.resueltos.length-player.sin_ayuda.length} con apoyo · ${player.aplazados.length} aplazados · ${player.demostrados.filter(id=>!player.resueltos.includes(id)).length} en práctica sin resolver</p>
 <div class="fila">${rooms.map(s=>`<button onclick="room('${s}')">${scriptData.salas[s].nombre} · ${r.m['misiones_'+s]}/40</button>`).join('')}</div>
 ${player.aplazados.length?'<details><summary>Retomar aplazados</summary>'+player.aplazados.map(id=>`<button onclick="localPlay('${id}')">${id}</button>`).join(' ')+'</details>':''}</div>
 <div class="rejilla">${rewards.map(p=>`<div class="panel"><small>${p.id} · ${r.logros.includes(p.id)?'✓ CONSEGUIDO':r.m[p.metrica]+' / '+p.umbral}</small><h3>${p.nombre}</h3><p>${p.condicion}</p>${r.logros.includes(p.id)?p.premio:''}</div>`).join('')}</div>`)
}
function letterWon(n){
 const [c,i]=[[0,2],[0,8],[1,1],[1,5],[1,10]][n-1];
 return scriptData.cartas_y_desenlace[c].tomas[i]
}
function narrativeSky(takes,id,extra='',title=''){
 const faces=[...new Set(takes.map(speaker))].filter(n=>n!=='Howard');
 return `<div class="relato dialogoCielo"><div class="rostrosCielo">${faces.map(portrait).join('')}</div>
 <div>${title?`<small>${esc(title)}</small>`:''}${takes.map((t,i)=>`<p data-frase="${i}"><b>${t.canal==='Bitácora'?'Bitácora':speaker(t)}</b>　${esc(t.texto)}</p>`).join('')}${extra}
 <div class="fila mandosVoz">${controlsVoice(id)}</div></div></div>`
}
function expandMemory(detail){
 if(detail.isConnected===false)return;
 const itemBox=detail.querySelector('.textoRecuerdo');
 if(!detail.open){
  if(readingActive?.origen===detail)silenceReading();
  itemBox.innerHTML='';return
 }
 for(const preview of zone.querySelectorAll('.textoRecuerdo:not(:empty)'))if(preview!==itemBox)preview.innerHTML='';
 const m=missions.find(m=>m.id===detail.dataset.recuerdo);
 const take=m?m.escena_de_cierre:letterWon(Number(detail.dataset.carta));
 itemBox.innerHTML=narrativeSky([take],'repetirRecuerdo',m?`<p>${esc(projectsSky[m.id.slice(0,3)][0])}</p>`:hintLetter(Number(detail.dataset.carta)),m?scriptData.salas[m.id[0]].modulo+' · '+testPocketSky(m):'');
 narrate([take],detail)
}
function lettersList(){
 const r=summary(player);
 sceneScreen(`<div class="barra"><h2>Cartas y recuerdos</h2><div class="fila"><button onclick="storyLetter()">La primera carta</button>${continuePlaySky(r)}</div></div><article class="panel archivoCielo">
 ${series(r.modulos.length).map(i=>`<details name="cartasCielo" data-carta="${i+1}" ontoggle="expandMemory(this)" ${i===r.modulos.length-1?'open':''}><summary>Carta ${i+1} · ${speaker(letterWon(i+1))}</summary><div class="textoRecuerdo"></div></details>`).join('')||'Completa cinco retos de una misma misión para recibir otra carta.'}
 ${missions.filter(m=>r.cerradas.includes(m.id)).map(m=>`<details name="cartasCielo" data-recuerdo="${m.id}" ontoggle="expandMemory(this)"><summary>${m.id} · ${testPocketSky(m)} · ${m.recuerdo}</summary><div class="textoRecuerdo"></div></details>`).join('')}</article>`)
}
function hintsCarmen(n){
 if(n<3)return '';
 const op=player.opciones;
 return `<div class="preferenciasCarmen">
 <button id="esquinaCarmen" aria-pressed="${!!op.rincon}" onclick="adjustCarmen('rincon')">
 <svg viewBox="0 0 70 48" aria-hidden="true"><rect x="1" y="1" width="68" height="46" rx="6" fill="#143a57"/><path d="M11 8h47v33" fill="none" stroke="#8ecfc3" stroke-width="2"/><path d="M8 37v-7h31v7M8 41V28m31 13v-9" stroke="#f7db9c" stroke-width="3"/><path d="M16 28l35-14" stroke="white" stroke-dasharray="3 3"/><text x="44" y="23" fill="#ffe069" font-size="20">★</text></svg>
 <span>Carmen ve una esquina desde la cama.<b>${op.rincon?'✓ En la esquina · Centrar':'Mover las luces a la esquina'}</b></span></button>
 ${n<4?'':`<button id="ritmoCarmen" aria-pressed="${!!op.F&&!op.P}" onclick="adjustCarmen('ritmo')"><span>Carmen quiere nombrar cada estrella.<b>${op.F&&!op.P?'✓ Una a la vez · Volver al giro':'Encender una luz por toque'}</b></span></button>`}
 </div>`
}
function adjustCarmen(that){
 const op=player.opciones;
 if(that==='rincon')op.rincon=op.rincon?0:1;
 else{op.F=op.F&&!op.P?0:1;op.P=0}
 save();benchView()
}
function benchView(){
 if(!player.abierto){player.abierto=true;save()}
 const r=summary(player),ready=r.modulos.length===5;
 sceneScreen(`<section class="mesaCielo"><div class="barra"><div><small>${ready?'EN CASA DE CARMEN':'EN EL TALLER DE SANTIAGO'} · ${r.modulos.length}/5 PIEZAS PROPIAS</small><h2>${ready?'Ilumina el techo de Carmen':'Prueba la caja antes de llevarla'}</h2></div>
 <div class="fila"><button onclick="storyLetter()">Carta de Amanda</button><button class="oro" id="proyectar" onclick="project()">${ready?player.estreno?'Repetir función':'Estrenar':'Ensayar'}</button></div></div>
 <div class="zona"><article class="panel"><svg id="proyeccion" viewBox="0 0 640 255" role="img" aria-label="El proyector dibuja un pez con doce estrellas"></svg>
 <div class="fila mandosLuz"><button id="pasoLuz" onclick="advanceLight()" disabled>Siguiente luz</button><button id="pausaLuz" onclick="pauseLight()" disabled>Pausa</button><b id="cuentaLuz"></b><button onclick="lettersList()">Mis cartas</button></div>
 <div id="historia" aria-live="polite"></div></article>
 <aside><h3>Mi proyector</h3>
 ${rooms.map(s=>`<div class="piezaMesa"><button class="piezaIcono" title="Visitar ${scriptData.salas[s].nombre}" aria-label="Visitar ${scriptData.salas[s].nombre}" onclick="room('${s}')">${emblem(s)}</button>
 <label>${scriptData.salas[s].modulo}<small>${r.modulos.includes(s)?'✓ En la caja':'En préstamo'}</small>
 <select aria-label="${scriptData.salas[s].modulo}" onchange="player.opciones.${s}=this.selectedIndex;save();stopPlayback();silenceReading();light(0)">${scriptData.salas[s].opciones.map((x,i)=>`<option ${(player.opciones[s]||0)===i?'selected':''}>${x}</option>`).join('')}</select></label></div>`).join('')}
 ${ready?'<button class="primario" onclick="square()">Volver a la plaza</button>':continuePlaySky(r)}</aside></div></section>`);
 light(0)
}
let points=0,projectorRunning=false;
function light(n){
 const op=player.opciones,svg=el('proyeccion'),r=summary(player),ready=r.modulos.length===5;
 points=n;
 if(!n){
  projectorRunning=false;
  const step=ready?player.estreno?'Carmen ya vio el regalo. Elige otra combinación y pulsa Repetir función.':'Amanda ya llevó el proyector a casa de Carmen. Elige dónde brillarán las estrellas y a qué ritmo. Pulsa Estrenar.':'Pulsa Ensayar para probar las piezas prestadas aquí en el taller. Completa una fila de cinco retos por sala para llevar el regalo a Carmen.';
  el('historia').innerHTML='<p>'+step+'</p>'+hintsCarmen(r.modulos.length)
 }
 el('pasoLuz').disabled=n===0||n===12;
 el('pausaLuz').disabled=n===0||n===12||!!op.F;
 el('pausaLuz').textContent=n>0&&n<12&&!projectorRunning?'Continuar':'Pausa';
 el('cuentaLuz').textContent=!n?'12 luces para Carmen':n+' / 12 luces';
 const coords=[[113,99],[178,59],[252,75],[318,45],[405,96],[494,56],[488,167],[405,118],[310,184],[225,164],[119,124],[157,103]];
 const color=op.Q?'#c6bcff':'#ffd878';
  svg.innerHTML=`${ready?`<g class="cuartoCarmen">
  <rect x="512" y="11" width="115" height="116" rx="8" fill="#4d4567" stroke="#9f6145" stroke-width="6"/>
  <path d="M569 11v113M513 58h112M504 127h130" stroke="#d29356" stroke-width="9"/>
  <path d="M514 13q53 19 0 107M624 13q-54 19 0 107" fill="#be5554"/>
  <path d="M13 13H500l-21 18H33Z" fill="#fbdaa1" opacity=".12"/>
  </g>`:''}
  <g opacity="${n/18}">${series(86).map(i=>`<circle cx="${(39*i+9)%640}" cy="${(i*67)%240}" r="${i%3?1:2}" fill="${color}"/>`).join('')}</g>
 <path d="M0 220H640V255H0" fill="#0b2037"/>
  <g transform="${ready?'translate(145 -56) scale(.73)':''}">
 <path d="M579 217q-64-15-58-68 31 4 58 60-15-91 23-86 6 46-23 87 35-52 56-35-18 36-56 42" fill="#3b9784"/><path fill="#d77a4e" d="M550 203h59l-11 42h-39Z"/></g>
  ${ready?`<g class="camaCarmen">
  <rect x="477" y="217" width="158" height="17" rx="5" fill="#be714e"/>
  <path d="M486 233v17m142 0v-85" stroke="#df9f62" stroke-width="10"/>
  <ellipse cx="590" cy="207" rx="33" ry="13" fill="#ffecbc"/>
  <g transform="rotate(-24 580 183)">
  <circle cx="606" cy="169" r="15" fill="#e6dff3"/><circle cx="582" cy="179" r="28" fill="#d8cfe4"/>
  <circle cx="574" cy="184" r="20" fill="#eda579"/>
  <path d="M553 179q3-26 31-18l13 18-22-10-20 12" fill="#f5e4d8"/>
  <g fill="#fff4d3" stroke="#40283a" stroke-width="2.4"><circle cx="559" cy="182" r="7"/><circle cx="576" cy="182" r="7"/><path d="M566 182h3"/></g>
  <g fill="#342c47"><circle cx="558" cy="180" r="2.7"/><circle cx="575" cy="180" r="2.7"/></g>
  <path d="${n===12?'M565 191q6 8 12 0':'M566 194h7'}" stroke="#913343" stroke-width="2.2" fill="none"/></g>
  <path d="M469 221q5-34 89-27l25 30H469" fill="#348b93" stroke="#83dac4" stroke-width="4"/>
  ${n===12?`<path d="m553 205-17-6-19-29m1 1-9-3" stroke="#ffbc8a" stroke-width="8" stroke-linecap="round" stroke-linejoin="round" fill="none"/><text class="luzNueva" x="498" y="161" fill="${color}" font-size="30">✦</text>`:''}</g>`:''}
 ${n?`<path d="M78 190 ${op.rincon?'84 37 367 115':'141 43 483 136'} 78 208Z" fill="${color}" opacity=".14"/>`:''}
 <g stroke="#102b3e" stroke-width="4"><rect x="20" y="190" width="60" height="45" rx="8" fill="#eda14e"/><path d="M61 190l18-16 12 25-23 6" fill="#54a19c"/><circle cx="80" cy="187" r="8" fill="${n?color:'#c9dfeb'}"/><circle cx="43" cy="212" r="12" fill="#fff1c9"/></g>
  <g class="piezasProyector">${rooms.map((s,i)=>`<rect x="${18+15*i}" y="235" rx="3" width="13" height="10" fill="${r.modulos.includes(s)?scriptData.salas[s].color:'#637180'}" stroke="${r.modulos.includes(s)?'#ffdca0':'#9cbdcb'}" stroke-width="2"><title>${scriptData.salas[s].modulo}</title></rect>`).join('')}</g>
 <g transform="${op.rincon?'translate(-40 0) scale(.84) ':''}rotate(${(op.M?180:0)+(op.F?0:n*1.4)} 320 128)">
 <polyline stroke="${color}" stroke-width="2" stroke-dasharray="3 7" opacity=".4" fill="none" points="${coords.join(' ')}"/>
 ${n?`<polyline stroke="${color}" stroke-width="3" stroke-dasharray="${op.Q?'2 7':'13 3'}" fill="none" points="${coords.slice(0,n).join(' ')}"/>`:''}
 ${coords.slice(0,n).map(([x,y],i)=>`<text class="${i===n-1?'luzNueva':''}" font-size="29" x="${x-11}" y="${y+8}" fill="${color}">✦</text>`).join('')}</g>
 <text x="320" text-anchor="middle" y="243" fill="white">${!op.I&&n?'Pez de luz':''}</text>`;
 if(n===12){
  if(ready){
   if(!player.estreno){confirmPremiere(player);save()}
   parent.logActivity?.('El cielo de bolsillo','estreno','carmen','Le mostraste las estrellas a Carmen.')
   el('proyectar').textContent='Repetir función';
   const t=scriptData.cartas_y_desenlace[3].tomas,ending=scriptData.cartas_y_desenlace[4].tomas;
   const takes=[t[6],{...t[7],cue:skyCues.get(t[7]),clave:'carmen-final'},t[13],ending[9]];
   if(player.resueltos.length===1000)takes.push(ending[12]);
   const effect=op.rincon?'¡La esquina que eligió Carmen se llenó de estrellas!':op.F&&!op.P?'¡Carmen pudo mirar las estrellas una por una!':'¡Carmen ya ve el cielo desde su cama!';
   el('historia').innerHTML='<strong class="metaCumplida">★ '+effect+' Con las cinco piezas de Santiago, Amanda cumplió su promesa.</strong>'+(player.resueltos.length===1000?'<strong>★ Mil ventanas</strong>':'')+narrativeSky(takes,'repetirCarmen');
   narrate(takes)
  }else{
   silenceReading();
   const step=headingSky(r);
   el('historia').textContent='¡La caja funciona! Aún hay piezas prestadas. Pulsa el botón dorado de la pieza «'+scriptData.salas[step.id[0]].modulo+'» para seguir. Llevas '+step.n+' de 5 retos en esa fila.'
  }
 }
}
function advanceLight(autoAdvance=false){
 if(points===12||!el('proyeccion'))return;
 stopPlayback();
 const n=Math.min(12,points+(player.opciones.P?2:1));
 projectorRunning=autoAdvance&&n<12&&!player.opciones.F;
 light(n);sound(n);
 if(projectorRunning)timer=setTimeout(()=>advanceLight(true),player.opciones.P?810:480)
}
function pauseLight(){
 if(!projectorRunning){advanceLight(true);return}
 stopPlayback();projectorRunning=false;el('pausaLuz').textContent='Continuar'
}
function project(){
 stopPlayback();silenceReading();light(0);
 const step=player.opciones.F?' Pulsa Siguiente luz para avanzar.':'';
 if(summary(player).modulos.length===5){
  const arrival=scriptData.cartas_y_desenlace[3].tomas[2];
  el('historia').innerHTML=narrativeSky([arrival],'repetirLlegada',step);
  narrate([arrival])
 }else el('historia').textContent='Ensayo en el taller con piezas prestadas.'+step;
 advanceLight(true)
}
window.addEventListener('pagehide',()=>{silenceReading();stopPlayback()});
window.addEventListener('keydown',ev=>{
 if(ev.key!=='Escape'||ev.repeat||ev.defaultPrevented||document.querySelector('dialog[open]'))return;
 if(practiceMode){ev.preventDefault();demo();el('demo')?.focus();return}
 if(current)bench(current.id.slice(0,3));else exitSky()
})
