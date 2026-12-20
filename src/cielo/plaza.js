
const el=id=>document.getElementById(id),zona=el('escena'),clave='cielo.v1';
let jugador,temporal=false,bloqueado=false,tonos=false,puerta='M',generacion=0,temporizador,actual,ensayo,practica=false,sonidos;
function arrancar(){
 const destino=parent.entradaCielo;
 delete parent.entradaCielo;
 const extra=el('sonido');
 extra.disabled=parent.readSession('efectos.v1',true)===false;
 extra.title=extra.disabled?'Activa Efectos en el laboratorio para escuchar las notas.':'Notas musicales al elegir una sala o mover la manivela.';
 const guardado=parent.readSession(clave,null);
 jugador=perfil(guardado);
 if(guardado!==null&&(guardado?.version!==1||!grupos.every(k=>Array.isArray(guardado[k])&&guardado[k].every(id=>niveles.has(id))))){
  bloqueado=true;
  const previo=parent.readSession('cielo.copia',null);
  pantalla(`<article class="carta"><h2>Necesitamos otra copia</h2><p>No se pudo leer el perfil. Puedes explorar sin cambiarlo.</p><div class="fila">${previo?.version===1?`<button onclick="restaurar()">Recuperar copia anterior</button>`:''}<button onclick="plaza()">Seguir sin guardar</button></div></article>`);return
 }
 puerta=jugador.ultimo[0];
 if(!jugador.abierto&&!parent.readSession('cielo.intro.v1',false)&&typeof verIntroCielo==='function')return verIntroCielo(completo=>carta(0,completo));
 if(!jugador.abierto||destino==='carta')return carta();
 if(destino==='logros')return tablero();
 if(destino==='obra')return mesa();
 if(destino==='continuar'&&niveles.has(guardado?.ultimo)&&jugador.borradores[guardado.ultimo])return jugar(guardado.ultimo);
 plaza();
 if(destino==='recorrido')recorridoHistoria()
}
function restaurar(){jugador=perfil(parent.readSession('cielo.copia',null));bloqueado=false;guardar();plaza()}
function guardar(){
 if(!bloqueado){
  const viejo=parent.readSession(clave,null);
  temporal=!parent.saveSession(clave,structuredClone(jugador));
  if(!temporal&&viejo?.version===1&&viejo.resueltos?.length!==jugador.resueltos.length)parent.saveSession('cielo.copia',viejo)
 }
 contador()
}
function contador(){el('estado').textContent=(bloqueado||temporal?'Temporal · ':'')+resumen(jugador).puntos+' puntos'}
function sonido(n=0){
 if(!tonos)return;
 try{
  sonidos??=new AudioContext();
  const osc=sonidos.createOscillator(),g=sonidos.createGain(),t=sonidos.currentTime;
  osc.frequency.value=[392,440,523,587,659][n%5];osc.connect(g);g.connect(sonidos.destination);
  g.gain.setValueAtTime(.06,t);g.gain.exponentialRampToValueAtTime(.0001,t+.37);osc.start();osc.stop(t+.38)
 }catch{}
}
function audio(){tonos=!tonos;el('sonido').textContent='Sonidos extra · '+(tonos?'Sí':'No');sonido()}
function detener(){clearTimeout(temporizador);generacion++}
let lecturaActiva=null,lineasDialogo=[];
const hablante=t=>t.canal==='Abuela'?'Carmen':t.canal==='Bitácora'?'Howard':t.voz||t.canal;
function marcarFrase(indice=-1){
 for(const p of zona.querySelectorAll('[data-frase]'))p.classList.toggle('leyendoCielo',Number(p.dataset.frase)===indice)
}
function callarLectura(){
 marcarFrase();
 const turno=lecturaActiva;
 lecturaActiva=null;
 if(turno)parent.callar?.();
 const aviso=el('vozActual');
 if(aviso)aviso.textContent=''
}
// Un turno pertenece a una sola pantalla. Una respuesta tardía no puede reanudar una lectura anterior.
function narrar(tomas,origen=null,desde=0){
 callarLectura();
 lineasDialogo=tomas;
 if(desde>=tomas.length)return;
 const turno={origen};
 lecturaActiva=turno;
 if(!parent.narrarDialogo){
  const antigua=tomas.slice(desde).find(t=>t.clave);
  if(antigua)parent.pistaHoward?.(antigua.clave);
  return
 }
 function siguiente(i){
  if(turno!==lecturaActiva)return;
  const aviso=el('vozActual'),t=tomas[i];
  marcarFrase(t?i:-1);
  if(!t){
   if(aviso)aviso.textContent='';
   lecturaActiva=null;return
  }
  if(aviso)aviso.textContent=t.canal==='Bitácora'?'Bitácora · Howard':hablante(t);
  if(!parent.narrarDialogo(hablante(t),t.texto,()=>siguiente(i+1)))siguiente(i+1)
 }
 siguiente(desde)
}
function repetirDialogo(boton){narrar(lineasDialogo,boton?.closest('details'))}
function controlesVoz(id){
 return `<button id="${id}" onclick="repetirDialogo(this)">Escuchar otra vez</button><button onclick="callarLectura()">Detener voz</button><small id="vozActual"></small>`
}
function salirCielo(){callarLectura();detener();parent.home()}
function retrato(nombre){return '<div class="invitada" data-personaje="'+nombre+'">'+(parent.retratoInvitado?.(nombre)||'')+'</div>'}
function pantalla(html){
 callarLectura();
 detener();actual=null;practica=false;zona.innerHTML=html;contador();window.scrollTo(0,0)
}
// El siguiente paso se elige por misiones completas, no por la suma de retos sueltos.
function rumboCielo(r,salaElegida){
 const hechos=new Set(jugador.resueltos);
 let mejor;
 for(const m of misiones){
  if(salaElegida?m.id[0]!==salaElegida:r.modulos.includes(m.id[0]))continue;
  const faltan=m.escenarios.filter(id=>!hechos.has(id));
  if(!faltan.length)continue;
  const curso=jugador.intento&&m.escenarios.includes(jugador.ultimo);
  const n=m.escenarios.length-faltan.length,prioridad=n*2+Number(!!curso);
  if(mejor&&prioridad<=mejor.prioridad)continue;
  const id=faltan.find(id=>id===jugador.ultimo&&!jugador.aplazados.includes(id))||faltan.find(id=>!jugador.aplazados.includes(id))||faltan[0];
  mejor={id,n,prioridad}
 }
 return mejor
}
function caminoCielo(){
 const r=resumen(jugador),abierto=jugador.abierto||r.m.resueltos>0;
 const pasos=[{
  titulo:'La carta de Amanda',estado:abierto?'hecho':'actual',accion:abierto?'Releer la carta':'Abrir la carta',
  detalle:abierto?'Con una tarjeta y una luz descubriste cómo hacer una estrella.':'Descubre qué le prometió Amanda a su abuela Carmen.',
  abrir:()=>carta()
 }];
 // El orden de los aciertos conserva la primera fila que dio cada pieza, incluso en partidas anteriores.
 const filaDe=id=>guion.juegos[id.slice(0,3)].misiones.find(m=>m.escenarios.includes(id));
 const aciertos=new Set(),ganadas=new Map();
 for(const id of jugador.resueltos){
  aciertos.add(id);
  if(ganadas.has(id[0]))continue;
  const fila=filaDe(id);
  if(fila.escenarios.every(k=>aciertos.has(k)))ganadas.set(id[0],fila)
 }
 const id=jugador.ultimo;
 const enCurso=jugador.borradores[id]&&!aciertos.has(id)&&!jugador.aplazados.includes(id)&&!ganadas.has(id[0]);
 const siguiente=abierto&&(enCurso?{id,n:filaDe(id).escenarios.filter(k=>aciertos.has(k)).length}:rumboCielo(r));
 const orden=new Set(ganadas.keys());
 if(siguiente)orden.add(siguiente.id[0]);
 for(const s of salas)orden.add(s);
 for(const s of orden){
  const {nombre,modulo}=guion.salas[s],ganada=ganadas.get(s);
  const pendiente=siguiente&&siguiente.id[0]===s;
  if(!ganada&&!pendiente){
   pasos.push({titulo:modulo,estado:'bloqueado',detalle:'Sala de '+nombre+'. En la plaza puedes elegir otro orden.'});
   continue
  }
  const fila=ganada||filaDe(siguiente.id);
  const tareas=fila.retos.map(({nombre,id})=>({
   titulo:nombre,hecha:aciertos.has(id),abrir:()=>jugar(id)
  }));
  pasos.push({
   titulo:modulo,estado:ganada?'hecho':'actual',
   detalle:nombre+' · '+pruebaCielo(fila)+' · '+(ganada?5:siguiente.n)+' de 5 retos.',
   accion:ganada?'Ver mi fila':siguiente.n||enCurso?'Continuar mi fila':'Empezar la fila',
   abrir:ganada?()=>banco(fila.id.slice(0,3),fila.id):()=>jugar(siguiente.id),tareas
  })
 }
 const listo=ganadas.size===salas.length;
 pasos.push({
  titulo:'El estreno en casa de Carmen',estado:jugador.estreno?'hecho':listo?'actual':'bloqueado',
  accion:jugador.estreno?'Volver al proyector':'Preparar el estreno',abrir:listo?()=>mesa():undefined,
  detalle:jugador.estreno?'¡Gracias a ti, Carmen vio las estrellas sin salir de casa!':
   listo?'Elige cómo se encenderán las luces y pulsa Estrenar.':'Reúne las cinco piezas del proyector para llevarlo a casa de Carmen.'
 });
 return {pasos,orden:[...orden]}
}
function recorridoHistoria(){
 callarLectura();
 if(enMarcha&&el('proyeccion'))pausarLuz();
 if(actual&&resultado&&!resultado.pausa&&el('previa')?.disabled)pausa();
 const {pasos,orden}=caminoCielo();
 mostrarRecorrido({titulo:'El cielo de bolsillo',tema:'cielo',pasos,intro:()=>verIntroCielo(),
  ilustrar:i=>i===0||i===pasos.length-1?escenaCarta(i===0?0:2):efectoProyector(orden[i-1])})
}
function pasosCielo(){
 const {pasos,orden}=caminoCielo();
 const piezas={M:'Disco',F:'Manivela',Q:'Colores',P:'Luces',I:'Figuras'};
 const nombres=['Carta',...orden.map(s=>piezas[s]),'Estreno'];
 const candado='<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="7" width="10" height="8" rx="2"/><path d="M5 7V4a3 3 0 0 1 6 0v3M8 10v2"/></svg>';
 return `<nav id="pasosCielo" aria-label="Mi recorrido por El cielo de bolsillo">${pasos.map((p,i)=>{
  const actual=p.estado==='actual',hecho=p.estado==='hecho';
  const detalle=p.titulo+' · '+(p.accion||p.detalle);
  return `<button data-estado="${p.estado}" ${actual?'aria-current="step"':''} ${p.abrir?`onclick="caminoCielo().pasos[${i}].abrir()"`:'disabled'}
   title="${esc(detalle)}" aria-label="${i+1} de 7 · ${p.estado} · ${esc(detalle)}"><b aria-hidden="true">${hecho?'✓':actual?i+1:candado}</b>${nombres[i]}</button>`
 }).join('')}</nav>`
}
function encargoCielo(){
 const f=parent.encargoFeria;
 if(!f||!parent.volverAMisionFeria)return;
 const ids=guion.juegos[f.grupo].misiones[0].escenarios.slice(0,f.cantidad);
 return {ids,pendiente:ids.find(id=>!jugador.resueltos.includes(id))}
}
function volverALaFeria(){
 callarLectura();detener();parent.volverAMisionFeria()
}
function botonFeria(f){
 return f.pendiente?`<button id="seguirFeria" onclick="jugar('${f.pendiente}')">Feria · ${f.pendiente} →</button>`:
  '<button id="volverMision" class="oro" onclick="volverALaFeria()">Volver a mi misión</button>'
}
function seguirCielo(r,s){
 const paso=rumboCielo(r,r.modulos.includes(s)?undefined:s);
 if(!paso)return `<button id="seguirCielo" class="oro" onclick="mesa()">${r.m.estreno?'Volver a proyectar':'Estrenar con Carmen'} →</button>`;
 const {id,n}=paso;
 return `<button id="seguirCielo" class="oro" onclick="jugar('${id}')">${miniaturaCielo(niveles.get(id))}<span>${guion.salas[id[0]].modulo}<small>${n}/5 · Ir a ${id} →</small></span></button>`
}
function escenaCarta(paso,continuar){
 const dibujo=`<svg class="ventanaCarta" viewBox="0 0 620 306" role="img" aria-label="${['La feria de noche y el sobre de Amanda','Una lámpara y una tarjeta con un agujero frente a la ventana','La luz pasa por la tarjeta y forma una estrella en la ventana'][paso]}">
 <defs><linearGradient id="cieloPostal" x2="0" y2="1"><stop stop-color="#112a4b"/><stop offset="1" stop-color="#5c5883"/></linearGradient></defs>
 <rect width="620" height="306" rx="18" fill="url(#cieloPostal)"/>
 ${serie(48).map(i=>`<circle cx="${(127*i+26)%608}" cy="${(17*i+7)%173}" r="${i%4===0?2:1}" fill="#ffe699"/>`).join('')}
 <path fill="#ffdfa1" d="M67 23a32 32 0 1 0 39 39A35 35 0 0 1 67 23"/>
 <path d="M0 271V180l61-54 75 68 97-90 112 105 70-70 84 48 36-24 85 52v56Z" fill="#122840"/>
 <g fill="#f4c67a">${serie(8).map(i=>`<rect x="${21+i*45}" y="192" width="11" height="19" rx="2"/>`).join('')}</g>
 <path d="M2 85Q185 130 391 28" stroke="#251b40" stroke-width="3" fill="none"/>
 ${serie(13).map(i=>`<path transform="translate(${10+30*i} ${88+6*i-.9*i*i})" d="M0 0h18L8 24Z" fill="${['#ef8b65','#68e3d3','#ffcf70'][i%3]}"/>`).join('')}
 <path d="M0 253H620V290Q620 306 604 306H16Q0 306 0 290Z" fill="#925036"/><path d="M0 253H620" stroke="#dda768" stroke-width="9"/>
 <g transform="translate(409 26)" stroke="#c38450" stroke-width="9"><rect width="179" height="200" rx="7" fill="#f3bc78"/><path d="M90 0v200M0 81h179"/><path d="M1 6q76 49 4 183M174 6q-69 49 0 188" fill="#c55355" stroke="#ac4c53"/><path d="M-9 204h198" stroke-width="15"/></g>
 <path d="M501 183q-83-28-65-78 39 1 65 72-19-80 22-95 14 29-22 98 25-69 63-48-18 41-63 51" fill="#26756f" stroke="#165559" stroke-width="4"/><path fill="#b8533a" d="M467 166h70l-12 58h-46Z"/><rect x="461" y="162" width="81" height="16" rx="4" fill="#e58958"/>
 ${paso===0?`<g class="sobreDibujo"><g transform="rotate(-7 235 170)" stroke-linejoin="round" stroke-width="4"><rect x="102" y="101" width="256" height="162" rx="7" fill="#ede0ba" stroke="#e0c284"/><path d="m104 261 124-99 128 99Z" fill="#fff4d8" stroke="#ebc985"/><path d="M102 103 231 201 358 103Z" fill="#fff8de" stroke="#dbb780"/><circle cx="231" cy="192" r="23" fill="#da6840" stroke="#b44034"/><text x="217" y="201" font-size="29" fill="#fff8cb">★</text></g></g>`:`
 <path d="M128 182 486 35 518 136 128 220Z" fill="#ffed9c" opacity=".16"/>
 <path d="M126 200 481 84" stroke="#ffed9c" stroke-width="4" stroke-dasharray="9 7" opacity=".84"/>
 <g transform="translate(123 191) rotate(-18)"><path d="M-64 59 -33 9M-42 64l-16-55" stroke="#eead63" stroke-width="11"/>
 <rect x="-79" y="-22" width="65" height="55" rx="11" fill="#4badac" stroke="#203853" stroke-width="6"/>
 <path d="M-35-14 7-28V39L-35 26Z" fill="#e77c41" stroke="#793c3a" stroke-width="5"/>
 <ellipse cx="7" cy="5" rx="10" ry="29" fill="#ffe68d"/></g>
 <g transform="rotate(-14 262 157)"><rect x="235" y="94" width="55" height="123" stroke="#ffffdb" stroke-width="3" fill="none" stroke-dasharray="7 7"/>
 <g class="${paso===1?'tarjetaPendiente':'tarjetaPuesta'}"><rect x="235" y="94" width="55" height="123" rx="6" fill="#f6ce81" stroke="#aa5c3a" stroke-width="4"/><circle cx="262" cy="156" r="10" fill="${paso===1?'#173355':'#fffbd9'}" stroke="#875630" stroke-width="3"/></g></g>
 ${paso===1?'<path d="M311 229Q364 203 324 168l4 19-4-19 22 3" fill="none" stroke="#ffe37f" stroke-width="5" stroke-linecap="round"/>':'<g class="estrellaPostal"><path d="M267 156 459 54 510 118Z" fill="#fffad0" opacity=".56"/><path d="m475 40 10 29 31 8-30 11-11 34-11-34-31-11 31-8Z" fill="#fff9b9" stroke="#fffbe2" stroke-width="4"/></g>'}`}</svg>`;
 if(!continuar)return dibujo.replaceAll('cieloPostal','cieloRecorrido');
 return paso===2?dibujo:`<button class="tocarCarta" aria-label="${paso===0?'Tocar el sobre':'Tocar la tarjeta'}" onclick="${continuar}">${dibujo}</button>`
}
function propuestasCielo(){
 const reto=(b,titulo,texto,idea)=>{
  const ids=guion.juegos[b].misiones[0].escenarios;
  const id=ids.find(x=>!jugador.resueltos.includes(x))||ids[0];
  return `<button data-idea="${idea}" onclick="jugar('${id}')">${miniaturaCielo(niveles.get(id))}<span>${titulo}<small>${texto}</small></span></button>`
 };
 return `<h3>¿Qué probará primero Santiago?</h3><div class="planesCarta">
 ${reto('M01','Probar la prensa','Usa sellos para llegar al número.','prensa')}
 ${reto('F08','Guiar la luz','Sigue el rayo en los espejos.','luz')}
 <button data-idea="mesa" onclick="mesa()"><svg viewBox="0 0 96 74" aria-hidden="true"><rect width="96" height="74" rx="11" fill="#204961"/><path d="M50 39 91 6v40Z" fill="#fff696"/><rect x="8" y="22" rx="8" width="44" height="35" fill="#eda247"/><circle cx="29" cy="39" r="12" fill="#fff7cd"/><path d="M29 31v16m-8-8h16" stroke="#20656d" stroke-width="4"/><path d="M51 30h7v19h-7" fill="#8fd9d0"/></svg><span>Probar la caja<small>Ensaya con el proyector.</small></span></button></div>`
}
function carta(paso=0,yaEscucho=false){
 if(paso===2&&!jugador.abierto){jugador.abierto=true;guardar()}
 const continuar=paso===2?'plaza()':paso===1?'carta(2)':yaEscucho?'carta(1,true)':'carta(1)';
 const textos=guion.apertura[0].tomas.filter(t=>t.canal==='Amanda');
 const tomas=[
  [{...textos[0],clave:'amanda-sobre'}],
  [{canal:'Amanda',texto:textos.slice(1,4).map(t=>t.texto).join(' '),clave:'amanda-carta'},guion.apertura[1].tomas[2]],
  [guion.apertura[1].tomas[7]]
 ][paso];
 const titulo=['La promesa de Amanda','¿Cómo llevamos las estrellas a casa de Carmen?','¡Una estrella en la ventana!'];
 const detalle=['Santiago encuentra un sobre al entrar al taller. Ábrelo para descubrir qué quiere hacer Amanda por su abuela Carmen.','Dentro del sobre hay una tarjeta con un agujerito. ¿Qué aparecerá en la ventana si la luz pasa por él?','Santiago propone una caja con una luz y agujeritos para las estrellas. Completa una fila de cinco retos por sala para armarla.'];
 pantalla(`${pasosCielo()}<article class="carta sobre cuentoCielo"><small>CARTA DE AMANDA　·　${paso+1} DE 3</small>
 <h2>${titulo[paso]}</h2>
 <div class="paginaCarta"><div>${escenaCarta(paso,continuar)}<p class="detalleCarta">${detalle[paso]}</p></div>
 <div class="mensajeCarta">${retrato('Amanda')}<div><strong>Amanda</strong><p data-frase="0">${tomas[0].texto}</p>${paso===1?`<p data-frase="1" class="bitacoraCarta"><b>Howard</b>　${tomas[1].texto}</p>`:''}</div>
 <div class="fila mandosVoz">${controlesVoz('repetirCarta')}</div></div></div>
 ${paso===2?propuestasCielo():''}
 <div class="fila accionesCarta"><button class="primario" id="carta" onclick="${continuar}">${['Abrir la carta','Colocar la tarjeta','Explorar la plaza'][paso]}</button>${paso<2?'<button onclick="plaza()">Omitir</button>':'<button onclick="carta(1)">Ver cómo pasa la luz</button>'}</div></article>`)
 // El video ya contó la promesa. «Escuchar otra vez» conserva todas las voces.
 narrar(tomas,null,yaEscucho&&paso<2?1:0)
}
function emblema(s){
 const dibujo={
 M:'<ellipse cx="95" cy="112" rx="65" ry="16" stroke-dasharray="5 6"/><path d="M54 115 94 38l45 79M94 22v17M61 70q31 22 67 0"/><circle cx="94" cy="38" r="12" fill="#e48857"/>',
 F:'<circle cx="97" cy="81" r="46"/><circle cx="97" cy="81" r="10" fill="#ffce70"/><path d="M97 37v33m0 21v34M51 81h34m23 0h34M66 50l62 62m-62 0 62-62M97 81l47-21h21"/><circle cx="162" cy="60" r="7" fill="#e48857"/>',
 Q:'<path d="M68 56l26 54 34-51Z"/><circle cx="68" cy="56" r="23" fill="#cd724c"/><circle cx="94" cy="110" r="25" fill="#3ca6a0"/><circle cx="128" cy="59" r="19" fill="#b3a2e9"/>',
 P:'<path d="M71 39v20h48v40h29m-53 0h-39v17"/><rect x="38" y="19" width="65" height="26" rx="6" fill="#e17343"/><rect x="86" y="62" width="62" height="26" rx="6" fill="#1e8e84"/><rect x="23" y="109" width="65" height="26" rx="6" fill="#5582aa"/>',
 I:'<circle cx="83" cy="70" r="44" fill="#214665"/><path d="m115 102 32 30" stroke-width="14"/><path d="M55 70l24-19 28 25-34 13Z" stroke-width="2"/><circle cx="55" cy="70" r="5"/><circle cx="79" cy="51" r="5"/><circle cx="107" cy="76" r="5"/><circle cx="73" cy="89" r="5"/>'
 };
 return `<svg viewBox="0 0 190 154" aria-hidden="true"><g fill="none" stroke="#ffe2a1" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">${dibujo[s]}</g></svg>`
}
function escucharPortal(){narrar([{canal:'Howard',texto:guion.salas[puerta].entrada}])}
function pistaPortal(s){
 const v=guion.salas[s];
 return `${efectoProyector(s)}<div class="efectoSala"><small>${v.modulo.toUpperCase()}</small><h3>${usosCielo[s]}</h3><p data-frase="0">${v.entrada}</p><div class="fila mandosVoz"><button id="oirPortal" onclick="escucharPortal()">Oír a Howard</button><button onclick="callarLectura()">Detener voz</button><small id="vozActual"></small></div></div>`
}
function mostrarPortal(s){
 if(puerta===s)return;
 callarLectura();
 puerta=s;
 for(const boton of zona.querySelectorAll('[data-portal]'))boton.toggleAttribute('data-destacado',boton.dataset.portal===s);
 el('pistaPortal').innerHTML=pistaPortal(s)
}
function plaza(s=puerta){
 puerta=s;const r=resumen(jugador);
 if(!jugador.abierto){jugador.abierto=true;guardar()}
 const feria=encargoCielo();
 pantalla(`${pasosCielo()}<div class="barra barraPlaza"><div><small>LA PLAZA DE LOS CINCO PORTALES</small><h2>El regalo para Carmen</h2></div><div class="fila"><button onclick="carta()">Carta de Amanda</button>${feria?botonFeria(feria):jugador.intento&&!jugador.resueltos.includes(jugador.ultimo)&&jugador.ultimo!==rumboCielo(r,r.modulos.includes(s)?undefined:s)?.id?`<button onclick="jugar('${jugador.ultimo}')">Retomar ${jugador.ultimo}</button>`:''}${seguirCielo(r,s)}</div></div>
 <section class="portales">${salas.map((k,i)=>{
  const x=guion.salas[k],propia=r.modulos.includes(k);return `<button data-portal="${k}" class="puerta" style="--fondo:${x.color}" ${s===k?'data-destacado':''} onmouseenter="mostrarPortal('${k}')" onfocus="mostrarPortal('${k}')" onclick="sonido(${i});sala('${k}')">${emblema(k)}<strong>${x.nombre}</strong><span>${x.materia}</span>${propia?'✓ En la caja':x.modulo}</button>`
 }).join('')}</section>
 <div class="panel linea" id="pistaPortal">${pistaPortal(s)}</div>
 <div class="barra"><p>${r.modulos.length} de 5 piezas propias · ${r.modulos.length===5?jugador.estreno?'¡Carmen ya vio tu regalo! Prueba otro cielo o sigue jugando.':'¡Todo listo! Abre Mi invento para estrenar el regalo.':'Toca cualquier carpa para ver sus juegos. Completa una fila de cinco retos en cada carpa.'}</p><button class="oscuro" onclick="cartas()">Cartas y recuerdos</button></div>`)
}
function sala(s){
 puerta=s;const r=resumen(jugador),v=guion.salas[s],propia=r.modulos.includes(s);
 const fila=rumboCielo(r,s),inicio=fila?.id||s+'01-01';
 pantalla(`<section class="mapaCielo"><div class="barra"><h2>${v.nombre}</h2><span>${v.materia} · ${v.modulo}</span></div><p><b>${usosCielo[s]}</b> ${propia?'Ya tienes la pieza. Elige otro juego para seguir practicando.':'Elige un juego y completa una fila de cinco retos.'}</p>
 <div class="bancosCielo">${juegos.filter(b=>b.id[0]===s).map(b=>`<button class="tarjetaCielo" data-banco="${b.id}" onclick="banco('${b.id}')">
 ${miniaturaCielo(b.misiones[0].retos[0],'juego')}<strong>${esc(b.nombre)}</strong><small>${r.piezas.includes(b.id)?'✓ ':''}${esc(b.pieza)}</small>
 <span class="avanceCielo">${b.id}　${r.m['resueltos_'+b.id]} / 20</span></button>`).join('')}</div>
 <div class="fila"><button class="oro" onclick="jugar('${inicio}')">${fila?fila.n===0?'Empezar una fila':'Continuar mi fila':'Jugar otra vez'} → ${inicio}</button><button onclick="plaza()">Ver las cinco salas</button></div></section>`)
}
function marca(id){
 return jugador.resueltos.includes(id)?'✓ Resuelto':jugador.aplazados.includes(id)?'Aplazado':jugador.demostrados.includes(id)?'Practicado':jugador.borradores[id]?'En curso':'Nuevo'
}
function banco(k,fila){
 puerta=k[0];
 const b=guion.juegos[k];
 pantalla(`<section class="mapaCielo"><div class="barra"><button onclick="sala('${k[0]}')">← ${guion.salas[k[0]].nombre}</button><h2>${esc(b.nombre)}</h2><small>${guion.salas[k[0]].modulo} · ${esc(b.pieza)}</small></div>
 <p>${esc(proyectosCielo[k][0])} ${resumen(jugador).modulos.includes(k[0])?'La pieza ya está en la caja. Elige otra prueba.':'Toca un botón dorado y completa los cinco retos de su fila.'}</p><div class="misionesCielo">`+b.misiones.map(m=>{
  const libres=m.retos.filter(e=>!jugador.resueltos.includes(e.id)),inicio=libres[0]||m.retos[0];
  const fase=m.nombre.split(' · ')[0];
  return `<div class="rondaCielo"><button class="tarjetaCielo misionCielo" data-mision="${m.id}" onclick="jugar('${inicio.id}')" title="Ir a ${inicio.id} · ${esc(inicio.nombre)}">
  ${miniaturaCielo(m.retos[2],'mision')}<strong>${esc(fase)} →</strong><small>${esc(pruebaCielo(m))} · ${5-libres.length}/5</small></button>`+
  m.retos.map(e=>`<button class="tarjetaCielo ${jugador.resueltos.includes(e.id)?'activo':''}" data-reto="${e.id}" title="${esc(e.consigna)}" onclick="jugar('${e.id}')">
  ${miniaturaCielo(e)}<strong>${esc(e.nombre)}</strong><small>${e.id} · ${marca(e.id)}</small></button>`).join('')+'</div>'
 }).join('')+'</div></section>');
 if(fila)zona.querySelector('[data-mision="'+fila+'"]').focus()
}
function tablero(){
 const r=resumen(jugador);
 pantalla(`<div class="barra"><h2>Mi avance · ${r.modulos.length}/5 piezas del proyector</h2><div class="fila"><button onclick="cartas()">Cartas y recuerdos</button>${seguirCielo(r)}</div></div>
 <div class="panel"><h3>${jugador.resueltos.length} / 1.000 retos · ${r.cerradas.length} / 200 misiones · ${r.piezas.length} / 50 piezas de juego · ${r.logros.length} / 70 logros</h3>
 <p>${jugador.sin_ayuda.length} sin ayuda · ${jugador.resueltos.length-jugador.sin_ayuda.length} con apoyo · ${jugador.aplazados.length} aplazados · ${jugador.demostrados.filter(id=>!jugador.resueltos.includes(id)).length} en práctica sin resolver</p>
 <div class="fila">${salas.map(s=>`<button onclick="sala('${s}')">${guion.salas[s].nombre} · ${r.m['misiones_'+s]}/40</button>`).join('')}</div>
 ${jugador.aplazados.length?'<details><summary>Retomar aplazados</summary>'+jugador.aplazados.map(id=>`<button onclick="jugar('${id}')">${id}</button>`).join(' ')+'</details>':''}</div>
 <div class="rejilla">${premios.map(p=>`<div class="panel"><small>${p.id} · ${r.logros.includes(p.id)?'✓ CONSEGUIDO':r.m[p.metrica]+' / '+p.umbral}</small><h3>${p.nombre}</h3><p>${p.condicion}</p>${r.logros.includes(p.id)?p.premio:''}</div>`).join('')}</div>`)
}
function cartaGanada(n){
 const [c,i]=[[0,2],[0,8],[1,1],[1,5],[1,10]][n-1];
 return guion.cartas_y_desenlace[c].tomas[i]
}
function relatoCielo(tomas,id,extra='',titulo=''){
 const caras=[...new Set(tomas.map(hablante))].filter(n=>n!=='Howard');
 return `<div class="relato dialogoCielo"><div class="rostrosCielo">${caras.map(retrato).join('')}</div>
 <div>${titulo?`<small>${esc(titulo)}</small>`:''}${tomas.map((t,i)=>`<p data-frase="${i}"><b>${t.canal==='Bitácora'?'Bitácora':hablante(t)}</b>　${esc(t.texto)}</p>`).join('')}${extra}
 <div class="fila mandosVoz">${controlesVoz(id)}</div></div></div>`
}
function desplegarRecuerdo(detalle){
 if(detalle.isConnected===false)return;
 const caja=detalle.querySelector('.textoRecuerdo');
 if(!detalle.open){
  if(lecturaActiva?.origen===detalle)callarLectura();
  caja.innerHTML='';return
 }
 for(const previa of zona.querySelectorAll('.textoRecuerdo:not(:empty)'))if(previa!==caja)previa.innerHTML='';
 const m=misiones.find(m=>m.id===detalle.dataset.recuerdo);
 const toma=m?m.escena_de_cierre:cartaGanada(Number(detalle.dataset.carta));
 caja.innerHTML=relatoCielo([toma],'repetirRecuerdo',m?`<p>${esc(proyectosCielo[m.id.slice(0,3)][0])}</p>`:pistaCarta(Number(detalle.dataset.carta)),m?guion.salas[m.id[0]].modulo+' · '+pruebaCielo(m):'');
 narrar([toma],detalle)
}
function cartas(){
 const r=resumen(jugador);
 pantalla(`<div class="barra"><h2>Cartas y recuerdos</h2><div class="fila"><button onclick="carta()">La primera carta</button>${seguirCielo(r)}</div></div><article class="panel archivoCielo">
 ${serie(r.modulos.length).map(i=>`<details name="cartasCielo" data-carta="${i+1}" ontoggle="desplegarRecuerdo(this)" ${i===r.modulos.length-1?'open':''}><summary>Carta ${i+1} · ${hablante(cartaGanada(i+1))}</summary><div class="textoRecuerdo"></div></details>`).join('')||'Completa cinco retos de una misma misión para recibir otra carta.'}
 ${misiones.filter(m=>r.cerradas.includes(m.id)).map(m=>`<details name="cartasCielo" data-recuerdo="${m.id}" ontoggle="desplegarRecuerdo(this)"><summary>${m.id} · ${pruebaCielo(m)} · ${m.recuerdo}</summary><div class="textoRecuerdo"></div></details>`).join('')}</article>`)
}
function pistasCarmen(n){
 if(n<3)return '';
 const op=jugador.opciones;
 return `<div class="preferenciasCarmen">
 <button id="esquinaCarmen" aria-pressed="${!!op.rincon}" onclick="ajustarCarmen('rincon')">
 <svg viewBox="0 0 70 48" aria-hidden="true"><rect x="1" y="1" width="68" height="46" rx="6" fill="#143a57"/><path d="M11 8h47v33" fill="none" stroke="#8ecfc3" stroke-width="2"/><path d="M8 37v-7h31v7M8 41V28m31 13v-9" stroke="#f7db9c" stroke-width="3"/><path d="M16 28l35-14" stroke="white" stroke-dasharray="3 3"/><text x="44" y="23" fill="#ffe069" font-size="20">★</text></svg>
 <span>Carmen ve una esquina desde la cama.<b>${op.rincon?'✓ En la esquina · Centrar':'Mover las luces a la esquina'}</b></span></button>
 ${n<4?'':`<button id="ritmoCarmen" aria-pressed="${!!op.F&&!op.P}" onclick="ajustarCarmen('ritmo')"><span>Carmen quiere nombrar cada estrella.<b>${op.F&&!op.P?'✓ Una a la vez · Volver al giro':'Encender una luz por toque'}</b></span></button>`}
 </div>`
}
function ajustarCarmen(que){
 const op=jugador.opciones;
 if(que==='rincon')op.rincon=op.rincon?0:1;
 else{op.F=op.F&&!op.P?0:1;op.P=0}
 guardar();mesa()
}
function mesa(){
 if(!jugador.abierto){jugador.abierto=true;guardar()}
 const r=resumen(jugador),listo=r.modulos.length===5;
 pantalla(`<section class="mesaCielo"><div class="barra"><div><small>${listo?'EN CASA DE CARMEN':'EN EL TALLER DE SANTIAGO'} · ${r.modulos.length}/5 PIEZAS PROPIAS</small><h2>${listo?'Ilumina el techo de Carmen':'Prueba la caja antes de llevarla'}</h2></div>
 <div class="fila"><button onclick="carta()">Carta de Amanda</button><button class="oro" id="proyectar" onclick="proyectar()">${listo?jugador.estreno?'Repetir función':'Estrenar':'Ensayar'}</button></div></div>
 <div class="zona"><article class="panel"><svg id="proyeccion" viewBox="0 0 640 255" role="img" aria-label="El proyector dibuja un pez con doce estrellas"></svg>
 <div class="fila mandosLuz"><button id="pasoLuz" onclick="avanzarLuz()" disabled>Siguiente luz</button><button id="pausaLuz" onclick="pausarLuz()" disabled>Pausa</button><b id="cuentaLuz"></b><button onclick="cartas()">Mis cartas</button></div>
 <div id="historia" aria-live="polite"></div></article>
 <aside><h3>Mi proyector</h3>
 ${salas.map(s=>`<div class="piezaMesa"><button class="piezaIcono" title="Visitar ${guion.salas[s].nombre}" aria-label="Visitar ${guion.salas[s].nombre}" onclick="sala('${s}')">${emblema(s)}</button>
 <label>${guion.salas[s].modulo}<small>${r.modulos.includes(s)?'✓ En la caja':'En préstamo'}</small>
 <select aria-label="${guion.salas[s].modulo}" onchange="jugador.opciones.${s}=this.selectedIndex;guardar();detener();callarLectura();luz(0)">${guion.salas[s].opciones.map((x,i)=>`<option ${(jugador.opciones[s]||0)===i?'selected':''}>${x}</option>`).join('')}</select></label></div>`).join('')}
 ${listo?'<button class="primario" onclick="plaza()">Volver a la plaza</button>':seguirCielo(r)}</aside></div></section>`);
 luz(0)
}
let puntos=0,enMarcha=false;
function luz(n){
 const op=jugador.opciones,svg=el('proyeccion'),r=resumen(jugador),listo=r.modulos.length===5;
 puntos=n;
 if(!n){
  enMarcha=false;
  const paso=listo?jugador.estreno?'Carmen ya vio el regalo. Elige otra combinación y pulsa Repetir función.':'Amanda ya llevó el proyector a casa de Carmen. Elige dónde brillarán las estrellas y a qué ritmo. Pulsa Estrenar.':'Pulsa Ensayar para probar las piezas prestadas aquí en el taller. Completa una fila de cinco retos por sala para llevar el regalo a Carmen.';
  el('historia').innerHTML='<p>'+paso+'</p>'+pistasCarmen(r.modulos.length)
 }
 el('pasoLuz').disabled=n===0||n===12;
 el('pausaLuz').disabled=n===0||n===12||!!op.F;
 el('pausaLuz').textContent=n>0&&n<12&&!enMarcha?'Continuar':'Pausa';
 el('cuentaLuz').textContent=!n?'12 luces para Carmen':n+' / 12 luces';
 const coords=[[113,99],[178,59],[252,75],[318,45],[405,96],[494,56],[488,167],[405,118],[310,184],[225,164],[119,124],[157,103]];
 const color=op.Q?'#c6bcff':'#ffd878';
  svg.innerHTML=`${listo?`<g class="cuartoCarmen">
  <rect x="512" y="11" width="115" height="116" rx="8" fill="#4d4567" stroke="#9f6145" stroke-width="6"/>
  <path d="M569 11v113M513 58h112M504 127h130" stroke="#d29356" stroke-width="9"/>
  <path d="M514 13q53 19 0 107M624 13q-54 19 0 107" fill="#be5554"/>
  <path d="M13 13H500l-21 18H33Z" fill="#fbdaa1" opacity=".12"/>
  </g>`:''}
  <g opacity="${n/18}">${serie(86).map(i=>`<circle cx="${(39*i+9)%640}" cy="${(i*67)%240}" r="${i%3?1:2}" fill="${color}"/>`).join('')}</g>
 <path d="M0 220H640V255H0" fill="#0b2037"/>
  <g transform="${listo?'translate(145 -56) scale(.73)':''}">
 <path d="M579 217q-64-15-58-68 31 4 58 60-15-91 23-86 6 46-23 87 35-52 56-35-18 36-56 42" fill="#3b9784"/><path fill="#d77a4e" d="M550 203h59l-11 42h-39Z"/></g>
  ${listo?`<g class="camaCarmen">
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
  <g class="piezasProyector">${salas.map((s,i)=>`<rect x="${18+15*i}" y="235" rx="3" width="13" height="10" fill="${r.modulos.includes(s)?guion.salas[s].color:'#637180'}" stroke="${r.modulos.includes(s)?'#ffdca0':'#9cbdcb'}" stroke-width="2"><title>${guion.salas[s].modulo}</title></rect>`).join('')}</g>
 <g transform="${op.rincon?'translate(-40 0) scale(.84) ':''}rotate(${(op.M?180:0)+(op.F?0:n*1.4)} 320 128)">
 <polyline stroke="${color}" stroke-width="2" stroke-dasharray="3 7" opacity=".4" fill="none" points="${coords.join(' ')}"/>
 ${n?`<polyline stroke="${color}" stroke-width="3" stroke-dasharray="${op.Q?'2 7':'13 3'}" fill="none" points="${coords.slice(0,n).join(' ')}"/>`:''}
 ${coords.slice(0,n).map(([x,y],i)=>`<text class="${i===n-1?'luzNueva':''}" font-size="29" x="${x-11}" y="${y+8}" fill="${color}">✦</text>`).join('')}</g>
 <text x="320" text-anchor="middle" y="243" fill="white">${!op.I&&n?'Pez de luz':''}</text>`;
 if(n===12){
  if(listo){
   if(!jugador.estreno){confirmarEstreno(jugador);guardar()}
   parent.anotarActividad?.('El cielo de bolsillo','estreno','carmen','Le mostraste las estrellas a Carmen.')
   el('proyectar').textContent='Repetir función';
   const t=guion.cartas_y_desenlace[3].tomas,cierre=guion.cartas_y_desenlace[4].tomas;
   const tomas=[t[6],{...t[7],clave:'carmen-final'},t[13],cierre[9]];
   if(jugador.resueltos.length===1000)tomas.push(cierre[12]);
   const efecto=op.rincon?'¡La esquina que eligió Carmen se llenó de estrellas!':op.F&&!op.P?'¡Carmen pudo mirar las estrellas una por una!':'¡Carmen ya ve el cielo desde su cama!';
   el('historia').innerHTML='<strong class="metaCumplida">★ '+efecto+' Con las cinco piezas de Santiago, Amanda cumplió su promesa.</strong>'+(jugador.resueltos.length===1000?'<strong>★ Mil ventanas</strong>':'')+relatoCielo(tomas,'repetirCarmen');
   narrar(tomas)
  }else{
   callarLectura();
   const paso=rumboCielo(r);
   el('historia').textContent='¡La caja funciona! Aún hay piezas prestadas. Pulsa el botón dorado de la pieza «'+guion.salas[paso.id[0]].modulo+'» para seguir. Llevas '+paso.n+' de 5 retos en esa fila.'
  }
 }
}
function avanzarLuz(auto=false){
 if(puntos===12||!el('proyeccion'))return;
 detener();
 const n=Math.min(12,puntos+(jugador.opciones.P?2:1));
 enMarcha=auto&&n<12&&!jugador.opciones.F;
 luz(n);sonido(n);
 if(enMarcha)temporizador=setTimeout(()=>avanzarLuz(true),jugador.opciones.P?810:480)
}
function pausarLuz(){
 if(!enMarcha){avanzarLuz(true);return}
 detener();enMarcha=false;el('pausaLuz').textContent='Continuar'
}
function proyectar(){
 detener();callarLectura();luz(0);
 const paso=jugador.opciones.F?' Pulsa Siguiente luz para avanzar.':'';
 if(resumen(jugador).modulos.length===5){
  const llegada=guion.cartas_y_desenlace[3].tomas[2];
  el('historia').innerHTML=relatoCielo([llegada],'repetirLlegada',paso);
  narrar([llegada])
 }else el('historia').textContent='Ensayo en el taller con piezas prestadas.'+paso;
 avanzarLuz(true)
}
window.addEventListener('pagehide',()=>{callarLectura();detener()});
window.addEventListener('keydown',ev=>{
 if(ev.key!=='Escape'||ev.defaultPrevented||document.querySelector('dialog[open]'))return;
 if(actual)banco(actual.id.slice(0,3));else salirCielo()
})
