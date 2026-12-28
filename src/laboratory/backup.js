// The game still uses localStorage. This private database only stores restore points
// for this installation. It never stores files chosen by the user.
window.backup=(()=>{
 const base='TallerSantiago.respaldo.v1',marker='TallerSantiago.actualizacionPendiente.v1';
 const prefix='tallerInventosRemake.';
 const keys=[
  ...['aventura.v1','space.v1','wardrobe.v1','aventuraActiva.v1','logros.v1','misiones.v1','misiones-garaje.v1','misiones-hangar.v1',
   'cielo.v1','cielo.intro.v1','tren.v1','tinta.v1','central.v1','expedicion.v1','album.v1','efectos.v1','voz','bienvenida.v1',
   'sala.patentes.v1',
   'invento.garaje.v1','invento.hangar.v1','invento.aparatos.v1','invento.maquinas.v1'].map(k=>prefix+k),
  'TallerRemake.garaje.v1','taller.remake.aviacion.v1','taller.remake.maquinas.v1','taller.remake.maquinas.santiago.v1',
  'taller.remake.circuitos.v1','taller.remake.circuitos.v1.sonido','taller.remake.planos.v1',
  ...[0,1,2,3].map(i=>'taller.remake.planos.v1.'+i)
 ];
 // Manual saves and the Pocket Sky migration backup have separate lifecycles.
 // Recognize pre-1.9 note keys only to protect backups and support full deletion.
 const personal=['diario','bitacora','notas','borradorFicha','borradorNota'].map(k=>prefix+'sala.'+k+'.v1');
 const privateKeys=[...personal,prefix+'manual',prefix+'cielo.copia',prefix+'sala.diarioActivo.v1'];
 const section=/^TallerRemake\.garaje\.v1\.respaldo\.\d+$/;
 const failure='No pudimos verificar la copia de seguridad. Mantén abierto el juego y revisa el espacio disponible.';
 const localChange='La partida cambió durante la actualización. Revisa la copia en la Sala de control.';
 let recovering=false;

 // Open on demand to avoid initializing the database during portable startup.
 // Wait for oncomplete on every transaction. A successful put alone is insufficient.
 const transferSlot=base+'.transfer'+(location.protocol==='file:'?location.pathname:'');
 async function record(newValue,slot=location.pathname){
  const db=await new Promise((accept,reject)=>{
   const req=indexedDB.open(base,1);
   let blocked=false;
   req.onupgradeneeded=()=>req.result.createObjectStore('copias');
   req.onerror=req.onblocked=()=>{blocked=true;reject(Error(failure))};
   req.onsuccess=()=>blocked?req.result.close():accept(req.result)
  });
  try{
   return await new Promise((accept,reject)=>{
    const tx=db.transaction('copias',newValue===undefined?'readonly':'readwrite',{durability:'strict'});
    const store=tx.objectStore('copias');
    const request=newValue===null?store.delete(slot):newValue?store.put(newValue,slot):store.get(slot);
    tx.onabort=()=>reject(Error(failure));
    tx.oncomplete=()=>accept(request.result)
   })
  }finally{db.close()}
 }
 function keysOwn(){
  const ownItems=[...keys,...privateKeys];
  // Older drafts set aside by the garage after an error may contain
  // raw data. Compare them only. Never restore them over the car.
  for(let i=0;i<localStorage.length;i++){
   const k=localStorage.key(i);
   if(section.test(k))ownItems.push(k)
  }
  return ownItems
 }
 function read(itemList=keys){
  const data={};
  for(const k of itemList){
   const value=localStorage.getItem(k);
   if(value!==null)data[k]=value
  }
  return data
 }
 function validate(data){
  for(const [k,v] of Object.entries(data)){
   if(section.test(k)&&typeof v==='string')continue;
   if(!(keys.includes(k)||privateKeys.includes(k))||typeof v!=='string')throw Error(failure);
   const datum=JSON.parse(v);
   if(datum===null)throw Error(failure);
   if(k===prefix+'logros.v1'&&(!Array.isArray(datum)||datum.length!==17||datum.some(x=>typeof x!=='boolean')))throw Error(failure);
   if(k===prefix+'aventura.v1'&&(typeof datum!=='object'||Array.isArray(datum)))throw Error(failure)
  }
 }
 // Extra missions use separate storage. Keep only an inventory of the
 // revision, identifiers and completion flags.
 async function catalog(previous){
  const {revision,misiones:missions}=await window.misionesExtra.estado();
  if(!Number.isSafeInteger(revision)||revision<0||!Array.isArray(missions)||
     (revision===0)!==(missions.length===0))throw Error(failure);
  const marks=new Map();
  for(const {id,completada:isCompleted} of missions){
   if(typeof id!=='string'||!id||marks.has(id)||typeof isCompleted!=='boolean')throw Error(failure);
   marks.set(id,isCompleted)
  }
  if(previous){
   if(revision<previous.revision)throw Error(localChange);
   for(const [id,isDone] of previous.marcas)if(!marks.has(id)||(isDone&&!marks.get(id)))throw Error(localChange)
  }
  return {revision,marcas:[...marks]}
 }
 async function stamp(copy){
  const bytes=new TextEncoder().encode(JSON.stringify([copy.fecha,copy.origen,copy.destino,copy.datos,copy.extras]));
  const sum=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(sum),v=>v.toString(16).padStart(2,'0')).join('')
 }
 async function create(data,sourceOrigin,destination,extras){
  const copy={fecha:new Date().toISOString(),origen:sourceOrigin,destino:destination,datos:data,extras};
  copy.sello=await stamp(copy);
  return copy
 }
 async function openPanel(){
  const r=await record();
  if(r===undefined)return null;
  if(!r?.punto||r.punto.sello!==await stamp(r.punto))throw Error(failure);
  validate(r.punto.datos);
  return r
 }
 async function write(r,slot){
  await record(r,slot);
  const saved=await record(undefined,slot);
  if(JSON.stringify(saved)!==JSON.stringify(r))throw Error(failure)
 }
 function mark(id){
  if(id===null)localStorage.removeItem(marker);
  else localStorage.setItem(marker,id);
  if(localStorage.getItem(marker)!==id)throw Error(failure)
 }
 function checkWriteOp(){
  const trialRun=base+'.prueba',id=crypto.randomUUID();
  try{
   localStorage.setItem(trialRun,id);
   if(localStorage.getItem(trialRun)!==id)throw Error(failure)
  }finally{localStorage.removeItem(trialRun)}
 }
 async function prepare(sourceOrigin,destination){
  try{
   if(recovering||localStorage.getItem(marker)!==null)throw Error(failure);
   const data=read();
   validate(data);
   if(!data[prefix+'aventura.v1'])throw Error(failure);
   const previous=await openPanel();
   if(previous?.pendiente)throw Error(failure);
   const extras=await catalog(previous?.punto.extras);
   const point=await create(data,sourceOrigin,destination,extras);
   // Use two markers. Clearing just one database cannot trigger first-run behavior.
   await write({punto:point,previo:previous?.punto,pendiente:true});
   try{
    mark(point.sello);
    if(JSON.stringify(data)!==JSON.stringify(read()))throw Error(localChange)
   }catch(e){
    await write({punto:point,previo:previous?.punto,pendiente:false});
    mark(null);
    throw e
   }
   return point.sello
  }catch{throw Error(failure)}
 }
 async function check(version){
  checkWriteOp();
  const r=await openPanel(),id=localStorage.getItem(marker);
  // The 1.6 launcher and fresh installs create no marker.
  if(!r?.pendiente&&id===null){
   if(r)await catalog(r.punto.extras);
   return null
  }
  if(!r?.pendiente||id!==r.punto.sello||![r.punto.origen,r.punto.destino].includes(version))throw Error(localChange);
  await catalog(r.punto.extras);
  // Backups before 1.9 also checked journal text,
  // the manual backup and files set aside. Exclude them from new copies.
  const data=read(keysOwn());
  // New versions may add keys. Preserve every existing save key
  // unchanged until a migration is explicitly recognized.
  for(const [k,v] of Object.entries(r.punto.datos))if(data[k]!==v)throw Error(localChange);
  return id
 }
 async function dismiss(id){
  if(!id)return;
  const r=await openPanel();
  if(!r?.pendiente||r.punto.sello!==id||localStorage.getItem(marker)!==id)throw Error(failure);
  await write({...r,pendiente:false});
  mark(null)
 }
 async function state(){
  try{
   const r=await openPanel();
   return {disponible:!!r,fecha:r?.punto.fecha??null}
  }catch{throw Error(failure)}
 }
 function apply(data,itemList=keys){
  // Free up space first by writing the keys whose values shrink.
  const changes=itemList.map(k=>[k,localStorage.getItem(k),data[k]??null]).filter(([,a,b])=>a!==b);
  const increment=([k,a,b])=>(b===null?0:k.length+b.length)-(a===null?0:k.length+a.length);
  for(const [k,,v] of changes.sort((a,b)=>increment(a)-increment(b))){
   if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);
   if(localStorage.getItem(k)!==v)throw Error(failure)
  }
 }
 async function restoreUpdate(){
  try{
   const r=await openPanel();
   if(!r)throw Error(failure);
   if(!retrySaved())throw Error(failure);
   const before=read(),targetValue={...r.punto.datos};
   const extras=await catalog(r.punto.extras);
   const backup=await create(before,window.actualizaciones.version,null,extras);
   // Save both states before changing the first localStorage key.
   await write({...r,previo:backup});
   if(JSON.stringify(before)!==JSON.stringify(read()))throw Error(localChange);
   try{
    apply(targetValue);
    await write({punto:backup,previo:r.punto,pendiente:false});
    mark(null)
   }catch(e){
    apply(before);
    await write(r);
    throw e
   }
   location.reload()
  }catch{throw Error('No se pudo recuperar la partida. Revisa el espacio disponible y vuelve a intentarlo.')}
 }
 function restoreManual(copy){
  if(!retrySaved())throw Error(failure);
  const previous=read();
  const data=Object.fromEntries(Object.entries(copy).filter(([k])=>keys.includes(k)));
  validate(data);
  try{apply(data)}catch(e){apply(previous);throw e}
 }
 function recoverManual(copy){
  if(window.navigator?.locks)return exclusive(()=>restoreManual(copy));
  restoreManual(copy)
 }
 // An open tab keeps the save in memory and may write it back on exit.
 // Only replace or delete data when this is the sole workshop window.
 const lock='TallerSantiago.partida';
 let release,recordWindowData;
 function registerWindowData(){
  if(!window.navigator?.locks)return;
  const openState=new Promise(resolve=>{release=resolve});
  recordWindowData=navigator.locks.request(lock,{mode:'shared'},()=>openState)
 }
 registerWindowData();
 async function exclusive(clear){
  if(window.actualizaciones?.ocupado||recovering)throw Error('Espera a que termine la actualización.');
  recovering=true;
  try{
   if(!window.navigator?.locks)return await clear();
   release();
   await recordWindowData;
   await navigator.locks.request(lock,{ifAvailable:true},lock=>{
    if(!lock)throw Error('Cierra las otras ventanas del taller y vuelve a intentarlo. No se borró nada.');
    return clear()
   })
  }catch(e){recovering=false;registerWindowData();throw e}
 }
 function erase(){
  return exclusive(async()=>{
   try{
    const ownItems=keysOwn();
    await record(null);
    await record(null,transferSlot);
    if(await record()!==undefined||await record(undefined,transferSlot)!==undefined)throw Error(failure);
    await window.misionesExtra.borrarLogros();
    mark(null);
    for(const k of ownItems){
     localStorage.removeItem(k);
     if(localStorage.getItem(k)!==null)throw Error(failure)
    }
    pendingWrites.clear();
    sessionStorage.removeItem(introKey);
    location.reload()
   }catch{throw Error('El borrado quedó incompleto. Revisa el acceso al almacenamiento y vuelve a borrar la partida.')}
  })
 }
 if(typeof installSaveTransfer==='function')window.saveTransfer=installSaveTransfer({
  prefix,keys,privateKeys,marker,read,apply,exclusive,create,stamp,
  previous:()=>record(undefined,transferSlot),
  remember:point=>point===undefined?record(null,transferSlot):write(point,transferSlot)
 });
 return Object.freeze({preparar:prepare,comprobar:check,cerrar:dismiss,estado:state,recuperar:()=>exclusive(restoreUpdate),leerManual:()=>read(),recuperarManual:recoverManual,borrar:erase,get ocupado(){return recovering}})
})();
