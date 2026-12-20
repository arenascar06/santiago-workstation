// El recorrido lee el estado del juego al abrirse. Revisar un paso no modifica la partida.
function mostrarRecorrido({titulo,tema,pasos,intro,ilustrar}){
 const d=document.createElement('dialog');
 d.id='recorridoHistoria';
 d.setAttribute('aria-labelledby','tituloRecorrido');
 const actual=pasos.findIndex(p=>p.estado==='actual');
 const hechos=pasos.filter(p=>p.estado==='hecho').length;
 const fin=hechos===pasos.length,cielo=tema==='cielo';
 d.dataset.tema=tema;
 const icono=trazo=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+trazo+'"/></svg>';
 const simbolos={
  bloqueado:icono('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2'),
  hecho:icono('M4 12l5 5L20 6'),actual:icono('M4 12h16m-7-7 7 7-7 7'),
  volver:icono('M4 10a8 8 0 1 1 2 8M4 4v6h6'),
  play:icono('M6 4v16l13-8Z')
 };
 const etiqueta={hecho:'Listo',actual:'Ahora',bloqueado:'Bloqueado'};
 const texto=(contenedor,tipo,contenido)=>{
  const e=document.createElement(tipo);
  e.textContent=contenido;contenedor.append(e);return e
 };
 d.innerHTML=`<div class="cabRuta"><div><small>MI RECORRIDO</small><h2 id="tituloRecorrido"></h2></div>
  <span id="cuentaRecorrido">${fin?'¡Lo lograste!':'Avance'} · ${hechos} de ${pasos.length}</span>
  <button id="verInicioRuta">${simbolos.play} Ver intro</button><button id="cerrarRuta">Cerrar</button></div>
  <div class="cuerpoRuta">
   <div class="trazoRuta" role="group" aria-label="Pasos de la historia"></div>
   <div class="fichaRuta">
    <div class="postalRuta" aria-hidden="true"></div>
    <div class="notasRuta" aria-live="polite"></div>
    <div class="pieRuta"><button id="ahoraRuta">Volver al paso actual</button><button id="irRuta"></button></div>
   </div>
  </div>
  <div class="pistaRuta"></div>`;
 const q=s=>d.querySelector(s);
 q('#tituloRecorrido').textContent=titulo;
 q('.pistaRuta').textContent=fin?'¡Historia completa! Elige un paso para volver a jugar.':
  cielo?'Puedes repetir los pasos que ya completaste. En la plaza puedes conseguir las piezas en otro orden.':
  'Puedes repetir los capítulos que ya completaste. Termina el capítulo actual para abrir el siguiente.';
 const lista=q('.trazoRuta'),ficha=q('.notasRuta');
 function salir(accion){
  d.close();d.remove();if(accion)accion()
 }
 q('#cerrarRuta').onclick=()=>salir();
 q('#verInicioRuta').onclick=()=>salir(intro);
 d.oncancel=e=>{e.preventDefault();salir()};
 function elegir(i){
  const p=pasos[i];
  if(p.estado==='bloqueado')return;
  for(const b of lista.children)b.setAttribute('aria-pressed',String(b===lista.children[i]));
  const postal=q('.postalRuta');
  postal.innerHTML=ilustrar(i);
  postal.classList.toggle('piezaRuta',cielo&&!!p.tareas);
  postal.classList.toggle('sinTareas',!p.tareas?.length);
  ficha.replaceChildren();
  texto(ficha,'small',(cielo?'Paso ':'Capítulo ')+(i+1)+' · '+(p.estado==='hecho'?'Completado':'Tu turno'));
  texto(ficha,'h3',p.titulo);
  texto(ficha,'p',p.detalle);
  for(const tarea of p.tareas||[]){
   const b=document.createElement('button');
   b.className='tareaRuta';b.disabled=!tarea.abrir;
   b.innerHTML=tarea.hecha?simbolos.hecho:simbolos.actual;
   b.dataset.hecha=String(tarea.hecha);
   texto(b,'span',tarea.titulo);
   texto(b,'b',tarea.hecha?'Revisar':'Ir');
   b.onclick=()=>salir(tarea.abrir);ficha.append(b)
  }
  ficha.scrollTop=0;
  q('#ahoraRuta').hidden=actual<0||actual===i;
  const ir=q('#irRuta');
  ir.innerHTML=p.estado==='hecho'?simbolos.volver:simbolos.actual;
  texto(ir,'span',p.accion||(p.estado==='hecho'?'Volver al capítulo':'Continuar'));
  ir.onclick=()=>salir(p.abrir)
 }
 pasos.forEach((p,i)=>{
  const b=document.createElement('button');b.className='pasoRuta';
  b.dataset.estado=p.estado;b.disabled=p.estado==='bloqueado';
  if(p.estado==='actual')b.setAttribute('aria-current','step');
  texto(b,'span',i+1);
  texto(b,'strong',p.titulo);
  const marca=texto(b,'small',etiqueta[p.estado]);
  marca.insertAdjacentHTML('afterbegin',simbolos[p.estado]);
  b.onclick=()=>elegir(i);lista.append(b)
 });
 function enfocar(i){
  elegir(i);
  const b=lista.children[i];
  b.focus({preventScroll:true});
  lista.scrollTop=b.offsetTop-(lista.clientHeight-b.offsetHeight)/2
 }
 q('#ahoraRuta').onclick=()=>enfocar(actual);
 document.body.append(d);d.showModal();
 enfocar(actual<0?pasos.length-1:actual)
}
