// Las consultas a GitHub solo empiezan con el botón de la Sala de control.
window.actualizaciones=(()=>{
 const version=document.querySelector('meta[name="taller-version"]').content;
 const repo='arenascar06/santiago-workstation';
 const pagina='https://github.com/'+repo+'/releases/';
 const sesion=location.protocol==='file:'&&location.hash.match(/^#taller=([1-9]\d{0,4})\.([a-f0-9]{64})$/);
 const local=sesion&&Number(sesion[1])<=65535?'http://127.0.0.1:'+sesion[1]+'/'+sesion[2]+'/':'';
 const portatil=!local&&window.tallerPortatil;
 const patron=/^(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})$/;
 const mayor=(a,b)=>{const x=a.split('.').map(Number),y=b.split('.').map(Number);return (x[0]-y[0]||x[1]-y[1]||x[2]-y[2])>0};
 let oferta=null,ocupado=false,busqueda=0,inicio;
 async function pedir(url,opciones,tiempo){
  const control=new AbortController(),reloj=setTimeout(()=>control.abort(),tiempo);
  try{
   const r=await fetch(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:control.signal,...opciones});
   if(!r.ok)throw Error('HTTP '+r.status);
   return await r.json()
  }finally{clearTimeout(reloj)}
 }
 async function buscar(){
  if(ocupado)throw Error('Hay una actualización en curso.');
  const turno=++busqueda;
  oferta=null;
  let resultado=null;
  try{
   for(let i=1;i<=10;i++){
    const lotes=await pedir('https://api.github.com/repos/'+repo+'/releases?per_page=100&page='+i,{},15000);
    if(!Array.isArray(lotes))throw Error('Catálogo inválido');
    for(const r of lotes){
     if(r?.draft!==false||r.prerelease!==false||typeof r.tag_name!=='string'||r.tag_name[0]!=='v')continue;
     const v=r.tag_name.slice(1);
     if(!patron.test(v)||!mayor(v,resultado?.version||version))continue;
     const nombre='Taller-Santiago-v'+v+'.html';
     const archivos=Array.isArray(r.assets)?r.assets.filter(a=>a?.name===nombre):[];
     const a=archivos[0];
     const compatible=archivos.length===1&&a.state==='uploaded'&&a.browser_download_url===pagina+'download/v'+v+'/'+nombre&&
      Number.isSafeInteger(a.size)&&a.size>=1024&&a.size<=200*1024*1024&&/^sha256:[a-f0-9]{64}$/.test(a.digest);
     const notas=String(r.body||'').split(/\r?\n/).map(s=>s.trim()).find(s=>s&&!s.startsWith('#')&&!s.startsWith('|'))||'';
     resultado={version:v,disponible:true,compatible,bytes:compatible?a.size:0,sha256:compatible?a.digest.slice(7):'',notas:notas.replace(/[*_`]/g,'').slice(0,240)}
    }
    if(lotes.length<100)break;
    if(i===10)throw Error('Catálogo incompleto')
   }
  }catch(e){
   if(/HTTP (403|429)$/.test(e.message))throw Error('GitHub no permite más consultas por ahora. Prueba más tarde.');
   throw Error('No pudimos consultar GitHub. Revisa la conexión o pide a un adulto que revise los permisos. Puedes seguir jugando.')
  }
  if(turno!==busqueda)throw Error('Ya hay una búsqueda más reciente.');
  oferta=resultado&&Object.freeze(resultado);
  return oferta||{disponible:false}
 }
 function verificar(v){
  if(!oferta||v!==oferta.version||!mayor(v,version)||!patron.test(v))throw Error('Busca novedades otra vez.')
 }
 function manual(v){
  verificar(v);
  return 'Taller-Santiago-v'+v+'.html'
 }
 async function descargarPortatil(v,progreso){
  verificar(v);
  if(!portatil||ocupado||window.respaldo?.ocupado||!oferta.compatible)throw Error('No hay un paquete portátil disponible.');
  ocupado=true;
  try{
   if(!await listo())throw Error('Primero revisa tu partida. La actualización se detuvo.');
   const ofertaActual=oferta;
   await portatil.descargar(ofertaActual,progreso,async()=>{
    if(!guardarViaje()||!reintentarGuardado())throw Error('Primero guarda tu partida. No se reemplazó el juego.');
    return window.respaldo.preparar(version,v)
   });
   location.reload()
  }catch(e){ocupado=false;throw e}
 }
 async function instalar(v){
  verificar(v);
  if(ocupado||window.respaldo?.ocupado||!local||!oferta.compatible)throw Error('Pide ayuda a un adulto para usar el instalador.');
  if(!guardarViaje()||!reintentarGuardado())throw Error('Primero guarda tu partida. No se reemplazó el juego.');
  ocupado=true;
  let id;
  try{
   if(!await listo())throw Error('No se verificó la partida al abrir el juego. Cierra el taller y vuelve a abrirlo.');
   id=await window.respaldo.preparar(version,v);
   const r=await pedir(local+'instalar/'+v,{method:'POST'},360000);
   if(!r.ok){
    await window.respaldo.cerrar(id);
    throw Error('No se pudo validar el paquete.')
   }
   location.reload()
  }catch(e){
   ocupado=false;
   if(!id)throw e;
   throw Error('No pudimos completar la actualización. Abre el juego desde su acceso directo e intenta otra vez. Tu partida sigue guardada.')
  }
 }
 async function confirmarInicio(){
  if(portatil){
   try{
    const id=await window.respaldo.comprobar(version);
    const actualizado=await portatil.confirmar(version,id);
    await window.respaldo.cerrar(id);
    if(actualizado&&cur<0)dialogo('<h2>¡Juego actualizado!</h2><p>Ya tienes la versión '+version+'. Tu partida sigue aquí.</p><button class="encender" onclick="cerrarPanel()">Volver al laboratorio</button>');
    return true
   }catch{
    portatil.fallar();
    return false
   }
  }
  if(!local)return false;
  try{
   if(!reintentarGuardado()||!canSave)throw Error();
   const id=await window.respaldo.comprobar(version);
   const r=await pedir(local+'listo/'+version,{method:'POST'},6000);
   if(!r.ok)return false;
   await window.respaldo.cerrar(id);
   if(r.ok&&r.actualizado&&cur<0)dialogo('<h2>¡Juego actualizado!</h2><p>Ya estás jugando la versión '+version+'. Tu partida sigue aquí.</p><button class="encender" onclick="cerrarPanel()">Volver al laboratorio</button>')
   return true
  }catch{
   if(cur<0)dialogo('<h2>Revisa tu partida</h2><p>No pudimos confirmar el inicio. Si acabas de actualizar, cierra el taller y vuelve a abrirlo. Puedes revisar tu copia en la Sala de control.</p><button class="encender" onclick="cerrarPanel()">Volver al laboratorio</button>');
   return false
  }
 }
 function listo(){return inicio??=confirmarInicio()}
 return Object.freeze({version,instalado:!!local,portatil:!!portatil,buscar,manual,instalar,descargarPortatil,listo,get ocupado(){return ocupado||!!window.respaldo?.ocupado}})
})();
