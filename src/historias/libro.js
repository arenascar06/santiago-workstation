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
const irATaller=id=>('RL'.includes(id[0])?'Ir al ':'Ir a ')+estacionDe(id).sitio;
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
 if(!partida.presentacionVista||partida.prologoVisto!==2&&a==='inicio'&&partida.vista!=='reto')return presentarLibro(()=>retomarHistoria(a));
 retomarHistoria(a)
}
function retomarHistoria(a){
 if(a==='obra')return irObra();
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
// Estas indicaciones describían controles del mural que ya cambiaron.
const indicacionAnterior={CI02:'Alí',CI08:'Verónica',CI09:'Verónica',CI10:'Alí'};
function dialogosLibro(i){
 const c=capitulosLibro[i];
 return c.planos.slice(0,-2).filter(([persona])=>nombresVoz[persona]&&persona!==indicacionAnterior[c.id])
}
function dialogoLibro(i,n){
 const actor=dialogosLibro(i)[n];
 if(!actor)return;
 const [nombre,texto]=actor,abreTren=capitulosLibro[i].id==='TR01'&&n===0;
 elem('dialogoLibro').innerHTML=`<div class="invitado" data-personaje="${nombre}">${parent.retratoInvitado(nombre)}</div><div><b>${nombre}${nombre==='Vanessa'?' · Mamá de Santiago':nombre==='Alí'?' · Papá de Santiago':''}</b>
 <p>${esc(texto)}</p><div class="linea"><button onclick="parent.narrarDialogo(...dialogosLibro(${i})[${n}])">▷ Escuchar</button>
 ${n?`<button onclick="dialogoLibro(${i},${n-1})">←</button>`:''}
 ${n+1<dialogosLibro(i).length?`<button onclick="dialogoLibro(${i},${n+1})">${abreTren?'Oír a Germán':'Siguiente'} →</button>`:'<small>Fin de la escena</small>'}</div></div>`;
 const retrato=elem('dialogoLibro').firstElementChild;
 parent.narrarDialogo(nombre,texto,abreTren?motivo=>{
  if(!motivo&&retrato?.isConnected&&retrato.getClientRects().length&&!document.hidden)dialogoLibro(i,1)
 }:undefined)
}
function tarjetaLibro(e,tipo){
 return e.id.startsWith('A02')&&typeof tiMiniatura==='function'?tiMiniatura(e,{}):miniaturaLibro(e,tipo)
}
function siguienteJuego(id){
 const g=bancoDe(id);
 if(partida.ultimo?.startsWith(id)&&!partida.ganados.includes(partida.ultimo))return partida.ultimo;
 return (g.escenarios.find(e=>!partida.ganados.includes(e.id))||g.escenarios[0]).id
}
// Santiago cuenta su idea. Cada taller aporta una parte al mismo capítulo.
const rutaLibro={
 TR01:['Dos perros traen un paquete. Dice «Entregar donde pueda abrirme». ¿Quién viaja dentro? Le daré a mamá la señal para empezar el cuento.','¿Con qué sonido abrimos la función de radio?'],
 TR02:['Oí un «ras, ras» entre las ruedas. Si dejo un silencio, podré escuchar el aviso completo. Tal vez diga dónde entregar el paquete.','¿De dónde sale el primer aviso?','Busca pausas entre los golpes de las ruedas.','Ordena las palabras del aviso.','Las ruedas ya dejan sitio para la voz.','¡El aviso ya tiene sentido!'],
 TR03:['¡Llegó el correo! Voy a reconocer cada sobre por su sonido. Si cambio la sílaba que suena más fuerte, el mensaje cambia.','¿Qué sonará al llegar el correo?','Reconoce los objetos por su sonido.','Encuentra la sílaba fuerte del mensaje.','Ya distinguimos los sonidos del correo.','Del sobre salió un mapa con un sol dibujado.'],
 TR04:['Un rayo de sol salió del sobre. El mapa apunta al túnel. Si bajo la voz y dejo que el eco complete la rima, oiré la pista.','¿Quién contesta el verso?','Prueba golpes de distinta fuerza.','Une los versos que terminan en sonidos parecidos.','Ya podemos regular el eco.','La última palabra del eco es «balcón».'],
 TR05:['El mapa marca un banco camino al balcón. Haré una pausa. ¿Tendré que buscar un asiento, una mesa o un grupo de peces?','¿Dónde hacemos la pausa?','Reparte el tiempo entre sonidos y pausas.','Busca pistas sobre el sentido de la palabra.','La pausa cabe en el ritmo del tren.','Ya sabemos leer las pistas del mapa.'],
 TR06:['El paquete necesita luz y aire. Usaré las notas para abrir los cajones del correo y formar las etiquetas que faltan.','¿Qué nombre pondrás en el vagón?','Mueve el ascensor con las notas.','Combina las palabras que concuerdan.','¡Ya se abren los cajones!','Las palabras encajan en la etiqueta.'],
 TR07:['Ya está todo a bordo. Esa coma cambia la orden. Voy a marcarla con una pausa para que el tren cruce cuando el puente esté listo.','¿Pedimos que esperen o que sigan?','Encuentra la señal de tres notas.','Pon signos para que se entienda la orden.','El silbato ya tiene su señal.','La puntuación aclara lo que queremos decir.'],
 TR08:['Cruzamos el puente. Los perros traen boletos distintos. Si combino sus ritmos y ordeno las paradas, sabré por dónde seguir.','¿Qué perro anuncia la próxima parada?','Combina los ritmos de los dos guardas.','Ordena las paradas con las pistas del boleto.','Los dos guardas ya siguen el mismo pulso.','Puente, Fuente y Jardín. ¡El jardín tiene sol!'],
 TR09:['¡Otra vez ras, ras! Voy a cambiar la velocidad para averiguar si son las ruedas. Después ordenaré las noticias para mamá.','¿A qué velocidad viajará el tren?','Prueba cuánto dura cada pulso.','Une las frases para aclarar qué pasó y por qué.','El motor ya sigue el ritmo.','Vanessa ya tiene un boletín que se entiende.'],
 TR10:['¡Era una raíz que rascaba el papel! La semilla necesita tierra y sol. Le haré un estribillo para que nadie vuelva a confundirla con un ruido.','¿Quién contará el último tramo del viaje?','Busca la frase musical que se repite.','Prueba contar lo que pasa con otra voz.','La pasajera ya tiene su estribillo.','Ya podemos contar el viaje desde otra mirada.'],
 TR11:['La página en blanco es nuestra. Escribiré cómo llega la semilla y dejaré que se oiga el rasguño entre las notas de mi canción.','¿Cómo se oirá la llegada?','Prepara los sonidos de la escena final.','Arma un cuento con principio y final.','La última escena ya tiene sonido.','¡Ya tenemos una nueva página para el cuento!'],
 TR12:['Voy a escribir el destino en el boleto. Tiene que ser un lugar con sol y tierra. Cuando elija dónde plantar la semilla, mamá podrá contar el final.','¿En qué lugar crecerá la semilla?'],
 CI01:['Los perros salieron del mural cuando llovió. Si sigo sus huellas por la foto de Gabriela, podré dibujarles un camino de regreso.','¿Qué huella seguimos primero?'],
 CI02:['Las huellas llegan a un riel cortado. Voy a completar la vía y a pintar una señal para que los perros reconozcan la curva.','¿Qué señal les indicará el camino de regreso?','Dibuja un camino entre las paradas.','Prueba qué colores usar en la señal.','La vía ya llega hasta la vereda.','Ya tenemos colores para la señal.'],
 CI03:['La curva llega a una calle a oscuras. Copiaré los techos y cambiaré los tonos de gris para encontrar la casa de Gabriela.','¿Cómo rematamos la primera casa?','Reconstruye una silueta con sellos.','Haz que la figura se distinga del fondo.','Ya sabemos copiar la forma de las casas.','Las formas ya se distinguen en la oscuridad.'],
 CI04:['En la ventana hay una taza. Cerraré su contorno y moveré la luz hasta que la sombra encaje. ¿Hacia dónde apunta el asa?','¿Desde dónde llega la luz a la fachada?','Cierra el dibujo sin dejar huecos.','Dirige la sombra con la lámpara.','¡La tinta ya no se escapa!','La sombra ya sigue la luz.'],
 CI05:['Las letras de la reja dicen «PASA» al verlas en el espejo. Si copio la mitad que falta y equilibro los adornos, podré abrir el paso al patio.','¿Qué colgamos sobre la entrada?','Dibuja el reflejo de la reja.','Reparte el peso de los adornos.','¡Apareció la otra mitad de la reja!','El adorno ya cuelga derecho.'],
 CI06:['Las marcas de la pared miden cuánto creció Gabriela. Usaré una para calcular la altura de la puerta. ¡Hay que dejar pasar a los perros!','¿Qué entrada tendrán los perros?','Copia las medidas a otra escala.','Repite el dibujo de los sellos en la pared.','Ya sabemos cambiar el tamaño de la entrada.','La pared ya tiene su franja de dibujos.'],
 CI07:['Junto a la puerta hay una G. ¡Es la casa de Gabriela! Voy a levantar las paredes del álbum y mirar el parque por los vidrios de colores.','¿Qué vidrio guardamos en el álbum?','Añade las caras que faltan al edificio.','Superpón filtros de color en la ventana.','El edificio ya tiene volumen.','La luz ya pasa por los vidrios.'],
 CI08:['Los perros se quedaron mirando un árbol del parque. Separaré las capas de la foto para ver qué se esconde detrás de las ramas.','¿Qué quedará más cerca de nosotros?','Ordena las figuras por distancia.','Mueve las capas para destapar la pista.','Ya distinguimos lo cercano de lo lejano.','¡Apareció la marca de una mano en el piso!'],
 CI09:['¡Una mano dibujada en el piso! Voy a copiar las texturas y a completar el reflejo de las piedras para ver qué hay bajo esa mano.','¿Qué textura usaremos para marcar la pista?','Imita la textura con trazos.','Completa el reflejo de las piedras.','Ya reconocemos los materiales por sus marcas.','¡La flecha apunta a la cámara de Gabriela!'],
 CI10:['El perro se sentó sobre la foto. Si sigo su mirada y muevo la cámara, podré ver qué descubrió en la esquina.','¿Quién encontrará la esquina de la foto?','Haz que el perro señale con el hocico.','Ajusta el encuadre para incluir la pista.','El hocico nos señala dónde mirar.','¡La esquina parece doblada!'],
 CI11:['En la foto hay dos manos. Una lleva la G del patio. ¡Gabriela me guardó un lugar! Voy a contar el hallazgo en viñetas.','¿Cómo revelaremos la esquina en blanco?','Dibuja una acción en varios cuadros.','Prepara la iluminación del mural.','Las viñetas ya cuentan el hallazgo.','La plaza está lista para la función.'],
 CI12:['Los perros ya pueden volver por la calle que dibujé. Ahora puedo ser el vecino de Gabriela o dejarle sitio a quien venga después.','¿Cómo mostramos nuestra ciudad?']
};
function textoDelCapitulo(i,elegida){
 const c=capitulosLibro[i];
 if(!elegida)return '<b>Santiago</b>　'+esc(rutaLibro[c.id][0]);
 const pista=c.id==='CI11'?'Gabriela había escrito «El próximo que pase puede dibujar conmigo». ¡La lluvia borró la calle, pero esta esquina siempre estuvo reservada para ti!':c.cierre;
 return '<b>Cuaderno de Santiago</b>　'+esc(pista)
}
function resultadoDecision(i,op){
 const c=capitulosLibro[i];
 return `<div class="resultadoDecision"><p><b>${esc(op.voz)}</b>　${esc(op.replica)} <button onclick="escucharDecision('${c.id}','${op.id}')">▷ Escuchar</button></p>
 <p><b>${esc(op.boton)}.</b> ${esc(op.efecto)}</p>
 <div class="linea"><button class="primario" id="avanzarHistoria" onclick="${i===11?'irObra()':'capituloVista('+(i+1)+')'}">${i===11?(historia==='tren'?'Ver mi obra en la radio':'Ver mi obra en el mural'):'Capítulo '+(i+2)+' · '+esc(capitulosLibro[i+1].titulo)} →</button>
 <button onclick="document.querySelector('.textoEscena').innerHTML=textoDelCapitulo(${i},false);elem('respuestaLibro').innerHTML='';elem('rumboLibro').hidden=false">Cambiar elección</button></div></div>`
}
function capituloVista(i=Math.min(11,resumenLibro().capitulos)){
 const r=resumenLibro(),c=capitulosLibro[i];if(!c||i>r.capitulos)return;
 const q=libro.elecciones[c.id],ruta=rutaLibro[c.id],pendiente=q.bancos.find(k=>!r.conteo[k]);
 const requiereDibujo=i===11&&historia==='tinta'&&typeof muralListo==='function'&&!muralListo();
 const elegida=!requiereDibujo&&q.opciones.find(o=>o.id===partida.decisiones[c.id]);
 partida.vista='capitulo';guardarHistoria();
 const opciones=q.opciones.map(o=>`<button class="opcion" data-eleccion="${o.id}" onclick="decidir(${i},'${o.id}')">${esc(o.boton)}</button>`).join('');
 const pasos=q.bancos.map((id,j)=>{
  const hecho=r.conteo[id]>0,primero=id===pendiente;
  return `<button class="${hecho?'hecho':primero?'primario':''}" data-banco="${id}" data-sonido="enlace" onclick="jugarReto('${siguienteJuego(id)}')">${tarjetaLibro(catalogoReto.get(siguienteJuego(id)),'juego')}<span>${primero?irATaller(id):estacionDe(id).sitio} · ${esc(bancoDe(id).nombre)}<small>${esc(ruta[j+(hecho?4:2)])}</small></span><b>${hecho?'✓':'→'}</b></button>`
 }).join('');
 const rumbo=requiereDibujo?`<p>Abre tu esquina y dibuja o pega un recorte. También puedes dejarla libre al elegir «Preparar estreno».</p><button class="primario" onclick="irObra()">Abrir mi esquina →</button>`:
 pendiente?`<b>Completa un reto en cada taller</b><div class="tareas">${pasos}</div><small>Después podrás elegir cómo sigue el cuento.</small>`:
 `<p><strong>${esc(ruta[1])}</strong></p><div class="linea">${opciones}</div>${i===11?'<button class="noche" onclick="irObra()">Ensayar mi obra →</button>':''}`;
 pagina(`<div class="portadaLibro">
 <section class="historiaVisual">${paisaje(historia,i,partida.decisiones)}<div class="conversacion" id="dialogoLibro"></div><p class="textoEscena">${textoDelCapitulo(i,elegida)}</p></section>
 <section class="papel"><div class="entradaHistoria"></div><span class="etiqueta">Capítulo ${i+1} de 12　·　${esc(perfilLibro.titulo)}</span><h1>${esc(c.titulo)}</h1>
 <p>${c.id==='TR01'?'Elige cómo empieza la función.':esc(c.apertura)}</p><div class="linea ayudaCapitulo">
 ${c.id==='TR01'?'':`<button onclick="parent.narrarDialogo('Howard',capitulosLibro[${i}].apertura)">▷ Oír a Howard</button>`}
 <button onclick="parent.pistaHoward('${historia}-${i+1}')">▷ Pista de Howard</button></div>
 <div id="rumboLibro"${elegida?' hidden':''}>${rumbo}</div>
 <div id="respuestaLibro" aria-live="polite">${elegida?resultadoDecision(i,elegida):''}</div></section></div>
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
 elem('rumboLibro').hidden=true;
 document.querySelector('.textoEscena').innerHTML=textoDelCapitulo(i,true);
 elem('respuestaLibro').innerHTML=resultadoDecision(i,op);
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
 <div class="listaJuegos">${bancosLibro.filter(g=>!area||g.id[0]===area).map(g=>`<button data-juego="${g.id}" data-sonido="enlace" onclick="listaRetos('${g.id}')">${tarjetaLibro(g.escenarios[0],'juego')}<small>${estacionDe(g.id).disciplina} · ${g.id}</small><strong>${esc(g.nombre)}</strong><div class="cuentaJuego"><progress max="20" value="${r.conteo[g.id]}"></progress> ${r.conteo[g.id]} de 20</div></button>`).join('')}</div></article>`)
}
function listaRetos(id){
 const g=bancoDe(id),area=filtroLibro===id[0]?filtroLibro:'';
 const filas=libro.series.filter(s=>s.juego===id).map(s=>{
  const pendientes=s.retos.filter(k=>!partida.ganados.includes(k));
  const serie=`<button class="serieLibro ${pendientes.length?'':'hecho'}" data-serie="${s.id}" data-sonido="pista" onclick="jugarReto('${pendientes[0]||s.retos[0]}')">${tarjetaLibro(catalogoReto.get(s.retos[2]),'serie')}<strong>${esc(s.fase)} →</strong><small>${5-pendientes.length} de 5</small></button>`;
  return `<div class="ronda">${serie}${s.retos.map(k=>{
   const e=catalogoReto.get(k),hecho=partida.ganados.includes(k);
   return `<button data-reto="${k}" data-sonido="pieza" class="${hecho?'hecho':''}" onclick="jugarReto('${k}')">${tarjetaLibro(e)}<span><small>${k} ${hecho?'✓':partida.borradores[k]?'· en curso':''}</small>${esc(e.nombre)}</span></button>`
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
