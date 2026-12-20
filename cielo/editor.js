
let historial=[],resultado=null,velocidad=430;
function jugar(id,reiniciar=false){
 detener();practica=false;historial=[];resultado=null;
 actual=niveles.get(id);if(!actual){plaza();return}
 puerta=id[0];jugador.ultimo=id;jugador.aplazados=jugador.aplazados.filter(x=>x!==id);
 if(reiniciar||!jugador.borradores[id])jugador.borradores[id]={a:{},pista:0,demo:false,variantes:[],id:++jugador.intento};
 ensayo=jugador.borradores[id];guardar();editor();window.scrollTo(0,0)
}
function editar(obj){
 if(!actual||practica)return;
 detener();if(json(obj)===json(ensayo.a))return;
 if(ensayo.cerrado){
  ensayo=jugador.borradores[actual.id]={a:ensayo.a,pista:0,demo:false,variantes:[],id:++jugador.intento}
 }
 historial.push(ensayo.a);if(historial.length>64)historial.shift();
 ensayo.a=obj;resultado=null;guardar();pintar()
}
function ajustar(input,ruta){
 if(input.value===''){pintar();return}
 const numero=input.type==='number';
 if(numero&&(input.valueAsNumber<+input.min||input.valueAsNumber>+input.max||(!Number.isInteger(input.valueAsNumber)&&!(actual.id.startsWith('M09')&&input.valueAsNumber%0.5===0)))){
  const nota='Elige un valor entre '+input.min+' y '+input.max+'.';pintar();mensaje(nota);return
 }
 const nuevo=structuredClone(ensayo.a);let p=nuevo;
 for(let i=0;i<ruta.length-1;i++)p=p[ruta[i]]??=(typeof ruta[i+1]==='number'?[]:{});
 p[ruta.at(-1)]=numero?input.valueAsNumber:JSON.parse(input.value);
 editar(nuevo)
}
function deshacer(){
 if(!historial.length||practica)return;
 detener();ensayo.a=historial.pop();resultado=null;guardar();pintar()
}
function aplazar(){if(!jugador.resueltos.includes(actual.id))agregar(jugador,'aplazados',actual.id);guardar();siguiente()}
function siguiente(){
 const k=actual.id.slice(0,3),ids=guion.juegos[k].misiones.flatMap(m=>m.escenarios);
 const id=proximo(jugador,actual.id,ids);id?jugar(id):banco(k)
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
 detener();practica=!practica;
 if(practica){ensayo.demo=true;agregar(jugador,'demostrados',actual.id);guardar()}
 editor();if(practica)ensayar(false)
}
function editor(){
 const b=guion.juegos[actual.id.slice(0,3)];
 zona.innerHTML=`<div class="barra"><button onclick="banco('${b.id}')">← ${b.nombre}</button><h3>${actual.id} · ${esc(actual.nombre)}</h3><button id="sig" onclick="siguiente()">Siguiente →</button></div>
 <div class="zona"><article class="panel"><div id="montaje"></div></article>
 <aside><small>${practica?'DEMOSTRACIÓN · SIN PUNTOS':'TU ENCARGO'}</small><p id="consigna">${esc(actual.consigna)}</p>
 <div id="nota" role="status" class="aviso"></div><div class="fila">
 <button id="pista" onclick="pista()">Pista ${ensayo.pista?'2':'1'}</button>
 <button id="demo" onclick="demo()">${practica?'Volver a mi diseño':'Ver ejemplo'}</button>
 <button id="leer" onclick="leer()" ${jugador.resueltos.includes(actual.id)?'':'hidden'}>Releer</button></div>
 <details><summary>Cómo jugar</summary><p>${esc(b.accion)}</p><p>${esc(b.regla)}</p><p>${esc(b.ayuda)}</p></details>
 <div id="traza"></div><input type="range" aria-label="Paso de la prueba" hidden min="0" value="0" id="paso" oninput="detener();mostrarPaso(+this.value)">
 <div id="premio"></div></aside></div>
 <div class="acciones"><button class="oro" id="probar" onclick="ensayar(true)" ${practica?'disabled':''}>Confirmar</button>
 <button id="previa" onclick="ensayar(false)">Vista previa</button><button id="avanzar" onclick="pasoManual()">Paso</button><button id="pausa" onclick="pausa()">Pausa</button>
 <select aria-label="Velocidad" onchange="velocidad=+this.value"><option value="430">Normal</option><option value="110">Rápido</option><option value="850">Lento</option></select>
 <button id="undo" onclick="deshacer()">Deshacer</button><button id="reset" onclick="jugar('${actual.id}',true)">Reiniciar</button><button id="luego" onclick="aplazar()">Aplazar</button></div>`;
 zona.querySelector('.acciones select').value=velocidad;
 pintar()
}
function pintar(){
 const m=el('montaje'),y=m.scrollTop;
 try{
  const r=modelo(actual,practica?actual.solucion:ensayo.a);
  m.innerHTML=r.html;m.scrollTop=y;m.inert=practica;
  if(!m.innerHTML)throw Error('tablero');
  let arrastre=null;
  for(const b of m.querySelectorAll('[data-origen]'))b.ondragstart=ev=>{arrastre=b;ev.dataTransfer.setData('text/plain',b.dataset.origen)};
  for(const destino of m.querySelectorAll('[data-destino]')){
   destino.ondragover=ev=>ev.preventDefault();
   destino.ondrop=ev=>{ev.preventDefault();if(arrastre&&arrastre.dataset.origen===destino.dataset.destino)arrastre.click();arrastre=null}
  }
  mensaje(practica?'Observa esta solución. Tu diseño sigue guardado.':ensayo.cerrado?'Ya resolviste este reto. Puedes repetirlo o avanzar.':guion.juegos[actual.id.slice(0,3)].accion);
  el('premio').innerHTML='';el('probar').disabled=practica||ensayo.cerrado;
  el('traza').textContent='';el('paso').hidden=true;el('undo').disabled=practica||!historial.length;
  el('pausa').textContent='Pausa';el('previa').disabled=false;
 }catch(err){m.textContent='No se pudo leer el montaje. Prueba Reiniciar o vuelve a la lista.';mensaje('Tu progreso anterior sigue disponible.');el('probar').disabled=true;console.error(err)}
}
function preparar(){
 const r=modelo(actual,practica?actual.solucion:ensayo.a);
 r.pasos=(r.pasos||[]).slice(0,512);
 if(!r.pasos.length)r.pasos=[r.mensaje||'Comprueba las piezas'];
 if(!practica&&Object.keys(ensayo.a).length&&ensayo.variantes.length<2){
  const v=json(ensayo.a);
  if(!ensayo.variantes.includes(v))ensayo.variantes.push(v);
  guardar()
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
function pasoManual(){
 detener();if(!resultado)preparar();
 mostrarPaso((+el('paso').value+1)%(resultado.pasos.length+1))
}
function pausa(){
 detener();if(!resultado)return;
 el('pausa').textContent='Continuar';el('previa').disabled=false;
 if(resultado.pausa){resultado.pausa=false;reproducir();return}
 resultado.pausa=true;mensaje('En pausa. Pulsa Continuar o cambia el diseño.')
}
function reproducir(){
 const g=generacion,r=resultado;
 el('pausa').textContent='Pausa';el('previa').disabled=true;
 function tick(){
  if(g!==generacion||r!==resultado)return;
  let n=Math.min(+el('paso').value+1,r.pasos.length);
  mostrarPaso(n);
  if(n<r.pasos.length)temporizador=setTimeout(tick,Math.min(velocidad,6000/r.pasos.length));
  else el('previa').disabled=false
 }
 temporizador=setTimeout(tick,Math.min(velocidad,300))
}
function ensayar(confirmar){
 if(!actual||(confirmar&&(practica||ensayo.cerrado)))return;
 detener();preparar();
 if(!confirmar){reproducir();return}
 mostrarPaso(resultado.pasos.length);
 if(!resultado.ok){mensaje(resultado.mensaje||'Comprueba las piezas y vuelve a probar.');return}
 const antes=resumen(jugador),id=actual.id,k=id.slice(0,3),b=guion.juegos[k];
 resolver(jugador,id,ensayo);guardar();sonido(4);
 const r=resumen(jugador),m=b.misiones.find(m=>m.escenarios.includes(id));
 el('probar').disabled=true;el('leer').hidden=false;
 mensaje('¡Lo lograste! +'+(r.puntos-antes.puntos)+' puntos. '+(igual(ensayo.a,actual.solucion)?actual.explica:'Otra forma de resolverlo. '+actual.explica));
 let premiosNuevos=premios.filter(p=>r.logros.includes(p.id)&&!antes.logros.includes(p.id)).map(p=>p.nombre);
 el('premio').innerHTML=`<p><b>${m.id} · ${m.escenarios.filter(i=>jugador.resueltos.includes(i)).length} / 5</b></p>`+
  (r.cerradas.includes(m.id)&&!antes.cerradas.includes(m.id)?`<p><b>Amanda</b>　${m.escena_de_cierre.texto}</p><p>${m.pregunta}</p>`:'')+
  (r.piezas.includes(k)&&!antes.piezas.includes(k)?`<p>★ ${b.pieza} · ${b.cierre}</p>`:'')+
  (r.modulos.length>antes.modulos.length?`<p>Nuevo módulo · ${guion.salas[k[0]].modulo}</p>`+cartaGanada(r.modulos.length):'')+
  (premiosNuevos.length?'<b>★ '+premiosNuevos.join(' · ')+'</b>':'');
 el('nota').scrollIntoView({block:'nearest'})
}
