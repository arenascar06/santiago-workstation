
const titulosHistoria={tren:'El tren de papel',cielo:'El cielo de bolsillo',tinta:'La ciudad de tinta'};
let activa=readSession('aventuraActiva.v1','cielo'),entradaHistoria='inicio';
if(!Object.hasOwn(titulosHistoria,activa))activa='cielo';
const carasHoward=@@GESTOS@@;
const titulosCap=@@PORTADAS@@;
const quieto=matchMedia('(prefers-reduced-motion: reduce)');
let bocaRaf=0,identidadVoz='',ultimoGesto=0;
function activaLibro(){return activa}
function destinoLibro(){return entradaHistoria}
function estadoVozLibro(){return vozActiva}
function cambiarVozLibro(){
 vozActiva=!vozActiva;saveSession('voz',vozActiva);
 const continuar=alFinalizar;callar();if(!vozActiva)continuar?.('silencio');
 return vozActiva
}
function rostroGuia(nombre='Howard'){
 const b=$('guia');
 b.querySelector('[data-personaje]')?.remove();
 b.querySelector('img').hidden=nombre!=='Howard';
 b.setAttribute('aria-label','Escuchar a '+nombre);
 b.querySelector('small').textContent='▶ '+nombre.toUpperCase();
 if(nombre!=='Howard'){
  const cara=document.createElement('span');
  cara.dataset.personaje=nombre;cara.innerHTML=retratoInvitado(nombre);b.prepend(cara)
 }
}
function actorEnPantalla(){
 if(!identidadVoz)return;
 if(cur<0)return $('guia').querySelector('[data-personaje="'+identidadVoz+'"]');
 return game.contentDocument?.querySelector('[data-personaje="'+identidadVoz+'"]')
}
// El mismo retrato y los mismos fotogramas acompañan las pistas dentro de cada taller.
let guiaEnMesa=null;
game.addEventListener('load',()=>{
 guiaEnMesa=null;
 if(![3,5,6,7].includes(cur))return;
 const doc=game.contentDocument,boton=doc?.querySelector('#howard,#voice');
 if(!boton)return;
 const retrato=doc.createElement('img');
 retrato.src='data:image/png;base64,'+carasHoward[0];retrato.alt='';
 retrato.style.cssText='width:29px;height:29px;border-radius:50%;border:2px solid #efb657;vertical-align:middle;object-fit:cover;pointer-events:none;margin:-4px 5px -4px 0';
 retrato.className='retratoHoward';
 boton.querySelector('svg[data-icono]')?.remove();
 boton.prepend(retrato);guiaEnMesa=retrato
});
function gesto(n){
 if(!identidadVoz&&cur>=0&&guiaEnMesa?.isConnected){
  const img=guiaEnMesa;
  if(img.dataset.gesto!==String(n)){
   img.dataset.gesto=String(n);img.src='data:image/png;base64,'+carasHoward[n];
   img.style.boxShadow=n?'0 0 10px #ffbb42':'none'
  }
 }
 const retrato=actorEnPantalla();
 if(retrato){
  const a=retrato.querySelector('.bocaAbierta'),c=retrato.querySelector('.bocaCerrada');
  if(a&&c){a.style.display=n?'':'none';c.style.display=n?'none':''}
  retrato.classList.toggle('diciendo',!!n);
 }
 if(cur===-1){
  const src='data:image/png;base64,'+carasHoward[n];
  for(const img of lab.querySelectorAll('#guia img,.miniHoward'))if(img.src!==src)img.src=src;
  $('guia').classList.toggle('dice',!!n)
 }
}
function reposar(){
 cancelAnimationFrame(bocaRaf);bocaRaf=0;gesto(0)
}
async function animarHabla(){
 reposar();
 if(quieto.matches)return;
 const origen=grabacion.src;
 let niveles=null;
 function mover(t){
  if(grabacion.paused||origen!==grabacion.src){reposar();return}
  if(t-ultimoGesto>78){
   const i=Math.floor(grabacion.currentTime*12);
   const volumen=niveles?.[i];
   gesto(volumen==null?[0,2,1,3,1,2,0][i%7]:volumen<.011?0:volumen<.055?1:volumen<.119?2:3);
   ultimoGesto=t
  }
  bocaRaf=requestAnimationFrame(mover)
 }
 bocaRaf=requestAnimationFrame(mover);
 try{
  const ctx=new OfflineAudioContext(1,16000,16000);
  const buffer=await ctx.decodeAudioData(Uint8Array.from(atob(origen.split(',')[1]),c=>c.charCodeAt(0)).buffer);
  const pcm=buffer.getChannelData(0),paso=Math.floor(buffer.sampleRate/12);
  niveles=[];
  for(let i=0;i<pcm.length;i+=paso){
   let suma=0;for(let k=i;k<Math.min(i+paso,pcm.length);k++)suma+=pcm[k]**2;
   niveles.push(Math.sqrt(suma/paso))
  }
 }catch{}
}
grabacion.addEventListener('playing',animarHabla);
for(const evento of ['ended','pause','error'])grabacion.addEventListener(evento,()=>{if(grabacion.paused)reposar()});
function vozDe(clave){
 const k=clave.split('-')[0];
 return {amanda:'Amanda',carmen:'Carmen',ali:'Alí',german:'Germán',carlos:'Carlos',veronica:'Verónica',vanessa:'Vanessa',gabriela:'Gabriela'}[k]||''
}
function resumenHistoria(k){
 return avanceHistoria(k,readSession(k+'.v1',{}))
}
function capActual(k){
 return k==='cielo'?Math.min(capitulo()+1,12):Math.min(12,resumenHistoria(k).capitulos+1)
}
function historiaElegida(){
 return Object.hasOwn(titulosHistoria,readSession('aventuraActiva.v1',''))||readSession('cielo.v1',null)!==null
}
function configurarHistoria(k){
 activa=k;saveSession('aventuraActiva.v1',k)
}
function abrirLibro(k,vista='inicio'){
 configurarHistoria(k);entradaHistoria=vista;
 if(k==='cielo'){cerrarPanel();home();refrescarLab();return}
 if(cur!==-1){callar();openGame(11)}else abrirDesdeLab(11)
}
function seleccionarHistoria(k){
 configurarHistoria(k);cerrarPanel();cancelarMarcha();callar();
 if(k==='cielo'){seleccion=4;refrescarLab();miRegalo();return}
 seleccion=k==='tren'?0:2;refrescarLab();abrirLibro(k)
}
function elegirMision(){
 dialogo(`<h2>¿Qué historia quieres jugar?</h2><div class="elegirViaje">${Object.entries(titulosHistoria).map(([k,t],i)=>`<button class="paso" data-historia="${k}" onclick="seleccionarHistoria('${k}')"><span>${['♫','✦','✎'][i]}　${t}<small>${['Al cuento del tren le falta el final. Invéntalo para la radio de Vanessa.','Amanda quiere que su abuela vea las estrellas. Construye un proyector.','La lluvia borró el mural de Gabriela. Dibuja el camino de vuelta de los perros.'][i]}</small></span><b>${k==='cielo'?(avance('estreno')?'Regalo entregado':avance('modulos')+'/5 piezas'):'Cap. '+capActual(k)} →</b></button>`).join('')}</div><p>Puedes cambiar de aventura cuando quieras. Tu trabajo se guarda en cada una.</p>`)
}
function entrarLibre(j){
 // El selector de Juegos conserva la última misión. Aquí pedimos el editor sin encargo.
 if([0,5,6].includes(j))game.onload=()=>{
  const w=game.contentWindow;
  if(!w?.document.querySelector('header'))return;
  game.onload=null;
  if(j===0)w.cambiarMision(0);
  if(j===5)w.selectMission(-1);
  if(j===6)w.choose(-1)
 };
 abrirDesdeLab(j)
}
function abrirEstacion(i){
 if(i===4)return subirAlObservatorio();
 const [zona,,,juego]=estaciones[i],k=i<2?'tren':'tinta',area='RLDA'[i];
 const actual=historiaElegida()&&activa===k;
 const libres=['Arma un auto y pruébalo en la pista.','Arma un avión y haz un vuelo de prueba.','Construye un circuito para los ratones.','Conecta piezas y enciende tu invento.'];
 const tareas=['Crea ritmos con los sonidos del garaje.','Juega con palabras para contar el viaje.','Dibuja caminos y completa figuras.','Combina colores para recuperar el mural.'];
 const tag=actual?'Historia activa':historiaElegida()?'Cambiar de historia':'Jugar una historia';
 const otro=historiaElegida()&&!actual?`<button class="continuarViaje" onclick="seleccionarHistoria('${activa}')">Continuar «${titulosHistoria[activa]}» →</button>`:'';
 dialogo(`<h2>${zona}</h2><p>¿Qué quieres hacer aquí?</p>
 <div class="modoTaller">
 <button data-modo="libre" onclick="entrarLibre(${juego})">${insignia(juego)}<strong>Juego libre</strong><span>${libres[i]}</span><b>Entrar al taller →</b></button>
 <button data-modo="historia" onclick="abrirLibro('${k}','${area}')">${insignia(k)}<strong>${titulosHistoria[k]}</strong><span>${tareas[i]}</span><b>${tag} →</b></button>
 </div>${otro}`);
}
const emblemas=[
 'M3 11l3-7h12l3 7M2 16v-4l2-2h16l2 2v4l-2 2H4ZM5 18v2m14-2v2M6 14h2m8 0h2',
 'M10 8V4q2-5 4 0v4l8 6v2l-8-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 3v-2Z',
 'M5 21h11M7 21l-3-9L13 3l7 3-1 4-5-2-5 5 3 8M19 10v3m-2 3 2-3 3 2M7 13h.1M14 6h.1',
 'M9 17h6v-2a7 7 0 1 0-6 0ZM10 20h4m-3 2h2M12 16v-5L9 8m3 3 3-3'
];
function vozFinalLibro(){
 if(activa==='cielo')return;
 const cap=activa==='tren'?'TR12':'CI12';
 const elegida=readSession(activa+'.v1',{})?.decisiones?.[cap];
 if(elegida!==cap+'-A'&&elegida!==cap+'-B')return;
 return (activa==='tren'?'vanessa':'gabriela')+'-voz-'+elegida.toLowerCase()
}
function vozProyector(){
 return avance('modulos')===5?'cielo-encender':'cielo-piezas'
}
function describirVentana(){
 const n=capActual(activa);
 for(const b of document.querySelectorAll('[data-viaje]')){
  const enUso=historiaElegida()&&b.dataset.viaje===activa;
  b.classList.toggle('actual',enUso);b.setAttribute('aria-pressed',enUso);
  b.querySelector('small').textContent=!enUso?'':activa==='cielo'?(avance('estreno')?'✓':avance('modulos')+'/5'):'Cap. '+n
 }
 $('marcaFeria').innerHTML=Array.from({length:12},(_,i)=>`<i class="${registro.casos.includes(i)?'luzFeria':''}"></i>`).join('');
 $('casos').title='Repara las luces de la feria';
 $('contadorCasos').textContent=registro.casos.length+' de 12 luces';accesoPendiente();
 $('lucesTaller').innerHTML=registro.casos.length?'<svg viewBox="0 0 1366 55"><path d="M0 6Q342 65 683 6Q1024 65 1366 6" stroke="#402437" fill="none" stroke-width="3"/>'+Array.from({length:12},(_,i)=>{
  const u=(i%6+.5)/6,y=6+118*u*(1-u);
  return '<g transform="translate('+((i+.5)*1366/12)+' '+y+')"><rect x="-4" y="-2" width="8" height="8" fill="#57331b"/><circle cy="11" r="7" stroke="#875637" fill="'+(registro.casos.includes(i)?'#fff2a4" style="filter:drop-shadow(0 0 6px #ffc746)':'#444454')+'"/></g>'
 }).join('')+'</svg>':'';
 lab.dataset.historia=activa;
 for(let i=0;i<4;i++){
  const b=$('estaciones').children[i],enUso=(i<2?'tren':'tinta')===activa;
  b.classList.toggle('tarea',enUso);
  const nombre=estaciones[i][0]+(enUso?' · '+['Ritmo','Palabras','Dibujo','Color'][i]:'');
  b.firstChild.innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${emblemas[i]}"/></svg>${nombre}`
 }
 if(!historiaElegida()){
  $('capitulo').textContent='HOWARD　·　TU TALLER';
  $('parlamento').textContent='Elige una historia en Misiones o entra en un taller para jugar libremente. Toca mi retrato para conocer los botones.';
  return
 }
 if(activa==='cielo'){
  if(avance('estreno')){
   $('capitulo').textContent='EL CIELO DE BOLSILLO　·　REGALO ENTREGADO';
   $('parlamento').textContent=capitulos[12][1]
  }else if(readSession('cielo.v1',{})?.abierto){
   $('capitulo').textContent='EL REGALO PARA CARMEN　·　'+avance('modulos')+' DE 5 PIEZAS';
   $('parlamento').textContent=pistasHoward[vozProyector()][0]+(avance('modulos')===5?'':' Toca Mi misión y termina una fila de cinco retos en cada sala.')
  }else{
   $('capitulo').textContent='EL CIELO DE BOLSILLO　·　UNA CARTA PARA TI';
   $('parlamento').textContent=capitulos[0][1]
  }
  $('seguir').textContent=avance('estreno')?'Ver mi regalo →':avance('modulos')===5?'Mi invento →':'Mi misión →';
  return
 }
 const final=vozFinalLibro();
 if(final){
  $('capitulo').textContent=vozDe(final).toUpperCase()+'　·　'+titulosHistoria[activa].toUpperCase();
  $('parlamento').textContent=pistasHoward[final][0];
  rostroGuia(vozDe(final));
  $('seguir').textContent='Mi obra →';
  return
 }
 $('capitulo').textContent='HOWARD　/　CAPÍTULO '+n+' DE 12　·　'+titulosCap[activa][n-1].toUpperCase();
 $('parlamento').textContent=pistasHoward[activa+'-'+n][0];
 $('seguir').textContent='Mi misión →'
}
function narrarEncargo(){
 if(enCupula)return anunciarHistoria();
 if(bienvenida==='bienvenida-inicio'||(!bienvenida&&!historiaElegida()))return recorrerTaller();
 if(bienvenida)return pistaHoward(bienvenida);
 if(activa!=='cielo')return pistaHoward(vozFinalLibro()||activa+'-'+capActual(activa));
 if(readSession('cielo.v1',{})?.abierto&&!avance('estreno'))return pistaHoward(vozProyector());
 hablar($('parlamento').textContent)
}
function encenderFeria(){
 const luces=registro.casos.length;
 lab.classList.toggle('feriaActiva',luces>0);
 $('feria').innerHTML=Array.from({length:luces},(_,i)=>`<span style="--x:${9+(71*i%82)}%;--y:${19+(17*i%36)}%;--d:${i%4*.45}s">✦</span>`).join('')+
 (luces>=3?'<div class="cometa">✧</div>':'')+(luces>=6?'<div class="dirigible">✉</div>':'')+
 (luces===12?'<div class="granFinal">✺　✧　✺</div>':'');
 $('feria').hidden=false;
 clearTimeout(encenderFeria.fin);encenderFeria.fin=setTimeout(()=>{$('feria').hidden=true},7600)
}
function verFeria(){salirCaso();encenderFeria()}
