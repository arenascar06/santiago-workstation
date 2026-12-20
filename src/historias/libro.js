const elem=id=>document.getElementById(id);
function esc(t){return String(t??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const historia=parent.activaLibro(),prefijo=historia==='tren'?'TR':'CI',claveLibro=historia+'.v1';
const perfilLibro=libro.misiones.find(m=>m.id===historia);
const capitulosLibro=libro.capitulos[historia];
const bancosLibro=libro.juegos.filter(g=>perfilLibro.estaciones.some(z=>g.id.startsWith(z.id)));
const catalogoReto=new Map(bancosLibro.flatMap(g=>g.escenarios.map(e=>[e.id,e])));
const partida=parent.readSession(claveLibro,{})||{};
for(const k of ['borradores','creaciones','decisiones','ayudas','obra']){
 if(!partida[k]||typeof partida[k]!=='object'||Array.isArray(partida[k]))partida[k]={}
}
partida.ganados=[...new Set(Array.isArray(partida.ganados)?partida.ganados.filter(id=>catalogoReto.has(id)):[])];
let actualLibro=null,ejemploLibro=false,historialEdicion=[],victoria=false,entrega=0;
const resumenLibro=()=>parent.avanceHistoria(historia,partida);
const bancoDe=id=>bancosLibro.find(g=>g.id===id.slice(0,3));
const estacionDe=id=>perfilLibro.estaciones.find(s=>s.id===id[0]);
function guardarHistoria(){
 const ok=parent.saveSession(claveLibro,partida);
 elem('temporal').hidden=ok;
 elem('saldo').textContent='★ '+resumenLibro().puntos+' puntos';
 return ok
}
function pararLibro(){
 pararMusica();
 pararTren();if(typeof pararRadio==='function')pararRadio();
 parent.callar()
}
function pagina(html){
 pararLibro();entrega++;
 elem('vista').innerHTML=html;
 explicarViaje();
 elem('saldo').textContent='★ '+resumenLibro().puntos+' puntos';
 window.scrollTo(0,0)
}
function volverTaller(){pararLibro();guardarHistoria();parent.home()}
function alternarVoz(){
 elem('vozLibro').textContent=parent.cambiarVozLibro()?'Voz · Sí':'Voz · No'
}
function irObra(){
 partida.vista='obra';guardarHistoria();
 if(historia==='tren')tallerRadio();else tallerMural()
}
function iniciarHistoria(){
 document.body.className=historia;elem('nombreLibro').textContent=perfilLibro.titulo;
 elem('vozLibro').textContent=parent.estadoVozLibro()?'Voz · Sí':'Voz · No';
 const a=parent.destinoLibro();
 if(!partida.presentacionVista)return presentarLibro(()=>retomarHistoria(a));
 retomarHistoria(a)
}
function retomarHistoria(a){
 if(a==='mapa')return mapaLibro();
 if(a==='logros')return logrosVista();
 if(perfilLibro.estaciones.some(s=>a===s.id))return mapaLibro(a);
 if(a==='continuar'||a==='inicio'){
  if(partida.vista==='reto'&&catalogoReto.has(partida.ultimo))return jugarReto(partida.ultimo);
  if(partida.vista==='obra'&&a==='continuar')return irObra()
 }
 capituloVista()
}
function confetiLibro(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const p=document.createElement('div');p.className='lluvia';p.ariaHidden='true';
 p.innerHTML=Array.from({length:44},(_,i)=>`<i style="left:${i*37%99}%;animation-delay:${(i*7%17)*.035}s;background:${['#f65c65','#ffcb45','#64d9c2','#9497ff'][i%4]}"></i>`).join('');
 document.body.append(p);setTimeout(()=>p.remove(),2350)
}
const nombresVoz={'Germán':'german','Carlos':'carlos','Vanessa':'vanessa','Verónica':'veronica','Alí':'ali','Gabriela':'gabriela'};
function dialogosLibro(i){
 return capitulosLibro[i].planos.slice(0,-2).filter(([persona])=>nombresVoz[persona])
}
function dialogoLibro(i,n){
 const actor=dialogosLibro(i)[n];
 if(!actor)return;
 const [nombre,texto]=actor;
 elem('dialogoLibro').innerHTML=`<div class="invitado" data-personaje="${nombre}">${parent.retratoInvitado(nombre)}</div><div><b>${nombre}${nombre==='Vanessa'?' · Mamá de Santiago':nombre==='Alí'?' · Papá de Santiago':''}</b>
 <p>${esc(texto)}</p><div class="linea"><button onclick="parent.narrarDialogo(...dialogosLibro(${i})[${n}])">▷ Escuchar</button>
 ${n?`<button onclick="dialogoLibro(${i},${n-1})">←</button>`:''}
 ${n+1<dialogosLibro(i).length?`<button onclick="dialogoLibro(${i},${n+1})">Siguiente →</button>`:'<small>Fin de la escena</small>'}</div></div>`;
 parent.narrarDialogo(nombre,texto)
}
function siguienteJuego(id){
 const g=bancoDe(id);
 if(partida.ultimo?.startsWith(id)&&!partida.ganados.includes(partida.ultimo))return partida.ultimo;
 return (g.escenarios.find(e=>!partida.ganados.includes(e.id))||g.escenarios[0]).id
}
function capituloVista(i=Math.min(11,resumenLibro().capitulos)){
 const r=resumenLibro(),c=capitulosLibro[i];if(!c||i>r.capitulos)return;
 const q=libro.elecciones[c.id],seleccion=partida.decisiones[c.id],listo=q.bancos.every(id=>r.conteo[id]);
 const requiereDibujo=i===11&&historia==='tinta'&&typeof muralListo==='function'&&!muralListo();
 partida.vista='capitulo';guardarHistoria();
 const opciones=q.opciones.map(o=>`<button class="opcion" data-eleccion="${o.id}" onclick="decidir(${i},'${o.id}')">${o.id===seleccion?'✓ ':''}${esc(o.boton)}</button>`).join('');
 const pasos=q.bancos.map((id,j)=>`<button class="${r.conteo[id]?'hecho':''}" data-banco="${id}" data-sonido="enlace" onclick="jugarReto('${siguienteJuego(id)}')">${miniaturaLibro(catalogoReto.get(siguienteJuego(id)),'juego')}<span>${j+1}. ${estacionDe(id).sitio} · ${esc(bancoDe(id).nombre)}<small>${r.conteo[id]?'¡Listo! Puedes repetirlo.':'Completa un reto para avanzar'}</small></span><b>${r.conteo[id]?'✓':'→'}</b></button>`).join('');
 pagina(`<div class="portadaLibro">
 <section class="historiaVisual">${paisaje(historia,i,partida.decisiones)}<div class="conversacion" id="dialogoLibro"></div><p class="textoEscena">${esc(c.planos[0][1])}</p></section>
 <section class="papel"><div class="entradaHistoria"></div><span class="etiqueta">Capítulo ${i+1} de 12　·　${esc(perfilLibro.titulo)}</span><h1>${esc(c.titulo)}</h1>
 <p>${esc(c.apertura)}</p><button onclick="parent.narrarDialogo('Howard',capitulosLibro[${i}].apertura)">▷ Oír a Howard</button> <button onclick="parent.pistaHoward('${historia}-${i+1}')">▷ Pista de Howard</button>
 <div class="corte"></div><p><b>Tu misión</b>　${esc(c.objetivo)}</p>
 ${pasos?`<div class="tareas">${pasos}</div>`:''}
 ${i===11?'<button class="noche" onclick="irObra()">Ensayar mi obra →</button>':''}
 ${requiereDibujo?'<p class="franja">Entra en Mi obra para dibujar la esquina o decidir dejarla en blanco.</p>':listo?`<p><strong>${i===11?'Elige cómo estrenar tu obra':'Elige qué pasará en tu historia'}</strong></p><div class="linea">${opciones}</div>`:'<small>Cuando termines los dos retos, podrás elegir el rumbo de la historia.</small>'}
 <div id="respuestaLibro"></div></section></div>
 <div class="capitulos">Capítulos ${capitulosLibro.map((c,j)=>`<button title="${esc(c.titulo)}" class="${i===j?'actual':''} ${partida.decisiones[c.id]?'hecho':''}" onclick="capituloVista(${j})" ${j>r.capitulos?'disabled':''}>${j+1}</button>`).join('')}</div>`);
 dialogoLibro(i,0)
}
function escucharDecision(cap,id){
 const op=libro.elecciones[cap].opciones.find(o=>o.id===id);
 parent.narrarDialogo(op.voz,op.replica)
}
function escucharPostal(id){
 const s=libro.series.find(x=>x.id===id);
 parent.narrarDialogo(s.voz,s.parlamento)
}
function decidir(i,id){
 const c=capitulosLibro[i],q=libro.elecciones[c.id],op=q.opciones.find(o=>o.id===id),r=resumenLibro();
 if(!op||i>r.capitulos||!q.bancos.every(k=>r.conteo[k]))return;
 if(i===11&&historia==='tinta'&&typeof muralListo==='function'&&!muralListo())return irObra();
 const cambio=partida.decisiones[c.id]!==id;
 partida.decisiones[c.id]=id;
 if(cambio)partida.version=(partida.version||0)+1;
 guardarHistoria();parent.callar();
 for(const b of document.querySelectorAll('[data-eleccion]'))b.classList.toggle('hecho',b.dataset.eleccion===id);
 elem('respuestaLibro').innerHTML=`<div class="franja"><b>${esc(op.voz)}</b>　${esc(op.replica)} <button onclick="escucharDecision('${c.id}','${id}')">▷ Escuchar</button><p>${esc(op.efecto)}</p><button class="primario" id="avanzarHistoria" onclick="${i===11?'irObra()':'capituloVista('+(i+1)+')'}">${i===11?'Ver mi obra':'Capítulo '+(i+2)} →</button></div>`;
 parent.narrarDialogo(op.voz,op.replica);
 elem('respuestaLibro').scrollIntoView({block:'nearest'});
 if(cambio)confetiLibro()
}
let filtroLibro='';
function mapaLibro(area=''){
 filtroLibro=area;
 const r=resumenLibro();
 pagina(`<article class="papel mapaLibro"><div class="entradaHistoria"></div><div class="renglon"><h2>Elige un juego</h2><button class="noche" onclick="capituloVista()">Volver a mi misión</button></div>
 <p>Gana una postal al completar una fila de cinco retos. Los primeros cinco aciertos diferentes de un juego te dan una pieza.</p>
 <div class="linea"><button class="${area?'':'primario'}" onclick="mapaLibro()">Todos</button>${perfilLibro.estaciones.map(e=>`<button class="${e.id===area?'primario':''}" onclick="mapaLibro('${e.id}')">${e.sitio} · ${e.disciplina}</button>`).join('')}</div>
 <div class="listaJuegos">${bancosLibro.filter(g=>!area||g.id[0]===area).map(g=>`<button data-juego="${g.id}" data-sonido="enlace" onclick="listaRetos('${g.id}')">${miniaturaLibro(g.escenarios[0],'juego')}<small>${estacionDe(g.id).disciplina} · ${g.id}</small><strong>${esc(g.nombre)}</strong><div class="cuentaJuego"><progress max="20" value="${r.conteo[g.id]}"></progress> ${r.conteo[g.id]} de 20</div></button>`).join('')}</div></article>`)
}
function listaRetos(id){
 const g=bancoDe(id),area=filtroLibro===id[0]?filtroLibro:'';
 const filas=libro.series.filter(s=>s.juego===id).map(s=>{
  const pendientes=s.retos.filter(k=>!partida.ganados.includes(k));
  const serie=`<button class="serieLibro ${pendientes.length?'':'hecho'}" data-serie="${s.id}" data-sonido="pista" onclick="jugarReto('${pendientes[0]||s.retos[0]}')">${miniaturaLibro(catalogoReto.get(s.retos[2]),'serie')}<strong>${esc(s.fase)} →</strong><small>${5-pendientes.length} de 5</small></button>`;
  return `<div class="ronda">${serie}${s.retos.map(k=>{
   const e=catalogoReto.get(k),hecho=partida.ganados.includes(k);
   return `<button data-reto="${k}" data-sonido="pieza" class="${hecho?'hecho':''}" onclick="jugarReto('${k}')">${miniaturaLibro(e)}<span><small>${k} ${hecho?'✓':partida.borradores[k]?'· en curso':''}</small>${esc(e.nombre)}</span></button>`
  }).join('')}</div>`
 }).join('');
 pagina(`<article class="papel listaLibro"><div class="renglon"><button onclick="mapaLibro('${area}')">← Juegos</button><h2>${esc(g.nombre)}</h2><button class="primario" data-sonido="pieza" onclick="jugarReto('${siguienteJuego(id)}')">Continuar →</button></div><p>${esc(g.encargo)}</p>${filas}</article>`)
}
function logrosVista(filtro='todos'){
 const r=resumenLibro();
 pagina(`<article class="papel"><h2>Mi colección · ${r.puntos} puntos</h2><p>${r.retos}/400 retos　·　${r.series.length}/80 postales　·　${r.piezas.length}/20 piezas　·　${r.logros.length}/30 insignias</p>
 <div class="linea">${['todos','ganados','pendientes'].map(f=>`<button class="${filtro===f?'primario':''}" onclick="logrosVista('${f}')">${f}</button>`).join('')}</div>
 <details><summary>Mis postales y piezas</summary>${r.piezas.map(id=>`<p>★ ${esc(bancoDe(id).pieza)}</p>`).join('')}${libro.series.filter(s=>r.series.includes(s.id)).map(s=>`<p><b>${s.id} · ${esc(s.voz)}</b> ${esc(s.parlamento)} <button onclick="escucharPostal('${s.id}')">▷ Escuchar</button></p>`).join('')}</details>
 <div class="listaJuegos">${libro.logros.filter(x=>x.mision===historia&&(filtro==='todos'||r.logros.includes(x.id)===(filtro==='ganados'))).map(x=>`<div class="notaLibro ${r.logros.includes(x.id)?'hecho':''}"><h3>${r.logros.includes(x.id)?'✓ ':''}${esc(x.nombre)}</h3>${esc(x.requisito)}</div>`).join('')}</div></article>`)
}
window.addEventListener('pagehide',pararLibro);
window.addEventListener('blur',pararLibro);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pararLibro()})
