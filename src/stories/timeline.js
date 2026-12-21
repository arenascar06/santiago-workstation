// The timeline reads game state when opened. Reviewing a step leaves progress unchanged.
function showTour({titulo:title,tema:theme,pasos:stepList,intro,ilustrar:illustrate}){
 const d=document.createElement('dialog');
 d.id='recorridoHistoria';
 d.setAttribute('aria-labelledby','tituloRecorrido');
 const current=stepList.findIndex(p=>p.estado==='actual');
 const facts=stepList.filter(p=>p.estado==='hecho').length;
 const end=facts===stepList.length,sky=theme==='cielo';
 d.dataset.tema=theme;
 const iconName=stroke=>'<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="'+stroke+'"/></svg>';
 const symbols={
  bloqueado:iconName('M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2'),
  hecho:iconName('M4 12l5 5L20 6'),actual:iconName('M4 12h16m-7-7 7 7-7 7'),
  volver:iconName('M4 10a8 8 0 1 1 2 8M4 4v6h6'),
  play:iconName('M6 4v16l13-8Z')
 };
 const label={hecho:'Listo',actual:'Ahora',bloqueado:'Bloqueado'};
 const text=(container,type,content)=>{
  const e=document.createElement(type);
  e.textContent=content;container.append(e);return e
 };
 d.innerHTML=`<div class="cabRuta"><div><small>MI RECORRIDO</small><h2 id="tituloRecorrido"></h2></div>
  <span id="cuentaRecorrido">${end?'¡Lo lograste!':'Avance'} · ${facts} de ${stepList.length}</span>
  <button id="verInicioRuta">${symbols.play} Ver intro</button><button id="cerrarRuta">Cerrar</button></div>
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
 q('#tituloRecorrido').textContent=title;
 q('.pistaRuta').textContent=end?'¡Historia completa! Elige un paso para volver a jugar.':
  sky?'Puedes repetir los pasos que ya completaste. En la plaza puedes conseguir las piezas en otro orden.':
  'Puedes repetir los capítulos que ya completaste. Termina el capítulo actual para abrir el siguiente.';
 const itemList=q('.trazoRuta'),sheetCard=q('.notasRuta');
 function leave(action){
  d.close();d.remove();if(action)action()
 }
 q('#cerrarRuta').onclick=()=>leave();
 q('#verInicioRuta').onclick=()=>leave(intro);
 d.oncancel=e=>{e.preventDefault();leave()};
 function choose(i){
  const p=stepList[i];
  if(p.estado==='bloqueado')return;
  for(const b of itemList.children)b.setAttribute('aria-pressed',String(b===itemList.children[i]));
  const postcard=q('.postalRuta');
  postcard.innerHTML=illustrate(i);
  postcard.classList.toggle('piezaRuta',sky&&!!p.tareas);
  postcard.classList.toggle('sinTareas',!p.tareas?.length);
  sheetCard.replaceChildren();
  text(sheetCard,'small',(sky?'Paso ':'Capítulo ')+(i+1)+' · '+(p.estado==='hecho'?'Completado':'Tu turno'));
  text(sheetCard,'h3',p.titulo);
  text(sheetCard,'p',p.detalle);
  for(const task of p.tareas||[]){
   const b=document.createElement('button');
   b.className='tareaRuta';b.disabled=!task.abrir;
   b.innerHTML=task.hecha?symbols.hecho:symbols.actual;
   b.dataset.hecha=String(task.hecha);
   text(b,'span',task.titulo);
   text(b,'b',task.hecha?'Revisar':'Ir');
   b.onclick=()=>leave(task.abrir);sheetCard.append(b)
  }
  sheetCard.scrollTop=0;
  q('#ahoraRuta').hidden=current<0||current===i;
  const ir=q('#irRuta');
  ir.innerHTML=p.estado==='hecho'?symbols.volver:symbols.actual;
  text(ir,'span',p.accion||(p.estado==='hecho'?'Volver al capítulo':'Continuar'));
  ir.onclick=()=>leave(p.abrir)
 }
 stepList.forEach((p,i)=>{
  const b=document.createElement('button');b.className='pasoRuta';
  b.dataset.estado=p.estado;b.disabled=p.estado==='bloqueado';
  if(p.estado==='actual')b.setAttribute('aria-current','step');
  text(b,'span',i+1);
  text(b,'strong',p.titulo);
  const marker=text(b,'small',label[p.estado]);
  marker.insertAdjacentHTML('afterbegin',symbols[p.estado]);
  b.onclick=()=>choose(i);itemList.append(b)
 });
 function setFocus(i){
  choose(i);
  const b=itemList.children[i];
  b.focus({preventScroll:true});
  itemList.scrollTop=b.offsetTop-(itemList.clientHeight-b.offsetHeight)/2
 }
 q('#ahoraRuta').onclick=()=>setFocus(current);
 document.body.append(d);d.showModal();
 setFocus(current<0?stepList.length-1:current)
}
