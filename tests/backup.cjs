// node tests/backup.cjs. Storage, the launcher and GitHub are in-memory test doubles.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const codeValue=['backup','updates'].map(name=>
 fs.readFileSync(require.resolve('../src/laboratory/'+name+'.js'),'utf8')).join('\n');
const pref='tallerInventosRemake.',marker='TallerSantiago.actualizacionPendiente.v1';
const another='ajustesDeOtraAplicacion',manual=pref+'manual',journal=pref+'sala.diario.v1',journeyData=pref+'aventura.v1';
const privateKeys=[journal,...['bitacora','notas','borradorFicha','borradorNota'].map(k=>pref+'sala.'+k+'.v1')];
const aside=[...privateKeys,manual,pref+'cielo.copia','TallerRemake.garaje.v1.respaldo.1700000000000'];
const version='1.6.0',newEntry='1.7.0',sourceFile='Taller-Santiago-v'+newEntry+'.html';
const offer={tag_name:'v'+newEntry,prerelease:false,draft:false,assets:[{
 name:sourceFile,size:50000,digest:'sha256:'+'a'.repeat(64),state:'uploaded',
 browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+newEntry+'/'+sourceFile
}]};
function profile(){
 const state={base:new Map(),local:new Map(),escrituras:[],avisos:[],peticiones:[],recargas:0};
 const data={
  [pref+'logros.v1']:Array.from({length:17},(_,i)=>i===0),[pref+'misiones.v1']:['BD6003'],
  [pref+'wardrobe.v1']:{look:{outfit:3,hair:2,accessory:1},progress:{missions:8,stories:[7,0,0]}},
  [pref+'space.v1']:{id:'mars',docked:true,parts:{hull:0,engine:0,tank:0,suit:0},stamps:[0,0,0,3]},
  [pref+'misiones-garaje.v1']:[6,12],[pref+'misiones-hangar.v1']:[50],[journeyData]:{x:300,zona:1},
  [pref+'aventuraActiva.v1']:'tren',[pref+'cielo.v1']:{version:1,resueltos:['M01-01']},
  [pref+'tren.v1']:{ganados:['R01-01']},[pref+'tinta.v1']:{ganados:['D01-01']},
  [pref+'central.v1']:{casos:[2]},[pref+'expedicion.v1']:{rutas:[1]},[pref+'album.v1']:[{title:'Diseño'}],[pref+'voz']:true,
  [pref+'efectos.v1']:false,[pref+'bienvenida.v1']:true,[pref+'cielo.intro.v1']:true,
  [pref+'sala.bitacora.v1']:[],[journal]:[{nota:'Hoy'}],[pref+'sala.notas.v1']:[],
  [pref+'sala.patentes.v1']:[],[pref+'sala.borradorFicha.v1']:{},[pref+'sala.borradorNota.v1']:'Texto',
  ...Object.fromEntries(['garaje','hangar','aparatos','maquinas'].map(n=>[pref+'invento.'+n+'.v1',{}])),
  'TallerRemake.garaje.v1':{notas:['Mi coche']},'taller.remake.aviacion.v1':{model:[1]},
  'taller.remake.maquinas.v1':{},'taller.remake.maquinas.santiago.v1':{},
  'taller.remake.circuitos.v1':[[0,1]],'taller.remake.circuitos.v1.sonido':false,
  'taller.remake.planos.v1':{},...Object.fromEntries([0,1,2,3].map(i=>['taller.remake.planos.v1.'+i,{v:1,parts:[]}])),
  [manual]:{copia:{[journeyData]:'{}'}},[pref+'cielo.copia']:{version:1}
 };
 for(const [k,v] of Object.entries(data))state.local.set(k,JSON.stringify(v));
 state.local.set('TallerRemake.garaje.v1.respaldo.1700000000000','Antiguo archivo truncado {');
 state.catalogo={revision:1,misiones:[{id:'prueba',completada:true},{id:'segunda',completada:false}]};
 state.local.set(another,'no pertenece al taller');
 return state
}
function openPanel(e,v=version,isInstalled=true,route='/TallerSantiago/Juego/Santiago.html'){
 const localStorage={
  get length(){return e.local.size},key:i=>[...e.local.keys()][i]??null,
  getItem(k){if(e.sinLectura)throw Error('sin acceso');return e.local.get(k)??null},
  setItem(k,val){e.escrituras.push(k);if(k!==e.noEscribir)e.local.set(k,val)},
  removeItem(k){e.escrituras.push(k);if(k!==e.noEscribir)e.local.delete(k)}
 };
 const indexedDB={open(name){
  assert.equal(name,'TallerSantiago.respaldo.v1');
  const request={};
  queueMicrotask(()=>{
   if(e.bloqueo)return request.onblocked();
   request.result={close(){},createObjectStore(){},transaction(_,mode){
    const tx={objectStore(){return {
     get(k){const req={result:structuredClone(e.base.get(k))};queueMicrotask(()=>tx.oncomplete());return req},
     delete(k){
      assert.equal(mode,'readwrite');
      queueMicrotask(()=>{if(!e.omitir)e.base.delete(k);tx.oncomplete()});
      return {}
     },
     put(r,k){
      assert.equal(mode,'readwrite');
      const req={result:k};
      queueMicrotask(()=>{
       if(e.abortar)return tx.onabort();
       if(!e.omitir)e.base.set(k,structuredClone(r));
       tx.oncomplete()
      });
      return req
     }
    }}};
    return tx
   }};
   if(!e.base.size)request.onupgradeneeded();
   request.onsuccess()
  });
  return request
 }};
 const ctx={setTimeout,clearTimeout,AbortController,TextEncoder,crypto:globalThis.crypto,
  misionesExtra:{async estado(){if(e.catalogoIlegible)throw Error('Sin acceso al catálogo');return structuredClone(e.catalogo)},
   async borrarLogros(){for(const m of e.catalogo.misiones)m.completada=false}},
  introKey:pref+'intro.v2',sessionStorage:{removeItem(k){assert.equal(k,pref+'intro.v2')}},
  pendingWrites:new Map(),navigator:e.navigator,
  document:{querySelector:()=>({content:v})},
  location:{protocol:'file:',hash:isInstalled?'#taller=3178.'+'a'.repeat(64):'',pathname:route,reload(){e.recargas++}},
  canSave:true,cur:-1,dialogue:s=>e.avisos.push(s),
  saveJourney:()=>!e.sinViaje,retrySaved:()=>!e.pendientes,localStorage,indexedDB,
  fetch:async(url,op)=>{
   let data;
   if(url.startsWith('https://api.github.com/'))data=[offer];
   else{
    assert.equal(op.method,'POST');
    assert(url.startsWith('http://127.0.0.1:3178/'));
    e.peticiones.push(url.split('/').slice(-2).join('/'));
    if(e.corte)throw Error('lanzador interrumpido');
    data={ok:!e.rechazar,actualizado:v===newEntry}
   }
   return {ok:true,json:async()=>data}
  }
 };
 ctx.window=ctx;
 vm.runInNewContext(codeValue,ctx);
 return ctx
}
async function startUp(e){
 const p=openPanel(e);
 assert(await p.actualizaciones.listo());
 assert.equal((await p.actualizaciones.buscar()).version,newEntry);
 return p
}
async function update(e){
 const p=await startUp(e);
 await p.actualizaciones.instalar(newEntry);
 assert.equal(e.recargas,1);
 assert(e.local.has(marker));
 return p
}
async function tests(){
 // A lost reply can occur before or after the launcher swaps the game.
 for(const launched of [version,newEntry]){
  const interrupted=profile(),before=new Map(interrupted.local);
  const current=await startUp(interrupted);
  interrupted.corte=true;
  await assert.rejects(current.actualizaciones.instalar(newEntry),error=>error.restartRequired===true);
  assert(interrupted.local.has(marker));
  assert.equal(interrupted.recargas,0);
  interrupted.corte=false;
  assert(await openPanel(interrupted,launched).actualizaciones.listo());
  assert.deepEqual(interrupted.local,before);
 }
 const e=profile(),original=new Map(e.local);
 await update(e);
 assert.deepEqual(e.peticiones,['listo/'+version,'instalar/'+newEntry]);
 const point=[...e.base.values()][0].punto;
 for(const [k,v] of original)if(k!==another&&!aside.includes(k))assert.equal(point.datos[k],v,k);
 for(const k of aside)assert(!Object.hasOwn(point.datos,k),k);
 assert(!Object.hasOwn(point.datos,another));
 const q=openPanel(e,newEntry);
 assert(await q.actualizaciones.listo());
 assert(!e.local.has(marker));
 assert.equal(e.peticiones.at(-1),'listo/'+newEntry);
 assert.deepEqual(e.local,original);
 const copy=await q.backup.estado();
 assert(copy.disponible&&Date.parse(copy.fecha));
 const blueprint='taller.remake.planos.v1.3';
 e.local.set(blueprint,'{"nuevo":true}');
 e.local.set(pref+'misiones.v1','["BD6010"]');
 e.local.set(journal,'[{"nota":"Mañana"}]');
 e.local.set(pref+'sala.notas.v1','[{"q":"Actual"}]');
 e.local.delete(pref+'sala.borradorNota.v1');
 e.local.set(manual,'{"copia":"posterior"}');
 e.local.set(another,'cambio ajeno');
 const beforeRestore=new Map(e.local);
 e.noEscribir=blueprint;
 await assert.rejects(q.backup.recuperar(),/recuperar/);
 assert.deepEqual(e.local,beforeRestore);
 e.noEscribir=null;
 await q.backup.recuperar();
 assert.equal(e.local.get(blueprint),original.get(blueprint));
 for(const k of [another,...aside])assert.equal(e.local.get(k),beforeRestore.get(k));
 assert(!e.escrituras.some(k=>[another,manual,pref+'cielo.copia'].includes(k)||k.includes('.respaldo.17')));
 await openPanel(e,newEntry).backup.recuperar();
 assert.deepEqual(e.local,beforeRestore,'La partida sustituida se recupera con la misma opción');

 for(const errorState of ['bloqueo','abortar','omitir','sinViaje','pendientes','noEscribir','sinLectura','catalogoIlegible']){
  const data=profile(),a=await startUp(data);
  data[errorState]=errorState==='noEscribir'?marker:true;
  await assert.rejects(a.actualizaciones.instalar(newEntry));
  assert.deepEqual(data.peticiones,['listo/'+version],errorState);
  assert.deepEqual(data.local,original,errorState);
  assert.equal(data.recargas,0)
 }
 for(const caseData of ['logro','catalogo','incompleto','ilegible','revision','apiAusente']){
  const data=profile();
  data.catalogo.revision=2;
  await update(data);
  const copy=structuredClone(data.base);
  const opening=openPanel(data,newEntry);
  if(caseData==='logro')data.catalogo.misiones[0].completada=false;
  if(caseData==='catalogo')data.catalogo={revision:0,misiones:[]};
  if(caseData==='incompleto')data.catalogo.misiones.pop();
  if(caseData==='ilegible')data.catalogoIlegible=true;
  if(caseData==='revision')data.catalogo.revision=1;
  if(caseData==='apiAusente')delete opening.misionesExtra;
  const intact=structuredClone(data.catalogo);
  await assert.rejects(opening.backup.comprobar(newEntry));
  assert.equal(await opening.actualizaciones.listo(),false,caseData);
  assert.deepEqual(data.peticiones,['listo/'+version,'instalar/'+newEntry],caseData);
  assert.deepEqual(data.base,copy,caseData);
  assert.deepEqual(data.catalogo,intact,caseData)
 }
 const initial=profile();
 initial.catalogo={revision:0,misiones:[]};
 await update(initial);
 assert(await openPanel(initial,newEntry).actualizaciones.listo());
 const extra=profile();
 await update(extra);
 extra.catalogo.revision++;
 extra.catalogo.misiones.reverse();
 extra.catalogo.misiones[0].completada=true;
 extra.catalogo.misiones.push({id:'nueva',completada:false});
 assert(await openPanel(extra,newEntry).actualizaciones.listo());
 const verified=structuredClone(extra.base);
 extra.catalogoIlegible=true;
 await assert.rejects(openPanel(extra,newEntry).backup.preparar(newEntry,'1.8.0'));
 assert.deepEqual(extra.base,verified);
 for(const errorState of ['perdida','mutacion','sinMarca','sinBase','sinLectura','corrupcion','version','pendientes']){
  const data=profile();
  await update(data);
  if(errorState==='perdida')data.local.delete(pref+'tren.v1');
  if(errorState==='mutacion')data.local.set(pref+'logros.v1','[]');
  if(errorState==='sinMarca')data.local.delete(marker);
  if(errorState==='sinBase')data.base.clear();
  if(errorState==='corrupcion')[...data.base.values()][0].punto.datos[journeyData]='{}';
  if(errorState==='sinLectura'||errorState==='pendientes')data[errorState]=true;
  const other=openPanel(data,errorState==='version'?'2.0.0':newEntry);
  assert.equal(await other.actualizaciones.listo(),false,errorState);
  assert.deepEqual(data.peticiones,['listo/'+version,'instalar/'+newEntry],errorState);
  assert.equal(data.local.get(manual),original.get(manual));
  if(errorState==='perdida'){
   await other.backup.recuperar();
   assert.deepEqual(data.local,original)
  }
 }
 const rejection=profile(),r=await startUp(rejection);
 rejection.rechazar=true;
 await assert.rejects(r.actualizaciones.instalar(newEntry));
 assert(!rejection.local.has(marker));
 rejection.rechazar=false;await r.actualizaciones.instalar(newEntry);
 assert.equal(rejection.recargas,1);
 const lap=openPanel(rejection,version);
 assert(await lap.actualizaciones.listo());
 assert(!rejection.local.has(marker));
 const portable=profile(),other=openPanel(portable,version,false);
 assert.equal(await other.actualizaciones.listo(),false);
 assert.equal((await other.backup.estado()).disponible,false);
 await assert.rejects(other.backup.recuperar());
 assert.equal(portable.peticiones.length,0);
 assert.equal((await openPanel(e,newEntry,false,'/otra.html').backup.estado()).disponible,false);
 // An update started in 1.8 still checks all data,
 // but restoring that backup neither recovers deleted text nor overwrites new entries.
 const oldEntry=profile();
 await update(oldEntry);
 const old=[...oldEntry.base.values()][0].punto;
 for(const k of aside)old.datos[k]=oldEntry.local.get(k);
 old.sello=require('node:crypto').createHash('sha256').update(JSON.stringify([old.fecha,old.origen,old.destino,old.datos,old.extras])).digest('hex');
 oldEntry.local.set(marker,old.sello);
 const migration=openPanel(oldEntry,newEntry);
 assert(await migration.actualizaciones.listo());
 oldEntry.local.delete(journal);
 oldEntry.local.set(pref+'sala.notas.v1','["nuevas notas"]');
 await migration.backup.recuperar();
 assert(!oldEntry.local.has(journal));
 assert.equal(oldEntry.local.get(pref+'sala.notas.v1'),'["nuevas notas"]');
 // Limit deletion to the current scope. Leave other paths alone and avoid open-ended prefixes.
 const deleteItem=profile();
 await update(deleteItem);
 const p=openPanel(deleteItem,newEntry);
 deleteItem.base.set('/otra.html',{fichero:'otro'});
 deleteItem.local.set(pref+'otro','dejar');
 deleteItem.local.set(pref+'sala.diarioActivo.v1','false');
 deleteItem.omitir=true;
 await assert.rejects(p.backup.borrar(),/incompleto/);
 assert(deleteItem.local.has(manual));
 deleteItem.omitir=false;
 p.pendingWrites.set(journal,[]);
 await p.backup.borrar();
 assert.equal(p.pendingWrites.size,0);
 assert.deepEqual([...deleteItem.local],[[another,'no pertenece al taller'],[pref+'otro','dejar']]);
 assert.deepEqual([...deleteItem.base],[['/otra.html',{fichero:'otro'}]]);
 assert.equal(deleteItem.catalogo.misiones.length,2);
 assert(deleteItem.catalogo.misiones.every(x=>!x.completada));
 // Neither restore path may replace a game still open in a second tab.
 const busy=profile();
 await update(busy);
 busy.local.set(blueprint,'{"nuevo":true}');
 busy.navigator={locks:{request:(name,options,fn)=>Promise.resolve().then(()=>fn(options.mode==='shared'?{}:null))}};
 const inUse=openPanel(busy,newEntry),current=new Map(busy.local);
 await assert.rejects(inUse.backup.recuperar(),/otras ventanas/);
 await assert.rejects(inUse.backup.recuperarManual(point.datos),/otras ventanas/);
 assert.deepEqual(busy.local,current);
 assert.equal(inUse.backup.ocupado,false);
 console.log('Respaldo · Claves de juego, recuperación reversible, diario y copia manual, cuota, corrupción, confirmación de versión y misiones adicionales.')
}
tests().catch(e=>{console.error(e);process.exitCode=1});
