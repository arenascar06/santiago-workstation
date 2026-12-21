// El paquete incluye únicamente datos. La clave se fija al compilar, nunca en una respuesta HTTP.
(function(){
 'use strict';
 const publica=@@CLAVEMISIONES@@;
 const lector=globalThis.ExtrasTaller;
 const catalogo='https://api.github.com/repos/arenascar06/santiago-workstation/releases';
 const temporal=new Map();
 const marcas='logros'+(window.perfiles?.sufijo||'');
 let clave,pendiente=null,activa=null,turno=0;
 async function llave(){
  if(!publica)throw Error('Falta configurar la firma de misiones en el equipo de desarrollo.');
  if(!globalThis.crypto?.subtle)throw Error('Este navegador no permite verificar la firma.');
  clave??=crypto.subtle.importKey('jwk',publica,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  return clave
 }
 // Una sola base independiente. Una descarga nunca escribe sobre los logros.
 function operacion(modo,fn,borrar=false){
  return new Promise((resolve,reject)=>{
   if(window.perfiles?.invitado){
    if(borrar){temporal.delete(marcas);resolve();return}
    resolve(fn({put:(v,k)=>temporal.set(k,v)},temporal.get('catalogo')??null,temporal.get(marcas)??[]));
    return
   }
   const fallo=()=>reject(Error('No pudimos acceder a tus misiones. Revisa el espacio y vuelve a intentarlo.'));
   let abrir;
   try{abrir=indexedDB.open('TallerSantiago.misionesAdicionales',1)}catch{return fallo()}
   abrir.onupgradeneeded=()=>abrir.result.createObjectStore('datos');
   let bloqueado=false;
   abrir.onerror=abrir.onblocked=()=>{bloqueado=true;fallo()};
   abrir.onsuccess=()=>{
    const base=abrir.result;
    if(bloqueado){base.close();return}
    try{
     const tx=base.transaction('datos',modo,{durability:'strict'}),tabla=tx.objectStore('datos');
     let resultado,motivo;
     tx.oncomplete=()=>resolve(resultado);
     tx.onabort=()=>motivo?reject(motivo):fallo();
     if(borrar){tabla.delete(marcas);return}
     const pedido=tabla.get('catalogo'),logros=tabla.get(marcas);
     logros.onsuccess=()=>{
      try{
       const lista=logros.result??[];
       if(!Array.isArray(lista)||!lista.every(x=>typeof x==='string'))throw Error('No se pueden leer tus logros. Se mantienen intactos.');
       resultado=fn(tabla,pedido.result??null,lista);
      }catch(err){motivo=err;tx.abort()}
     }
    }catch{fallo()}finally{base.close()}
   }
  })
 }
 async function leer(){
  const {registro,logros}=await operacion('readonly',(_,registro,logros)=>({registro,logros}));
  const datos=registro?await lector.leer(registro,await llave()):null;
  return {registro,datos,logros}
 }
 async function estado(){
  const {datos,logros}=await leer();
  return {revision:datos?.revision||0,misiones:(datos?.misiones||[]).map(m=>({...m,completada:logros.includes(m.id)}))}
 }
 function comparar(antes,datos){
  const total=lector.fusionar(antes,datos);
  if(total.misiones.length!==datos.misiones.length)throw Error('La publicación está incompleta. Conservamos tus misiones anteriores.');
  return {revision:datos.revision,nuevas:total.misiones.length-(antes?.misiones.length||0)}
 }
 async function preparar(registro,n){
  const datos=await lector.leer(registro,await llave());
  const anterior=await leer();
  const resumen=comparar(anterior.datos,datos);
  if(n!==turno)throw Error('Hay una búsqueda más reciente.');
  pendiente=resumen.nuevas?{registro,datos}:null;
  return resumen
 }
 async function importar(texto){
  const n=++turno;pendiente=null;
  if(typeof texto!=='string'||texto.length>48000)throw Error('El archivo de misiones es demasiado grande.');
  let contenido;
  try{contenido=JSON.parse(texto)}catch{throw Error('Elige un archivo de misiones firmado.')}
  if(!contenido||Object.keys(contenido).sort().join(',')!=='body,draft,prerelease,tag_name')throw Error('Formato de misiones incorrecto.');
  return preparar(contenido,n)
 }
 async function buscar(){
  const n=++turno;pendiente=null;
  await llave();
  for(let i=1;i<=10;i++){
   let lista;
   const limite=new AbortController(),reloj=setTimeout(()=>limite.abort(),15000);
   try{
    const respuesta=await fetch(catalogo+'?per_page=100&page='+i,{
     method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:limite.signal
    });
    if(!respuesta.ok)throw Error();
    lista=await respuesta.json();
    if(!Array.isArray(lista)||lista.length>100)throw Error()
   }catch{
    throw Error('No pudimos consultar las misiones. Puedes seguir jugando sin conexión.')
   }finally{clearTimeout(reloj)}
   if(n!==turno)throw Error('Hay una búsqueda más reciente.');
   const canal=lista.find(r=>r?.tag_name==='misiones-v1'&&r.prerelease===true&&r.draft===false);
   if(canal)return preparar({tag_name:canal.tag_name,prerelease:true,draft:false,body:canal.body},n);
   if(lista.length<100)return {revision:(await estado()).revision,nuevas:0}
  }
  throw Error('No se pudo revisar el catálogo completo. Tus misiones siguen guardadas.')
 }
 async function descargar(){
  const actual=pendiente;
  if(!actual)throw Error('Primero busca una misión nueva.');
  const antes=await leer();
  const resumen=comparar(antes.datos,actual.datos);
  await operacion('readwrite',(tabla,registro)=>{
   if(actual!==pendiente||registro?.body!==antes.registro?.body)throw Error('El catálogo ha cambiado. Vuelve a buscar misiones.');
   if(resumen.nuevas)tabla.put(actual.registro,'catalogo')
  });
  if(actual===pendiente)pendiente=null;
  return resumen
 }
 async function jugar(id){
  const {datos}=await leer();
  const m=datos?.misiones.find(x=>x.id===id);
  if(!m||cur!==9||window.actualizaciones?.ocupado)throw Error('Vuelve a abrir la sala de control.');
  activa=m;
  try{openGame(0)}catch(e){activa=null;throw e}
 }
 async function completar(id){
  if(cur!==0||!activa||id!==activa.id)return false;
  return operacion('readwrite',(tabla,_,lista)=>{
   if(!lista.includes(id))tabla.put([...lista,id],marcas);
   return true
  })
 }
 const borrarLogros=()=>operacion('readwrite',null,true);
 window.misionesExtra=Object.freeze({estado,buscar,importar,descargar,jugar,completar,borrarLogros,
  activa:()=>activa, salir:()=>{activa=null;pendiente=null;turno++}});
})();
