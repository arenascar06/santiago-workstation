const capitulos=@@HISTORIA@@,locuciones=@@VOZ@@,pistasHoward=@@PISTAS@@;

function dibujarSantiago(x,paso,camina,sentido,flexion=0){
 const canvas=$('santiago'),c=canvas.getContext('2d');
 canvas.style.left=(x-71)+'px';
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,164,204);
 const tinta='#352633',piel='#de8952',azul='#267c94';
 function trazo(d,color,borde=tinta,w=3){
  const p=new Path2D(d);
  if(color){c.fillStyle=color;c.fill(p)}
  if(borde){c.lineWidth=w;c.strokeStyle=borde;c.lineCap='round';c.lineJoin='round';c.stroke(p)}
 }
 function ovalo(x,y,w,h,color,borde=tinta,grosor=3){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill();
  if(borde){c.lineWidth=grosor;c.strokeStyle=borde;c.stroke()}
 }
 if(!flexion)ovalo(82,193,56,7,'#381b1380',null);
 const swing=(camina?Math.sin(paso)*.49:.025)*(1-flexion);
 c.translate(82,camina?-4*Math.abs(Math.cos(paso)):0);c.scale(sentido,1);
 function pierna(lado){
  c.save();c.translate(lado*12,136);c.rotate(lado*swing-flexion*(lado>0?.86:.13));
  if(flexion){
   trazo('M-12 -9L12 -9L11 23L-11 23Z',lado===1?'#324870':'#283454');
   c.translate(0,19);c.rotate(flexion*(lado>0?1.16:.77));c.translate(0,-19)
  }
  trazo(flexion?'M-11 19Q0 12 11 19L10 39L-11 39Z':'M-12 -9L12 -9L10 39L-11 39Z',lado===1?'#324870':'#283454');
  trazo('M-10 36L10 36Q12 42 20 43Q25 45 23 54H-12Z','#bb5034');
  trazo('M-12 49H23V55H-12Z','#ffedc1',tinta,2);c.restore()
 }
 function brazo(lado){
  c.save();c.translate(23*lado,97);c.rotate(-lado*(swing+.18+flexion*.68));
  ovalo(0,43,9,11,piel);trazo('M-10 0Q-2 -10 9 -2L10 35L-10 35Z',azul);trazo('M-10 30H10V37H-10Z','#ffbb42');c.restore()
 }
 pierna(-1);pierna(1);brazo(1);
 trazo('M-24 96Q-13 81 15 89L27 136L-27 136Z','#1b546c');
 trazo('M-23 99Q-34 87-40 102V127Q-39 139-21 133Z','#b9703c');
 trazo('M-12 95L4 110L16 94L13 134L-8 134Z','#f3a934');
 trazo('M-1 106L16 85Q1 80-17 88Z','#ef7240');brazo(-1);
 trazo('M-31 47Q-33 21 5 24Q43 23 40 63Q39 89 11 91Q-22 91-28 74Z','#ffbb77');
 ovalo(-28,65,9,11,piel);
 trazo('M-31 63Q-45 45-33 30L-42 29Q-35 13-19 14L-21 6Q5 9 18 17L32 13Q50 18 44 35L49 40Q45 50 31 47L24 35Q16 46-8 46L-21 66Z','#4c2b25');
 trazo('M-29 28Q-14 15 3 23M22 25Q36 20 37 30',null,'#91502e',4);
 trazo('M-31 48Q-2 34 43 41',null,'#2f4858',8);
 for(const xx of [-1,28]){
  ovalo(xx,39,14,13,'#ffbb4b');ovalo(xx,39,9,8,'#146278');trazo('M'+(xx-5)+' 40l6 -6',null,'#abf8ff',3);
  ovalo(xx+4,63,4,7,tinta,null);ovalo(xx+5,60,1.5,2,'white',null)
 }
 trazo('M9 75Q17 83 25 74',null,'#8b3e2d',2.7);
 trazo('M15 66l4 3h-4',null,'#bb6038',2)
}

