// Moving a game is an explicit local operation. Automatic/manual backups
// still exclude the journal. Never read unrelated storage or launcher secrets.
function installSaveTransfer(storage){
 'use strict';
 const {prefix,keys,privateKeys,marker,read,apply,exclusive,create,stamp,previous,remember}=storage;
 const format='santiago-workshop-save',version=1,limit=16*1024*1024;
 const language=prefix+'language.v1',items=[...keys,...privateKeys,language];
 const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const flags=['efectos.v1','voz','bienvenida.v1','cielo.intro.v1','sala.diarioActivo.v1'];
 const lists=['sala.patentes.v1','sala.diario.v1','sala.bitacora.v1','sala.notas.v1'];
 const strings=a=>Array.isArray(a)&&a.every(v=>typeof v==='string');
 function requireValid(ok){if(!ok)throw Error('Invalid save')}
 function inspect(value,freeText,depth=0){
  requireValid(depth<=48);
  if(typeof value==='number')requireValid(Number.isFinite(value));
  if(!freeText&&typeof value==='string')requireValid(!/<\s*[a-z!/]|javascript:|["']\s*on[a-z]+\s*=/i.test(value));
  if(Array.isArray(value))for(const v of value)inspect(v,freeText,depth+1);
  else if(object(value))for(const [k,v] of Object.entries(value)){
   requireValid(!['__proto__','constructor','prototype'].includes(k)&&!/[<>"]/.test(k));
   inspect(v,freeText,depth+1)
  }
 }
 function validate(data,manual=false){
  requireValid(object(data)&&Object.hasOwn(data,prefix+'aventura.v1'));
  for(const [key,raw] of Object.entries(data)){
   requireValid((manual?keys:items).includes(key)&&typeof raw==='string');
   if(key===language){requireValid(['es-419','en-US','pt-BR'].includes(raw));continue}
   const name=key.startsWith(prefix)?key.slice(prefix.length):key;
   const value=JSON.parse(raw);
   if(name==='manual'){
    requireValid(object(value));
    validate(value.copia,true);
    continue
   }
   inspect(value,name.startsWith('sala.'));
   if(flags.includes(name)||name==='taller.remake.circuitos.v1.sonido')requireValid(typeof value==='boolean');
   else if(lists.includes(name))requireValid(Array.isArray(value)&&value.every(object));
   else if(name==='logros.v1')requireValid(Array.isArray(value)&&value.length===17&&value.every(v=>typeof v==='boolean'));
   else if(name==='misiones.v1')requireValid(strings(value));
   else if(['misiones-garaje.v1','misiones-hangar.v1'].includes(name))
    requireValid(Array.isArray(value)&&value.every(n=>Number.isInteger(n)&&n>=6&&n<=50));
   else if(name==='aventuraActiva.v1')requireValid(['cielo','tren','tinta'].includes(value));
   else if(name==='sala.borradorNota.v1')requireValid(typeof value==='string'||object(value));
   else if(name==='album.v1')requireValid(Array.isArray(value)&&value.length<=12&&value.every(p=>
    typeof p?.title==='string'&&typeof p.img==='string'&&/^data:image\/(?:png|svg\+xml);base64,[a-z0-9+/=]+$/i.test(p.img)));
   else if(name==='taller.remake.circuitos.v1')requireValid(Array.isArray(value));
   else{
    requireValid(object(value));
    if(['tren.v1','tinta.v1'].includes(name)){
     if(value.ganados!==undefined)requireValid(strings(value.ganados));
     if(value.ultimo!=null)requireValid(typeof value.ultimo==='string');
     for(const k of ['decisiones','borradores','creaciones'])if(value[k]!=null)requireValid(object(value[k]))
    }
    if(name==='cielo.v1'&&value.resueltos!==undefined)requireValid(strings(value.resueltos))
   }
  }
 }
 async function snapshot(){
  // The game map can open Control Room before the first walk in the lab.
  if(!retrySaved()||(localStorage.getItem(prefix+'aventura.v1')===null&&!saveJourney()))throw Error();
  const data=read(items);
  validate(data);
  return create(data,format,version,await window.misionesExtra.exportSave())
 }
 async function prepareFile(){
  const file=new Blob([JSON.stringify(await snapshot())],{type:'application/json'});
  requireValid(file.size<=limit);
  return file
 }
 // A separate tap starts the download so Safari still has user activation.
 function download(file){
  const link=document.createElement('a');
  const url=URL.createObjectURL(file);
  link.href=url;
  link.download='Santiago-'+new Date().toISOString().slice(0,10)+'.json';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000)
 }
 async function prepareImport(file){
  let point;
  if(file===undefined)point=await previous();
  else{
   requireValid(file.size>0&&file.size<=limit);
   point=JSON.parse(await file.text())
  }
  // The checksum detects damage. Treat every value as untrusted regardless.
  requireValid(object(point)&&Object.keys(point).sort().join(',')==='datos,destino,extras,fecha,origen,sello'&&
   point.origen===format&&point.destino===version&&typeof point.fecha==='string'&&Number.isFinite(Date.parse(point.fecha))&&
   point.sello===await stamp(point));
  validate(point.datos);
  const merge=await window.misionesExtra.prepareTransfer(point.extras);
  // Validation only returns a callback. The family panel must obtain
  // confirmation before running it, including when undoing an import.
  return ()=>exclusive(async()=>{
   if(localStorage.getItem(marker)!==null)throw Error();
   const priorUndo=await previous(),before=await snapshot();
   await remember(before);
   if(JSON.stringify(read(items))!==JSON.stringify(before.datos))throw Error();
   try{
    apply(point.datos,items);
    if(merge)await merge()
   }catch(e){
    apply(before.datos,items);
    await remember(priorUndo);
    throw e
   }
   location.reload()
  })
 }
 return Object.freeze({prepareFile,download,prepareImport,hasPrevious:async()=>!!await previous()})
}
