// node tests/respaldo.cjs. El almacenamiento, el lanzador y GitHub son dobles en memoria.
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const codigo=['respaldo','actualizaciones'].map(nombre=>
 fs.readFileSync(require.resolve('../src/laboratorio/'+nombre+'.js'),'utf8')).join('\n');
const pref='tallerInventosRemake.',marca='TallerSantiago.actualizacionPendiente.v1';
const otra='ajustesDeOtraAplicacion',manual=pref+'manual',diario=pref+'sala.diario.v1',viaje=pref+'aventura.v1';
const privadas=[diario,...['bitacora','notas','borradorFicha','borradorNota'].map(k=>pref+'sala.'+k+'.v1')];
const aparte=[...privadas,manual,pref+'cielo.copia','TallerRemake.garaje.v1.respaldo.1700000000000'];
const version='1.6.0',nueva='1.7.0',archivo='Taller-Santiago-v'+nueva+'.html';
const oferta={tag_name:'v'+nueva,prerelease:false,draft:false,assets:[{
 name:archivo,size:50000,digest:'sha256:'+'a'.repeat(64),state:'uploaded',
 browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+nueva+'/'+archivo
}]};
function perfil(){
 const estado={base:new Map(),local:new Map(),escrituras:[],avisos:[],peticiones:[],recargas:0};
 const datos={
  [pref+'logros.v1']:Array.from({length:17},(_,i)=>i===0),[pref+'misiones.v1']:['BD6003'],
  [pref+'misiones-garaje.v1']:[6,12],[pref+'misiones-hangar.v1']:[50],[viaje]:{x:300,zona:1},
  [pref+'aventuraActiva.v1']:'tren',[pref+'cielo.v1']:{version:1,resueltos:['M01-01']},
  [pref+'tren.v1']:{ganados:['R01-01']},[pref+'tinta.v1']:{ganados:['D01-01']},
  [pref+'central.v1']:{casos:[2]},[pref+'expedicion.v1']:{rutas:[1]},[pref+'album.v1']:[{title:'Diseño'}],[pref+'voz']:true,
  [pref+'efectos.v1']:false,[pref+'bienvenida.v1']:true,[pref+'cielo.intro.v1']:true,
  [pref+'sala.bitacora.v1']:[],[diario]:[{nota:'Hoy'}],[pref+'sala.notas.v1']:[],
  [pref+'sala.patentes.v1']:[],[pref+'sala.borradorFicha.v1']:{},[pref+'sala.borradorNota.v1']:'Texto',
  ...Object.fromEntries(['garaje','hangar','aparatos','maquinas'].map(n=>[pref+'invento.'+n+'.v1',{}])),
  'TallerRemake.garaje.v1':{notas:['Mi coche']},'taller.remake.aviacion.v1':{model:[1]},
  'taller.remake.maquinas.v1':{},'taller.remake.maquinas.santiago.v1':{},
  'taller.remake.circuitos.v1':[[0,1]],'taller.remake.circuitos.v1.sonido':false,
  'taller.remake.planos.v1':{},...Object.fromEntries([0,1,2,3].map(i=>['taller.remake.planos.v1.'+i,{v:1,parts:[]}])),
  [manual]:{copia:{[viaje]:'{}'}},[pref+'cielo.copia']:{version:1}
 };
 for(const [k,v] of Object.entries(datos))estado.local.set(k,JSON.stringify(v));
 estado.local.set('TallerRemake.garaje.v1.respaldo.1700000000000','Antiguo archivo truncado {');
 estado.catalogo={revision:1,misiones:[{id:'prueba',completada:true},{id:'segunda',completada:false}]};
 estado.local.set(otra,'no pertenece al taller');
 return estado
}
function abrir(e,v=version,instalada=true,ruta='/TallerSantiago/Juego/Santiago.html'){
 const localStorage={
  get length(){return e.local.size},key:i=>[...e.local.keys()][i]??null,
  getItem(k){if(e.sinLectura)throw Error('sin acceso');return e.local.get(k)??null},
  setItem(k,val){e.escrituras.push(k);if(k!==e.noEscribir)e.local.set(k,val)},
  removeItem(k){e.escrituras.push(k);if(k!==e.noEscribir)e.local.delete(k)}
 };
 const indexedDB={open(nombre){
  assert.equal(nombre,'TallerSantiago.respaldo.v1');
  const solicitud={};
  queueMicrotask(()=>{
   if(e.bloqueo)return solicitud.onblocked();
   solicitud.result={close(){},createObjectStore(){},transaction(_,modo){
    const tx={objectStore(){return {
     get(k){const req={result:structuredClone(e.base.get(k))};queueMicrotask(()=>tx.oncomplete());return req},
     delete(k){
      assert.equal(modo,'readwrite');
      queueMicrotask(()=>{if(!e.omitir)e.base.delete(k);tx.oncomplete()});
      return {}
     },
     put(r,k){
      assert.equal(modo,'readwrite');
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
   if(!e.base.size)solicitud.onupgradeneeded();
   solicitud.onsuccess()
  });
  return solicitud
 }};
 const ctx={setTimeout,clearTimeout,AbortController,TextEncoder,crypto:globalThis.crypto,
  misionesExtra:{async estado(){if(e.catalogoIlegible)throw Error('Sin acceso al catálogo');return structuredClone(e.catalogo)},
   async borrarLogros(){for(const m of e.catalogo.misiones)m.completada=false}},
  claveIntro:pref+'intro.v2',sessionStorage:{removeItem(k){assert.equal(k,pref+'intro.v2')}},
  pendientesDeGuardado:new Map(),
  document:{querySelector:()=>({content:v})},
  location:{protocol:'file:',hash:instalada?'#taller=3178.'+'a'.repeat(64):'',pathname:ruta,reload(){e.recargas++}},
  canSave:true,cur:-1,dialogo:s=>e.avisos.push(s),
  guardarViaje:()=>!e.sinViaje,reintentarGuardado:()=>!e.pendientes,localStorage,indexedDB,
  fetch:async(url,op)=>{
   let data;
   if(url.startsWith('https://api.github.com/'))data=[oferta];
   else{
    assert.equal(op.method,'POST');
    assert(url.startsWith('http://127.0.0.1:3178/'));
    e.peticiones.push(url.split('/').slice(-2).join('/'));
    if(e.corte)throw Error('lanzador interrumpido');
    data={ok:!e.rechazar,actualizado:v===nueva}
   }
   return {ok:true,json:async()=>data}
  }
 };
 ctx.window=ctx;
 vm.runInNewContext(codigo,ctx);
 return ctx
}
async function iniciar(e){
 const p=abrir(e);
 assert(await p.actualizaciones.listo());
 assert.equal((await p.actualizaciones.buscar()).version,nueva);
 return p
}
async function actualizar(e){
 const p=await iniciar(e);
 await p.actualizaciones.instalar(nueva);
 assert.equal(e.recargas,1);
 assert(e.local.has(marca));
 return p
}
async function pruebas(){
 const e=perfil(),original=new Map(e.local);
 await actualizar(e);
 assert.deepEqual(e.peticiones,['listo/'+version,'instalar/'+nueva]);
 const punto=[...e.base.values()][0].punto;
 for(const [k,v] of original)if(k!==otra&&!aparte.includes(k))assert.equal(punto.datos[k],v,k);
 for(const k of aparte)assert(!Object.hasOwn(punto.datos,k),k);
 assert(!Object.hasOwn(punto.datos,otra));
 const q=abrir(e,nueva);
 assert(await q.actualizaciones.listo());
 assert(!e.local.has(marca));
 assert.equal(e.peticiones.at(-1),'listo/'+nueva);
 assert.deepEqual(e.local,original);
 const copia=await q.respaldo.estado();
 assert(copia.disponible&&Date.parse(copia.fecha));
 const plano='taller.remake.planos.v1.3';
 e.local.set(plano,'{"nuevo":true}');
 e.local.set(pref+'misiones.v1','["BD6010"]');
 e.local.set(diario,'[{"nota":"Mañana"}]');
 e.local.set(pref+'sala.notas.v1','[{"q":"Actual"}]');
 e.local.delete(pref+'sala.borradorNota.v1');
 e.local.set(manual,'{"copia":"posterior"}');
 e.local.set(otra,'cambio ajeno');
 const antesDeRecuperar=new Map(e.local);
 e.noEscribir=plano;
 await assert.rejects(q.respaldo.recuperar(),/recuperar/);
 assert.deepEqual(e.local,antesDeRecuperar);
 e.noEscribir=null;
 await q.respaldo.recuperar();
 assert.equal(e.local.get(plano),original.get(plano));
 for(const k of [otra,...aparte])assert.equal(e.local.get(k),antesDeRecuperar.get(k));
 assert(!e.escrituras.some(k=>[otra,manual,pref+'cielo.copia'].includes(k)||k.includes('.respaldo.17')));
 await abrir(e,nueva).respaldo.recuperar();
 assert.deepEqual(e.local,antesDeRecuperar,'La partida sustituida se recupera con la misma opción');

 for(const falla of ['bloqueo','abortar','omitir','sinViaje','pendientes','noEscribir','sinLectura','catalogoIlegible']){
  const datos=perfil(),a=await iniciar(datos);
  datos[falla]=falla==='noEscribir'?marca:true;
  await assert.rejects(a.actualizaciones.instalar(nueva));
  assert.deepEqual(datos.peticiones,['listo/'+version],falla);
  assert.deepEqual(datos.local,original,falla);
  assert.equal(datos.recargas,0)
 }
 for(const caso of ['logro','catalogo','incompleto','ilegible','revision','apiAusente']){
  const datos=perfil();
  datos.catalogo.revision=2;
  await actualizar(datos);
  const copia=structuredClone(datos.base);
  const apertura=abrir(datos,nueva);
  if(caso==='logro')datos.catalogo.misiones[0].completada=false;
  if(caso==='catalogo')datos.catalogo={revision:0,misiones:[]};
  if(caso==='incompleto')datos.catalogo.misiones.pop();
  if(caso==='ilegible')datos.catalogoIlegible=true;
  if(caso==='revision')datos.catalogo.revision=1;
  if(caso==='apiAusente')delete apertura.misionesExtra;
  const intacto=structuredClone(datos.catalogo);
  await assert.rejects(apertura.respaldo.comprobar(nueva));
  assert.equal(await apertura.actualizaciones.listo(),false,caso);
  assert.deepEqual(datos.peticiones,['listo/'+version,'instalar/'+nueva],caso);
  assert.deepEqual(datos.base,copia,caso);
  assert.deepEqual(datos.catalogo,intacto,caso)
 }
 const inicial=perfil();
 inicial.catalogo={revision:0,misiones:[]};
 await actualizar(inicial);
 assert(await abrir(inicial,nueva).actualizaciones.listo());
 const extra=perfil();
 await actualizar(extra);
 extra.catalogo.revision++;
 extra.catalogo.misiones.reverse();
 extra.catalogo.misiones[0].completada=true;
 extra.catalogo.misiones.push({id:'nueva',completada:false});
 assert(await abrir(extra,nueva).actualizaciones.listo());
 const verificada=structuredClone(extra.base);
 extra.catalogoIlegible=true;
 await assert.rejects(abrir(extra,nueva).respaldo.preparar(nueva,'1.8.0'));
 assert.deepEqual(extra.base,verificada);
 for(const falla of ['perdida','mutacion','sinMarca','sinBase','sinLectura','corrupcion','version','pendientes']){
  const datos=perfil();
  await actualizar(datos);
  if(falla==='perdida')datos.local.delete(pref+'tren.v1');
  if(falla==='mutacion')datos.local.set(pref+'logros.v1','[]');
  if(falla==='sinMarca')datos.local.delete(marca);
  if(falla==='sinBase')datos.base.clear();
  if(falla==='corrupcion')[...datos.base.values()][0].punto.datos[viaje]='{}';
  if(falla==='sinLectura'||falla==='pendientes')datos[falla]=true;
  const otro=abrir(datos,falla==='version'?'2.0.0':nueva);
  assert.equal(await otro.actualizaciones.listo(),false,falla);
  assert.deepEqual(datos.peticiones,['listo/'+version,'instalar/'+nueva],falla);
  assert.equal(datos.local.get(manual),original.get(manual));
  if(falla==='perdida'){
   await otro.respaldo.recuperar();
   assert.deepEqual(datos.local,original)
  }
 }
 const rechazo=perfil(),r=await iniciar(rechazo);
 rechazo.rechazar=true;
 await assert.rejects(r.actualizaciones.instalar(nueva));
 assert(!rechazo.local.has(marca));
 rechazo.rechazar=false;await r.actualizaciones.instalar(nueva);
 assert.equal(rechazo.recargas,1);
 const vuelta=abrir(rechazo,version);
 assert(await vuelta.actualizaciones.listo());
 assert(!rechazo.local.has(marca));
 const portatil=perfil(),otro=abrir(portatil,version,false);
 assert.equal(await otro.actualizaciones.listo(),false);
 assert.equal((await otro.respaldo.estado()).disponible,false);
 await assert.rejects(otro.respaldo.recuperar());
 assert.equal(portatil.peticiones.length,0);
 assert.equal((await abrir(e,nueva,false,'/otra.html').respaldo.estado()).disponible,false);
 // Una actualización iniciada con 1.8 todavía coteja todos los datos,
 // pero recuperar esa copia no repone textos eliminados ni deshace nuevos.
 const antigua=perfil();
 await actualizar(antigua);
 const viejo=[...antigua.base.values()][0].punto;
 for(const k of aparte)viejo.datos[k]=antigua.local.get(k);
 viejo.sello=require('node:crypto').createHash('sha256').update(JSON.stringify([viejo.fecha,viejo.origen,viejo.destino,viejo.datos,viejo.extras])).digest('hex');
 antigua.local.set(marca,viejo.sello);
 const migracion=abrir(antigua,nueva);
 assert(await migracion.actualizaciones.listo());
 antigua.local.delete(diario);
 antigua.local.set(pref+'sala.notas.v1','["nuevas notas"]');
 await migracion.respaldo.recuperar();
 assert(!antigua.local.has(diario));
 assert.equal(antigua.local.get(pref+'sala.notas.v1'),'["nuevas notas"]');
 // Borrado por ámbito. No se toca otra ruta ni se usa un prefijo abierto.
 const eliminar=perfil();
 await actualizar(eliminar);
 const p=abrir(eliminar,nueva);
 eliminar.base.set('/otra.html',{fichero:'otro'});
 eliminar.local.set(pref+'otro','dejar');
 eliminar.local.set(pref+'sala.diarioActivo.v1','false');
 eliminar.omitir=true;
 await assert.rejects(p.respaldo.borrar(),/incompleto/);
 assert(eliminar.local.has(manual));
 eliminar.omitir=false;
 p.pendientesDeGuardado.set(diario,[]);
 await p.respaldo.borrar();
 assert.equal(p.pendientesDeGuardado.size,0);
 assert.deepEqual([...eliminar.local],[[otra,'no pertenece al taller'],[pref+'otro','dejar']]);
 assert.deepEqual([...eliminar.base],[['/otra.html',{fichero:'otro'}]]);
 assert.equal(eliminar.catalogo.misiones.length,2);
 assert(eliminar.catalogo.misiones.every(x=>!x.completada));
 console.log('Respaldo · Claves de juego, recuperación reversible, diario y copia manual, cuota, corrupción, confirmación de versión y misiones adicionales.')
}
pruebas().catch(e=>{console.error(e);process.exitCode=1});
