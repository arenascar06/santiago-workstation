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
 if(!partida.presentacionVista||partida.prologoVisto!==2&&a==='inicio'&&partida.vista!=='reto')return presentarLibro(completo=>retomarHistoria(a,completo));
 retomarHistoria(a)
}
function retomarHistoria(a,introCompleta=false){
 if(a==='obra')return irObra();
 if(a==='mapa')return mapaLibro();
 if(a==='logros')return logrosVista();
 if(perfilLibro.estaciones.some(s=>a===s.id))return mapaLibro(a);
 if(a==='continuar'||a==='inicio'){
  if(partida.vista==='reto'&&catalogoReto.has(partida.ultimo))return jugarReto(partida.ultimo);
  if(partida.vista==='obra'&&a==='continuar')return irObra()
 }
 capituloVista(undefined,introCompleta)
}
function confetiLibro(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const p=document.createElement('div');p.className='lluvia';p.ariaHidden='true';
 p.innerHTML=Array.from({length:44},(_,i)=>`<i style="left:${i*37%99}%;animation-delay:${(i*7%17)*.035}s;background:${['#f65c65','#ffcb45','#64d9c2','#9497ff'][i%4]}"></i>`).join('');
 document.body.append(p);setTimeout(()=>p.remove(),2350)
}
const nombresVoz={'Germán':'german','Carlos':'carlos','Vanessa':'vanessa','Verónica':'veronica','Alí':'ali','Gabriela':'gabriela'};
function dialogosLibro(i){
 const c=capitulosLibro[i];
 return c.planos.slice(0,-2).filter(([persona])=>nombresVoz[persona])
}
function dialogoLibro(i,n,op,yaSeEscucho=false){
 const regreso=n===-1;
 const actor=op?[op.voz,op.replica]:regreso?capitulosLibro[i].regreso:dialogosLibro(i)[n];
 if(!actor)return;
 const [nombre,texto]=actor,cap=capitulosLibro[i].id,abreTren=!op&&cap==='TR01'&&n===0;
 const reproducir=op?`escucharDecision('${cap}','${op.id}')`:regreso?`parent.narrarDialogo(...capitulosLibro[${i}].regreso)`:`parent.narrarDialogo(...dialogosLibro(${i})[${n}])`;
 elem('dialogoLibro').innerHTML=`<div class="invitado" data-personaje="${nombre}">${parent.retratoInvitado(nombre)}</div><div><b>${nombre}${nombre==='Vanessa'?' · Mamá de Santiago':nombre==='Alí'?' · Papá de Santiago':''}</b>
 <p>${esc(texto)}</p><div class="linea"><button onclick="${reproducir}">▷ Escuchar</button>
 ${n>0?`<button onclick="dialogoLibro(${i},${n-1})">←</button>`:''}
 ${!op&&!regreso&&n+1<dialogosLibro(i).length?`<button onclick="dialogoLibro(${i},${n+1})">${abreTren?'Oír a Germán':'Siguiente voz'} →</button>`:regreso?'<small>¡Ahora te toca elegir!</small>':'<small>Fin de la escena</small>'}</div></div>`;
 if(yaSeEscucho)return;
 if(op)return escucharDecision(cap,op.id);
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
// En el mapa se puede practicar cualquier reto. El capítulo abre el que representa su escena.
const encargosLibro={
 R01:1,R02:2,R03:9,R04:5,R05:6,R06:5,R07:3,R08:5,R09:3,R10:12,
 L01:2,L02:2,L03:1,L04:1,L05:19,L06:5,L07:4,L08:2,L09:1,L10:1,
 D01:1,D02:3,D03:17,D04:3,D05:3,D06:20,D07:1,D08:2,D09:6,D10:2,
 A01:3,A02:1,A03:1,A04:2,A05:3,A06:6,A07:1,A08:1,A09:1,A10:1
};
function retoCapitulo(id){return id+'-'+String(encargosLibro[id]).padStart(2,'0')}
// Recupera el trabajo real, incluido el de partidas anteriores con otro reto ya terminado.
function creacionLibro(id){
 const reto=retoCapitulo(id);
 return partida.creaciones[reto]?reto:partida.ganados.find(k=>k.startsWith(id+'-')&&partida.creaciones[k])
}
function trabajoLibro(id){
 return creacionLibro(id)||partida.ganados.find(k=>k.startsWith(id+'-'))||retoCapitulo(id)
}
function faltaEsquina(c){
 return c.id==='CI12'&&typeof muralListo==='function'&&!muralListo()
}
function eleccionLibro(c){
 return !faltaEsquina(c)&&libro.elecciones[c.id].opciones.find(o=>o.id===partida.decisiones[c.id])
}
// Practicar en el mapa completa trabajos. La decisión de Santiago abre el capítulo siguiente.
function primerPendienteLibro(){
 const i=capitulosLibro.findIndex(c=>!eleccionLibro(c));
 return i<0?capitulosLibro.length:i
}
function hayBorradorPendiente(){
 return partida.vista==='reto'&&partida.borradores[partida.ultimo]&&!partida.ganados.includes(partida.ultimo)
}
function recorridoHistoria(){
 pararLibro();
 const r=resumenLibro(),actual=primerPendienteLibro();
 const pasos=capitulosLibro.map((c,i)=>{
  const titulo=c.titulo;
  if(i>actual)return {titulo,estado:'bloqueado',detalle:'Termina el capítulo '+i+' para abrirlo.'};
  const elegida=eleccionLibro(c),ruta=rutaLibro[c.id];
  const tareas=libro.elecciones[c.id].bancos.map((id,j)=>{
   const hecha=r.conteo[id]>0,reto=trabajoLibro(id);
   const texto=hecha?catalogoReto.get(reto).nombre:ruta[j+2];
   return {titulo:estacionDe(id).sitio+' · '+texto,hecha,abrir:()=>jugarReto(reto,hecha)}
  });
  const faltan=tareas.filter(t=>!t.hecha).length;
  let detalle=ruta[1];
  if(elegida)detalle='Elegiste «'+elegida.boton+'». '+elegida.efecto;
  else if(faltaEsquina(c))detalle='Dibuja en tu esquina del mural o déjala libre para otro vecino.';
  else if(faltan)detalle+=faltan===1?' Te falta un trabajo para poder elegir.':' Haz los dos trabajos para poder elegir.';
  const abrir=()=>capituloVista(i);
  if(i===11&&elegida){
   tareas.push({titulo:'Mi elección final',hecha:true,abrir});
   return {titulo,detalle,estado:'hecho',tareas,accion:'Ver mi obra',abrir:irObra}
  }
  if(c.id==='CI12')tareas.push({titulo:'Mi esquina del mural',hecha:!faltaEsquina(c),abrir:irObra});
  return {titulo,detalle,estado:elegida?'hecho':'actual',tareas,abrir}
 });
 mostrarRecorrido({titulo:perfilLibro.titulo,tema:historia,pasos,intro:()=>presentarLibro(),
  ilustrar:i=>escenaCapitulo(historia,i,partida.decisiones)})
}
function accesosLibro(i,actual=primerPendienteLibro()){
 elem('pasosLibro').innerHTML='Capítulos '+capitulosLibro.map((c,j)=>{
  const estado=j<actual?'Listo':j===actual?'En curso':'Bloqueado';
  const nombre=(j+1)+' · '+c.titulo+' · '+estado;
  return `<button title="${esc(nombre)}" aria-label="${esc(nombre)}" class="${j<actual?'hecho':''}" ${i===j?'aria-current="step"':''} onclick="capituloVista(${j})" ${j>actual?'disabled':''}>${j+1}</button>`
 }).join('')
}
function logroDelTaller(cap,j){
 const banco=libro.elecciones[cap].bancos[j],k=creacionLibro(banco);
 return k===retoCapitulo(banco)?rutaLibro[cap][4+j]:'Completaste '+(catalogoReto.get(k)?.nombre||bancoDe(banco).nombre)+'.'
}
function muestraCreacion(k){
 const e=catalogoReto.get(k),a=partida.creaciones[k];
 if(!e||!a)return '';
 if(k.startsWith('R')){
  const ritmo=radioPatron(e,a),notas=ritmo.notas.flatMap(n=>[n.z,...Array(n.pulsos-1).fill('=')]);
  return `<div class="trAudio muestraSonido" data-tira="${esc(JSON.stringify(notas))}" data-tiempo="${360/ritmo.partes}">
  <button onclick="parent.callar();this.parentNode.dataset.indice=0;trOir(this,false)">▶ Oír mi ritmo</button><output></output>
  <div aria-hidden="true">${notas.map(z=>'<i class="trNota'+(z==='o'||!z?' pausa':'')+'"></i>').join('')}</div></div>`
 }
 if(k.startsWith('L'))return '<q class="muestraFrase">'+esc(radioTexto(e,a)[0])+'</q>';
 return '<div class="muestraDibujo" inert>'+ (k.startsWith('A02')?tiMiniatura(e,a):miniaturaLibro(e,'mesa',a))+'</div>'
}
// Santiago cuenta su idea. Cada taller aporta una parte al mismo capítulo.
const rutaLibro={
 TR01:['¡Ras, ras! Algo se mueve en el paquete de los perros. Mamá tiene una página en blanco. ¿Y si invento el final con los sonidos del Garaje y las frases del Hangar?','¿Qué señal le doy a mamá para empezar el cuento?'],
 TR02:['¡Las ruedas tapan el aviso! Usaré las pisadas del Garaje para dejar una pausa. En el Hangar ordenaré las palabras de un anuncio sobre el tren.','¿Qué aviso oirán los pasajeros?','Marca las pisadas y el silencio del final.','Arma una frase sobre el tren.','¡Mi ritmo deja espacio para hablar!','¡Mi frase está lista para leer en la radio!'],
 TR03:['¡Llegó el cartero! En el Garaje compararé los sonidos de los objetos. En el Hangar diré «cartero» despacio. ¿Qué parte suena más fuerte?','¿Con qué sonido anuncio el correo?','Busca el objeto que deja cada marca.','Toca la sílaba fuerte de «cartero».','Ya sé que cada objeto tiene su propio sonido.','En «cartero» suena más fuerte «te».'],
 TR04:['El eco del túnel tapa la pista del mapa. Probaré sonidos fuertes y suaves con Carlos. Con Germán buscaré palabras que rimen para que el eco termine el verso.','¿Quién repetirá el último verso?','Baja la fuerza de los golpes poco a poco.','Busca versos que rimen al final.','Ya sé bajar el volumen para oír la pista.','¡Mis versos ya riman! ¿Qué dirá el eco?'],
 TR05:['El mapa dice «banco». ¿Un asiento o una mesa de trabajo? En el Hangar practicaré con frases que dan pistas. En el Garaje probaré cuánto dura cada nota.','¿En qué banco se detendrá el tren?','Combina sonidos de distinta duración.','Elige qué significa la palabra en cada frase.','¡Dos notas cortas caben en el tiempo de una larga!','Las otras palabras me ayudan a reconocer el banco.'],
 TR06:['Se perdieron las etiquetas del equipaje. En el Hangar juntaré palabras para hacer otras. En el Garaje ensayaré una melodía que suba o baje con las maletas.','¿Qué equipaje llevo en el cuento?','Sigue las flechas para elegir las notas.','Elige palabras para una maleta y para varias.','¡El ascensor de notas ya tiene su melodía!','¡Puedo decir «la maleta» o «las maletas»!'],
 TR07:['¿Ya subió el perro de la gorra? Buscaré las tres notas del silbato y practicaré cómo cambian las frases al ponerles signos. Así podré enviar la orden correcta.','¿Le digo al maquinista que espere o que siga?','Busca las tres notas del silbato en orden.','Convierte la frase en una pregunta.','¡Ya tengo la señal para llamar al maquinista!','Ya sé cómo suena una pregunta. ¿Y si cambio la coma?'],
 TR08:['¿Cuándo pisan juntos los perros? Compararé sus ritmos en el Garaje. En el Hangar ordenaré las paradas del diario para aprender a leer las pistas de los boletos.','¿Qué perro dará la señal para anunciar la parada?','Marca cuándo pisan los dos al mismo tiempo.','Ordena las paradas según el diario.','¡Ya sé cuándo pisan juntos!','Ya puedo seguir las pistas de los boletos.'],
 TR09:['El tren paró por la lluvia. Ayudaré a mamá a contar qué pasó y por qué. Al arrancar, cambiaré el ritmo de las ruedas. ¿Cambiará también el «ras, ras»?','¿A qué ritmo volverá a arrancar el tren?','Marca las banderas a la misma distancia.','Explica por qué se detuvo el tren.','Ya sé cómo acelerar o frenar el ritmo.','¡Ya puedo explicar por qué paramos!'],
 TR10:['¡Era la raíz de una semilla! Convertiré su «ras, ras» en la parte que se repite en la canción. ¿Y si cuento el viaje como si yo fuera la semilla?','¿Quién contará la historia de la semilla?','Identifica las melodías que se repiten.','Cuenta el viaje como si fueras la semilla.','¡Mi canción ya tiene una parte que vuelve a sonar!','Puedo hablar como la semilla o contar lo que hizo.'],
 TR11:['¡Ya casi llenamos la página en blanco! En el Garaje bajaré el volumen cuando alguien hable. En el Hangar ordenaré el cuento para saber cómo ayudar a la semilla.','¿Cómo acompañamos las últimas palabras?','Baja el volumen donde se oye la voz.','Arma un cuento sobre cómo plantar la semilla.','Ya puedo acompañar las voces con sonidos.','¡Ya sé cómo contar la llegada de la semilla!'],
 TR12:['La semilla necesita tierra y sol. Elegiré dónde plantarla para que mamá pueda terminar el cuento. En la radio voy a leer mis frases cuando diga «Tu turno de leer».','¿Dónde crecerá la semilla?'],
 CI01:['¡Dos perros de tinta en mi taller! Con la lupa buscaré sus huellas en la foto para dibujarles el camino a casa.','¿Qué huella seguimos con la lupa?'],
 CI02:['La pluma unirá las vías. ¿Y si pinto el tranvía con los colores de las tejas? Así los perros sabrán en qué calle dar la vuelta.','¿Qué señal les mostrará dónde dar la vuelta?','Completa el boleto y une A con B.','Pinta las tejas con tres colores cálidos.','¡La vía vuelve a unir las paradas!','El primer color pintará el tranvía.'],
 CI03:['Con mis sellos y la escala de grises haré que el techo se vea en la oscuridad. ¡Así los perros reconocerán la casa!','¿Qué techo tendrá la casa de Gabriela?','Copia la punta del techo con un sello.','Cambia el gris hasta que veas al perro.','Ya sé copiar la forma del techo.','Ya puedo distinguir la casa del cielo.'],
 CI04:['¡La taza de la ventana gotea! Con mi pluma cerraré la línea rota. Con la lámpara buscaré la entrada al patio para los perros.','¿Desde qué lado ilumino la taza?','Une los puntos hasta cerrar el borde.','Apunta la sombra de la taza a la cruz.','¡La tinta ya no se escapa!','La sombra cae al lado opuesto de la luz.'],
 CI05:['Los perros llegaron a la reja. Con mi espejo copiaré la mitad que falta. Si equilibro los adornos en la barra, podremos abrirles paso.','¿Qué adornos colgamos en la reja?','Dibuja el reflejo de las dos barras.','Equilibra la luna con una hoja.','Ya puedo copiar la mitad que falta.','Los adornos ya no se van de lado.'],
 CI06:['¡Qué largos son! Con mi regla haré una puerta a la medida de los perros. Mis sellos marcarán el camino hasta ella.','¿Por dónde pasarán los perros?','Calcula las medidas de la casa y su puerta.','Repite los sellos de las banderas.','Ya tengo las medidas de la entrada.','¡Las banderas guían a los perros!'],
 CI07:['¡La G de Gabriela! La caja me servirá de modelo para la casa. Con filtros haré una ventana que los perros vean desde el parque.','¿Qué dibujo ponemos en el vidrio?','Mueve las esquinas para formar una caja.','Cruza los filtros donde se piden dos capas.','Ya sé dibujar el costado de la casa.','Ya puedo iluminar la ventana de colores.'],
 CI08:['¿Qué esconden las ramas? Voy a probar con los árboles y las hojas de papel del taller. Si muevo lo que está delante, veré la pista.','¿Qué ponemos delante en la foto?','Acomoda los dos álamos de lejos a cerca.','Mueve los papeles para destapar la teja.','Ya sé cuál árbol está más cerca.','Ya sé cómo mirar detrás de las ramas.'],
 CI09:['¡La marca de una mano! Con mis sellos copiaré los puntos del piso. Usaré el espejo para completar las piedras y buscar la siguiente pista.','¿Cómo marcamos el piso alrededor de la mano?','Copia los puntos de la piedra con un sello.','Completa el reflejo de las piedras.','¡Puedo marcar el piso sin tapar la mano!','Ya sé cómo completar el piso del parque.'],
 CI10:['¡Uno se sentó en la foto! Moveré el hocico del perro con pañuelo y buscaré la gorra con el visor de la cámara. ¿Qué habrá debajo?','¿Quién levantará la esquina de la foto?','Haz que el perro mire hacia la huella.','Encuadra la gorra sin cortar dibujos.','¡El hocico señala dónde mirar!','La cámara ya muestra la gorra completa.'],
 CI11:['¡Gabriela guardó la esquina para un vecino! Con mis dibujos y las luces del taller contaré cómo la encontraron los perros.','¿Cómo mostramos la esquina que Gabriela dejó libre?','Pon rayas para mostrar cómo se mueve la hoja.','Ilumina la plaza y otro lugar del mural.','¡Ya puedo dibujar a los perros corriendo!','Las luces están listas para el estreno.'],
 CI12:['¡Los perros volvieron a su calle! En mi mesa puedo dibujar con el lápiz, pegar un recorte o dejar lugar para otro vecino.','¿Cómo mostramos el mural de Gabriela y el tuyo?']
};
function textoDelCapitulo(i,elegida){
 const c=capitulosLibro[i];
 if(!elegida){
  const listos=c.regreso&&libro.elecciones[c.id].bancos.every(id=>resumenLibro().conteo[id]);
  return '<b>Santiago</b>　'+esc(rutaLibro[c.id][listos?1:0])
 }
 return '<b>Cuaderno de Santiago</b>　'+esc(c.cierre)
}
function resultadoDecision(i,op){
 return `<div class="resultadoDecision">
 <p><b>✓ Elegiste «${esc(op.boton)}».</b> ${esc(op.efecto)}</p>
 <div class="linea"><button class="primario" id="avanzarHistoria" onclick="${i===11?'irObra()':'capituloVista('+(i+1)+')'}">${i===11?(historia==='tren'?'Ver mi obra en la radio':'Ver mi obra en el mural'):'Continuar al capítulo '+(i+2)} →</button>
 <button onclick="cambiarEleccion(${i})">Cambiar elección</button></div></div>`
}
function verOpcion(i,id){
 const cap=capitulosLibro[i].id;
 if(!elem('rumboLibro').hidden)document.querySelector('.escenaCapitulo').outerHTML=escenaCapitulo(historia,i,{...partida.decisiones,[cap]:id},true)
}
function cambiarEleccion(i){
 parent.callar();
 document.querySelector('.textoEscena').innerHTML=textoDelCapitulo(i,false);
 document.querySelector('.escenaCapitulo').outerHTML=escenaCapitulo(historia,i,{...partida.decisiones,[capitulosLibro[i].id]:null},true);
 elem('respuestaLibro').innerHTML='';
 elem('rumboLibro').hidden=false;
 dialogoLibro(i,capitulosLibro[i].regreso?-1:0);
 elem('rumboLibro').querySelector('.opcion')?.focus()
}
function capituloVista(i,introCompleta=false){
 const actual=primerPendienteLibro();
 if(i===undefined)i=Math.min(11,actual);
 const r=resumenLibro(),c=capitulosLibro[i];if(!c||i>actual)return;
 const q=libro.elecciones[c.id],ruta=rutaLibro[c.id],pendiente=q.bancos.find(k=>!r.conteo[k]);
 const requiereDibujo=faltaEsquina(c),elegida=eleccionLibro(c);
 if(i>=actual||!hayBorradorPendiente()){partida.vista='capitulo';guardarHistoria()}
 const listos=!!c.regreso&&!pendiente;
 const opciones=q.opciones.map(o=>`<button class="opcion" data-eleccion="${o.id}" ${listos?`onpointerenter="if(event.pointerType==='mouse')verOpcion(${i},'${o.id}')" onfocus="if(this.matches(':focus-visible'))verOpcion(${i},'${o.id}')"`:''} onclick="decidir(${i},'${o.id}')">${esc(o.boton)}</button>`).join('');
 const pasos=q.bancos.map((id,j)=>{
  const hecho=r.conteo[id]>0,primero=id===pendiente;
  const reto=trabajoLibro(id);
  return `<button class="${hecho?'hecho':primero?'primario':''}" data-banco="${id}" data-sonido="enlace" onclick="jugarReto('${reto}')">${tarjetaLibro(catalogoReto.get(reto),'juego')}<span>${j+1}. ${primero?irATaller(id):estacionDe(id).sitio} · ${esc(bancoDe(id).nombre)}<small>${esc(hecho?logroDelTaller(c.id,j):ruta[j+2])}</small></span><b>${hecho?'✓':'→'}</b></button>`
 }).join('');
 const rumbo=requiereDibujo?`<p>Abre tu esquina y dibuja o pega un recorte. También puedes dejarla libre al elegir «Preparar estreno».</p><button class="primario" onclick="irObra()">Abrir mi esquina →</button>`:
 pendiente?`<b>${historia==='tren'?'Prepara esta parte del programa':'Recupera esta parte del mural'}</b><div class="tareas">${pasos}</div><small>Completa un reto en cada lugar. Después, tú decides cómo sigue.</small>`:
 `${q.bancos.length?`<div class="misDosPiezas">${q.bancos.map((id,j)=>`<div><b>✓ ${esc(logroDelTaller(c.id,j))}</b>${muestraCreacion(creacionLibro(id))}</div>`).join('')}</div>`:''}<p><strong>${listos?'Pasa el cursor para ver cada idea. Haz clic para elegir.':esc(ruta[1])}</strong></p><div class="linea">${opciones}</div><small>${listos?'':historia==='tren'?'Elige un sonido o una idea para tu programa. ':'Elige un detalle para el mural. '}Ambas opciones sirven. Puedes cambiar de idea.</small>${i===11?'<button class="noche" onclick="irObra()">Ensayar mi obra →</button>':''}`;
 pagina(`<div class="portadaLibro">
 <section class="historiaVisual">${escenaCapitulo(historia,i,partida.decisiones,listos)}<div class="conversacion" id="dialogoLibro"></div><p class="textoEscena">${textoDelCapitulo(i,elegida)}</p></section>
 <section class="papel"><div class="entradaHistoria"></div><span class="etiqueta">Capítulo ${i+1} de 12　·　${esc(perfilLibro.titulo)}</span><h1>${esc(c.titulo)}</h1>
 <div id="rumboLibro"${elegida?' hidden':''}>${q.bancos.length&&!pendiente?'':`<p>${esc(c.apertura)}</p>`}<div class="linea ayudaCapitulo"${q.bancos.length&&!pendiente?' hidden':''}>
 <button onclick="parent.narrarDialogo('Howard',capitulosLibro[${i}].apertura)">▷ Oír a Howard</button>
 <button onclick="parent.pistaHoward('${historia}-${i+1}')">▷ Pista de Howard</button></div>
 ${rumbo}</div>
 <div id="respuestaLibro" aria-live="polite">${elegida?resultadoDecision(i,elegida):''}</div></section></div>
 <nav class="capitulos" id="pasosLibro" aria-label="Capítulos"></nav>`);
 accesosLibro(i,actual);
 dialogoLibro(i,listos&&!elegida?-1:0,elegida,i===0&&introCompleta)
}
function escucharDecision(cap,id){
 pararTren();
 const op=libro.elecciones[cap].opciones.find(o=>o.id===id);
 if(cap==='TR01'){
  const golpes=id==='TR01-A';
  radioOnda({z:golpes?'toc':'fras',ms:golpes?135:420,vol:.7});
  if(golpes)radioOnda({z:'toc',ms:135,vol:.7,demora:.2})
 }
 parent.narrarDialogo(op.voz,op.replica)
}
function escucharPostal(id){
 const s=libro.series.find(x=>x.id===id);
 parent.narrarDialogo(s.voz,s.parlamento)
}
function decidir(i,id){
 const c=capitulosLibro[i],q=libro.elecciones[c.id],op=q.opciones.find(o=>o.id===id),r=resumenLibro();
 if(!op||i>primerPendienteLibro()||!q.bancos.every(k=>r.conteo[k]))return;
 if(faltaEsquina(c))return irObra();
 const cambio=partida.decisiones[c.id]!==id;
 partida.decisiones[c.id]=id;
 document.querySelector('.escenaCapitulo').outerHTML=escenaCapitulo(historia,i,partida.decisiones);
 parent.anotarActividad?.(perfilLibro.titulo,'capítulo',c.id,'Elegiste «'+op.boton+'».');
 if(cambio)partida.version=(partida.version||0)+1;
 guardarHistoria();parent.callar();
 accesosLibro(i);
 for(const b of document.querySelectorAll('[data-eleccion]'))b.classList.toggle('hecho',b.dataset.eleccion===id);
 elem('rumboLibro').hidden=true;
 document.querySelector('.textoEscena').innerHTML=textoDelCapitulo(i,true);
 elem('respuestaLibro').innerHTML=resultadoDecision(i,op);
 dialogoLibro(i,0,op);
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
 <details><summary>Mis postales y piezas</summary>${r.piezas.map(id=>`<p>★ ${esc(bancoDe(id).pieza)}</p>`).join('')}${libro.series.filter(s=>r.series.includes(s.id)).map(s=>`<div class="postalGanada">${tarjetaLibro(catalogoReto.get(s.retos[2]),'serie')}<p><b>${esc(bancoDe(s.juego).nombre)} · ${esc(s.voz)}</b><br>${esc(s.parlamento)}</p><button onclick="escucharPostal('${s.id}')">▷ Escuchar</button></div>`).join('')}</details>
 <div class="listaJuegos">${libro.logros.filter(x=>x.mision===historia&&(filtro==='todos'||r.logros.includes(x.id)===(filtro==='ganados'))).map(x=>`<div class="notaLibro ${r.logros.includes(x.id)?'hecho':''}"><h3>${r.logros.includes(x.id)?'✓ ':''}${esc(x.nombre)}</h3>${esc(x.requisito)}</div>`).join('')}</div></article>`)
}
window.addEventListener('pagehide',pararLibro);
window.addEventListener('blur',pararLibro);
document.addEventListener('visibilitychange',()=>{if(document.hidden)pararLibro()})
