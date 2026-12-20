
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
 if(!jugador.abierto)return carta();
 if(destino==='logros')return tablero();
 if(destino==='continuar'&&niveles.has(guardado?.ultimo)&&jugador.borradores[guardado.ultimo])return jugar(guardado.ultimo);
 plaza()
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
function callarLectura(){
 const turno=lecturaActiva;
 lecturaActiva=null;
 if(turno)parent.callar?.();
 const aviso=el('vozActual');
 if(aviso)aviso.textContent=''
}
// Un turno pertenece a una sola pantalla. Una respuesta tardía no puede reanudar una lectura anterior.
function narrar(tomas,origen=null){
 callarLectura();
 lineasDialogo=tomas;
 const turno={origen};
 lecturaActiva=turno;
 if(!parent.narrarDialogo){
  const antigua=tomas.find(t=>t.clave);
  if(antigua)parent.pistaHoward?.(antigua.clave);
  return
 }
 function siguiente(i){
  if(turno!==lecturaActiva)return;
  const aviso=el('vozActual'),t=tomas[i];
  if(!t){
   if(aviso)aviso.textContent='';
   lecturaActiva=null;return
  }
  if(aviso)aviso.textContent=t.canal==='Bitácora'?'Bitácora · Howard':hablante(t);
  if(!parent.narrarDialogo(hablante(t),t.texto,()=>siguiente(i+1)))siguiente(i+1)
 }
 siguiente(0)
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
function carta(paso=0){
 const textos=guion.apertura[0].tomas.filter(t=>t.canal==='Amanda');
 const tomas=[
  [{...textos[0],clave:'amanda-sobre'}],
  [{canal:'Amanda',texto:textos.slice(1,4).map(t=>t.texto).join(' '),clave:'amanda-carta'},guion.apertura[1].tomas[2]],
  [{canal:'Amanda',texto:'¡Ahí está! Una lámpara, un agujero y una caja. ¿Me ayudas a hacer un proyector que pueda llevar en bicicleta?'}]
 ][paso];
 pantalla(`<div class="carta sobre"><small>LA CARTA QUE NO CABÍA　/　AMANDA</small>
 <svg viewBox="0 0 700 208" width="100%" aria-label="La ventana de la abuela y el sobre de Amanda"><rect width="700" height="208" rx="18" fill="#153858"/>
 <path fill="#fbc46e" d="M58 37a35 35 0 1 0 49 43A40 40 0 0 1 58 37"/>
 ${serie(28).map(i=>`<circle cx="${(127*i+26)%692}" cy="${(17*i+7)%132}" r="${i%4===0?2:1}" fill="#ffe699"/>`).join('')}
 <path d="M0 208V155L82 98l105 66 58-45 114 46 61-29 91 48 80-75 109 42v57" fill="#0b2238"/>
 <g transform="translate(500,32)" stroke="#cc8e4e" stroke-width="7"><rect width="138" height="145" rx="4" fill="#ffe19b"/><path d="M69 0v142M0 70h138"/></g>
 <path d="M559 154q-58-12-41-49 26 1 41 44-17-62 19-62 9 33-19 67 21-45 52-33-21 37-52 33" fill="#318777"/><path fill="#bc643d" d="M535 149h46l-8 29h-30Z"/>
 <g class="sobreDibujo" transform="rotate(-7 300 100)"><rect x="171" y="32" rx="5" width="250" height="151" fill="#fff4d8"/><path d="m175 37 120 96L417 37M176 178l83-75m79 0 79 75" fill="none" stroke="#d4a05c" stroke-width="4"/><circle cx="296" cy="127" r="20" fill="#da6840"/><text x="287" y="134" fill="white">★</text></g>
 ${paso===2?'<text x="439" y="63" font-size="56" fill="#fffabb">✦</text>':''}</svg>
 <div class="relato">${retrato('Amanda')}<div><h2>${paso?'La primera estrella':'Un sobre bajo la puerta'}</h2>
 <p>${tomas[0].texto}</p>${paso===1?`<p><b>Bitácora</b>　${tomas[1].texto}</p>`:''}
 </div></div>
 <div class="fila"><button class="primario" id="carta" onclick="${paso===2?'plaza()':'carta('+(paso+1)+')'}">${['Abrir la carta','Colocar la tarjeta','Explorar la plaza'][paso]}</button>${paso<2?'<button onclick="plaza()">Omitir</button>':`<button onclick="jugar('M01-01')">Ir a la prensa</button>`}</div>
 <div class="fila mandosVoz">${controlesVoz('repetirCarta')}</div></div>`)
 narrar(tomas)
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
function plaza(s=puerta){
 puerta=s;const r=resumen(jugador),v=guion.salas[s];
 if(!jugador.abierto){jugador.abierto=true;guardar()}
 pantalla(`<div class="barra"><div><small>LA PLAZA DE LOS CINCO PORTALES</small><h2>Elige una sala y pulsa Entrar</h2></div><div class="fila"><button onclick="carta()">Carta de Amanda</button><button class="oro" onclick="jugar('${jugador.ultimo}')">${jugador.intento?'Retomar '+jugador.ultimo:'Ir a la prensa'}</button></div></div>
 <section class="portales">${salas.map((k,i)=>{
  const x=guion.salas[k];return `<button data-portal="${k}" class="puerta" style="--fondo:${x.color}" aria-pressed="${s===k}" onclick="sonido(${i});plaza('${k}');el('entrar').focus()">${emblema(k)}<strong>${x.nombre}</strong><span>${x.materia}</span>${r.modulos.includes(k)?'✓ ':''}${jugador.resueltos.filter(id=>id[0]===k).length} / 200</button>`
 }).join('')}</section>
 <div class="panel linea"><div><small>${v.modulo.toUpperCase()}</small><h3>${v.pregunta}</h3><p>${v.entrada}</p><div class="fila mandosVoz"><button id="oirPortal" onclick="escucharPortal()">Oír a Howard</button><button onclick="callarLectura()">Detener voz</button><small id="vozActual"></small></div></div><button id="entrar" class="primario" onclick="sala('${s}')">Entrar →</button></div>
 <div class="barra"><p>${r.modulos.length} de 5 módulos propios · Resuelve cinco retos de la misma fila en cada sala para estrenar el proyector.</p><button class="oscuro" onclick="cartas()">Cartas y recuerdos</button></div>`)
}
function sala(s){
 puerta=s;const r=resumen(jugador),v=guion.salas[s];
 pantalla(`<section class="mapaCielo"><div class="barra"><h2>${v.nombre}</h2><span>${v.materia} · ${v.modulo}</span></div><p>${v.pregunta} Elige un juego o pulsa Primera misión para empezar.</p>
 <div class="bancosCielo">${juegos.filter(b=>b.id[0]===s).map(b=>`<button class="tarjetaCielo" data-banco="${b.id}" onclick="banco('${b.id}')">
 ${miniaturaCielo(b.misiones[0].retos[0],'juego')}<strong>${esc(b.nombre)}</strong><small>${r.piezas.includes(b.id)?'✓ ':''}${esc(b.pieza)}</small>
 <span class="avanceCielo">${b.id}　${r.m['resueltos_'+b.id]} / 20</span></button>`).join('')}</div>
 <div class="fila"><button class="oro" onclick="jugar('${s}01-01')">Primera misión</button><button onclick="plaza()">Ver las cinco salas</button></div></section>`)
}
function marca(id){
 return jugador.resueltos.includes(id)?'✓ Resuelto':jugador.aplazados.includes(id)?'Aplazado':jugador.demostrados.includes(id)?'Practicado':jugador.borradores[id]?'En curso':'Nuevo'
}
function banco(k){
 const b=guion.juegos[k];
 pantalla(`<section class="mapaCielo"><div class="barra"><button onclick="sala('${k[0]}')">← ${guion.salas[k[0]].nombre}</button><h2>${esc(b.nombre)}</h2><small>PIEZA · ${esc(b.pieza)}</small></div>
 <p>${esc(b.encargo)} Elige un reto o inicia una fila con el botón dorado.</p><div class="misionesCielo">`+b.misiones.map(m=>{
  const libres=m.retos.filter(e=>!jugador.resueltos.includes(e.id)),inicio=libres[0]||m.retos[0];
  const fase=m.nombre.split(' · ')[0];
  return `<div class="rondaCielo"><button class="tarjetaCielo misionCielo" data-mision="${m.id}" onclick="jugar('${inicio.id}')" title="Ir a ${inicio.id} · ${esc(inicio.nombre)}">
  ${miniaturaCielo(m.retos[2],'mision')}<strong>${esc(fase)} →</strong><small>${m.id} · ${5-libres.length} / 5</small></button>`+
  m.retos.map(e=>`<button class="tarjetaCielo ${jugador.resueltos.includes(e.id)?'activo':''}" data-reto="${e.id}" title="${esc(e.consigna)}" onclick="jugar('${e.id}')">
  ${miniaturaCielo(e)}<strong>${esc(e.nombre)}</strong><small>${e.id} · ${marca(e.id)}</small></button>`).join('')+'</div>'
 }).join('')+'</div></section>')
}
function tablero(){
 const r=resumen(jugador);
 pantalla(`<div class="barra"><h2>Mi avance</h2><button onclick="cartas()">Cartas y recuerdos</button></div>
 <div class="panel"><h3>${jugador.resueltos.length} / 1.000 retos · ${r.cerradas.length} / 200 misiones · ${r.piezas.length} / 50 piezas · ${r.logros.length} / 70 logros</h3>
 <p>${jugador.sin_ayuda.length} sin ayuda · ${jugador.resueltos.length-jugador.sin_ayuda.length} con apoyo · ${jugador.aplazados.length} aplazados · ${jugador.demostrados.filter(id=>!jugador.resueltos.includes(id)).length} en práctica sin resolver</p>
 <div class="fila">${salas.map(s=>`<button onclick="sala('${s}')">${guion.salas[s].nombre} · ${r.m['misiones_'+s]}/40</button>`).join('')}</div>
 ${jugador.aplazados.length?'<details><summary>Retomar aplazados</summary>'+jugador.aplazados.map(id=>`<button onclick="jugar('${id}')">${id}</button>`).join(' ')+'</details>':''}</div>
 <div class="rejilla">${premios.map(p=>`<div class="panel"><small>${p.id} · ${r.logros.includes(p.id)?'✓ CONSEGUIDO':r.m[p.metrica]+' / '+p.umbral}</small><h3>${p.nombre}</h3><p>${p.condicion}</p>${r.logros.includes(p.id)?p.premio:''}</div>`).join('')}</div>`)
}
function cartaGanada(n){
 const [c,i]=[[0,2],[0,8],[1,1],[1,5],[1,10]][n-1];
 return guion.cartas_y_desenlace[c].tomas[i]
}
function relatoCielo(tomas,id,extra=''){
 const caras=[...new Set(tomas.map(hablante))].filter(n=>n!=='Howard');
 return `<div class="relato dialogoCielo"><div class="rostrosCielo">${caras.map(retrato).join('')}</div>
 <div>${tomas.map(t=>`<p><b>${t.canal==='Bitácora'?'Bitácora':hablante(t)}</b>　${esc(t.texto)}</p>`).join('')}${extra}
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
 caja.innerHTML=relatoCielo([toma],'repetirRecuerdo',m?`<p>${esc(m.pregunta)}</p>`:'');
 narrar([toma],detalle)
}
function cartas(){
 const r=resumen(jugador);
 pantalla(`<div class="barra"><h2>Cartas y recuerdos</h2><button onclick="carta()">La primera carta</button></div><article class="panel archivoCielo">
 ${serie(r.modulos.length).map(i=>`<details name="cartasCielo" data-carta="${i+1}" ontoggle="desplegarRecuerdo(this)" ${i===r.modulos.length-1?'open':''}><summary>Carta ${i+1} · ${hablante(cartaGanada(i+1))}</summary><div class="textoRecuerdo"></div></details>`).join('')||'Completa cinco retos de una misma misión para recibir otra carta.'}
 ${misiones.filter(m=>r.cerradas.includes(m.id)).map(m=>`<details name="cartasCielo" data-recuerdo="${m.id}" ontoggle="desplegarRecuerdo(this)"><summary>${m.id} · ${m.recuerdo}</summary><div class="textoRecuerdo"></div></details>`).join('')}</article>`)
}
function mesa(){
 const r=resumen(jugador),listo=r.modulos.length===5;
 pantalla(`<div class="barra"><h2>${listo?'La noche del estreno':'Ensayo con piezas prestadas'}</h2><button class="oro" id="proyectar" onclick="proyectar()">${listo?'Estrenar':'Ensayar'}</button></div>
 <div class="zona"><article class="panel"><svg id="proyeccion" viewBox="0 0 640 255"></svg><div class="fila"><button onclick="avanzarLuz()">Siguiente luz</button><button onclick="detener();callarLectura()">Pausa</button><button onclick="cartas()">Mis cartas</button></div><div id="historia" aria-live="polite">Elige las piezas y enciende la luz. ${listo?'Carmen, la abuela de Amanda, está esperando.':'Necesitas una misión de cada sala para el estreno.'}</div></article>
 <aside>${salas.map(s=>`<p><b>${guion.salas[s].modulo} · ${r.modulos.includes(s)?'propio':'prestado'}</b></p><select aria-label="${guion.salas[s].modulo}" onchange="jugador.opciones.${s}=this.selectedIndex;guardar();detener();callarLectura();luz(0)">${guion.salas[s].opciones.map((x,i)=>`<option ${(jugador.opciones[s]||0)===i?'selected':''}>${x}</option>`).join('')}</select>`).join('')}</aside></div>`);
 luz(0)
}
let puntos=0;
function luz(n){
 if(puntos>0&&n===0){
  callarLectura();el('historia').textContent='Pulsa Estrenar para volver a encender la luz.'
 }
 const op=jugador.opciones,svg=el('proyeccion');puntos=n;
 const coords=[[120,106],[178,59],[252,75],[318,45],[405,105],[494,56],[488,167],[405,105],[310,184],[225,164],[120,106],[151,118]];
 const color=op.Q?'#c6bcff':'#ffd878';
 svg.innerHTML=`<g opacity=".6">${serie(86).map(i=>`<circle cx="${(39*i+9)%640}" cy="${(i*67)%240}" r="${i%3?1:2}" fill="${color}"/>`).join('')}</g><g transform="rotate(${(op.M?180:0)+(op.F?0:n*1.4)} 320 128)">
 <polyline stroke="${color}" stroke-width="3" stroke-dasharray="${op.Q?'2 7':'13 3'}" fill="none" points="${coords.slice(0,n).join(' ')}"/>
 ${coords.slice(0,n).map(([x,y])=>`<text font-size="29" x="${x-11}" y="${y+8}" fill="${color}">✦</text>`).join('')}</g>
 <text x="25" y="234" fill="white">${!op.I&&n?'Pez de luz':''}</text>`;
 if(n===12){
  if(resumen(jugador).modulos.length===5){
   confirmarEstreno(jugador);guardar();
   const t=guion.cartas_y_desenlace[3].tomas,cierre=guion.cartas_y_desenlace[4].tomas;
   const tomas=[t[6],{...t[7],clave:'carmen-final'},t[13],cierre[9]];
   if(jugador.resueltos.length===1000)tomas.push(cierre[12]);
   el('historia').innerHTML=(jugador.resueltos.length===1000?'<strong>★ Mil ventanas</strong>':'')+relatoCielo(tomas,'repetirCarmen');
   narrar(tomas)
  }else{
   callarLectura();el('historia').textContent='¡El ensayo funcionó! Completa las cinco salas para llevar la caja a casa de la abuela.'
  }
 }
}
function avanzarLuz(){
 if(puntos===12)return;
 detener();luz(Math.min(12,puntos+(jugador.opciones.P?2:1)));sonido(puntos)
}
function proyectar(){
 detener();luz(0);
 const llegada=guion.cartas_y_desenlace[3].tomas[2];
 el('historia').innerHTML=relatoCielo([llegada],'repetirLlegada');
 narrar([llegada]);
 function paso(){avanzarLuz();if(puntos<12&&!jugador.opciones.F)temporizador=setTimeout(paso,480)}
 paso()
}
window.addEventListener('pagehide',()=>{callarLectura();detener()});
window.addEventListener('keydown',ev=>{if(ev.key==='Escape'){if(actual)banco(actual.id.slice(0,3));else salirCielo()}})
