// node control-room/test-update.cjs. All responses are local and simulated.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('./index.html'),'utf8');
const source=html.split('<script>')[1].split('</script>')[0].replace('@@INVENTOS@@','[]');
function room(api,backup){
 const nodes={},listeners={};
 function el(id){
  assert(html.includes('id="'+id+'"'),id);
  return nodes[id]??={focus(){},setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},click(){return this.onclick()}};
 }
 const parent={actualizaciones:api,backup,home(){throw Error('Salida accidental')},readSession:(k,d)=>d,progress:()=>[],album:()=>[]};
 const ctx=vm.createContext({parent,document:{getElementById:el},clearInterval(){},addEventListener(k,fn){listeners[k]=fn}});
 vm.runInContext(source,ctx);
 const press=id=>el(id).click(),esc=()=>listeners.keydown({key:'Escape',preventDefault(){}});
 press('actualizarJuego');
 return {el,pulsar:press,esc}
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
  await s.pulsar('descargaManual');assert.deepEqual(actions,installed?['manual '+offer.version]:[]);
  if(!installed)assert.doesNotMatch(s.el('textoActualizacion').textContent,/https?:|github/i);
  s.esc();assert(!s.el('actualizacion').open);
 }
 await verifyPortable(offer);
 console.log('Sala · búsqueda, cierre, instalación, ayuda, descarga portátil, progreso, firma rechazada y reinicio simulados.');
}
verify().catch(error=>{console.error(error);process.exitCode=1});