const estaciones=[['Garaje',185,241,0],['Hangar',503,215,5],['Máquinas',887,203,6],['Aparatos',1164,242,7],['Ir al telescopio',757,155]];
const lab=$('lab'),panel=$('diario'),grabacion=new Audio();
let mapa=false,camino=0,x=687,seleccion=4,vozActiva=readSession('voz',true)!==false;
const claveViaje='aventura.v1';
let viaje=readSession(claveViaje,{});
if(!viaje||typeof viaje!=='object')viaje={};
if(Number.isFinite(viaje.x))x=Math.max(270,Math.min(1096,viaje.x));
if(Number.isInteger(viaje.zona)&&estaciones[viaje.zona])seleccion=viaje.zona;
function marcasExtra(tipo){
 const valores=viaje[tipo],prefijo={garaje:'ruta-',hangar:'ala-',maquinas:'MAQ-'}[tipo];
 return Array.from({length:tipo==='maquinas'?12:18},(_,i)=>prefijo+String(i+1).padStart(2,'0')).filter(id=>Array.isArray(valores)&&valores.includes(id))
}
function avanceExtra(tipo,id){
 if(({garaje:0,hangar:5,maquinas:6})[tipo]!==cur)return;
 viaje[tipo]=[...new Set([...marcasExtra(tipo),id])];viaje[tipo]=marcasExtra(tipo);guardarViaje();
 if(typeof anotarActividad==='function'&&viaje[tipo].includes(id))anotarActividad(modulosDiario[cur],'etapa',id,'Terminaste la etapa '+Number(id.slice(-2))+'.')
}
function avance(k){
 if(/^g\d$/.test(k)){
  const j=Number(k.slice(1));return progress(j).filter(Boolean).length+ganadasExtra(j)
 }
 if(['garaje','hangar','maquinas'].includes(k))return marcasExtra(k).length;
 const p=readSession('cielo.v1',{}),ids=new Set(Array.isArray(p?.resueltos)?p.resueltos:[]);
 if(k==='estreno')return p?.estreno===true?1:0;
 if(k==='modulos'){
  const unidades=new Map();
  for(const id of ids)if(typeof id==='string'&&/^[MFQPI]\d{2}-\d{2}$/.test(id)){
   const grupo=id.slice(0,3)+Math.floor((Number(id.slice(-2))-1)/5);
   unidades.set(grupo,(unidades.get(grupo)||0)+1)
  }
  return new Set([...unidades.keys()].filter(id=>unidades.get(id)===5).map(id=>id[0])).size
 }
 return [...ids].filter(id=>typeof id==='string'&&id.startsWith(k+'-')&&(+id.slice(-2)<=5)).length
}
function capitulo(){return capitulos.findIndex(([, ,objetivos])=>!objetivos.length||objetivos.some(([k,n])=>avance(k)<n))}
function guardarViaje(){viaje.x=x;viaje.zona=seleccion;return saveSession(claveViaje,viaje)}
let bienvenida='',alFinalizar=null;
function callar(){
 apagarGuia();
 alFinalizar=null;grabacion.pause();grabacion.currentTime=0;reposar()
}
function finDialogo(){
 const continuar=alFinalizar;alFinalizar=null;
 continuar?.()
}
grabacion.addEventListener('ended',()=>{if(grabacion.ended)finDialogo()});
function bienvenidaHoward(){
 rostroGuia();
 const veterano=readSession('bienvenida.v1',false)||logros.size||
  ['aventura.v1','cielo.v1','tren.v1','tinta.v1','aventuraActiva.v1'].some(k=>readSession(k,null)!==null);
 bienvenida=veterano?'bienvenida-regreso':'bienvenida-inicio';
 if(!readSession('bienvenida.v1',false))saveSession('bienvenida.v1',true);
 if(!veterano){recorrerTaller();return}
 $('capitulo').textContent='HOWARD　·　¡QUÉ BUENO VERTE!';
 $('parlamento').textContent=pistaHoward(bienvenida);
}
function reproducirHoward(mp3,actor="",continuar){
 callar();
 identidadVoz=actor;
 if(!vozActiva||!mp3)return false;
 alFinalizar=continuar;
 grabacion.src='data:audio/mpeg;base64,'+mp3;
 grabacion.play().catch(error=>{
  if(error.name==='AbortError')return;
  if(bienvenida&&cur===-1)$('guia').querySelector('small').textContent='▶ Escuchar';
  finDialogo()
 });
 return true
}
function hablar(texto){
 const indice=capitulos.findIndex(c=>c[1]===texto);
 if(indice!==-1)reproducirHoward(locuciones[indice])
}
function pistaHoward(clave){
 const pista=pistasHoward[clave];
 if(!pista)return '';
 reproducirHoward(pista[1],vozDe(clave));
 return pista[0]
}
const vocesGuion=new Map();
for(const [clave,[texto,mp3]] of Object.entries(pistasHoward)){
 const nombre=vozDe(clave)||'Howard';
 vocesGuion.set(nombre+'|'+texto,mp3)
}
function narrarDialogo(nombre,texto,continuar){
 const audio=vocesGuion.get(nombre+'|'+texto);
 return reproducirHoward(audio,nombre==='Howard'?'':nombre,continuar)
}
function dialogo(html){
 // Si Santiago abre un menú al caminar, se cancela la entrada pendiente.
 if(camino){cancelarMarcha();dibujarSantiago(x,0,false,miradaLab)}
 if(pasoGuia>=0){callar();terminarGuia()}
 $('contenido').innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0
}
function cerrarPanel(){if(panel.open)panel.close()}
// La propuesta cambia con el capítulo. El botón destacado siempre abre una tarea pendiente.
const ideasCielo=[
 'Amanda me dejó una carta. Su abuela Carmen quiere ver estrellas desde casa. ¿Podré hacer un cielo con una tarjeta y una lámpara?',
 '¿Y si llevo el taller en un auto? Primero probaré las ruedas y luego cargaré las piezas.',
 'Sin luz no hay estrellas. Voy a encender una lámpara y a probar por dónde pasa la corriente.',
 'Programaré al robot para buscar las cajas. Después dibujaré un camino para la chispa.',
 'Probaré el recorrido con los ratones antes de mover las cajas. La grúa me ayudará con las más pesadas.',
 'Necesito cruzar el valle. Voy a practicar cómo mantener la altura antes de llevar el vidrio.',
 'Probaré cómo cambian los materiales. Después conectaré las luces del proyector.',
 'La lluvia dejó el camino resbaloso. Voy a probar las ruedas antes de salir por el motor.',
 'Ordenaré las tarjetas de Amanda. Si encuentro el patrón, podré enviar las piezas al lugar correcto.',
 'Si el camino se congela, llevaré las cajas por aire y haré el último tramo en auto.',
 'Antes de la feria probaré cada invento. Solo falta llevar al barrio lo que funcione.',
 'Voy a unir mis cinco piezas. Cuando encienda el proyector, el techo de Carmen se llenará de estrellas.'
];
function miRegalo(){
 const partida=readSession('cielo.v1',{}),piezas=avance('modulos'),entregado=avance('estreno');
 // La primera visita empieza como las otras historias, con el video y la carta.
 if(!partida?.abierto&&!piezas)return abrirDesdeLab(8);
 const titulo=entregado?'¡Carmen ya ve las estrellas!':'El regalo para Carmen';
 const historia=entregado?'La luz de tu proyector llegó hasta el techo de Carmen. Gracias a ti, Amanda pudo cumplir su promesa sin que su abuela saliera de casa.':
  piezas===5?'Ya tienes las cinco piezas. Elige el lugar y el ritmo de las luces. Pulsa Estrenar para mostrarle el cielo a Carmen.':
  'Ayuda a Amanda a construir un proyector. Elige una carpa y completa una fila de cinco retos para ganar su pieza.';
 const boton=entregado?'Volver a proyectar mi cielo':piezas===5?'Preparar las luces':'Ir a la plaza';
 const n=capitulo(),hechos=1+piezas+entregado;
 const candado='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 15v2"/></svg>';
 const pasos=Array.from({length:7},(_,i)=>i<hechos?'<i class="listo">✓</i>':i===hechos?'<i class="ahora">'+(i+1)+'</i>':'<i>'+candado+'</i>').join('');
 dialogo(`<h2>${titulo}</h2><p>${historia}</p>
 <button id="recorridoRegalo" onclick="window.entradaCielo='recorrido';abrirDesdeLab(8)">
  <span>Mi recorrido<small>Avance · ${hechos} de 7</small></span>
  <span class="hitosRegalo" aria-hidden="true">${pasos}</span><span aria-hidden="true">→</span>
 </button>
 <button class="paso sugerido" data-objetivo="0" onclick="irObjetivo(11,${piezas===5?1:0})">${insignia('cielo')}<span>${boton}</span><b>${piezas} / 5 piezas →</b></button>
 <div class="guiaPlan"><b>La feria del barrio</b> · ${n===12?'¡Ya llevaste la luz al barrio!':'También puedes ayudar a preparar la feria. Estos encargos se guardan por separado y puedes hacerlos después.'}</div>
 <button class="paso" onclick="mostrarPlan()">${insignia(0)}<span><small>La feria del barrio</small>${n===12?'Ver los encargos':(n+1)+' de 12 · '+capitulos[n][0]}</span><b>${n===12?'✓':'Ir →'}</b></button>`)
}
function volverAMisionFeria(){
 const n=window.encargoFeria?.capitulo;
 home();mostrarPlan(capitulos[n]?.[2].some(([k,m])=>avance(k)<m)?n:capitulo())
}
function mostrarPlan(n=capitulo()){
 const [titulo,texto,tareas]=capitulos[n];
 const lugares={M01:'Prensa de estrellas',P01:'Senderos de chispa',F03:'Grúa',Q01:'Materia',I01:'Observatorio',
  garaje:'Expedición',hangar:'Contratos del Hangar',maquinas:'Campaña de ratones',modulos:'Plaza de los cinco portales',estreno:'Mi invento'};
 const juegos=['Garaje','Pruebas de vuelo','Rutas de reparto','Circuitos','Carreras','Hangar','Circuito de ratones','Aparatos'];
 const cuenta=tareas.map(([k,m])=>Math.min(avance(k),m));
 const ahora=tareas.findIndex(([,m],i)=>cuenta[i]<m);
 const paso=i=>{
  const [k,m,j,t]=tareas[i],hecho=cuenta[i]===m;
  const primeraCarta=k==='M01'&&!readSession('cielo.v1',{})?.abierto;
  const destino=primeraCarta?'Leer la carta de Amanda':lugares[k]||juegos[j];
  return `<button class="paso${ahora===i?' sugerido':''}" data-objetivo="${i}" data-sonido="enlace" onclick="irObjetivo(${n},${i})">${insignia(j===8?'cielo':j)}<span><small>${hecho?'Listo':ahora===i?'Ahora':'Otra tarea'} · ${destino}</small>${t}</span><b>${cuenta[i]} / ${m} ${hecho?'✓':'→'}</b></button>`
 };
 // La voz acompaña la tarea destacada, sin anunciar pasos que ya terminaron.
 const clip=({2:'feria-luz',4:'feria-cajas',10:'feria-ensayo',11:vozProyector()})[n];
 const escuchar=n===11?ahora>=0:ahora===0&&n!==0;
 const idea=n===0&&avance('estreno')?'¡A Carmen le encantaron las estrellas! Voy a hacer más tarjetas para compartirlas con el barrio.':ideasCielo[n];
 const propuesta=n<12?`<p class="ideaSantiago"><b>Santiago</b>　«${idea}»</p>`:'';
 const accion=ahora>=0?paso(ahora):n===12?
  '<button class="paso sugerido" onclick="irObjetivo(11,1)">✦ Volver a encender mi proyector →</button>':
  `<button class="paso sugerido" onclick="mostrarPlan()">✓ Capítulo completo · ${capitulo()===12?'Ver el final':'Ir a mi siguiente tarea'} →</button>`;
 dialogo(`<h2>${n<12?'Feria '+(n+1)+' · '+titulo:'¡Tu taller iluminó la feria!'}</h2>
 ${propuesta}${accion}
 ${escuchar?`<button class="escuchaPlan" onclick="${clip?"pistaHoward('"+clip+"')":'hablar(capitulos['+n+'][1])'}">▶ Escuchar a Howard</button>`:''}
 <p class="guiaPlan">${n===12?texto:'Para regresar, abre <b>El cielo de bolsillo</b> en el laboratorio y elige <b>La feria del barrio</b>.'}</p>
 ${tareas.map((_,i)=>i===ahora?'':paso(i)).join('')}
 <details><summary>Los doce capítulos</summary>${capitulos.slice(0,12).map(([tit,,tt],i)=>`<button class="paso" data-sonido="pista" onclick="mostrarPlan(${i})">${insignia(['cielo',0,7,2,6,5,7,4,'cielo',5,6,'cielo'][i])}<span>${i+1}. ${tit}</span><b>${tt.every(([k,m])=>avance(k)>=m)?'✓':'Ver'}</b></button>`).join('')}</details>`)
}
function irObjetivo(n,i){
 const [k,m,j]=capitulos[n][2][i];
 if(j===8&&/^[MFQPI]\d\d$/.test(k))window.encargoFeria={grupo:k,cantidad:m,capitulo:n};
 const acciones={hangar:'#contracts',maquinas:'#journey',garaje:'#expedicion',g0:'#missions',g5:'#missions'};
 if(acciones[k]||j===8){
  game.onload=()=>{
   const w=game.contentWindow;
   if(!w.document.body?.children.length)return;
   game.onload=null;
   if(j===8&&w.document.getElementById('introCielo')?.open)return;
   if(acciones[k])w.document.querySelector(acciones[k])?.onclick();
   else if(k==='estreno')w.mesa();
   else if(k==='modulos')w.plaza();
   else if(!w.document.getElementById('carta')){
    const ids=Array.from({length:5},(_,z)=>k+'-0'+(z+1));
    const p=readSession('cielo.v1',{});w.jugar(ids.find(id=>!p?.resueltos?.includes(id))||ids[0])
   }
  }
 }
 abrirDesdeLab(j)
}
function marcarEstacion(){
 [...$('estaciones').children].forEach((b,i)=>b.classList.toggle('elegido',i===seleccion));
}
function refrescarLab(){
 if(pasoGuia>=0)callar();
 bienvenida='';rostroGuia();
 $("santiago").style.bottom="";
 const n=capitulo(),[t,p,objetivos]=capitulos[n];
 $('capitulo').textContent='HOWARD　 /　'+(n<12?'CAPÍTULO '+(n+1)+' DE 12　·　':'')+t.toUpperCase();
 $('parlamento').textContent=p;$('charla').textContent='Voz · '+(vozActiva?'Sí':'No');
 $('seguir').textContent=n<12?'Mi misión →':'Ver el final';
 marcarEstacion();describirVentana();
 dibujarSantiago(x,0,false,x>680?-1:1)
}
function abrirDesdeLab(j){
 cerrarPanel();cancelarMarcha();callar();guardarViaje();lab.hidden=true;mapa=false;openGame(j)
}
function verMapa(activo){
 cancelarMarcha();callar();mapa=activo;cerrarPanel();lab.inert=activo;taller.hidden=!activo;draw();
 if(activo)$('regreso').focus();else{refrescarLab();$('mapa').focus()}
}
let destinoLab=null,aireLab=false,entradaLab=false,miradaLab=-1,ultimoLab=0,acumLab=0,dibujoLab=0;
function cancelarMarcha(){
 cancelAnimationFrame(camino);camino=0;
 destinoLab=null;aireLab=false;entradaLab=false;ultimoLab=0;acumLab=0;dibujoLab=0;
 $('santiago').style.bottom=''
}
function caminar(hacia,entrar=false){
 let meta;
 if(enCupula){
  elegirVentana(hacia);
  meta=ventanasCupula[hacia].offsetLeft+ventanasCupula[hacia].offsetWidth/2
 }else{
  seleccion=hacia;entradaLab=entrar;
  marcarEstacion();
  meta=Math.max(270,Math.min(1096,estaciones[hacia][1]))
 }
 miradaLab=Math.sign(meta-x)||miradaLab;
 const duracion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.abs(x-meta)*1.6;
 destinoLab={inicio:performance.now(),partida:x,meta,duracion};
 if(!camino)camino=requestAnimationFrame(pasoLab)
}
function saltoLab(){
 if(mapa||aireLab||lab.hidden||caso>=0||panel.open)return;
 motorSaltos.reiniciar(x,600);motorSaltos.plataforma(0,1366,600);motorSaltos.paso(0,1);
 efecto("salto");aireLab=true;ultimoLab=performance.now();acumLab=0;
 if(!camino)camino=requestAnimationFrame(pasoLab)
}
function pasoLab(t){
 camino=0;
 if(destinoLab){
  const {inicio,partida,meta,duracion}=destinoLab;
  const u=duracion?Math.min(1,Math.max(0,(t-inicio)/duracion)):1;
  x=partida+(meta-partida)*u;
  if(u===1){destinoLab=null;if(!enCupula)guardarViaje()}
 }
 if(aireLab){
  acumLab+=Math.max(0,Math.min(t-ultimoLab,90));ultimoLab=t;
  while(acumLab>=1000/120){motorSaltos.paso(0,0);acumLab-=1000/120}
  aireLab=motorSaltos.suelo()<0
 }
 const alto=aireLab?600-motorSaltos.pos_y():0;
 if(t-dibujoLab>=1000/48||(!destinoLab&&!aireLab)){
  $('santiago').style.bottom=aireLab?(158+alto)+'px':'';
  dibujarSantiago(x,t/64,!!destinoLab,miradaLab,Math.min(1,alto/126));dibujoLab=t
 }
 if(destinoLab||aireLab)camino=requestAnimationFrame(pasoLab);
 else if(entradaLab){entradaLab=false;abrirEstacion(seleccion)}
}
// Guardar al salir conserva el punto de recuperación que creó Santiago con «Guardar».
function guardarYSalir(){
 if(cur!==9||window.actualizaciones?.ocupado)return false;
 guardarViaje();
 if(!reintentarGuardado())return false;
 window.close();
 return true
}
function guardarPartida(){
 const n=capitulo(),clave='tallerInventosRemake.manual';
 let ok=false;
 if(guardarViaje()&&reintentarGuardado()){
  const copia={};
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k!==clave&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k)&&!k.includes('cielo.copia'))copia[k]=localStorage.getItem(k)
   }
   if(copia['tallerInventosRemake.'+claveViaje]&&Object.values(copia).every(v=>typeof v==='string')){
    const anterior=localStorage.getItem(clave);
    ok=saveLocal(clave,{copia,cap:n,x,zona:seleccion});
    if(!ok&&anterior!==null)localStorage.setItem(clave,anterior)
   }
  }catch{ok=false}
 }
 const retos=k=>{const a=readSession(k+'.v1',{})?.[k==='cielo'?'resueltos':'ganados'];return Array.isArray(a)?a.length:0};
 dialogo(`<h2>${ok?'Partida guardada':'No se pudo guardar la partida'}</h2>
 ${ok?`<img class="ilustracion" alt="Despacho original de Howard" src="data:image/png;base64,@@DESPACHO@@"><p>${capitulos[n][0]} · ${totalGanados()} de ${totalRetos} retos y ${['garaje','hangar','maquinas'].reduce((v,k)=>v+marcasExtra(k).length,0)} de 48 etapas.</p>
 <p>El cielo de bolsillo · ${retos('cielo')}/1.000　 El tren de papel · ${retos('tren')}/400　 La ciudad de tinta · ${retos('tinta')}/400</p>
 <p>Tu partida está en este equipo. Para seguir jugando, vuelve a abrir el taller desde el mismo lugar.</p>`:
 '<p>Mantén esta ventana abierta. Revisa si el navegador permite guardar y si queda espacio disponible.</p><button onclick="guardarPartida()">Reintentar</button>'}
 <button class="encender" onclick="cerrarPanel()">Seguir jugando</button>`);
 return ok
}
function recuperacion(){
 const datos=readLocal('tallerInventosRemake.manual',null);
 if(!datos?.copia||!capitulos[datos.cap]){guardarPartida();return}
 dialogo(`<h2>Partida de Santiago</h2><p>Tu progreso se guarda automáticamente. «Guardar ahora» reemplaza tu copia anterior. Con «Recuperar copia» volverás al punto guardado en «${capitulos[datos.cap][0]}».</p><button class="encender" onclick="guardarPartida()">Guardar ahora</button> <button onclick="pedirRecuperar()">Recuperar copia</button>`)
}
function pedirRecuperar(){
 dialogo('<h2>¿Volver a tu partida guardada?</h2><p>Perderás los avances y diseños que hiciste después de guardar esa copia. Tu diario se conservará. Pulsa «Cancelar» para seguir como estás.</p><button onclick="cerrarPanel()">Cancelar</button> <button onclick="recuperarManual()">Sí, recuperar</button>')
}
function recuperarManual(){
 const datos=readLocal('tallerInventosRemake.manual',null);
 if(!datos?.copia)return;
 const copia=datos.copia,anterior={},nuevas=[];
 if(typeof copia!=='object'||Array.isArray(copia)||!copia['tallerInventosRemake.'+claveViaje]||Object.values(copia).some(v=>typeof v!=='string')){
  dialogo('<h2>No se pudo recuperar</h2><p>La copia está incompleta. Tu partida sigue igual.</p>');return
 }
 try{
  // Volver a una misión anterior no debe borrar lo que Santiago escribió después.
  const diario=k=>k==='tallerInventosRemake.sala.diario.v1'||k==='tallerInventosRemake.sala.bitacora.v1';
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(!diario(k)&&k!=='tallerInventosRemake.manual'&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k))anterior[k]=localStorage.getItem(k)
  }
  const permitidas=k=>!diario(k)&&k!=='tallerInventosRemake.manual'&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k);
  for(const k of Object.keys(anterior))if(!Object.hasOwn(copia,k)){
   localStorage.removeItem(k);
   if(localStorage.getItem(k)!==null)throw Error('No se pudo quitar '+k)
  }
  for(const [k,v] of Object.entries(copia))if(permitidas(k)&&anterior[k]!==v){
   if(!Object.hasOwn(anterior,k))nuevas.push(k);
   localStorage.setItem(k,v);
   if(localStorage.getItem(k)!==v)throw Error('No se pudo recuperar '+k)
  }
  pendientesDeGuardado.clear();
  location.reload()
 }catch{
  for(const k of nuevas)try{localStorage.removeItem(k)}catch{}
  for(const [k,v] of Object.entries(anterior))try{if(localStorage.getItem(k)!==v)localStorage.setItem(k,v)}catch{}
  dialogo('<h2>No se pudo recuperar</h2><p>El navegador no permite escribir todos los datos.</p>')
 }
}
function iniciarLab(){
 prepararObservatorio();
 $('estaciones').innerHTML=estaciones.map(([nombre,x,y],i)=>`<button aria-label="${nombre}" data-puerta="${i}" style="left:${x}px;top:${y}px;${i===4?'height:96px;':''}" onclick="caminar(${i},true)"><span>${nombre}</span></button>`).join('');
 $('mapa').onclick=()=>verMapa(true);$('regreso').onclick=()=>verMapa(false);
 $('mapaTren').onclick=()=>abrirLibro('tren','mapa');
 $('mapaTinta').onclick=()=>abrirLibro('tinta','mapa');
 $('mapaLibre').onclick=()=>openGame(10);
 taller.onclick=e=>{if(e.target===taller)verMapa(false)};
 $('consola').onclick=()=>abrirDesdeLab(9);$('disco').onclick=recuperacion;
 $('plan').onclick=elegirMision;$('seguir').onclick=()=>{
  if(enCupula)return bajarAlLaboratorio();
  if(bienvenida){callar();refrescarLab()}
  if(!historiaElegida())elegirMision();
  else if(activa!=='cielo')abrirLibro(activa,vozFinalLibro()?'obra':'inicio');
  else if(avance('modulos')===5&&!avance('estreno'))irObjetivo(11,1);
  else miRegalo()
 };
 $('guia').onclick=()=>{if(!vozActiva)$('charla').click();else narrarEncargo()};
 $('charla').onclick=()=>{vozActiva=!vozActiva;saveSession('voz',vozActiva);callar();$('charla').textContent='Voz · '+(vozActiva?'Sí':'No');if(vozActiva)narrarEncargo();else if(bienvenida==='bienvenida-inicio')iluminarPaso(0)};
 window.addEventListener('keydown',e=>{
  if(caso>=0||cur!==-1||!$('intro').hidden||panel.open)return;
  if(mapa){if(e.key==='Escape')verMapa(false);return}
  if(lab.hidden||e.repeat)return;
  if(e.key==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  if(enCupula){teclasCupula(e);return}
  let d={ArrowLeft:seleccion===4?1:Math.max(0,seleccion-1),ArrowRight:seleccion===4?2:Math.min(3,seleccion+1),ArrowUp:4,ArrowDown:2,Enter:seleccion}[e.key];
  if(d!=null){e.preventDefault();document.activeElement?.blur();caminar(d,e.key==='Enter'||e.key==='ArrowUp')}
 });
 taller.hidden=true;lab.hidden=false;refrescarLab()
}
function volverAlLab(){
 delete window.encargoFeria;
 mapa=false;lab.hidden=false;lab.inert=false;taller.hidden=true;refrescarLab()
}
