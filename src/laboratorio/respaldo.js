// El juego sigue usando localStorage. Esta base privada solo guarda puntos de
// recuperación de la misma instalación, nunca ficheros elegidos por el usuario.
window.respaldo=(()=>{
 const localStorage=window.perfiles?.almacen??globalThis.localStorage;
 const base='TallerSantiago.respaldo.v1',marca='TallerSantiago.actualizacionPendiente.v1';
 // Una actualización en modo invitado solo necesita el testigo de reinicio.
 // No se escriben partidas, diarios, fotos ni puntos de recuperación.
 if(window.perfiles?.invitado){
  const testigo=marca+'.visita.'+location.pathname;
  return Object.freeze({
   async preparar(){const id=crypto.randomUUID();sessionStorage.setItem(testigo,id);return id},
   async comprobar(){return sessionStorage.getItem(testigo)},
   async cerrar(){sessionStorage.removeItem(testigo)},
   async estado(){return {disponible:false}}
  })
 }
 const prefijo='tallerInventosRemake.';
 const claves=[
  ...['aventura.v1','aventuraActiva.v1','logros.v1','misiones.v1','misiones-garaje.v1','misiones-hangar.v1',
   'cielo.v1','cielo.intro.v1','tren.v1','tinta.v1','central.v1','expedicion.v1','album.v1','efectos.v1','voz','bienvenida.v1',
   'sala.patentes.v1',
   'invento.garaje.v1','invento.hangar.v1','invento.aparatos.v1','invento.maquinas.v1'].map(k=>prefijo+k),
  'TallerRemake.garaje.v1','taller.remake.aviacion.v1','taller.remake.maquinas.v1','taller.remake.maquinas.santiago.v1',
  'taller.remake.circuitos.v1','taller.remake.circuitos.v1.sonido','taller.remake.planos.v1',
  ...[0,1,2,3].map(i=>'taller.remake.planos.v1.'+i)
 ];
 // La copia manual y la copia de migración de Cielo tienen sus propios ciclos de vida.
 const personales=['diario','privado','bitacora','notas','borradorFicha','borradorNota'].map(k=>prefijo+'sala.'+k+'.v1');
 const privadas=[...personales,prefijo+'manual',prefijo+'cielo.copia',prefijo+'sala.diarioActivo.v1'];
 const apartado=/^TallerRemake\.garaje\.v1\.respaldo\.\d+$/;
 const fallo='No pudimos verificar la copia de seguridad. Mantén abierto el juego y revisa el espacio disponible.';
 const cambio='La partida cambió durante la actualización. Revisa la copia en la Sala de control.';
 let recuperando=false;

 // Abrir al pedir una copia evita inicializar la base en el arranque portátil.
 // Cada transacción se espera hasta oncomplete, no basta el éxito del put.
 async function registro(nuevo){
  const db=await new Promise((aceptar,rechazar)=>{
   const req=indexedDB.open(base,1);
   let bloqueado=false;
   req.onupgradeneeded=()=>req.result.createObjectStore('copias');
   req.onerror=req.onblocked=()=>{bloqueado=true;rechazar(Error(fallo))};
   req.onsuccess=()=>bloqueado?req.result.close():aceptar(req.result)
  });
  try{
   return await new Promise((aceptar,rechazar)=>{
    const tx=db.transaction('copias',nuevo===undefined?'readonly':'readwrite',{durability:'strict'});
    const store=tx.objectStore('copias');
    const id=window.perfiles?.sufijo?[location.pathname,window.perfiles.activo.id]:location.pathname;
    const solicitud=nuevo===null?store.delete(id):nuevo?store.put(nuevo,id):store.get(id);
    tx.onabort=()=>rechazar(Error(fallo));
    tx.oncomplete=()=>aceptar(solicitud.result)
   })
  }finally{db.close()}
 }
 function clavesPropias(){
  const propias=[...claves,...privadas];
  // Los borradores antiguos que Garaje aparta al detectar un error pueden
  // contener datos sin formato. Solo se cotejan, nunca se restauran sobre el auto.
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(apartado.test(k))propias.push(k)
  }
  return propias
 }
 function leer(lista=claves){
  const datos={};
  for(const k of lista){
   const valor=localStorage.getItem(k);
   if(valor!==null)datos[k]=valor
  }
  return datos
 }
 function validar(datos){
  for(const [k,v] of Object.entries(datos)){
   if(apartado.test(k)&&typeof v==='string')continue;
   if(!(claves.includes(k)||privadas.includes(k))||typeof v!=='string')throw Error(fallo);
   const dato=JSON.parse(v);
   if(dato===null)throw Error(fallo);
   if(k===prefijo+'logros.v1'&&(!Array.isArray(dato)||dato.length!==17||dato.some(x=>typeof x!=='boolean')))throw Error(fallo);
   if(k===prefijo+'aventura.v1'&&(typeof dato!=='object'||Array.isArray(dato)))throw Error(fallo)
  }
 }
 // Las misiones adicionales tienen su propio almacén. Solo se conserva un
 // inventario de la revisión, los identificadores y sus marcas de finalización.
 async function catalogo(anterior){
  const {revision,misiones}=await window.misionesExtra.estado();
  if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(misiones)||
     (revision===0)!==(misiones.length===0))throw Error(fallo);
  const marcas=new Map();
  for(const {id,completada} of misiones){
   if(typeof id!=='string'||!id||marcas.has(id)||typeof completada!=='boolean')throw Error(fallo);
   marcas.set(id,completada)
  }
  if(anterior){
   if(revision<anterior.revision)throw Error(cambio);
   for(const [id,hecha] of anterior.marcas)if(!marcas.has(id)||(hecha&&!marcas.get(id)))throw Error(cambio)
  }
  return {revision,marcas:[...marcas]}
 }
 async function sello(copia){
  const bytes=new TextEncoder().encode(JSON.stringify([copia.fecha,copia.origen,copia.destino,copia.datos,copia.extras]));
  const suma=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(suma),v=>v.toString(16).padStart(2,'0')).join('')
 }
 async function crear(datos,origen,destino,extras){
  const copia={fecha:new Date().toISOString(),origen,destino,datos,extras};
  copia.sello=await sello(copia);
  return copia
 }
 async function abrir(){
  const r=await registro();
  if(r===undefined)return null;
  if(!r?.punto||r.punto.sello!==await sello(r.punto))throw Error(fallo);
  validar(r.punto.datos);
  return r
 }
 async function escribir(r){
  await registro(r);
  const guardado=await registro();
  if(JSON.stringify(guardado)!==JSON.stringify(r))throw Error(fallo)
 }
 function marcar(id){
  if(id===null)localStorage.removeItem(marca);
  else localStorage.setItem(marca,id);
  if(localStorage.getItem(marca)!==id)throw Error(fallo)
 }
 function comprobarEscritura(){
  const prueba=base+'.prueba',id=crypto.randomUUID();
  try{
   localStorage.setItem(prueba,id);
   if(localStorage.getItem(prueba)!==id)throw Error(fallo)
  }finally{localStorage.removeItem(prueba)}
 }
 async function preparar(origen,destino){
  try{
   if(recuperando||localStorage.getItem(marca)!==null)throw Error(fallo);
   const datos=leer();
   validar(datos);
   if(!datos[prefijo+'aventura.v1'])throw Error(fallo);
   const anterior=await abrir();
   if(anterior?.pendiente)throw Error(fallo);
   const extras=await catalogo(anterior?.punto.extras);
   const punto=await crear(datos,origen,destino,extras);
   // Doble marcador. Borrar solo una de las bases no equivale a un primer arranque.
   await escribir({punto,previo:anterior?.punto,pendiente:true});
   try{
    marcar(punto.sello);
    if(JSON.stringify(datos)!==JSON.stringify(leer()))throw Error(cambio)
   }catch(e){
    await escribir({punto,previo:anterior?.punto,pendiente:false});
    marcar(null);
    throw e
   }
   return punto.sello
  }catch{throw Error(fallo)}
 }
 async function comprobar(version){
  comprobarEscritura();
  const r=await abrir(),id=localStorage.getItem(marca);
  // El lanzador de 1.6 y las instalaciones iniciales no crean marcador.
  if(!r?.pendiente&&id===null){
   if(r)await catalogo(r.punto.extras);
   return null
  }
  if(!r?.pendiente||id!==r.punto.sello||![r.punto.origen,r.punto.destino].includes(version))throw Error(cambio);
  await catalogo(r.punto.extras);
  // Las copias anteriores a 1.9 también cotejaban los textos del diario,
  // la copia manual y los archivos apartados. No se vuelven a copiar.
  const datos=leer(clavesPropias());
  // Se pueden añadir claves en la nueva versión. Se exige conservar intacta
  // cada clave de la partida anterior hasta reconocer explícitamente una migración.
  for(const [k,v] of Object.entries(r.punto.datos))if(datos[k]!==v)throw Error(cambio);
  return id
 }
 async function cerrar(id){
  if(!id)return;
  const r=await abrir();
  if(!r?.pendiente||r.punto.sello!==id||localStorage.getItem(marca)!==id)throw Error(fallo);
  await escribir({...r,pendiente:false});
  marcar(null)
 }
 async function estado(){
  try{
   const r=await abrir();
   return {disponible:!!r,fecha:r?.punto.fecha??null}
  }catch{throw Error(fallo)}
 }
 function aplicar(datos){
  // Liberar primero el espacio de las claves que disminuyen de tamaño.
  const cambios=claves.map(k=>[k,localStorage.getItem(k),datos[k]??null]).filter(([,a,b])=>a!==b);
  const incremento=([k,a,b])=>(b===null?0:k.length+b.length)-(a===null?0:k.length+a.length);
  for(const [k,,v] of cambios.sort((a,b)=>incremento(a)-incremento(b))){
   if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
   if(localStorage.getItem(k)!==v)throw Error(fallo)
  }
 }
 async function recuperar(){
  if(recuperando||window.actualizaciones?.ocupado)throw Error('Espera a que termine la actualización.');
  recuperando=true;
  try{
   const r=await abrir();
   if(!r)throw Error(fallo);
   if(!reintentarGuardado())throw Error(fallo);
   const antes=leer(),objetivo={...r.punto.datos};
   const extras=await catalogo(r.punto.extras);
   const respaldo=await crear(antes,window.actualizaciones.version,null,extras);
   // Guardar ambas partidas antes de modificar la primera clave de localStorage.
   await escribir({...r,previo:respaldo});
   if(JSON.stringify(antes)!==JSON.stringify(leer()))throw Error(cambio);
   try{
    aplicar(objetivo);
    await escribir({punto:respaldo,previo:r.punto,pendiente:false});
    marcar(null)
   }catch(e){
    aplicar(antes);
    await escribir(r);
    throw e
   }
   location.reload()
  }catch{throw Error('No se pudo recuperar la partida. Revisa el espacio disponible y vuelve a intentarlo.')}
  finally{recuperando=false}
 }
 function recuperarManual(copia){
  if(!reintentarGuardado())throw Error(fallo);
  const anterior=leer();
  const datos=Object.fromEntries(Object.entries(copia).filter(([k])=>claves.includes(k)));
  validar(datos);
  try{aplicar(datos)}catch(e){aplicar(anterior);throw e}
 }
 // Una pestaña abierta conserva la partida en memoria y podría volver a
 // escribirla al salir. Solo borrar si somos la única ventana del taller.
 const bloqueo='TallerSantiago.partida'+(window.perfiles?.sufijo||'');
 let soltar,registroVentana;
 function registrarVentana(){
  if(!window.navigator?.locks)return;
  const abierta=new Promise(resolve=>{soltar=resolve});
  registroVentana=navigator.locks.request(bloqueo,{mode:'shared'},()=>abierta)
 }
 registrarVentana();
 async function borrar(){
  if(window.actualizaciones?.ocupado||recuperando)throw Error('Espera a que termine la actualización.');
  recuperando=true;
  async function limpiar(){
   try{
    const propias=clavesPropias();
    await registro(null);
    if(await registro()!==undefined)throw Error(fallo);
    await window.misionesExtra.borrarLogros();
    marcar(null);
    for(const k of propias){
     localStorage.removeItem(k);
     if(localStorage.getItem(k)!==null)throw Error(fallo)
    }
    pendientesDeGuardado.clear();
    sessionStorage.removeItem(claveIntro);
    window.perfiles?.olvidar();
    location.reload()
   }catch{throw Error('El borrado quedó incompleto. Revisa el acceso al almacenamiento y vuelve a borrar la partida.')}
  }
  try{
   if(!window.navigator?.locks)return await limpiar();
   soltar();
   await registroVentana;
   await navigator.locks.request(bloqueo,{ifAvailable:true},lock=>{
    if(!lock)throw Error('Cierra las otras ventanas del taller y vuelve a intentarlo. No se borró nada.');
    return limpiar()
   })
  }catch(e){recuperando=false;registrarVentana();throw e}
 }
 return Object.freeze({preparar,comprobar,cerrar,estado,recuperar,leerManual:()=>leer(),recuperarManual,borrar,get ocupado(){return recuperando}})
})();
