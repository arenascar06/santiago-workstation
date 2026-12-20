const capitulos=@@HISTORIA@@,locuciones=@@VOZ@@,pistasHoward=@@PISTAS@@;

function dibujarSantiago(x,paso,camina,sentido){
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
 ovalo(82,193,56,7,'#381b1380',null);
 const swing=camina?Math.sin(paso)*.49:.025;
 c.translate(82,camina?-4*Math.abs(Math.cos(paso)):0);c.scale(sentido,1);
 function pierna(lado){
  c.save();c.translate(lado*12,136);c.rotate(lado*swing);
  trazo('M-12 -9L12 -9L10 39L-11 39Z',lado===1?'#324870':'#283454');
  trazo('M-10 36L10 36Q12 42 20 43Q25 45 23 54H-12Z','#bb5034');
  trazo('M-12 49H23V55H-12Z','#ffedc1',tinta,2);c.restore()
 }
 function brazo(lado){
  c.save();c.translate(23*lado,97);c.rotate(-lado*(swing+.18));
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

const estaciones=[['Garaje',185,241,0],['Hangar',503,215,5],['Máquinas',887,203,6],['Aparatos',1164,242,7],['El cielo de bolsillo',757,101,8]];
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
 viaje[tipo]=[...new Set([...marcasExtra(tipo),id])];viaje[tipo]=marcasExtra(tipo);guardarViaje()
}
function avance(k){
 if(/^g\d$/.test(k))return progress(Number(k.slice(1))).filter(Boolean).length;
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
function callar(){
 grabacion.pause();grabacion.currentTime=0
}
function reproducirHoward(mp3){
 callar();
 if(!vozActiva||!mp3)return;
 grabacion.src='data:audio/mpeg;base64,'+mp3;
 grabacion.play().catch(error=>{
  if(error.name!=='AbortError')console.warn('No se pudo reproducir la voz de Howard',error.name)
 })
}
function hablar(texto){
 const indice=capitulos.findIndex(c=>c[1]===texto);
 if(indice!==-1)reproducirHoward(locuciones[indice])
}
function pistaHoward(clave){
 const pista=pistasHoward[clave];
 if(!pista)return '';
 reproducirHoward(pista[1]);
 return pista[0]
}
function dialogo(html){
 $('contenido').innerHTML=html;if(!panel.open)panel.showModal();panel.scrollTop=0
}
function cerrarPanel(){if(panel.open)panel.close()}
function mostrarPlan(n=capitulo()){
 const [titulo,texto,tareas]=capitulos[n];
 const detalle=tareas.map(([k,m,j,t],i)=>`<button class="paso" data-objetivo="${i}" onclick="irObjetivo(${n},${i})">${t}<b>${Math.min(m,avance(k))} / ${m} ${avance(k)>=m?'✓':'→'}</b></button>`).join('');
 dialogo(`<h2>${n<12?'Capítulo '+(n+1)+' · ':''}${titulo}</h2><p>${texto}</p><button onclick="hablar(capitulos[${n}][1])">▶ Escuchar a Howard</button>${detalle}<details><summary>Los doce capítulos</summary>${capitulos.slice(0,12).map(([tit,,tt],i)=>`<button class="paso" onclick="mostrarPlan(${i})">${i+1}. ${tit}<b>${tt.every(([k,m])=>avance(k)>=m)?'✓':'Ver'}</b></button>`).join('')}</details>
 <p>Tu progreso también cuenta en los capítulos siguientes. Juega en el orden que prefieras.</p>`)
}
function irObjetivo(n,i){
 const [k,m,j]=capitulos[n][2][i];
 const acciones={hangar:'#contracts',maquinas:'#journey',garaje:'#expedicion'};
 if(acciones[k]||j===8){
  game.onload=()=>{
   const w=game.contentWindow;
   if(!w.document.body?.children.length)return;
   game.onload=null;
   if(acciones[k])w.document.querySelector(acciones[k])?.click();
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
function refrescarLab(){
 $("santiago").style.bottom="";
 const n=capitulo(),[t,p,objetivos]=capitulos[n];
 $('capitulo').textContent='HOWARD　 /　'+(n<12?'CAPÍTULO '+(n+1)+' DE 12　·　':'')+t.toUpperCase();
 $('parlamento').textContent=p;$('charla').textContent='Voz · '+(vozActiva?'Sí':'No');
 $('seguir').textContent=n<12?'Mi misión →':'Ver logros';
 [...$('estaciones').children].forEach((b,i)=>b.classList.toggle('elegido',i===seleccion));
 dibujarSantiago(x,0,false,x>680?-1:1)
}
function abrirDesdeLab(j){
 cerrarPanel();cancelarMarcha();callar();guardarViaje();lab.hidden=true;mapa=false;openGame(j)
}
function verMapa(activo){
 cancelarMarcha();mapa=activo;cerrarPanel();lab.hidden=activo;taller.hidden=!activo;draw();
 if(activo)$('regreso').focus();else refrescarLab()
}
function cancelarMarcha(){$("santiago").style.bottom="";cancelAnimationFrame(camino);camino=0}
function caminar(hacia,entrar=false){
 cancelarMarcha();seleccion=hacia;refrescarLab();
 const inicio=performance.now(),x0=x,meta=Math.max(270,Math.min(1096,estaciones[hacia][1])),signo=meta<x?-1:1;
 const duracion=matchMedia('(prefers-reduced-motion: reduce)').matches?0:Math.abs(x-meta)*1.35;
 let ultimo=-100;
 function tick(ahora){
  const t=duracion?Math.min(1,(ahora-inicio)/duracion):1;
  if(ahora-ultimo>=32||t===1){
   x=x0+(meta-x0)*t;dibujarSantiago(x,(ahora-inicio)/62,t<1,signo);ultimo=ahora
  }
  if(t<1)camino=requestAnimationFrame(tick);
  else{camino=0;guardarViaje();if(entrar)abrirDesdeLab(estaciones[hacia][3])}
 }
 camino=requestAnimationFrame(tick)
}
function guardarPartida(){
 let ok=guardarViaje(),n=capitulo();
 if(ok){
  const copia={};
  try{
   for(let i=0;i<localStorage.length;i++){
    const k=localStorage.key(i);
    if(k!=='tallerInventosRemake.manual'&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k)&&!k.includes('cielo.copia'))copia[k]=localStorage.getItem(k)
   }
   ok=saveLocal('tallerInventosRemake.manual',{copia,cap:n,x,zona:seleccion})
  }catch{ok=false}
 }
 dialogo(`<h2>${ok?'Partida guardada':'No hay espacio para una copia'}</h2><img class="ilustracion" alt="Despacho original de Howard" src="data:image/png;base64,@@DESPACHO@@"><p>${capitulos[n][0]} · ${logros.size} de 42 retos y ${['garaje','hangar','maquinas'].reduce((v,k)=>v+marcasExtra(k).length,0)} de 48 etapas.</p>
 <p>${ok?'Tus avances, tus diseños guardados y la posición de Santiago se conservan en este navegador. Abre el mismo archivo con el mismo perfil para continuar.':'Conserva esta ventana abierta. Los avances recientes podrían durar solo esta sesión.'}</p><button class="encender" onclick="cerrarPanel()">Seguir jugando</button>`)
}
function recuperacion(){
 const datos=readLocal('tallerInventosRemake.manual',null);
 if(!datos?.copia||!capitulos[datos.cap]){guardarPartida();return}
 dialogo(`<h2>Partida de Santiago</h2><p>El progreso se guarda al jugar. Puedes actualizar tu copia manual o volver al punto que guardaste en «${capitulos[datos.cap][0]}».</p><button class="encender" onclick="guardarPartida()">Guardar ahora</button> <button onclick="pedirRecuperar()">Recuperar copia</button>`)
}
function pedirRecuperar(){
 dialogo('<h2>¿Volver a tu partida guardada?</h2><p>Se reemplazarán los avances y diseños posteriores de esta partida. Puedes cancelar para conservar el progreso actual.</p><button onclick="cerrarPanel()">Cancelar</button> <button onclick="recuperarManual()">Sí, recuperar</button>')
}
function recuperarManual(){
 const datos=readLocal('tallerInventosRemake.manual',null);
 if(!datos?.copia)return;
 const copia=datos.copia,anterior={};
 try{
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(k!=='tallerInventosRemake.manual'&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k))anterior[k]=localStorage.getItem(k)
  }
  const permitidas=k=>k!=='tallerInventosRemake.manual'&&/^(?:tallerInventosRemake\.|TallerRemake\.garaje\.v1$|taller\.remake\.)/.test(k);
  for(let k of Object.keys(anterior))if(!(k in copia))localStorage.removeItem(k);
  for(let [k,v] of Object.entries(copia))if(permitidas(k)&&typeof v==='string')localStorage.setItem(k,v);
  location.reload()
 }catch{
  try{for(let [k,v] of Object.entries(anterior))localStorage.setItem(k,v)}catch{}
  dialogo('<h2>No se pudo recuperar</h2><p>El navegador no permite escribir todos los datos.</p>')
 }
}
function iniciarLab(){
 $('estaciones').innerHTML=estaciones.map(([nombre,x,y],i)=>`<button data-puerta="${i}" style="left:${x}px;top:${y}px;${i===4?'height:96px;':''}" onclick="caminar(${i},true)"><span>${nombre}</span></button>`).join('');
 $('mapa').onclick=()=>verMapa(true);$('regreso').onclick=()=>verMapa(false);
 $('consola').onclick=()=>abrirDesdeLab(9);$('disco').onclick=recuperacion;
 $('plan').onclick=$('seguir').onclick=()=>mostrarPlan();
 $('guia').onclick=()=>{if(!vozActiva)$('charla').click();else hablar(capitulos[capitulo()][1])};
 $('charla').onclick=()=>{vozActiva=!vozActiva;saveSession('voz',vozActiva);callar();refrescarLab();if(vozActiva)hablar(capitulos[capitulo()][1])};
 window.addEventListener('keydown',e=>{
  if(caso>=0||cur!==-1||!$('intro').hidden||panel.open)return;
  if(e.key==='Escape'&&mapa)verMapa(false);
  if(lab.hidden||e.repeat)return;
  if(e.key==='Enter'&&document.activeElement?.tagName==='BUTTON')return;
  let d={ArrowLeft:seleccion===4?1:Math.max(0,seleccion-1),ArrowRight:seleccion===4?2:Math.min(3,seleccion+1),ArrowUp:4,ArrowDown:2,Enter:seleccion}[e.key];
  if(d!=null){e.preventDefault();document.activeElement?.blur();caminar(d,e.key==='Enter')}
 });
 taller.hidden=true;lab.hidden=false;refrescarLab()
}
function volverAlLab(){
 if(!mapa){lab.hidden=false;taller.hidden=true;refrescarLab()}
}
