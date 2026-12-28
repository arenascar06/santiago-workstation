const elem=id=>document.getElementById(id);
function esc(t){return String(t??'').replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll("'",'&#39;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const story=parent.activeBook(),prefix=story==='tren'?'TR':'CI',bookKey=story+'.v1';
const bookProfile=book.misiones.find(m=>m.id===story);
const chaptersBook=book.capitulos[story];
const benchesBook=book.juegos.filter(g=>bookProfile.estaciones.some(z=>g.id.startsWith(z.id)));
const challengeCatalog=new Map(benchesBook.flatMap(g=>g.escenarios.map(e=>[e.id,e])));
const gameSave=parent.readSession(bookKey,{})||{};
for(const k of ['borradores','creaciones','decisiones','ayudas','obra']){
 if(!gameSave[k]||typeof gameSave[k]!=='object'||Array.isArray(gameSave[k]))gameSave[k]={}
}
gameSave.ganados=[...new Set(Array.isArray(gameSave.ganados)?gameSave.ganados.filter(id=>challengeCatalog.has(id)):[])];
let currentBook=null,exampleBook=false,historyEdition=[],victory=false,delivery=0;
const summaryBook=()=>parent.storyProgress(story,gameSave);
const benchFor=id=>benchesBook.find(g=>g.id===id.slice(0,3));
const goToWorkshop=id=>('RL'.includes(id[0])?'Ir al ':'Ir a ')+stationFor(id).sitio;
const stationFor=id=>bookProfile.estaciones.find(s=>s.id===id[0]);
function saveStory(){
 const ok=parent.saveSession(bookKey,gameSave);
 elem('temporal').hidden=ok;
 elem('saldo').textContent='★ '+summaryBook().puntos+' puntos';
 return ok
}
function stopBook(){
 stopMusic();
 stopTrain();if(typeof stopRadio==='function')stopRadio();
 parent.muteVoice()
}
function pageData(html){
 stopBook();delivery++;
 elem('vista').innerHTML=html;
 explainJourney();
 elem('saldo').textContent='★ '+summaryBook().puntos+' puntos';
 window.scrollTo(0,0)
}
function backToWorkshop(){stopBook();saveStory();parent.home()}
function toggleVoice(){
 elem('vozLibro').textContent=parent.changeVoiceBook()?'Voz · Sí':'Voz · No'
}
function openArtwork(){
 gameSave.vista='obra';saveStory();
 if(story==='tren')workshopRadio();else workshopMural()
}
function startStory(){
 document.body.className=story;elem('nombreLibro').textContent=bookProfile.titulo;
 elem('vozLibro').textContent=parent.bookVoiceState()?'Voz · Sí':'Voz · No';
 const a=parent.destinationBook();
 if(!gameSave.presentacionVista||gameSave.prologoVisto!==2&&a==='inicio'&&gameSave.vista!=='reto')return presentBook(complete=>resumeStory(a,complete));
 resumeStory(a)
}
function resumeStory(a,introComplete=false){
 if(a==='obra')return openArtwork();
 if(a==='mapa')return bookMap();
 if(a==='logros')return achievementsView();
 if(bookProfile.estaciones.some(s=>a===s.id))return bookMap(a);
 if(a==='continuar'||a==='inicio'){
  if(gameSave.vista==='reto'&&challengeCatalog.has(gameSave.ultimo))return playChallenge(gameSave.ultimo);
  if(gameSave.vista==='obra'&&a==='continuar')return openArtwork()
 }
 chapterView(undefined,introComplete)
}
function confettiBook(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const p=document.createElement('div');p.className='lluvia';p.ariaHidden='true';
 p.innerHTML=Array.from({length:44},(_,i)=>`<i style="left:${i*37%99}%;animation-delay:${(i*7%17)*.035}s;background:${['#f65c65','#ffcb45','#64d9c2','#9497ff'][i%4]}"></i>`).join('');
 document.body.append(p);setTimeout(()=>p.remove(),2350)
}
const namesVoice={'Germán':'german','Carlos':'carlos','Vanessa':'vanessa','Verónica':'veronica','Alí':'ali','Gabriela':'gabriela'};
function dialoguesBook(i){
 const c=chaptersBook[i];
 return c.planos.slice(0,-2).filter(([person])=>namesVoice[person])
}
function dialogueBook(i,n,op,alreadyHeard=false){
 const returnTrip=n===-1;
 const actor=op?[op.voz,op.replica]:returnTrip?chaptersBook[i].regreso:dialoguesBook(i)[n];
 if(!actor)return;
 const [name,text]=actor,cap=chaptersBook[i].id,openTrain=!op&&cap==='TR01'&&n===0;
 const cue=returnTrip?'return.'+cap:'scene.'+cap+'.'+chaptersBook[i].planos.indexOf(actor);
 const playAudio=op?`listenDecision('${cap}','${op.id}')`:`parent.playDialogue('${cue}')`;
 elem('dialogoLibro').innerHTML=`<div class="invitado" data-personaje="${name}">${parent.portraitGuest(name)}</div><div><b>${name}${name==='Vanessa'?' · Mamá de Santiago':name==='Alí'?' · Papá de Santiago':''}</b>
 <p>${esc(text)}</p><div class="linea"><button onclick="${playAudio}">▷ Escuchar</button>
 ${n>0?`<button onclick="dialogueBook(${i},${n-1})">←</button>`:''}
 ${!op&&!returnTrip&&n+1<dialoguesBook(i).length?`<button onclick="dialogueBook(${i},${n+1})">${openTrain?'Oír a Germán':'Siguiente voz'} →</button>`:returnTrip?'<small>¡Ahora te toca elegir!</small>':'<small>Fin de la escena</small>'}</div></div>`;
 if(alreadyHeard)return;
 if(op)return listenDecision(cap,op.id);
 const portrait=elem('dialogoLibro').firstElementChild;
 parent.playDialogue(cue,openTrain?motif=>{
  if(!motif&&portrait?.isConnected&&portrait.getClientRects().length&&!document.hidden)dialogueBook(i,1)
 }:undefined)
}
function cardBook(e,type){
 return e.id.startsWith('A02')&&typeof tiThumbnail==='function'?tiThumbnail(e,{}):thumbnailBook(e,type)
}
function nextGame(id){
 const g=benchFor(id);
 if(gameSave.ultimo?.startsWith(id)&&!gameSave.ganados.includes(gameSave.ultimo))return gameSave.ultimo;
 return (g.escenarios.find(e=>!gameSave.ganados.includes(e.id))||g.escenarios[0]).id
}
// The map allows practice on any challenge. Each chapter opens the one that matches its scene.
const ordersBook={
 R01:1,R02:2,R03:9,R04:5,R05:6,R06:5,R07:3,R08:5,R09:3,R10:12,
 L01:2,L02:2,L03:1,L04:1,L05:19,L06:5,L07:4,L08:2,L09:1,L10:1,
 D01:1,D02:3,D03:17,D04:3,D05:3,D06:20,D07:1,D08:2,D09:6,D10:2,
 A01:3,A02:1,A03:1,A04:2,A05:3,A06:6,A07:1,A08:1,A09:1,A10:1
};
function challengeChapter(id){return id+'-'+String(ordersBook[id]).padStart(2,'0')}
// Restore the player's actual work, including older saves with a different challenge already solved.
function creationBook(id){
 const localChallenge=challengeChapter(id);
 return gameSave.creaciones[localChallenge]?localChallenge:gameSave.ganados.find(k=>k.startsWith(id+'-')&&gameSave.creaciones[k])
}
function workBook(id){
 return creationBook(id)||gameSave.ganados.find(k=>k.startsWith(id+'-'))||challengeChapter(id)
}
function missingCorner(c){
 return c.id==='CI12'&&typeof muralReady==='function'&&!muralReady()
}
function choiceBook(c){
 return !missingCorner(c)&&book.elecciones[c.id].opciones.find(o=>o.id===gameSave.decisiones[c.id])
}
// Practicing on the map completes tasks. Santiago's choice unlocks the next chapter.
function firstPendingBook(){
 const i=chaptersBook.findIndex(c=>!choiceBook(c));
 return i<0?chaptersBook.length:i
}
function hasDraftPending(){
 return gameSave.vista==='reto'&&gameSave.borradores[gameSave.ultimo]&&!gameSave.ganados.includes(gameSave.ultimo)
}
function storyTimeline(){
 stopBook();
 const r=summaryBook(),current=firstPendingBook();
 const stepList=chaptersBook.map((c,i)=>{
  const title=c.titulo;
  if(i>current)return {titulo:title,estado:'bloqueado',detalle:'Termina el capítulo '+i+' para abrirlo.'};
  const chosenItem=choiceBook(c),route=routeBook[c.id];
  const tasks=book.elecciones[c.id].bancos.map((id,j)=>{
   const isDone=r.conteo[id]>0,localChallenge=workBook(id);
   const text=isDone?challengeCatalog.get(localChallenge).nombre:route[j+2];
   return {titulo:stationFor(id).sitio+' · '+text,hecha:isDone,abrir:()=>playChallenge(localChallenge,isDone)}
  });
  const missingCount=tasks.filter(t=>!t.hecha).length;
  let detail=route[1];
  if(chosenItem)detail='Elegiste «'+chosenItem.boton+'». '+chosenItem.efecto;
  else if(missingCorner(c))detail='Dibuja en tu esquina del mural o déjala libre para otro vecino.';
  else if(missingCount)detail+=missingCount===1?' Te falta un trabajo para poder elegir.':' Haz los dos trabajos para poder elegir.';
  const openPanel=()=>chapterView(i);
  if(i===11&&chosenItem){
   tasks.push({titulo:'Mi elección final',hecha:true,abrir:openPanel});
   return {titulo:title,detalle:detail,estado:'hecho',tareas:tasks,accion:'Ver mi obra',abrir:openArtwork}
  }
  if(c.id==='CI12')tasks.push({titulo:'Mi esquina del mural',hecha:!missingCorner(c),abrir:openArtwork});
  return {titulo:title,detalle:detail,estado:chosenItem?'hecho':'actual',tareas:tasks,abrir:openPanel}
 });
 showTour({titulo:bookProfile.titulo,tema:story,pasos:stepList,intro:()=>presentBook(),
  ilustrar:i=>sceneChapter(story,i,gameSave.decisiones)})
}
function accessBook(i,current=firstPendingBook()){
 elem('pasosLibro').innerHTML='Capítulos '+chaptersBook.map((c,j)=>{
  const state=j<current?'Listo':j===current?'En curso':'Bloqueado';
  const name=(j+1)+' · '+c.titulo+' · '+state;
  return `<button title="${esc(name)}" aria-label="${esc(name)}" class="${j<current?'hecho':''}" ${i===j?'aria-current="step"':''} onclick="chapterView(${j})" ${j>current?'disabled':''}>${j+1}</button>`
 }).join('')
}
function achievementOfWorkshop(cap,j){
 const bench=book.elecciones[cap].bancos[j],k=creationBook(bench);
 return k===challengeChapter(bench)?routeBook[cap][4+j]:'Completaste '+(challengeCatalog.get(k)?.nombre||benchFor(bench).nombre)+'.'
}
function sampleCreation(k){
 const e=challengeCatalog.get(k),a=gameSave.creaciones[k];
 if(!e||!a)return '';
 if(k.startsWith('R')){
  const rhythm=radioPattern(e,a),notes=rhythm.notas.flatMap(n=>[n.z,...Array(n.pulsos-1).fill('=')]);
  return `<div class="trAudio muestraSonido" data-tira="${esc(JSON.stringify(notes))}" data-tiempo="${360/rhythm.partes}">
  <button onclick="parent.muteVoice();this.parentNode.dataset.indice=0;trHear(this,false)">▶ Oír mi ritmo</button><output></output>
  <div aria-hidden="true">${notes.map(z=>'<i class="trNota'+(z==='o'||!z?' pausa':'')+'"></i>').join('')}</div></div>`
 }
 if(k.startsWith('L'))return '<q class="muestraFrase">'+esc(radioText(e,a)[0])+'</q>';
 return '<div class="muestraDibujo" inert>'+ (k.startsWith('A02')?tiThumbnail(e,a):thumbnailBook(e,'mesa',a))+'</div>'
}
// Santiago explains his idea. Each workshop contributes to the same chapter.
const routeBook={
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
function textOfChapter(i,chosenItem){
 const c=chaptersBook[i];
 if(!chosenItem){
  const readyItems=c.regreso&&book.elecciones[c.id].bancos.every(id=>summaryBook().conteo[id]);
  return '<b>Santiago</b>　'+esc(routeBook[c.id][readyItems?1:0])
 }
 return '<b>Cuaderno de Santiago</b>　'+esc(c.cierre)
}
function resultDecision(i,op){
 return `<div class="resultadoDecision">
 <p><b>✓ Elegiste «${esc(op.boton)}».</b> ${esc(op.efecto)}</p>
 <div class="linea"><button class="primario" id="avanzarHistoria" onclick="${i===11?'openArtwork()':'chapterView('+(i+1)+')'}">${i===11?(story==='tren'?'Ver mi obra en la radio':'Ver mi obra en el mural'):'Continuar al capítulo '+(i+2)} →</button>
 <button onclick="changeChoice(${i})">Cambiar elección</button></div></div>`
}
function seeOption(i,id){
 const cap=chaptersBook[i].id;
 if(!elem('rumboLibro').hidden)document.querySelector('.escenaCapitulo').outerHTML=sceneChapter(story,i,{...gameSave.decisiones,[cap]:id},true)
}
function changeChoice(i){
 parent.muteVoice();
 document.querySelector('.textoEscena').innerHTML=textOfChapter(i,false);
 document.querySelector('.escenaCapitulo').outerHTML=sceneChapter(story,i,{...gameSave.decisiones,[chaptersBook[i].id]:null},true);
 elem('respuestaLibro').innerHTML='';
 elem('rumboLibro').hidden=false;
 dialogueBook(i,chaptersBook[i].regreso?-1:0);
 elem('rumboLibro').querySelector('.opcion')?.focus()
}
function chapterView(i,introComplete=false){
 const current=firstPendingBook();
 if(i===undefined)i=Math.min(11,current);
 const r=summaryBook(),c=chaptersBook[i];if(!c||i>current)return;
 const q=book.elecciones[c.id],route=routeBook[c.id],pending=q.bancos.find(k=>!r.conteo[k]);
 const requiresDrawing=missingCorner(c),chosenItem=choiceBook(c);
 if(i>=current||!hasDraftPending()){gameSave.vista='capitulo';saveStory()}
 const readyItems=!!c.regreso&&!pending;
 const options=q.opciones.map(o=>`<button class="opcion" data-eleccion="${o.id}" ${readyItems?`onpointerenter="if(event.pointerType==='mouse')seeOption(${i},'${o.id}')" onfocus="if(this.matches(':focus-visible'))seeOption(${i},'${o.id}')"`:''} onclick="decide(${i},'${o.id}')">${esc(o.boton)}</button>`).join('');
 const stepList=q.bancos.map((id,j)=>{
  const done=r.conteo[id]>0,first=id===pending;
  const localChallenge=workBook(id);
  return `<button class="${done?'hecho':first?'primario':''}" data-banco="${id}" data-sonido="enlace" onclick="playChallenge('${localChallenge}')">${cardBook(challengeCatalog.get(localChallenge),'juego')}<span>${j+1}. ${first?goToWorkshop(id):stationFor(id).sitio} · ${esc(benchFor(id).nombre)}<small>${esc(done?achievementOfWorkshop(c.id,j):route[j+2])}</small></span><b>${done?'✓':'→'}</b></button>`
 }).join('');
 const heading=requiresDrawing?`<p>Abre tu esquina y dibuja o pega un recorte. También puedes dejarla libre al elegir «Preparar estreno».</p><button class="primario" onclick="openArtwork()">Abrir mi esquina →</button>`:
 pending?`<b>${story==='tren'?'Prepara esta parte del programa':'Recupera esta parte del mural'}</b><div class="tareas">${stepList}</div><small>Completa un reto en cada lugar. Después, tú decides cómo sigue.</small>`:
 `${q.bancos.length?`<div class="misDosPiezas">${q.bancos.map((id,j)=>`<div><b>✓ ${esc(achievementOfWorkshop(c.id,j))}</b>${sampleCreation(creationBook(id))}</div>`).join('')}</div>`:''}<p><strong>${readyItems?'Elige una idea para ver cómo queda.':esc(route[1])}</strong></p><div class="linea">${options}</div><small>${readyItems?'':story==='tren'?'Elige un sonido o una idea para tu programa. ':'Elige un detalle para el mural. '}Ambas opciones sirven. Puedes cambiar de idea.</small>${i===11?'<button class="noche" onclick="openArtwork()">Ensayar mi obra →</button>':''}`;
 pageData(`<div class="portadaLibro">
 <section class="historiaVisual">${sceneChapter(story,i,gameSave.decisiones,readyItems)}<div class="conversacion" id="dialogoLibro"></div><p class="textoEscena">${textOfChapter(i,chosenItem)}</p></section>
 <section class="papel"><div class="entradaHistoria"></div><span class="etiqueta">Capítulo ${i+1} de 12　·　${esc(bookProfile.titulo)}</span><h1>${esc(c.titulo)}</h1>
 <div id="rumboLibro"${chosenItem?' hidden':''}>${q.bancos.length&&!pending?'':`<p>${esc(c.apertura)}</p>`}<div class="linea ayudaCapitulo"${q.bancos.length&&!pending?' hidden':''}>
 <button onclick="parent.playDialogue('intro.${c.id}')">▷ Oír a Howard</button>
 <button onclick="parent.howardHint('${story}-${i+1}')">▷ Pista de Howard</button></div>
 ${heading}</div>
 <div id="respuestaLibro" aria-live="polite">${chosenItem?resultDecision(i,chosenItem):''}</div></section></div>
 <nav class="capitulos" id="pasosLibro" aria-label="Capítulos"></nav>`);
 accessBook(i,current);
 dialogueBook(i,readyItems&&!chosenItem?-1:0,chosenItem,i===0&&introComplete)
}
function listenDecision(cap,id){
 stopTrain();
 if(cap==='TR01'){
  const hits=id==='TR01-A';
  radioWave({z:hits?'toc':'fras',ms:hits?135:420,vol:.7});
  if(hits)radioWave({z:'toc',ms:135,vol:.7,demora:.2})
 }
 parent.playDialogue('choice.'+id)
}
function listenPostcard(id){
 parent.playDialogue('series.'+id)
}
function decide(i,id){
 const c=chaptersBook[i],q=book.elecciones[c.id],op=q.opciones.find(o=>o.id===id),r=summaryBook();
 if(!op||i>firstPendingBook()||!q.bancos.every(k=>r.conteo[k]))return;
 if(missingCorner(c))return openArtwork();
 const localChange=gameSave.decisiones[c.id]!==id;
 gameSave.decisiones[c.id]=id;
 document.querySelector('.escenaCapitulo').outerHTML=sceneChapter(story,i,gameSave.decisiones);
 parent.logActivity?.(bookProfile.titulo,'capítulo',c.id,'Elegiste «'+op.boton+'».');
 if(localChange)gameSave.version=(gameSave.version||0)+1;
 saveStory();parent.muteVoice();
 accessBook(i);
 for(const b of document.querySelectorAll('[data-eleccion]'))b.classList.toggle('hecho',b.dataset.eleccion===id);
 elem('rumboLibro').hidden=true;
 document.querySelector('.textoEscena').innerHTML=textOfChapter(i,true);
 elem('respuestaLibro').innerHTML=resultDecision(i,op);
 dialogueBook(i,0,op);
 elem('respuestaLibro').scrollIntoView({block:'nearest'});
 if(localChange)confettiBook()
}
let filterBook='';
function bookMap(area=''){
 filterBook=area;
 const r=summaryBook();
 pageData(`<article class="papel mapaLibro"><div class="entradaHistoria"></div><h2>Elige un juego</h2>
 <p>Gana una postal al completar una fila de cinco retos. Los primeros cinco aciertos diferentes de un juego te dan una pieza.</p>
 <div class="linea"><button class="${area?'':'primario'}" onclick="bookMap()">Todos</button>${bookProfile.estaciones.map(e=>`<button class="${e.id===area?'primario':''}" onclick="bookMap('${e.id}')">${e.sitio} · ${e.disciplina}</button>`).join('')}</div>
 <div class="listaJuegos">${benchesBook.filter(g=>!area||g.id[0]===area).map(g=>`<button data-juego="${g.id}" data-sonido="enlace" onclick="listChallenges('${g.id}')">${cardBook(g.escenarios[0],'juego')}<small>${stationFor(g.id).disciplina} · ${g.id}</small><strong>${esc(g.nombre)}</strong><div class="cuentaJuego"><progress max="20" value="${r.conteo[g.id]}"></progress> ${r.conteo[g.id]} de 20</div></button>`).join('')}</div></article>`)
}
function listChallenges(id){
 const g=benchFor(id),area=filterBook===id[0]?filterBook:'';
 const rows=book.series.filter(s=>s.juego===id).map(s=>{
  const pendingItems=s.retos.filter(k=>!gameSave.ganados.includes(k));
  const series=`<button class="serieLibro ${pendingItems.length?'':'hecho'}" data-serie="${s.id}" data-sonido="pista" onclick="playChallenge('${pendingItems[0]||s.retos[0]}')">${cardBook(challengeCatalog.get(s.retos[2]),'serie')}<strong>${esc(s.fase)} →</strong><small>${5-pendingItems.length} de 5</small></button>`;
  return `<div class="ronda">${series}${s.retos.map(k=>{
   const e=challengeCatalog.get(k),done=gameSave.ganados.includes(k);
   return `<button data-reto="${k}" data-sonido="pieza" class="${done?'hecho':''}" onclick="playChallenge('${k}')">${cardBook(e)}<span><small>${k} ${done?'✓':gameSave.borradores[k]?'· en curso':''}</small>${esc(e.nombre)}</span></button>`
  }).join('')}</div>`
 }).join('');
 pageData(`<article class="papel listaLibro"><div class="renglon"><button onclick="bookMap('${area}')">← Juegos</button><h2>${esc(g.nombre)}</h2><button class="primario" data-sonido="pieza" onclick="playChallenge('${nextGame(id)}')">Continuar →</button></div><p>${esc(g.encargo)}</p>${rows}</article>`)
}
function achievementsView(filter='todos'){
 const r=summaryBook();
 pageData(`<article class="papel"><h2>Mi colección · ${r.puntos} puntos</h2><p>${r.retos}/400 retos　·　${r.series.length}/80 postales　·　${r.piezas.length}/20 piezas　·　${r.logros.length}/30 insignias</p>
 <div class="linea">${['todos','ganados','pendientes'].map(f=>`<button class="${filter===f?'primario':''}" onclick="achievementsView('${f}')">${f}</button>`).join('')}</div>
 <details><summary>Mis postales y piezas</summary>${r.piezas.map(id=>`<p>★ ${esc(benchFor(id).pieza)}</p>`).join('')}${book.series.filter(s=>r.series.includes(s.id)).map(s=>`<div class="postalGanada">${cardBook(challengeCatalog.get(s.retos[2]),'serie')}<p><b>${esc(benchFor(s.juego).nombre)} · ${esc(s.voz)}</b><br>${esc(s.parlamento)}</p><button onclick="listenPostcard('${s.id}')">▷ Escuchar</button></div>`).join('')}</details>
 <div class="listaJuegos">${book.logros.filter(x=>x.mision===story&&(filter==='todos'||r.logros.includes(x.id)===(filter==='ganados'))).map(x=>`<div class="notaLibro ${r.logros.includes(x.id)?'hecho':''}"><h3>${r.logros.includes(x.id)?'✓ ':''}${esc(x.nombre)}</h3>${esc(x.requisito)}</div>`).join('')}</div></article>`)
}
window.addEventListener('keydown',ev=>{
 if(ev.key!=='Escape'||ev.repeat||ev.defaultPrevented||document.querySelector('dialog[open]'))return;
 if(!elem('mesaHistoria')||ev.target?.matches?.('input,textarea,select,[contenteditable]'))return;
 ev.preventDefault();
 if(exampleBook){toggleExample();elem('muestraReto').focus()}
 else chapterView()
});
window.addEventListener('pagehide',stopBook);
window.addEventListener('blur',stopBook);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBook()})
