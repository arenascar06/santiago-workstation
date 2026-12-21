// La clave y las páginas descifradas solo viven dentro de este diálogo.
// Se guarda un único documento cifrado con una entrada por fecha.
function diarioPrivado(){
 if(parent.perfiles.invitado||parent.diarioActivo?.()===false)return;
 const dialogo=$('dialog'),panel=$('content'),fecha=$('fechaDiario').value;
 const almacen=parent.perfiles.almacen,nombre='tallerInventosRemake.sala.privado.v1';
 let previo;
 try{
  if(!crypto.subtle)throw Error();
  previo=almacen.getItem(nombre)
 }catch{return modal('<h3>Diario privado no disponible</h3><p>Revisa los permisos del navegador.</p>')}
 const nuevo=previo===null;
 panel.innerHTML=`<h2>Mi diario privado</h2>
  <p>Solo estas páginas se cifran. El diario común y las notas de experimentos siguen visibles.</p>
  <p>${nuevo?'Crea una frase de al menos 10 caracteres. Si la olvidas, no podrás recuperar estas páginas.':'Escribe tu frase para leer las páginas privadas de este perfil.'}</p>
  <form id="llaveDiario" class="stack" autocomplete="off">
   <label>Frase secreta<input id="frase" type="password" minlength="10" maxlength="128" required autocomplete="new-password"></label>
   ${nuevo?'<label>Repite la frase<input id="repite" type="password" required maxlength="128" autocomplete="new-password"></label>':''}
   <button class="teal" id="desbloquear">${nuevo?'Crear diario privado':'Abrir diario privado'}</button>
  </form>
  <p id="avisoPrivado" role="alert"></p>
  <button id="cerrarPrivado">Cerrar</button>`;
 const formulario=$('llaveDiario'),aviso=$('avisoPrivado');
 const vigente=()=>dialogo.open&&aviso.isConnected;
 const cerrar=()=>{panel.replaceChildren();dialogo.close()};
 dialogo.oncancel=e=>{e.preventDefault();cerrar()};
 dialogo.addEventListener('close',()=>{dialogo.oncancel=null;if(aviso.isConnected)panel.replaceChildren()},{once:true});
 $('cerrarPrivado').onclick=cerrar;
 dialogo.showModal();$('frase').focus();
 const codificador=new TextEncoder();
 const azar=n=>crypto.getRandomValues(new Uint8Array(n));
 const codificar=bytes=>btoa(Array.from(bytes,c=>String.fromCharCode(c)).join(''));
 const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
 const asociado=codificador.encode(nombre+'.'+parent.perfiles.activo.id);
 formulario.onsubmit=async e=>{
  e.preventDefault();
  if(nuevo&&$('frase').value!==$('repite').value){aviso.textContent='Las dos frases deben coincidir.';return}
  const boton=$('desbloquear');
  boton.disabled=true;aviso.textContent='Abriendo…';
  try{
   const datos=nuevo?null:JSON.parse(previo);
   const salt=nuevo?azar(16):bytes(datos.sal);
   const secreto=await crypto.subtle.importKey('raw',codificador.encode($('frase').value),'PBKDF2',false,['deriveKey']);
   formulario.reset();
   const clave=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},
    secreto,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const algoritmo=iv=>({name:'AES-GCM',iv,additionalData:asociado});
   const paginas=nuevo?{}:JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(algoritmo(bytes(datos.iv)),clave,bytes(datos.texto))));
   if(!vigente())return;
   aviso.textContent='';
   const fechas=[...new Set([fecha,...Object.keys(paginas)])].sort().reverse();
   formulario.innerHTML=`<label>Fecha de mi página<select id="fechaPrivada"></select></label>
    <label>En privado<textarea id="paginaPrivada" maxlength="1200" rows="6" spellcheck="false" autocomplete="off"></textarea></label>
    <button class="teal" id="guardarPrivado">Guardar y cerrar con llave</button>`;
   const texto=$('paginaPrivada'),selector=$('fechaPrivada');
   for(const dia of fechas)selector.add(new Option(dia,dia,false,dia===fecha));
   let dia=fecha;
   texto.value=paginas[dia]||'';texto.focus();
   const recoger=()=>{if(texto.value)paginas[dia]=texto.value;else delete paginas[dia]};
   selector.onchange=()=>{recoger();dia=selector.value;texto.value=paginas[dia]||''};
   $('cerrarPrivado').textContent='Cerrar sin guardar';
   formulario.onsubmit=async evento=>{
    evento.preventDefault();
    recoger();
    const guardar=$('guardarPrivado');
    guardar.disabled=texto.disabled=selector.disabled=true;
    try{
     const iv=azar(12);
     const cifrado=await crypto.subtle.encrypt(algoritmo(iv),clave,codificador.encode(JSON.stringify(paginas)));
     if(!vigente()||!parent.diarioActivo())return;
     if(almacen.getItem(nombre)!==previo){aviso.textContent='El diario cambió en otra ventana. Vuelve a abrirlo.';return}
     const valor=JSON.stringify({sal:codificar(salt),iv:codificar(iv),texto:codificar(new Uint8Array(cifrado))});
     almacen.setItem(nombre,valor);
     if(almacen.getItem(nombre)!==valor)throw Error();
     cerrar();$('live').textContent='Diario privado guardado y cerrado con llave.'
    }catch{aviso.textContent='No se pudo guardar. Revisa el espacio e inténtalo otra vez.'}
    finally{guardar.disabled=texto.disabled=selector.disabled=false}
   }
  }catch{
   aviso.textContent='No se pudo abrir el diario. Revisa la frase secreta.';
   boton.disabled=false
  }
 }
}
