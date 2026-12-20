let historial=[],resultado=null,velocidad=430;
function jugar(id,reiniciar=false){
 callarLectura();detener();practica=false;historial=[];resultado=null;
 actual=niveles.get(id);if(!actual){plaza();return}
 puerta=id[0];jugador.abierto=true;jugador.aplazados=jugador.aplazados.filter(x=>x!==id);
 // Revisar una solución no reemplaza el reto que Santiago dejó a medias.
 if(reiniciar||!jugador.borradores[id]?.cerrado)jugador.ultimo=id;
 if(reiniciar||!jugador.borradores[id])jugador.borradores[id]={a:{},pista:0,demo:false,variantes:[],id:++jugador.intento};
 ensayo=jugador.borradores[id];guardar();editor();window.scrollTo(0,0)
}
function editar(obj){
 if(!actual||practica||ensayo.cerrado||json(obj)===json(ensayo.a))return;
 detener();
 historial.push(ensayo.a);if(historial.length>64)historial.shift();
 aplicar(obj)
}
function aplicar(obj){
 ensayo.a=obj;resultado=null;
 const prueba=pintar();
 if(prueba?.ok)completar(prueba);else guardar()
}
function ajustar(input,ruta,escribiendo=false){
 if(!actual||practica||ensayo.cerrado)return;
 if(input.value===''){if(!escribiendo)pintar();return}
 const numero=input.type==='number';
 if(numero&&(input.valueAsNumber<+input.min||input.valueAsNumber>+input.max||(!Number.isInteger(input.valueAsNumber)&&!(actual.id.startsWith('M09')&&input.valueAsNumber%0.5===0)))){
  if(escribiendo)return;
  const nota='Elige un valor entre '+input.min+' y '+input.max+'.';pintar();mensaje(nota);return
 }
 const nuevo=structuredClone(ensayo.a);let p=nuevo;
 for(let i=0;i<ruta.length-1;i++)p=p[ruta[i]]??=(typeof ruta[i+1]==='number'?[]:{});
 p[ruta.at(-1)]=numero?input.valueAsNumber:JSON.parse(input.value);
 // Deja escribir números de varias cifras sin reemplazar el control a mitad de la respuesta.
 if(!escribiendo||modelo(actual,nuevo).ok)editar(nuevo)
}
function deshacer(){
 if(!historial.length||practica||ensayo.cerrado)return;
 detener();aplicar(historial.pop())
}
function aplazar(){if(!jugador.resueltos.includes(actual.id))agregar(jugador,'aplazados',actual.id);guardar();siguiente()}
function siguiente(){
 const k=actual.id.slice(0,3),filas=guion.juegos[k].misiones;
 const fila=filas.find(m=>m.escenarios.includes(actual.id)).escenarios;
 // Al ganar, vuelve a los huecos de la misma fila, incluso si Santiago empezó por el final.
 const pendiente=ensayo.cerrado&&(proximo(jugador,actual.id,fila)||fila.find(id=>!jugador.resueltos.includes(id)));
 const id=pendiente||proximo(jugador,actual.id,filas.flatMap(m=>m.escenarios));id?jugar(id):banco(k)
}
function mensaje(texto){el('nota').textContent=texto}
function pista(){
 ensayo.pista=Math.min(2,ensayo.pista+1);guardar();
 mensaje(actual['pista'+ensayo.pista]);el('pista').textContent=ensayo.pista===2?'Pista 2':'Otra pista'
}
function leer(){
 if(jugador.resueltos.includes(actual.id)){
  agregar(jugador,'leidos',actual.id);guardar();mensaje(actual.explica)
 }
}
function demo(){
 callarLectura();detener();resultado=null;practica=!practica;
 if(practica){ensayo.demo=true;agregar(jugador,'demostrados',actual.id);guardar()}
 editor();if(practica)ensayar()
}
function pasosVisibles(terminado){
 el('guia').className=terminado?'rutaCielo completa':'rutaCielo';
 el('fase').textContent=terminado?'¡Reto resuelto!':practica?'Ejemplo de Amanda':'Tu turno';
 const ayudaActiva=!terminado&&!practica;
 const m=guion.juegos[actual.id.slice(0,3)].misiones.find(m=>m.escenarios.includes(actual.id));
 const hechos=m.escenarios.filter(id=>jugador.resueltos.includes(id)).length;
 const r=resumen(jugador),pieza=guion.salas[puerta].modulo;
 const propia=r.modulos.includes(puerta);
 if(ayudaActiva)el('fase').textContent='Tu turno · '+pruebaCielo(m);
 el('metaPieza').textContent=practica?'EJEMPLO · SIN PUNTOS':pieza+(propia?' ✓':'')+' · '+hechos+' / 5';
 el('filaPruebas').innerHTML=m.escenarios.map(id=>`<i class="${jugador.resueltos.includes(id)?'ganada':id===actual.id?'esta':''}"></i>`).join('');
 el('motivoPieza').textContent=terminado&&hechos===5?usosCielo[puerta]:proyectosCielo[actual.id.slice(0,3)][0];
 const feria=terminado&&hechos===5?encargoCielo():null;
 const entrega=feria&&!feria.pendiente&&feria.ids.includes(actual.id);
 el('rumboPieza').innerHTML=terminado&&hechos===5?entrega?botonFeria(feria):seguirCielo(r):'';
 el('miniAlternar').hidden=!ayudaActiva;
 el('miniCielo').hidden=!ayudaActiva;
 if(ayudaActiva)mostrarMini();
 else el('gesto').textContent=terminado?'Pulsa Siguiente. '+(hechos===4?'Falta un reto':'Faltan '+(5-hechos)+' retos')+(propia?' para cerrar esta fila.':' para conseguir la pieza.'):
  'Observa los pasos. Vuelve a tu diseño cuando quieras.';
 if(terminado&&hechos===5)el('gesto').textContent=entrega?'¡Encargo de la feria listo! Vuelve a tu misión.':jugador.estreno?'Prueba otro cielo para Carmen o sigue jugando.':r.modulos.length===5?'¡Las cinco piezas están en la caja! Vamos a casa de Carmen.':'¡Fila completa! Pulsa el botón dorado para buscar otra pieza.';
 el('sig').className=terminado&&hechos<5?'oro resaltar':'';
 el('reset').textContent=terminado?'Repetir':'Reiniciar';
 el('luego').hidden=terminado;
 el('pista').hidden=terminado||practica;
 el('reset').disabled=practica;
 el('montaje').inert=terminado||practica;
 el('undo').disabled=terminado||practica||!historial.length
}
function editor(){
 pasoMini=0;miniCerrado=false;
 const b=guion.juegos[actual.id.slice(0,3)];
 zona.innerHTML=`<div class="barra"><button onclick="banco('${b.id}')">← ${b.nombre}</button><h3>${actual.id} · ${esc(actual.nombre)}</h3><button id="sig" onclick="siguiente()">Siguiente →</button></div>
 <div class="zona tallerCielo"><article class="panel">
 <div id="guia">${efectoProyector(puerta)}<div><strong id="fase"></strong><div id="gesto"></div></div><div id="rumboPieza"></div><button id="miniAlternar" aria-controls="miniCielo" onclick="alternarMini()">Dibujo</button></div>
 <div id="miniCielo">
 <div id="miniDibujo"></div>
 <div class="miniMandos"><small id="miniTexto"></small><div id="miniIdea" aria-live="polite"></div>
 <div><button id="miniAtras" aria-label="Paso anterior del dibujo" onclick="mostrarMini(pasoMini-1)">‹</button>
 <button class="primario" id="miniAvanza" onclick="mostrarMini((pasoMini+1)%3)"></button>
 <button id="miniIr" onclick="irAlControl()">A mi reto ↓</button></div></div>
 </div>
 <div id="lecturaPremio" hidden></div><div id="montaje" data-juego="${b.id}"></div></article>
 <aside><div class="fichaProyecto"><small id="metaPieza"></small><div id="filaPruebas" aria-hidden="true"></div><p id="motivoPieza"></p></div><p id="consigna">${esc(actual.consigna.replace('y pulsa FIN.', 'y termina con la última palabra de algún verso del archivo.'))}</p>
 <div id="nota" role="status" class="aviso"></div><div class="fila">
 <button id="pista" onclick="pista()">Pista ${ensayo.pista?'2':'1'}</button>
 <button id="demo" onclick="demo()">${practica?'Volver a mi diseño':'Ver solución'}</button>
 <button id="leer" onclick="leer()" ${jugador.resueltos.includes(actual.id)?'':'hidden'}>Releer</button></div>
 <details><summary>Cómo funciona</summary><p>${esc(b.encargo)}</p><p>${esc(b.ayuda)}</p><p>${esc(b.regla)}</p></details>
 <div id="traza"></div><input type="range" aria-label="Paso de la prueba" hidden min="0" value="0" id="paso" oninput="pasoManual(+this.value)">
 <div id="premio"></div></aside></div>
 <div id="fiesta" aria-hidden="true"></div><div class="acciones">
 <button class="primario" id="previa" onclick="ensayar()">Ver recorrido</button><button id="avanzar" onclick="pasoManual()">Paso</button><button id="pausa" onclick="pausa()">Pausa</button>
 <select aria-label="Velocidad" onchange="velocidad=+this.value"><option value="430">Normal</option><option value="110">Rápido</option><option value="850">Lento</option></select>
 <button id="undo" onclick="deshacer()">Deshacer</button><button id="reset" onclick="jugar('${actual.id}',true)">Reiniciar</button><button id="luego" onclick="aplazar()">Aplazar</button></div>`;
 zona.querySelector('.acciones select').value=velocidad;
 const prueba=pintar();
 if(prueba?.ok&&!practica&&!ensayo.cerrado)completar(prueba)
}
function pintar(){
 const m=el('montaje'),y=m.scrollTop;
 try{
  const r=modelo(actual,practica?actual.solucion:ensayo.a);
  m.innerHTML=r.html;m.scrollTop=y;pasosVisibles(!practica&&ensayo.cerrado);
  if(!m.innerHTML)throw Error('tablero');
  let arrastre=null;
  for(const b of m.querySelectorAll('[data-origen]'))b.ondragstart=ev=>{arrastre=b;ev.dataTransfer.setData('text/plain',b.dataset.origen)};
  for(const destino of m.querySelectorAll('[data-destino]')){
   destino.ondragover=ev=>ev.preventDefault();
   destino.ondrop=ev=>{ev.preventDefault();if(arrastre&&arrastre.dataset.origen===destino.dataset.destino)arrastre.click();arrastre=null}
  }
  mensaje(practica?'Tu diseño sigue guardado. El ejemplo no suma puntos.':ensayo.cerrado?'Ya completaste este reto.':Object.keys(ensayo.a).length&&r.mensaje?r.mensaje:'Cada cambio se comprueba solo. Cuando aciertes, aparecerá una estrella.');
  el('premio').innerHTML='';el('fiesta').innerHTML='';
  el('traza').textContent='';el('paso').hidden=true;
  el('pausa').textContent='Pausa';el('previa').disabled=false;el('pausa').disabled=true;
  return r
 }catch(err){m.textContent='No se pudo leer el montaje. Prueba Reiniciar o vuelve a la lista.';mensaje('Tu progreso anterior sigue disponible.');console.error(err)}
}
function preparar(r=modelo(actual,practica?actual.solucion:ensayo.a)){
 r.pasos=(r.pasos||[]).slice(0,512);
 if(!r.pasos.length)r.pasos=[r.mensaje||'Comprueba las piezas'];
 if(!practica&&!ensayo.cerrado&&Object.keys(ensayo.a).length&&ensayo.variantes.length<2){
  const v=json(ensayo.a);
  if(!ensayo.variantes.includes(v)){ensayo.variantes.push(v);if(!r.ok)guardar()}
 }
 resultado=r;el('paso').max=r.pasos.length;el('paso').hidden=false;mostrarPaso(0)
}
function mostrarPaso(n){
 const r=resultado;
 if(!r)return;
 if(r.cuadros?.[n]&&el('vistaPaso'))el('vistaPaso').innerHTML=r.cuadros[n];
 el('paso').value=n;
 el('traza').textContent=n+' / '+r.pasos.length+'　'+(n?r.pasos[n-1]:'Inicio');
 if(n===r.pasos.length)mensaje(practica?actual.explica:r.mensaje||'Compara el resultado con la meta.')
}
function pasoManual(indice){
 detener();if(!resultado)preparar();
 resultado.pausa=true;
 el('previa').disabled=false;el('pausa').disabled=false;el('pausa').textContent='Continuar';
 mostrarPaso(indice??(+el('paso').value+1)%(resultado.pasos.length+1))
}
function pausa(){
 detener();if(!resultado)return;
 el('pausa').textContent='Continuar';el('previa').disabled=false;
 if(resultado.pausa){resultado.pausa=false;reproducir();return}
 resultado.pausa=true;mensaje('En pausa. Pulsa Continuar o cambia el diseño.')
}
function reproducir(){
 const g=generacion,r=resultado;
 if(+el('paso').value===r.pasos.length)mostrarPaso(0);
 el('pausa').disabled=false;el('pausa').textContent='Pausa';el('previa').disabled=true;
 function tick(){
  if(g!==generacion||r!==resultado)return;
  let n=Math.min(+el('paso').value+1,r.pasos.length);
  mostrarPaso(n);
  if(n<r.pasos.length)temporizador=setTimeout(tick,Math.min(velocidad,6000/r.pasos.length));
  else{el('previa').disabled=false;el('pausa').disabled=true}
 }
 temporizador=setTimeout(tick,Math.min(velocidad,300))
}
function ensayar(){
 if(!actual)return;
 detener();preparar();reproducir()
}
function celebrar(){
 const paleta=['#ffe689','#fa8365','#6be5d3','#d9bcff','#fdf3e5'];
 el('fiesta').innerHTML='<div class="confeti">'+serie(45).map(i=>'<i style="left:'+(i*37%100)+'%;background:'+paleta[i%5]+';animation-delay:'+(i*83%410)+'ms;--h:'+(i*31%180-90)+'px"></i>').join('')+'</div>';
}
function completar(prueba){
 if(!actual||practica||ensayo.cerrado||!prueba.ok)return;
 detener();preparar(prueba);mostrarPaso(resultado.pasos.length);
 const antes=resumen(jugador),id=actual.id,k=id.slice(0,3),b=guion.juegos[k];
 resolver(jugador,id,ensayo);guardar();
 parent.anotarActividad?.('El cielo de bolsillo','reto',id,'Resolviste «'+actual.nombre+'».');
 const r=resumen(jugador),m=b.misiones.find(m=>m.escenarios.includes(id));
 pasosVisibles(true);el('leer').hidden=false;
 const nuevos=r.puntos-antes.puntos;
 if(nuevos){celebrar();if(parent.efecto)parent.efecto('logro');else sonido(4)}
 el('fase').textContent=nuevos?'★ ¡Reto resuelto! +'+nuevos+' puntos':'★ ¡Lo lograste otra vez!';
 mensaje(igual(ensayo.a,actual.solucion)?actual.explica:'También funciona tu solución. '+prueba.mensaje);
 let premiosNuevos=premios.filter(p=>r.logros.includes(p.id)&&!antes.logros.includes(p.id)).map(p=>p.nombre);
 const nuevaMision=r.cerradas.includes(m.id)&&!antes.cerradas.includes(m.id);
 const nuevoModulo=r.modulos.length>antes.modulos.length;
 const tomas=[];
 if(nuevaMision)tomas.push(m.escena_de_cierre);
 if(nuevoModulo)tomas.push(cartaGanada(r.modulos.length));
 el('premio').innerHTML=(r.piezas.includes(k)&&!antes.piezas.includes(k)?`<p>★ ${b.pieza} · ${b.cierre}</p>`:'')+
  (nuevoModulo?`<p>Pieza del proyector · ${guion.salas[k[0]].modulo}</p>`:'')+
  (premiosNuevos.length?'<b>★ '+premiosNuevos.join(' · ')+'</b>':'');
 if(tomas.length){
  el('lecturaPremio').innerHTML=relatoCielo(tomas,'repetirPremio',nuevoModulo?pistaCarta(r.modulos.length):'','Recuerdo de la fila · '+pruebaCielo(m));
  el('lecturaPremio').hidden=false;
  narrar(tomas)
 }
 el('nota').scrollIntoView({block:'nearest'})
}
