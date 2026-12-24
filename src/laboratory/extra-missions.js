// The package contains data only. Set the key at build time, never from an HTTP response.
(function(){
 'use strict';
 const publica=@@CLAVEMISIONES@@;
 const reader=globalThis.ExtrasTaller;
 const catalog='https://api.github.com/repos/arenascar06/santiago-workstation/releases';
 let fieldKey,pending=null,isActive=null,turn=0;
 async function lookupKey(){
  if(!publica)throw Error('Falta configurar la firma de misiones en el equipo de desarrollo.');
  if(!globalThis.crypto?.subtle)throw Error('Este navegador no permite verificar la firma.');
  fieldKey??=crypto.subtle.importKey('jwk',publica,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  return fieldKey
 }
 // Use a dedicated database so downloads cannot overwrite achievements.
 function operation(mode,fn,erase=false){
  return new Promise((resolve,reject)=>{
   const failure=()=>reject(Error('No pudimos acceder a tus misiones. Revisa el espacio y vuelve a intentarlo.'));
   let openPanel;
   try{openPanel=indexedDB.open('TallerSantiago.misionesAdicionales',1)}catch{return failure()}
   openPanel.onupgradeneeded=()=>openPanel.result.createObjectStore('datos');
   let blocked=false;
   openPanel.onerror=openPanel.onblocked=()=>{blocked=true;failure()};
   openPanel.onsuccess=()=>{
    const base=openPanel.result;
    if(blocked){base.close();return}
    try{
     const tx=base.transaction('datos',mode,{durability:'strict'}),table=tx.objectStore('datos');
     let result,motif;
     tx.oncomplete=()=>resolve(result);
     tx.onabort=()=>motif?reject(motif):failure();
     if(erase){table.delete('logros');return}
     const requestOrder=table.get('catalogo'),achievements=table.get('logros');
     achievements.onsuccess=()=>{
      try{
       const itemList=achievements.result??[];
       if(!Array.isArray(itemList)||!itemList.every(x=>typeof x==='string'))throw Error('No se pueden leer tus logros. Se mantienen intactos.');
       result=fn(table,requestOrder.result??null,itemList);
      }catch(err){motif=err;tx.abort()}
     }
    }catch{failure()}finally{base.close()}
   }
  })
 }
 async function read(){
  const {registro:record,logros:achievements}=await operation('readonly',(_,record,achievements)=>({registro:record,logros:achievements}));
  const data=record?await reader.leer(record,await lookupKey()):null;
  return {registro:record,datos:data,logros:achievements}
 }
 async function state(){
  const {datos:data,logros:achievements}=await read();
  return {revision:data?.revision||0,misiones:(data?.misiones||[]).map(m=>({...m,completada:achievements.includes(m.id)}))}
 }
 function compare(before,data){
  const total=reader.fusionar(before,data);
  if(total.misiones.length!==data.misiones.length)throw Error('La publicación está incompleta. Conservamos tus misiones anteriores.');
  return {revision:data.revision,nuevas:total.misiones.length-(before?.misiones.length||0)}
 }
 async function prepare(record,n){
  const data=await reader.leer(record,await lookupKey());
  const previous=await read();
  const summary=compare(previous.datos,data);
  if(n!==turn)throw Error('Hay una búsqueda más reciente.');
  pending=summary.nuevas?{registro:record,datos:data}:null;
  return summary
 }
 async function importData(text){
  const n=++turn;pending=null;
  if(typeof text!=='string'||text.length>48000)throw Error('El archivo de misiones es demasiado grande.');
  let content;
  try{content=JSON.parse(text)}catch{throw Error('Elige un archivo de misiones firmado.')}
  if(!content||Object.keys(content).sort().join(',')!=='body,draft,prerelease,tag_name')throw Error('Formato de misiones incorrecto.');
  return prepare(content,n)
 }
 async function findItem(){
  const n=++turn;pending=null;
  await lookupKey();
  for(let i=1;i<=10;i++){
   let itemList;
   const limit=new AbortController(),clock=setTimeout(()=>limit.abort(),15000);
   try{
    const answer=await fetch(catalog+'?per_page=100&page='+i,{
     method:'GET',credentials:'omit',redirect:'error',cache:'no-store',referrerPolicy:'no-referrer',signal:limit.signal
    });
    if(!answer.ok)throw Error();
    itemList=await answer.json();
    if(!Array.isArray(itemList)||itemList.length>100)throw Error()
   }catch{
    throw Error('No pudimos consultar las misiones. Puedes seguir jugando sin conexión.')
   }finally{clearTimeout(clock)}
   if(n!==turn)throw Error('Hay una búsqueda más reciente.');
   const channel=itemList.find(r=>r?.tag_name==='misiones-v1'&&r.prerelease===true&&r.draft===false);
   if(channel)return prepare({tag_name:channel.tag_name,prerelease:true,draft:false,body:channel.body},n);
   if(itemList.length<100)return {revision:(await state()).revision,nuevas:0}
  }
  throw Error('No se pudo revisar el catálogo completo. Tus misiones siguen guardadas.')
 }
 async function download(){
  const current=pending;
  if(!current)throw Error('Primero busca una misión nueva.');
  const before=await read();
  const summary=compare(before.datos,current.datos);
  await operation('readwrite',(table,record)=>{
   if(current!==pending||record?.body!==before.registro?.body)throw Error('El catálogo ha cambiado. Vuelve a buscar misiones.');
   if(summary.nuevas)table.put(current.registro,'catalogo')
  });
  if(current===pending)pending=null;
  return summary
 }
 async function localPlay(id){
  const {datos:data}=await read();
  const m=data?.misiones.find(x=>x.id===id);
  if(!m||cur!==9||window.actualizaciones?.ocupado)throw Error('Vuelve a abrir la sala de control.');
  isActive=m;
  try{openGame(0)}catch(e){isActive=null;throw e}
 }
 async function markComplete(id){
  if(cur!==0||!isActive||id!==isActive.id)return false;
  return operation('readwrite',(table,_,itemList)=>{
   if(!itemList.includes(id))table.put([...itemList,id],'logros');
   return true
  })
 }
 // A save can add signed missions and their achievements, but never roll
 // back this device's catalog or erase its completed bonus missions.
 async function exportSave(){
  const {registro,logros}=await read();
  return registro?{catalog:registro,completed:logros}:null
 }
 async function prepareTransfer(value){
  if(value===null)return null;
  const {catalog,completed}=value;
  if(Object.keys(value).sort().join(',')!=='catalog,completed'||
     Object.keys(catalog).sort().join(',')!=='body,draft,prerelease,tag_name')throw Error();
  const data=await reader.leer(catalog,await lookupKey());
  const ids=new Set(data.misiones.map(item=>item.id));
  if(!Array.isArray(completed)||completed.length>ids.size||completed.some(id=>!ids.has(id)))throw Error();
  const before=await read();
  const newer=!before.datos||data.revision>before.datos.revision;
  if(newer)compare(before.datos,data);else compare(data,before.datos);
  return ()=>operation('readwrite',(table,record,marks)=>{
   if(record?.body!==before.registro?.body)throw Error();
   if(newer)table.put(catalog,'catalogo');
   table.put([...new Set([...marks,...completed])],'logros')
  })
 }
 const eraseAchievements=()=>operation('readwrite',null,true);
 window.misionesExtra=Object.freeze({exportSave,prepareTransfer,estado:state,buscar:findItem,importar:importData,descargar:download,jugar:localPlay,completar:markComplete,borrarLogros:eraseAchievements,
  activa:()=>isActive, salir:()=>{isActive=null;pending=null;turn++}});
})();
