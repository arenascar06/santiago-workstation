// Query GitHub only when the player presses the control room button.
window.actualizaciones=(()=>{
 const version=document.querySelector('meta[name="taller-version"]').content;
 const repo='arenascar06/santiago-workstation';
 const pageData='https://github.com/'+repo+'/releases/';
 const session=location.protocol==='file:'&&location.hash.match(/^#taller=([1-9]\d{0,4})\.([a-f0-9]{64})$/);
 const local=session&&Number(session[1])<=65535?'http://127.0.0.1:'+session[1]+'/'+session[2]+'/':'';
 const portable=!local&&window.tallerPortatil;
 const pattern=/^(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})$/;
 const larger=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);return (x[0]-y[0]||x[1]-y[1]||x[2]-y[2])>0};
 let offer=null,occupied=false,search=0,startPoint,startupFailure;
 const bridgeFailure='No recibimos la respuesta de Windows. Cierra el taller y vuelve a abrirlo desde su acceso directo para revisar la versión. (WIN-BRIDGE)';
 async function askFor(url,options,elapsedTime){
  const control=new AbortController(),clock=setTimeout(()=>control.abort(),elapsedTime);
  try{
   const r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:control.signal,...options});
   if(!r.ok)throw Object.assign(Error('HTTP '+r.status),{
    status:r.status,limited:r.status===429||r.status===403&&r.headers?.get('x-ratelimit-remaining')==='0'
   });
   return await r.json()
  }finally{clearTimeout(clock)}
 }
 async function findItem(){
  if(occupied)throw Error('Hay una actualización en curso.');
  const turn=++search;
  offer=null;
  let result=null;
  try{
   for(let i=1;i<=10;i++){
    const batches=await askFor('https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+i,{},15000);
    if(!Array.isArray(batches))throw Error('Catálogo inválido');
    for(const r of batches){
     if(r?.draft!==false||r.prerelease!==false||typeof r.tag_name!=='string'||r.tag_name[0]!=='v')continue;
     const v=r.tag_name.slice(1);
     if(!pattern.test(v)||!larger(v,result?.version||version))continue;
     const name='Taller-Santiago-v'+v+'.html';
     const files=Array.isArray(r.assets)?r.assets.filter(a=>a?.name===name):[];
     const a=files[0];
     const compatible=files.length===1&&a.state==='uploaded'&&a.browser_download_url===pageData+'download/v'+v+'/'+name&&
      Number.isSafeInteger(a.size)&&a.size>=1024&&a.size<=200*1024*1024&&/^sha256:[a-f0-9]{64}$/.test(a.digest);
     const notes=String(r.body||'').split(/\r?\n/).map(s=>s.trim()).find(s=>s&&!s.startsWith('#')&&!s.startsWith('|'))||'';
     result={version:v,disponible:true,compatible,bytes:compatible?a.size:0,sha256:compatible?a.digest.slice(7):'',notas:notes.replace(/[*_`]/g,'').slice(0,240)}
    }
    if(batches.length<100)break;
    if(i===10)throw Error('Catálogo incompleto')
   }
  }catch(e){
   if(e.limited)throw Error('GitHub no permite más consultas por ahora. Prueba más tarde.');
   if(e.status>=500)throw Error('GitHub no está disponible en este momento. Puedes seguir jugando e intentarlo más tarde.');
   // Only use the browser's offline hint after a failed request. It can be wrong.
   if(!e.status&&window.navigator?.onLine===false)throw Error('No hay conexión a internet. Puedes seguir jugando. Cuando tengas conexión, vuelve a buscar actualizaciones.');
   throw Error('No pudimos consultar GitHub. Revisa la conexión o pide a un adulto que revise los permisos. Puedes seguir jugando.')
  }
  if(turn!==search)throw Error('Ya hay una búsqueda más reciente.');
  offer=result&&Object.freeze(result);
  return offer||{disponible:false}
 }
 function verify(v){
  if(!offer||v!==offer.version||!larger(v,version)||!pattern.test(v))throw Error('Busca novedades otra vez.')
 }
 function manual(v){
  verify(v);
  if(!offer.compatible)throw Error('Esta versión no tiene una descarga compatible con tu taller. Puedes seguir jugando.');
  return 'Taller-Santiago-v'+v+'.html'
 }
 async function downloadPortable(v,progress){
  verify(v);
  if(!portable||occupied||window.backup?.ocupado||!offer.compatible)throw Error('No hay un paquete portátil disponible.');
  occupied=true;
  try{
   if(!await ready())throw Error('Primero revisa tu partida. La actualización se detuvo.');
   const offerCurrent=offer;
   await portable.descargar(offerCurrent,progress,async()=>{
    if(!saveJourney()||!retrySaved())throw Error('Primero guarda tu partida. No se reemplazó el juego.');
    return window.backup.preparar(version,v)
   });
   location.reload()
  }catch(e){occupied=false;throw e}
 }
 // Never display text supplied by the local service. Older launchers only return {ok:false}.
 function installFailure(code){
  switch(code){
   case 'metadata':return 'No pudimos consultar los datos de la versión. Revisa la conexión e intenta de nuevo. (WIN-METADATA)';
   case 'index':return 'No pudimos obtener la lista de archivos firmada. Pide a un adulto que revise el acceso a GitHub. (WIN-INDEX)';
   case 'download':return 'No se pudo descargar el juego. Pide a un adulto que revise si se permiten las descargas de GitHub. (WIN-DOWNLOAD)';
   case 'timeout':return 'La actualización tardó demasiado. Intenta de nuevo con una conexión estable. (WIN-TIMEOUT)';
   case 'validation':return 'No pudimos verificar la actualización. Sigue jugando con la versión actual y avisa a un adulto. (WIN-VALIDATION)';
   case 'storage':return 'No se pudo guardar la actualización. Pide a un adulto que revise el espacio y los permisos de la carpeta del juego. (WIN-STORAGE)';
   case 'replace':return 'No se pudo reemplazar el archivo del juego. Cierra todas las ventanas del taller y vuelve a abrirlo. (WIN-REPLACE)';
   case 'startup':return 'No se confirmó el inicio del juego. Cierra el taller y vuelve a abrirlo desde su acceso directo. (WIN-STARTUP)';
   case undefined:return 'Esta versión del programa que abre el juego no indicó la causa. Pide a un adulto que revise la instalación. (WIN-LEGACY)';
   default:return 'No se completó la actualización. Anota el código y pide ayuda a un adulto. (WIN-UNKNOWN)'
  }
 }
 async function install(v){
  verify(v);
  if(occupied||window.backup?.ocupado||!local||!offer.compatible)throw Error('No se pudo iniciar la actualización. Puedes seguir jugando e intentarlo más tarde.');
  if(!saveJourney()||!retrySaved())throw Error('Primero guarda tu partida. No se reemplazó el juego.');
  occupied=true;
  try{
   if(!await ready())throw Error(startupFailure||'No se verificó la partida al abrir el juego. Cierra el taller y vuelve a abrirlo.');
   const id=await window.backup.preparar(version,v);
   const r=await askFor(local+'instalar/'+v,{method:'POST'},360000).catch(()=>null);
   if(r?.ok===false){
    await window.backup.cerrar(id);
    throw Error(installFailure(r.code))
   }
   // An interrupted response can follow a successful file swap. Keep the backup until next startup.
   if(r?.ok!==true)throw Object.assign(Error(bridgeFailure),{restartRequired:true});
   location.reload()
  }catch(e){occupied=false;throw e}
 }
 async function confirmStart(){
  if(portable){
   try{
    const id=await window.backup.comprobar(version);
    const updated=await portable.confirmar(version,id);
    await window.backup.cerrar(id);
    if(updated&&cur<0)dialogue('<h2>¡Juego actualizado!</h2><p>Ya tienes la versión '+version+'. Tu partida sigue aquí.</p><button class="encender" onclick="closePanel()">Volver al laboratorio</button>');
    return true
   }catch{
    portable.fallar();
    return false
   }
  }
  if(!local)return false;
  try{
   if(!retrySaved()||!canSave)throw Error();
   const id=await window.backup.comprobar(version);
   // A cold first read of the bundled game can take over 16 seconds on Windows.
   // Leave the launcher time to verify it before the two-minute rollback window.
   const r=await askFor(local+'listo/'+version,{method:'POST'},45000).catch(()=>null);
   if(r?.ok!==true){
    startupFailure=r?.ok===false?installFailure(r.code):bridgeFailure;
    throw Error(startupFailure)
   }
   await window.backup.cerrar(id);
   if(r.actualizado===true&&cur<0)dialogue('<h2>¡Juego actualizado!</h2><p>Ya estás jugando la versión '+version+'. Tu partida sigue aquí.</p><button class="encender" onclick="closePanel()">Volver al laboratorio</button>')
   return true
  }catch{
   if(cur<0)dialogue('<h2>Revisa tu partida</h2><p>'+(startupFailure||'No pudimos confirmar el inicio. Si acabas de actualizar, cierra el taller y vuelve a abrirlo. Puedes revisar tu copia en la Sala de control.')+'</p><button class="encender" onclick="closePanel()">Volver al laboratorio</button>');
   return false
  }
 }
 function ready(){return startPoint??=confirmStart()}
 return Object.freeze({version,instalado:!!local,portatil:!!portable,buscar:findItem,manual,instalar:install,descargarPortatil:downloadPortable,listo:ready,get ocupado(){return occupied||!!window.backup?.ocupado}})
})();
