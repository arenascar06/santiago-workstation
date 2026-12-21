function iniciarJugadores(){
 const perfiles=window.perfiles,{activo,invitado,visita}=perfiles;
 const panel=$('jugadores'),contenido=$('elegirJugador'),boton=$('jugador');
 let iniciar=perfiles.elegir;
 const robots=[
  ['Chispa','#ffb345','#f27245','M40 27V14M35 12a5 5 0 1 0 10 0a5 5 0 1 0-10 0'],
  ['Gato','#ab9aff','#7458ca','M14 37L13 12L35 28M66 37L67 12L45 28'],
  ['Hoja','#67dab0','#23a78b','M40 29V20Q22 24 22 10Q39 8 40 20Q42 5 58 7Q57 23 40 20'],
  ['Conejo','#ffa8bd','#e96290','M28 31Q12 8 23 6Q32 4 36 26M51 31Q68 8 57 6Q48 4 44 26'],
  ['Rayo','#ffdf62','#e59629','M31 30L43 17H35L48 5L50 14H56L45 30'],
  ['Órbita','#77d6ff','#2786c2','M29 28Q22 10 40 10Q58 10 51 28M18 24Q15 18 38 16T62 19L55 23']
 ];
 function robot(i){
  const [,color,sombra,antena]=robots[i];
  return `<svg viewBox="0 0 80 80" aria-hidden="true" stroke="#172f40" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
   <circle cx="40" cy="40" r="38" stroke="none" fill="${sombra}"/>
   <path d="${antena}" fill="${color}"/>
   <rect x="5" y="36" width="70" height="19" rx="7" fill="${sombra}"/>
   <rect x="12" y="24" width="56" height="43" rx="15" fill="${color}"/>
   <rect x="18" y="32" width="44" height="28" rx="11" fill="#193948"/>
   <path d="M28 41v5M52 41v5" stroke="#fff7cb" stroke-width="6"/>
   <path d="M35 49q5 6 10 0" stroke="#83f7da" fill="none"/>
   <path d="M23 28h12" stroke="white" opacity=".7"/></svg>`
 }
 function identificar(){
  boton.innerHTML=robot(activo.avatar)+'<span><span class="tipoJugador">'+(invitado?'Sin guardar':'Mi perfil')+'</span><b></b></span>';
  boton.querySelector('b').textContent=activo.nombre;
  boton.title='Cambiar de jugador · '+activo.nombre;
  if(invitado)$('disco').textContent='Sin guardar'
 }
 function aviso(texto=''){$('avisoJugador').textContent=texto}
 function cerrar(){
  panel.close();
  if(iniciar){iniciar=false;introDeSesion()}
 }
 function cambiar(id){
  try{
   if(id!==activo.id&&!reintentarGuardado())return aviso('Hay cambios sin guardar. Revisa el espacio disponible antes de cambiar.');
   perfiles.entrar(id);
   if(id===activo.id)cerrar()
  }catch{aviso('No pudimos abrir el perfil. Revisa los permisos del navegador y vuelve a intentarlo.')}
 }
 function editar(nuevo){
  aviso();
  const inicial=nuevo?1:activo.avatar;
  contenido.innerHTML=`<form id="formJugador" autocomplete="off">
   <h2 id="tituloJugadores">${nuevo?'Crea tu perfil':'Cambia tu perfil'}</h2>
   <label for="apodo">Usa un apodo inventado. Evita tu nombre real.</label>
   <input id="apodo" maxlength="16" required placeholder="Ej. Cometa" autocomplete="off" spellcheck="false">
   <fieldset><legend>Elige tu robot</legend>
    ${robots.map(([nombre],i)=>`<label><input type="radio" name="robot" value="${i}" ${i===inicial?'checked':''}><span>${robot(i)}${nombre}</span></label>`).join('')}
   </fieldset>
   <footer><button type="button" id="cancelarPerfil">Volver</button><button class="principal">${nuevo?'Crear y jugar':'Guardar cambios'}</button></footer>
  </form>`;
  $('apodo').value=nuevo?'':activo.nombre;
  $('apodo').focus();$('cancelarPerfil').onclick=mostrar;
  $('formJugador').onsubmit=e=>{
   e.preventDefault();
   if(!reintentarGuardado())return aviso('Hay cambios sin guardar. Revisa el espacio disponible.');
   try{
    const id=perfiles.guardar($('apodo').value,+e.currentTarget.elements.robot.value,!nuevo);
    identificar();cambiar(id)
   }catch(err){aviso(err.name==='Error'&&err.message||'No pudimos guardar el perfil. Revisa el espacio disponible.')}
  }
 }
 function mostrar(){
  aviso();
  let lista=[];
  try{lista=perfiles.lista()}catch{aviso('Tu navegador no permite guardar perfiles.')}
  contenido.innerHTML=`<header><div><small>EL TALLER DE SANTIAGO</small><h2 id="tituloJugadores">¿Quién juega?</h2></div>
   ${iniciar?'':'<button id="cerrarJugadores">Cerrar</button>'}</header>
   <p>Cada perfil tiene sus propios inventos, fotos y aventuras. Cualquiera que use el equipo puede elegir un perfil.</p>
   <div class="turnos"></div>
   <footer><button class="principal" id="crearJugador">+ Crear perfil</button>
   ${!invitado&&!iniciar?'<button id="editarJugador">Cambiar mi avatar o apodo</button>':''}</footer>
   <p class="advertencia">${invitado?'Si cambias de jugador, perderás lo que hiciste como invitado.':'Como invitado, perderás el avance al cerrar, recargar o cambiar de jugador.'}</p>`;
  for(const perfil of [...lista,visita]){
   const b=document.createElement('button');
   b.dataset.jugador=perfil.id;
   b.innerHTML=robot(perfil.avatar)+'<b></b><span>'+(perfil===visita?'Sin guardar':!iniciar&&perfil.id===activo.id?'✓ En juego':'Jugar →')+'</span>';
   b.querySelector('b').textContent=perfil.nombre;b.onclick=()=>cambiar(perfil.id);
   contenido.querySelector('.turnos').append(b)
  }
  $('crearJugador').onclick=()=>editar(true);
  if($('editarJugador'))$('editarJugador').onclick=()=>editar(false);
  if($('cerrarJugadores'))$('cerrarJugadores').onclick=cerrar;
  if(!panel.open)panel.showModal();
  contenido.querySelector('.turnos button').focus()
 }
 identificar();
 panel.oncancel=e=>{
  if($('formJugador')){e.preventDefault();mostrar()}
  else if(iniciar)e.preventDefault()
 };
 panel.addEventListener('keydown',e=>e.stopPropagation());
 boton.onclick=()=>{cancelarMarcha();callar();mostrar()};
 if(iniciar)mostrar();else introDeSesion()
}
