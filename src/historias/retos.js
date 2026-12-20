function retoActual(){return actualLibro}
function juegoActual(){return partida.borradores[actualLibro.id]||{}}
function evaluarLibro(a){return historia==='tren'?tableroTren(actualLibro,a):tableroTinta(actualLibro,a)}
function jugarReto(id,repaso=false){
 const e=catalogoReto.get(id);
 if(!e||!e.datos)return mapaLibro();
 actualLibro=e;historialEdicion=[];victoria=false;ejemploLibro=false;
 if(!repaso||!hayBorradorPendiente()){
  partida.ultimo=id;partida.vista='reto';guardarHistoria()
 }
 const b=bancoDe(id),cap=capitulosLibro[Math.min(11,resumenLibro().capitulos)];
 const puesto=libro.elecciones[cap.id].bancos.indexOf(b.id),tarea=puesto<0||id!==retoCapitulo(b.id)?'':rutaLibro[cap.id][2+puesto];
 pagina(`<div class="retoLibro"><section class="papel"><div class="renglon"><span class="etiqueta">${estacionDe(id).sitio}　·　${esc(b.nombre)}　·　${id}</span><button onclick="listaRetos('${b.id}')">Otros retos</button></div>
 <h2>${esc(e.nombre)}</h2><p class="consigna">${esc(e.consigna)}</p>
 <div id="mesaHistoria"></div>
 <div id="controlesReto" class="linea">
 <button id="atrasLibro" data-sonido="pieza" onclick="deshacerEdicion()">↶ Deshacer</button>
 <button id="limpiarLibro" data-sonido="pieza" onclick="poner({})">Reiniciar</button>
 <button id="revisarLibro" onclick="orientarReto()">¿Qué me falta?</button></div>
 </section>
 <aside class="panelLibro"><div id="guiaReto"><div id="arteReto"></div>${tarea?`<p class="encargoReto"><b>${historia==='tren'?'Para la radio':'Para el mural'} · ${puesto+1} de 2</b><br> ${esc(tarea)}</p>`:'' }<p class="accion">${esc(b.accion)}</p>
 <details><summary>Reglas y meta</summary><p>${esc(b.regla)}</p></details>
 <div class="corte"></div><button id="pistaReto" data-sonido="pista" onclick="pedirPista()">Ver pista</button>
 <button id="muestraReto" data-sonido="enlace" onclick="alternarEjemplo()">Ver un ejemplo</button>
 <p id="pistaTexto" aria-live="polite"></p></div>
 <div id="veredicto" role="status"></div>
 <button id="regresarCapitulo" onclick="capituloVista()">Volver a mi misión</button>
 </aside></div>`);
 dibujarEdicion()
}
function camposLibro(){
 const campos=elem('mesaHistoria').querySelectorAll?.('button[aria-pressed],select,[role=button][aria-pressed],.tiSello,.trFicha,.trNota')||[];
 return Array.from(campos,b=>[b,b.tagName==='SELECT'?b.selectedOptions[0]?.textContent:(b.getAttribute('aria-pressed')||'')+b.textContent])
}
function respuestaVisualLibro(estado,antes){
 const area=elem('arteReto');
 if(!area||typeof miniaturaLibro!=='function')return;
 const serie=libro.series.find(s=>s.retos.includes(actualLibro.id));
 const rotulo=ejemploLibro?'Ejemplo':serie.fase+' · '+(serie.retos.indexOf(actualLibro.id)+1)+'/5';
 const dibujo=actualLibro.id.startsWith('A02')&&typeof tiMiniatura==='function'?tiMiniatura(actualLibro,estado):miniaturaLibro(actualLibro,'mesa',estado);
 area.innerHTML=dibujo+'<div><span class="etiqueta">Cómo jugar</span><strong>'+esc(rotulo)+'</strong></div>';
 // Señala el efecto de la elección en la mesa, sin mover controles bajo la pluma.
 if(!antes.length)return;
 for(const [i,[b,valor]] of camposLibro().entries()){
  if(antes[i]?.[1]!==valor&&b.getAttribute('aria-pressed')!=='false')b.classList.add('edicionReciente')
 }
}
function dibujarEdicion(){
 pararTren();
 const a=ejemploLibro?actualLibro.solucion:juegoActual();
 let tablero;
 try{tablero=evaluarLibro(a)}catch{
  elem('mesaHistoria').innerHTML='<p>Esta mesa no se pudo abrir. Puedes reiniciarla o elegir otro reto.</p>';return
 }
 const antes=camposLibro();
 elem('mesaHistoria').innerHTML=tablero.html;
 respuestaVisualLibro(a,antes);
 elem('mesaHistoria').inert=ejemploLibro;
 elem('atrasLibro').disabled=!historialEdicion.length||ejemploLibro;
 elem('limpiarLibro').disabled=ejemploLibro;
 elem('revisarLibro').disabled=ejemploLibro;
 elem('veredicto').textContent='';
 return tablero
}
function poner(a,guardarUndo=true){
 if(!actualLibro||victoria||ejemploLibro)return;
 if(guardarUndo){historialEdicion.push(structuredClone(juegoActual()));if(historialEdicion.length>80)historialEdicion.shift()}
 partida.ultimo=actualLibro.id;
 partida.borradores[actualLibro.id]=structuredClone(a);
 const tablero=dibujarEdicion();
 if(tablero?.ok)celebrarReto();
 else guardarHistoria()
}
function deshacerEdicion(){if(historialEdicion.length)poner(historialEdicion.pop(),false)}
function orientarReto(){
 if(ejemploLibro||victoria)return;
 const t=evaluarLibro(juegoActual());
 elem('veredicto').textContent=t.ok?'Prueba otra idea para practicar.':t.mensaje||actualLibro.pista1
}
function pedirPista(){
 const e=actualLibro,n=partida.ayudas[e.id]===1?2:1;
 partida.ayudas[e.id]=n;
 elem('pistaTexto').textContent=n===1?e.pista1:e.pista2;
 elem('pistaReto').textContent=n===1?'Otra pista':'Primera pista';
 guardarHistoria()
}
function alternarEjemplo(){
 ejemploLibro=!ejemploLibro;
 elem('muestraReto').textContent=ejemploLibro?'Volver a mi intento':'Ver un ejemplo';
 elem('pistaTexto').textContent=ejemploLibro?'Ejemplo de solución. '+actualLibro.explica:'Tu intento sigue aquí.';
 elem('pistaReto').disabled=ejemploLibro;
 dibujarEdicion()
}
function celebrarReto(){
 if(victoria||ejemploLibro)return;
 if(typeof parent!=='undefined')parent.efecto?.('logro');
 victoria=true;
 const id=actualLibro.id,b=bancoDe(id),previo=resumenLibro();
 if(typeof parent!=='undefined')parent.anotarActividad?.(perfilLibro.titulo,'reto',id,'Resolviste «'+actualLibro.nombre+'».');
 const repetido=partida.ganados.includes(id);
 if(!repetido)partida.ganados.push(id);
 else partida.repetido=true;
 if(partida.ayudas[id])partida.conPista=true;
 partida.creaciones[id]=structuredClone(juegoActual());
 const cambios=resumenLibro(),premios=[];
 const nuevas=cambios.series.filter(k=>!previo.series.includes(k));
 for(const s of nuevas){
  const postal=libro.series.find(f=>f.id===s);
  premios.push('Postal · '+postal.voz+' dice «'+postal.parlamento+'»')
 }
 if(cambios.piezas.length>previo.piezas.length)premios.push('Pieza · '+b.pieza);
 const otros=b.escenarios.filter(e=>!partida.ganados.includes(e.id));
 const proximo=otros.find(e=>e.id>id)||otros[0];
 const cap=capitulosLibro[Math.min(11,cambios.capitulos)],q=libro.elecciones[cap.id];
 const pendiente=q.bancos.find(k=>!cambios.conteo[k]),paso=q.bancos.indexOf(b.id);
 const ruta=rutaLibro[cap.id],sigue=paso<0?'':pendiente?ruta[2+q.bancos.indexOf(pendiente)]:ruta[1];
 const cierre=cambios.capitulos===12;
 const destino=paso<0?'capituloVista()':pendiente?`jugarReto('${retoCapitulo(pendiente)}')`:'capituloVista()';
 const accion=paso<0?(cierre?'Ver el final':'Volver al cuento'):pendiente?irATaller(pendiente):'Elegir qué pasa';
 partida.vista='capitulo';const guardada=guardarHistoria();
 elem('guiaReto').hidden=true;
 elem('regresarCapitulo').hidden=paso<0||!pendiente;
 elem('controlesReto').hidden=true;elem('mesaHistoria').inert=true;
 elem('veredicto').innerHTML=`<div class="ganaste"><h2>¡Lo lograste!</h2>
 ${paso<0?'':`<p>${esc(id===retoCapitulo(b.id)?ruta[4+paso]:'Guardaste «'+actualLibro.nombre+'».')}</p>${muestraCreacion(id)}<b>${esc(sigue)}</b>`}
 <button class="primario" id="avanzarReto" data-sonido="enlace" onclick="${destino}">${accion} →</button>
 <p>${repetido?(guardada?'Ya habías ganado este reto. Tu nueva versión quedó guardada.':'Tu nueva versión solo durará esta sesión.'):'+'+(cambios.puntos-previo.puntos)+' puntos'}</p>${premios.map(p=>`<p>${esc(p)}</p>`).join('')}${nuevas.map(s=>`<button onclick="escucharPostal('${s}')">▷ Oír postal</button>`).join('')}
 ${proximo?`<button onclick="jugarReto('${proximo.id}')">Otro reto de este juego</button>`:''}
 <button onclick="jugarReto('${id}')">Probar otra idea</button></div>`;
 if(nuevas.length)escucharPostal(nuevas[0]);
 if(!repetido)confetiLibro();
 elem('veredicto').scrollIntoView({block:'nearest'})
}
