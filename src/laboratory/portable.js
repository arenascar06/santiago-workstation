// This manager runs in the original HTML. The game and verified copies
// share the same file: document, Edge profile and save storage.
(()=>{
 'use strict';
 const clavePortatil=@@CLAVEPORTATIL@@;
 const site='https://api.github.com/repos/arenascar06/santiago-workstation/contents/';
 const limit=200*1024*1024,block=40*1024*1024,format=/^(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})\.(?:0|[1-9]\d{0,4})$/;
 const encoder=new TextEncoder(),hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
 const signatureIncorrect='La firma o el contenido de la actualización no es válido. Se conserva tu versión.';
 const errorNetwork='No pudimos descargar la actualización firmada. Puedes seguir jugando sin conexión y volver a intentarlo.';
 const storage='Comprueba el espacio disponible y vuelve a abrir el taller. No se ha reemplazado el juego.';
 const base=document.querySelector('meta[name="taller-version"]').content;
 const route=location.pathname;
 let trialRun=null,timer,versionInUse=base,fieldKey;
 function requireThat(condition,message=signatureIncorrect){if(!condition)throw Error(message)}
 function larger(a,b){
  const x=a.split('.').map(Number),y=b.split('.').map(Number);
  return (x[0]-y[0]||x[1]-y[1]||x[2]-y[2])>0
 }
 const hash=async bytes=>hex(await crypto.subtle.digest('SHA-256',bytes));
 const decode=bytes=>new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 async function validateIndex(index,v,offer){
  requireThat(index&&typeof index==='object'&&Object.keys(index).sort().join(',')==='datos,firma');
  const {datos:d,firma:signature}=index;
  requireThat(d&&Object.keys(d).join(',')==='producto,formato,version,bytes,sha256,partes'&&
   d.producto==='TallerSantiago'&&d.formato===1&&d.version===v&&typeof v==='string'&&format.test(v)&&
   larger(v,base)&&Number.isSafeInteger(d.bytes)&&d.bytes>=1024&&d.bytes<=limit&&
   Array.isArray(d.partes)&&d.partes.length===Math.ceil(d.bytes/block)&&
   [d.sha256,...d.partes].every(x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x))&&
   typeof signature==='string'&&/^[a-zA-Z0-9_-]{86}$/.test(signature));
  if(offer)requireThat(offer.sha256===d.sha256&&offer.bytes===d.bytes);
  fieldKey??=crypto.subtle.importKey('jwk',clavePortatil,{name:'ECDSA',namedCurve:'P-256'},false,['verify']);
  const bin=atob(signature.replace(/-/g,'+').replace(/_/g,'/'));
  requireThat(btoa(bin).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')===signature);
  requireThat(await crypto.subtle.verify({name:'ECDSA',hash:'SHA-256'},await fieldKey,
   Uint8Array.from(bin,c=>c.charCodeAt(0)),encoder.encode('TALLER-PORTATIL-1\n'+JSON.stringify(d))));
  return d
 }
 // Use fixed destinations independent of server input. Allow only GET with fixed names,
 // a numeric version reference, no credentials, no redirects and a byte limit.
 async function receive(v,n,max,progress){
  requireThat(format.test(v)&&Number.isInteger(n)&&n>=0&&n<=5);
  const name=n===0?'indice.json':'parte'+n+'.bin';
  const control=new AbortController(),clock=setTimeout(()=>control.abort(),n?180000:20000);
  try{
   const r=await fetch(site+name+'?ref=taller-portatil-v'+v,{
    method:'GET',mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',
    headers:{Accept:'application/vnd.github.raw+json'},signal:control.signal
   });
   if(!r.ok||r.redirected||!r.body)throw Error();
   const reader=r.body.getReader(),bytes=new Uint8Array(max);
   let readItems=0;
   for(;;){
    const {value,done}=await reader.read();
    if(done)break;
    if(readItems+value.byteLength>max){control.abort();throw Error()}
    bytes.set(value,readItems);readItems+=value.byteLength;progress?.(readItems)
   }
   if(n&&readItems!==max)throw Error();
   return bytes.subarray(0,readItems)
  }catch{throw Error(errorNetwork)}finally{clearTimeout(clock)}
 }
 async function verifyHTML(bytes,d){
  requireThat(bytes.length===d.bytes&&await hash(bytes)===d.sha256);
  const startPoint=decode(bytes.subarray(0,256).slice(0,bytes.subarray(0,256).lastIndexOf(62)+1));
  requireThat(startPoint.includes('<meta name="taller-version" content="'+d.version+'">'))
 }
 async function get(offer,progress){
  const v=offer.version;
  requireThat(format.test(v)&&larger(v,versionInUse));
  let index;
  const content=await receive(v,0,4096);
  try{index=JSON.parse(decode(content))}catch{throw Error(signatureIncorrect)}
  const d=await validateIndex(index,v,offer);
  const bytes=new Uint8Array(d.bytes);
  for(let i=0;i<d.partes.length;i++){
   const startPoint=i*block;
   const b=await receive(v,i+1,Math.min(block,d.bytes-startPoint),readItems=>progress?.({recibidos:startPoint+readItems,total:d.bytes}));
   requireThat(await hash(b)===d.partes[i]);
   bytes.set(b,startPoint)
  }
  await verifyHTML(bytes,d);
  return {indice:index,archivo:new Blob([bytes],{type:'text/html'})}
 }
 // Keep one control record per path. Retain the confirmed version until
 // the control room responds again with the saved game.
 function transaction(edit,fn){
  return new Promise((resolve,reject)=>{
   const failure=()=>reject(Error(storage));
   let req,failed=false;
   try{req=indexedDB.open('TallerSantiago.portatil.v1',1)}catch{return failure()}
   req.onerror=req.onblocked=()=>{failed=true;failure()};
   req.onupgradeneeded=()=>req.result.createObjectStore('versiones');
   req.onsuccess=()=>{
    const bd=req.result;
    if(failed){bd.close();return}
    try{
     const tx=bd.transaction('versiones',edit?'readwrite':'readonly',{durability:'strict'});
     const table=tx.objectStore('versiones'),queryRequest=table.get(route);
     let value,error;
     tx.oncomplete=()=>resolve(value);
     tx.onabort=()=>error?reject(error):failure();
     queryRequest.onsuccess=()=>{
      try{
       const state=queryRequest.result||{actual:null,anterior:null,pendiente:null};
       value=fn(state);
       if(edit)table.put(state,route)
      }catch(e){error=e;tx.abort()}
     }
    }catch{failure()}finally{bd.close()}
   }
  })
 }
 const versionOf=p=>p?.indice?.datos?.version;
 const keyLock='TallerSantiago.actualizar:'+route;
 const exclusive=fn=>navigator.locks.request(keyLock,{ifAvailable:true},lock=>{
  requireThat(lock,'Ya hay otra actualización en curso. Cierra las otras ventanas del taller.');
  return fn()
 });
 async function download(offer,progress,prepare){
  return exclusive(async()=>{
   const bundle=await get(offer,progress);
   const marker=await prepare();
   try{
    await transaction(true,e=>{
     requireThat(!e.pendiente&&(!e.actual||versionOf(e.actual)===versionInUse||!larger(versionOf(e.actual),base)),storage);
     e.pendiente={paquete:bundle,marca:marker,origen:versionInUse,iniciando:false}
    })
   }catch(error){
    await window.backup.cerrar(marker);
    throw error
   }
  })
 }
 async function confirmAction(v,marker){
  requireThat(v===versionInUse);
  if(!trialRun)return false;
  requireThat(marker&&marker===trialRun);
  await transaction(true,e=>{
   requireThat(e.pendiente?.iniciando&&e.pendiente.marca===marker&&versionOf(e.pendiente.paquete)===v);
   e.anterior=e.actual;e.actual=e.pendiente.paquete;e.pendiente=null
  });
  clearTimeout(timer);trialRun=null;
  return true
 }
 function fail(){
  if(!trialRun)return;
  clearTimeout(timer);
  // Keep the startup flag so the next load can roll back the attempt.
  location.reload()
 }
 async function openPanel(p){
  const v=versionOf(p);
  const d=await validateIndex(p.indice,v);
  requireThat(p.archivo instanceof Blob&&p.archivo.size===d.bytes);
  const bytes=new Uint8Array(await p.archivo.arrayBuffer());
  await verifyHTML(bytes,d);
  const html=decode(bytes);
  requireThat(html.includes('const clavePortatil='+JSON.stringify(clavePortatil)+';'));
  const doc=new DOMParser().parseFromString(html,'text/html');
  requireThat(doc.querySelector('meta[name="taller-version"]')?.content===v&&
   doc.querySelectorAll('script[type="application/x-taller"]').length===3&&doc.getElementById('gestorPortatil'));
  doc.getElementById('gestorPortatil').remove();
  document.documentElement.replaceWith(document.adoptNode(doc.documentElement));
  versionInUse=v
 }
 async function select(){
  const state=await transaction(false,e=>e);
  let pending=state.pendiente;
  if(pending){
   if(!pending.iniciando&&larger(versionOf(pending.paquete),base)){
    await transaction(true,e=>{
     requireThat(e.pendiente?.marca===pending.marca&&!e.pendiente.iniciando);
     e.pendiente.iniciando=true
    });
    try{
     await openPanel(pending.paquete);
     trialRun=pending.marca;
     timer=setTimeout(fail,45000);
     return
    }catch{/* Invalid signature or damaged storage. Fall back to the previous copy. */}
   }
   await transaction(true,e=>{if(e.pendiente?.marca===pending.marca)e.pendiente=null})
  }
  for(const p of [state.actual,state.anterior]){
   if(!p||!larger(versionOf(p),base))continue;
   try{
    await openPanel(p);
    return
   }catch{
    await transaction(true,e=>{
     if(versionOf(e.actual)===versionOf(p)){e.actual=e.anterior;e.anterior=null}
    })
   }
  }
 }
 function startUp(){
  const scripts=Array.from(document.querySelectorAll('script[type="application/x-taller"]'));
  for(const scriptData of scripts){
   const script=document.createElement('script');
   script.text=scriptData.textContent;
   scriptData.replaceWith(script)
  }
 }
 if(!clavePortatil||location.protocol!=='file:'||location.hash.startsWith('#taller=')){startUp();return}
 window.tallerPortatil=Object.freeze({descargar:download,confirmar:confirmAction,fallar:fail});
 select().catch(()=>{/* The local base game remains playable if storage fails. */}).finally(startUp)
})();
