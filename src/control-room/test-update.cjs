// node control-room/test-update.cjs. All responses are local and simulated.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('./index.html'),'utf8');
const source=html.split('<script>')[1].split('</script>')[0].replace('@@INVENTOS@@','[]');
function room(api,backup,close){
 const nodes={},listeners={};
 function el(id){
  assert(html.includes('id="'+id+'"'),id);
  return nodes[id]??={focus(){},setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},click(){return this.onclick()}};
 }
 const parent={actualizaciones:api,backup,close,home(){throw Error('Salida accidental')},readSession:(k,d)=>d,progress:()=>[],album:()=>[]};
 const ctx=vm.createContext({parent,document:{getElementById:el},clearInterval(){},setTimeout(fn){fn()},addEventListener(k,fn){listeners[k]=fn}});
 vm.runInContext(source,ctx);
 const press=id=>el(id).click(),esc=()=>listeners.keydown({key:'Escape',preventDefault(){}});
 press('actualizarJuego');
 return {el,pulsar:press,esc}
}
async function verifyLauncherDelay(){
 const code=fs.readFileSync(require.resolve('../laboratory/updates.js'),'utf8');
 // Model the local launcher's first disk read, without waiting in real time.
 for(const [elapsed,expected] of [[16500,true],[120000,false]]){
  const events=[],token='a'.repeat(64);
  const window={backup:{comprobar:async()=>42,cerrar:id=>events.push(id)}};
  let timer;
  vm.runInNewContext(code,{window,document:{querySelector:()=>({content:'2.1.0'})},
   location:{protocol:'file:',hash:'#taller=4040.'+token},retrySaved:()=>true,canSave:true,cur:0,
   setTimeout:(abort,limit)=>timer={abort,limit},clearTimeout:()=>{},AbortController,
   fetch:async(url,{signal})=>{
    events.push(url);
    if(elapsed>=timer.limit)timer.abort();
    signal.throwIfAborted();
    return {ok:true,json:async()=>({ok:true})}
   }});
  assert.equal(await window.actualizaciones.listo(),expected,'Launcher response after '+elapsed+' ms');
  assert.deepEqual(events,['http://127.0.0.1:4040/'+token+'/listo/2.1.0',...(expected?[42]:[])])
 }
}
async function verifyInstalledErrors(){
 const updates=fs.readFileSync(require.resolve('../laboratory/updates.js'),'utf8');
 const presentation=fs.readFileSync(require.resolve('../i18n/presentation.js'),'utf8');
 const translations=['en-US','pt-BR'].map(locale=>{
  const window={},document={documentElement:{nodeType:1,matches:()=>false,hasAttributes:()=>false}};
  class MutationObserver {observe(){} disconnect(){}}
  vm.runInNewContext(presentation,{window,document,MutationObserver});
  const dictionary=require('../../locales/'+locale+'/messages.json');
  return window.installTranslations({locale,dictionary})
 });
 const name='Taller-Santiago-v2.2.0.html',url='https://github.com/arenascar06/santiago-workstation/releases/download/v2.2.0/';
 const asset={name,browser_download_url:url+name,state:'uploaded',size:167228669,digest:'sha256:'+'a'.repeat(64)};
 const release={tag_name:'v2.2.0',draft:false,prerelease:false,assets:[asset]};
 // A release without a validated asset cannot supply a manual download.
 const testWindow={};
 vm.runInNewContext(updates,{window:testWindow,document:{querySelector:()=>({content:'1.8.0'})},
  location:{protocol:'file:',hash:'#taller=4040.'+'a'.repeat(64)},AbortController,setTimeout,clearTimeout,
  fetch:async()=>({ok:true,json:async()=>[{...release,assets:[]}]})
 });
 const missing=room(testWindow.actualizaciones);
 await missing.pulsar('buscarActualizacion');
 const warning=missing.el('textoActualizacion').textContent;
 assert.match(warning,/compatible/);
 assert.doesNotMatch(warning,/instalador/i);
 assert.throws(()=>testWindow.actualizaciones.manual('2.2.0'),/compatible/);
 await missing.pulsar('descargaManual');
 const help=missing.el('textoActualizacion').textContent;
 assert.match(help,/publicación oficial/);
 for(const text of [warning,help]){
  assert.doesNotMatch(text,/instalador|Taller-Santiago-|https?:/i);
  for(const translate of translations)assert.notEqual(translate(text),text);
 }
 const cases=['metadata','index','download','timeout','validation','storage','replace','startup','unknown'];
 for(const duringStartup of [true,false])for(const [reply,expected] of [
  ...cases.map(code=>[{ok:false,code},code]),[{ok:false},'legacy'],
  [{ok:false,code:'private URL'},'unknown'],[{ok:false,code:'__proto__'},'unknown'],
  [null,'bridge'],[{ok:'false'},'bridge']
 ]){
  const closed=[],messages=[],window={backup:{comprobar:async()=>duringStartup?42:null,
   preparar:async()=>42,cerrar:id=>{if(id)closed.push(id)}}};
  let reloads=0,installs=0,exits=0,searches=0;
  vm.runInNewContext(updates,{window,document:{querySelector:()=>({content:'1.8.0'})},
   location:{protocol:'file:',hash:'#taller=4040.'+'a'.repeat(64),reload:()=>reloads++},
   retrySaved:()=>true,saveJourney:()=>true,canSave:true,cur:-1,dialogue:s=>messages.push(s),
   AbortController,setTimeout,clearTimeout,
   fetch:async address=>{
    if(address.startsWith('https://api.github.com/')){searches++;return {ok:true,json:async()=>[release]}}
    if(address.includes('/instalar/'))installs++;
    else if(!duringStartup)return {ok:true,json:async()=>({ok:true})};
    if(!reply)throw Error('private URL');
    return {ok:true,json:async()=>reply}
   }
  });
  const {el,pulsar:press,esc}=room(window.actualizaciones,undefined,()=>exits++);
  assert.equal(await window.actualizaciones.listo(),!duringStartup);
  await press('buscarActualizacion');press('instalarActualizacion');await press('confirmarInstalacion');
  const message=el('textoActualizacion').textContent,tag='WIN-'+expected.toUpperCase();
  assert.ok(message.includes(tag),message);
  if(duringStartup)assert.ok(messages[0]?.includes(message),'Show the same failure at startup and on the next installation attempt');
  assert.equal(installs,duringStartup?0:1);
  assert.doesNotMatch(message,/private URL|instalador desde la página|https?:/);
  for(const translate of translations){
   const localized=translate(message);
   assert.notEqual(localized,message);
   assert.ok(localized.includes(tag),localized)
  }
  assert.deepEqual(closed,duringStartup||expected==='bridge'?[]:[42]);
  assert.equal(reloads,0);
  assert.equal(window.actualizaciones.ocupado,false);
  assert.equal(exits,0);
  assert(!el('cerrarActualizacion').disabled);
  if(!duringStartup&&expected==='bridge'){
   assert(el('buscarActualizacion').hidden&&el('descargaManual').hidden);
   esc();
   assert(el('actualizacion').open);
   await press('buscarActualizacion');
   assert.equal(searches,1,'An interrupted installation must not start a second update');
   assert.equal(exits,0);
   await press('cerrarActualizacion');
   assert.equal(exits,1);
   assert.equal(el('notasActualizacion').hidden,false);
   assert.match(el('notasActualizacion').textContent,/Ctrl \+ W/);
   assert.match(el('textoActualizacion').textContent,/WIN-BRIDGE/);
  }else assert(!el('buscarActualizacion').hidden)
 }
}
async function verifyConnection(){
 const updates=fs.readFileSync(require.resolve('../laboratory/updates.js'),'utf8');
 let reply,requests=0;
 const window={navigator:{onLine:false}};
 vm.runInNewContext(updates,{window,document:{querySelector:()=>({content:'2.0.0'})},location:{protocol:'file:',hash:''},
  AbortController,setTimeout,clearTimeout,fetch:async(url,options)=>{
   requests++;
   assert.equal(url,'https://api.github.com/repos/arenascar06/santiago-workstation/releases?per_page=100&page=1');
   assert.equal(options.credentials,'omit');
   assert.equal(options.referrerPolicy,'no-referrer');
   assert.equal(options.redirect,'error');
   if(!reply)throw TypeError('Private network details');
   return reply
  }});
 const {el,pulsar:press}=room(window.actualizaciones);
 assert.equal(requests,0);
 async function check(expected){
  await press('buscarActualizacion');
  assert.match(el('textoActualizacion').textContent,expected);
  assert.doesNotMatch(el('textoActualizacion').textContent,/Private network details/);
  assert(!el('buscarActualizacion').hidden&&!el('cerrarActualizacion').disabled);
  assert(el('instalarActualizacion').hidden)
 }
 await check(/No hay conexión a internet/);
 window.navigator.onLine=true;
 await check(/revise los permisos/);
 reply={status:403};
 await check(/revise los permisos/);
 reply={status:403,headers:new Headers({'X-RateLimit-Remaining':'0'})};
 await check(/no permite más consultas/);
 reply={status:429};
 await check(/no permite más consultas/);
 reply={status:503};
 await check(/GitHub no está disponible/);
 // The browser's offline flag is only a hint. A successful response takes priority.
 window.navigator.onLine=false;
 reply={ok:true,json:async()=>[]};
 await check(/versión más reciente/);
 assert.equal(requests,7)
}
async function verifyPortable(offer){
 const events=[];
 let respond,progress,finish;
 const api={
  version:'1.4.0',instalado:false,portatil:true,
  buscar(){events.push('buscar');return new Promise(r=>respond=r)},
  descargarPortatil(v,progressState){
   events.push('descargar '+v);progress=progressState;
   return new Promise((ok,failure)=>finish={ok,fallo:failure})
  },
  instalar(){events.push('instalador')},manual(){events.push('manual')}
 };
 const backup={estado:async()=>({disponible:true}),recuperar(){events.push('recuperar')}};
 const {el,pulsar:press,esc}=room(api,backup);
 const turn=()=>new Promise(r=>setImmediate(r));
 await turn();
 assert.deepEqual(events,[]);
 assert(!el('mostrarRespaldo').hidden);
 assert.match(el('buscarActualizacion').textContent,/Buscar y actualizar/);
 assert.match(el('textoActualizacion').textContent,/descargará.*partida.*reiniciarse/);

 // A late response must never start a download for another search.
 const oldValue=press('buscarActualizacion'),previous=respond;
 esc();press('actualizarJuego');
 const newEntry=press('buscarActualizacion');
 previous(offer);await oldValue;
 assert.deepEqual(events,['buscar','buscar']);
 respond({disponible:false});await newEntry;
 assert.match(el('estadoActualizacion').textContent,/al día/);
 const incompatible=press('buscarActualizacion');
 respond({...offer,compatible:false});await incompatible;
 assert.match(el('textoActualizacion').textContent,/compatible/);
 assert(el('instalarActualizacion').hidden&&!el('descargaManual').hidden);
 await press('descargaManual');
 assert.doesNotMatch(el('textoActualizacion').textContent,/https?:|github/i);
 assert.deepEqual(events,['buscar','buscar','buscar']);
 esc();press('actualizarJuego');await turn();

 events.length=0;
 const downloadInfo=press('buscarActualizacion');
 respond(offer);await turn();
 assert.equal(el('versionNueva').textContent,offer.version);
 assert.equal(el('actualizacion')['aria-busy'],'true');
 assert(!el('avanceActualizacion').hidden);
 assert.equal(el('progresoActualizacion').value,0);
 assert(el('notasActualizacion').hidden);
 progress({recibidos:15,total:60});
 assert.equal(el('progresoActualizacion').value,25);
 assert.equal(el('porcentajeActualizacion').textContent,'25 %');
 progress({recibidos:-1,total:60});
 assert.equal(el('progresoActualizacion').value,25);
 esc();el('actualizacion').oncancel({preventDefault(){}});
 for(const id of ['cerrarActualizacion','home','salirJuego','actualizarJuego']){
  assert(el(id).disabled,id);
  press(id)
 }
 for(const id of ['mostrarRespaldo','confirmarRespaldo','descargaManual','instalarActualizacion','confirmarInstalacion','buscarActualizacion']){
  assert(el(id).hidden,id);
  await press(id)
 }
 assert(el('actualizacion').open);
 assert.deepEqual(events,['buscar','descargar '+offer.version]);
 progress({recibidos:60,total:60});
 assert.match(el('estadoActualizacion').textContent,/Comprobando/);
 assert.equal(el('progresoActualizacion').value,100);
 const progressOld=progress,message='<b>Firma inválida</b>';
 finish.fallo(Error(message));await downloadInfo;
 assert.equal(el('textoActualizacion').textContent,message);
 assert.equal(el('textoActualizacion').innerHTML,undefined);
 assert.equal(el('actualizacion')['aria-busy'],'false');
 assert(el('novedad').hidden&&el('avanceActualizacion').hidden&&el('descargaManual').hidden);
 assert(!el('cerrarActualizacion').disabled&&!el('buscarActualizacion').hidden&&!el('mostrarRespaldo').hidden);
 assert.equal(el('versionLocal').textContent,api.version);
 const isCorrect=press('buscarActualizacion');
 respond(offer);await turn();
 progressOld({recibidos:60,total:60});
 assert.equal(el('progresoActualizacion').value,0);
 progress({recibidos:offer.bytes/2,total:0});
 assert.equal(el('progresoActualizacion').value,50);
 finish.ok();await isCorrect;
 progress({recibidos:60,total:60});esc();
 assert(el('actualizacion').open&&el('cerrarActualizacion').disabled&&el('avanceActualizacion').hidden);
 assert.match(el('estadoActualizacion').textContent,/Reiniciando/);
 assert.deepEqual(events,['buscar','descargar '+offer.version,'buscar','descargar '+offer.version]);
}
async function verify(){
 const without=room(null);
 assert(without.el('buscarActualizacion').hidden);
 without.esc();assert(!without.el('actualizacion').open);
 const actions=[],offer={version:'1.5.0',disponible:true,compatible:true,notas:'<img> Texto de prueba',bytes:88500000};
 let task,reset;
 const api={version:'1.4.0',instalado:true,buscar(){return new Promise(r=>task=r)},manual:v=>actions.push('manual '+v),instalar(v){actions.push(v);return new Promise(r=>reset=r)}};
 const {el,pulsar:press,esc}=room(api);
 assert.equal(task,undefined);
 assert.equal(el('versionLocal').textContent,api.version);
 const pending=press('buscarActualizacion');esc();press('actualizarJuego');
 task(offer);await pending;
 assert(el('novedad').hidden);
 api.buscar=async()=>({disponible:false});
 await press('buscarActualizacion');assert.match(el('estadoActualizacion').textContent,/al día/);
 api.buscar=async()=>{throw Error('<b>Sin conexión</b>')};
 await press('buscarActualizacion');assert.equal(el('textoActualizacion').textContent,'<b>Sin conexión</b>');
 api.buscar=async()=>offer;
 await press('buscarActualizacion');
 assert.equal(el('notasActualizacion').textContent,offer.notas);
 assert.equal(el('versionNueva').textContent,offer.version);
 assert.equal(el('pesoActualizacion').textContent,'89 MB');
 press('confirmarInstalacion');press('instalarActualizacion');press('cancelarInstalacion');
 assert.deepEqual(actions,[]);
 press('instalarActualizacion');esc();assert(!el('actualizacion').open);
 assert.deepEqual(actions,[]);
 press('actualizarJuego');await press('buscarActualizacion');press('instalarActualizacion');
 const installation=press('confirmarInstalacion');press('confirmarInstalacion');esc();press('cerrarActualizacion');press('home');
 assert.deepEqual(actions,[offer.version]);assert(el('actualizacion').open&&el('cerrarActualizacion').disabled);
 reset();await installation;
 assert.match(el('estadoActualizacion').textContent,/Reiniciando/);
 for(const [installed,compatible] of [[false,true],[true,false],[true,true]]){
  actions.length=0;
  const s=room({...api,instalado:installed,buscar:async()=>({...offer,compatible}),instalar:async()=>{throw Error('Sin espacio')}});
  await s.pulsar('buscarActualizacion');
  if(installed&&compatible){
   s.pulsar('instalarActualizacion');await s.pulsar('confirmarInstalacion');
   assert.match(s.el('textoActualizacion').textContent,/Sin espacio/);
  }
  assert(!s.el('descargaManual').hidden&&s.el('instalarActualizacion').hidden);
  assert.deepEqual(actions,[]);
  await s.pulsar('descargaManual');assert.deepEqual(actions,installed&&compatible?['manual '+offer.version]:[]);
  if(!installed)assert.doesNotMatch(s.el('textoActualizacion').textContent,/https?:|github/i);
  s.esc();assert(!s.el('actualizacion').open);
 }
 await verifyLauncherDelay();
 await verifyInstalledErrors();
 await verifyConnection();
 await verifyPortable(offer);
 console.log('Sala · búsqueda, cierre, instalación, ayuda, descarga portátil, progreso, firma rechazada y reinicio simulados.');
}
verify().catch(error=>{console.error(error);process.exitCode=1});
