// node sala/test-actualizacion.cjs. Todas las respuestas son locales y simuladas.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('./index.html'),'utf8');
const fuente=html.split('<script>')[1].split('</script>')[0].replace('@@INVENTOS@@','[]');
function sala(api,respaldo){
 const nodos={},listeners={};
 function el(id){
  assert(html.includes('id="'+id+'"'),id);
  return nodos[id]??={focus(){},setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},click(){return this.onclick()}};
 }
 const parent={actualizaciones:api,respaldo,home(){throw Error('Salida accidental')},readSession:(k,d)=>d,progress:()=>[],album:()=>[]};
 const ctx=vm.createContext({parent,document:{getElementById:el},clearInterval(){},addEventListener(k,fn){listeners[k]=fn}});
 vm.runInContext(fuente,ctx);
 const pulsar=id=>el(id).click(),esc=()=>listeners.keydown({key:'Escape',preventDefault(){}});
 pulsar('actualizarJuego');
 return {el,pulsar,esc}
}
async function verificarPortatil(oferta){
 const eventos=[];
 let responder,progreso,terminar;
 const api={
  version:'1.4.0',instalado:false,portatil:true,
  buscar(){eventos.push('buscar');return new Promise(r=>responder=r)},
  descargarPortatil(v,avance){
   eventos.push('descargar '+v);progreso=avance;
   return new Promise((ok,fallo)=>terminar={ok,fallo})
  },
  instalar(){eventos.push('instalador')},manual(){eventos.push('manual')}
 };
 const respaldo={estado:async()=>({disponible:true}),recuperar(){eventos.push('recuperar')}};
 const {el,pulsar,esc}=sala(api,respaldo);
 const turno=()=>new Promise(r=>setImmediate(r));
 await turno();
 assert.deepEqual(eventos,[]);
 assert(!el('mostrarRespaldo').hidden);
 assert.match(el('buscarActualizacion').textContent,/Buscar y actualizar/);
 assert.match(el('textoActualizacion').textContent,/descargará.*partida.*reiniciarse/);

 // Una respuesta tardía nunca puede arrancar la descarga de otra búsqueda.
 const vieja=pulsar('buscarActualizacion'),anterior=responder;
 esc();pulsar('actualizarJuego');
 const nueva=pulsar('buscarActualizacion');
 anterior(oferta);await vieja;
 assert.deepEqual(eventos,['buscar','buscar']);
 responder({disponible:false});await nueva;
 assert.match(el('estadoActualizacion').textContent,/al día/);
 const incompatible=pulsar('buscarActualizacion');
 responder({...oferta,compatible:false});await incompatible;
 assert.match(el('textoActualizacion').textContent,/compatible/);
 assert(el('instalarActualizacion').hidden&&!el('descargaManual').hidden);
 await pulsar('descargaManual');
 assert.doesNotMatch(el('textoActualizacion').textContent,/https?:|github/i);
 assert.deepEqual(eventos,['buscar','buscar','buscar']);
 esc();pulsar('actualizarJuego');await turno();

 eventos.length=0;
 const descarga=pulsar('buscarActualizacion');
 responder(oferta);await turno();
 assert.equal(el('versionNueva').textContent,oferta.version);
 assert.equal(el('actualizacion')['aria-busy'],'true');
 assert(!el('avanceActualizacion').hidden);
 assert.equal(el('progresoActualizacion').value,0);
 assert(el('notasActualizacion').hidden);
 progreso({recibidos:15,total:60});
 assert.equal(el('progresoActualizacion').value,25);
 assert.equal(el('porcentajeActualizacion').textContent,'25 %');
 progreso({recibidos:-1,total:60});
 assert.equal(el('progresoActualizacion').value,25);
 esc();el('actualizacion').oncancel({preventDefault(){}});
 for(const id of ['cerrarActualizacion','home','salirJuego','actualizarJuego']){
  assert(el(id).disabled,id);
  pulsar(id)
 }
 for(const id of ['mostrarRespaldo','confirmarRespaldo','descargaManual','instalarActualizacion','confirmarInstalacion','buscarActualizacion']){
  assert(el(id).hidden,id);
  await pulsar(id)
 }
 assert(el('actualizacion').open);
 assert.deepEqual(eventos,['buscar','descargar '+oferta.version]);
 progreso({recibidos:60,total:60});
 assert.match(el('estadoActualizacion').textContent,/Comprobando/);
 assert.equal(el('progresoActualizacion').value,100);
 const progresoViejo=progreso,mensaje='<b>Firma inválida</b>';
 terminar.fallo(Error(mensaje));await descarga;
 assert.equal(el('textoActualizacion').textContent,mensaje);
 assert.equal(el('textoActualizacion').innerHTML,undefined);
 assert.equal(el('actualizacion')['aria-busy'],'false');
 assert(el('novedad').hidden&&el('avanceActualizacion').hidden&&el('descargaManual').hidden);
 assert(!el('cerrarActualizacion').disabled&&!el('buscarActualizacion').hidden&&!el('mostrarRespaldo').hidden);
 assert.equal(el('versionLocal').textContent,api.version);
 const correcta=pulsar('buscarActualizacion');
 responder(oferta);await turno();
 progresoViejo({recibidos:60,total:60});
 assert.equal(el('progresoActualizacion').value,0);
 progreso({recibidos:oferta.bytes/2,total:0});
 assert.equal(el('progresoActualizacion').value,50);
 terminar.ok();await correcta;
 progreso({recibidos:60,total:60});esc();
 assert(el('actualizacion').open&&el('cerrarActualizacion').disabled&&el('avanceActualizacion').hidden);
 assert.match(el('estadoActualizacion').textContent,/Reiniciando/);
 assert.deepEqual(eventos,['buscar','descargar '+oferta.version,'buscar','descargar '+oferta.version]);
}
async function verificar(){
 const sin=sala(null);
 assert(sin.el('buscarActualizacion').hidden);
 sin.esc();assert(!sin.el('actualizacion').open);
 const acciones=[],oferta={version:'1.5.0',disponible:true,compatible:true,notas:'<img> Texto de prueba',bytes:88500000};
 let tarea,reiniciar;
 const api={version:'1.4.0',instalado:true,buscar(){return new Promise(r=>tarea=r)},manual:v=>acciones.push('manual '+v),instalar(v){acciones.push(v);return new Promise(r=>reiniciar=r)}};
 const {el,pulsar,esc}=sala(api);
 assert.equal(tarea,undefined);
 assert.equal(el('versionLocal').textContent,api.version);
 const pendiente=pulsar('buscarActualizacion');esc();pulsar('actualizarJuego');
 tarea(oferta);await pendiente;
 assert(el('novedad').hidden);
 api.buscar=async()=>({disponible:false});
 await pulsar('buscarActualizacion');assert.match(el('estadoActualizacion').textContent,/al día/);
 api.buscar=async()=>{throw Error('<b>Sin conexión</b>')};
 await pulsar('buscarActualizacion');assert.equal(el('textoActualizacion').textContent,'<b>Sin conexión</b>');
 api.buscar=async()=>oferta;
 await pulsar('buscarActualizacion');
 assert.equal(el('notasActualizacion').textContent,oferta.notas);
 assert.equal(el('versionNueva').textContent,oferta.version);
 assert.equal(el('pesoActualizacion').textContent,'89 MB');
 pulsar('confirmarInstalacion');pulsar('instalarActualizacion');pulsar('cancelarInstalacion');
 assert.deepEqual(acciones,[]);
 pulsar('instalarActualizacion');esc();assert(!el('actualizacion').open);
 assert.deepEqual(acciones,[]);
 pulsar('actualizarJuego');await pulsar('buscarActualizacion');pulsar('instalarActualizacion');
 const instalacion=pulsar('confirmarInstalacion');pulsar('confirmarInstalacion');esc();pulsar('cerrarActualizacion');pulsar('home');
 assert.deepEqual(acciones,[oferta.version]);assert(el('actualizacion').open&&el('cerrarActualizacion').disabled);
 reiniciar();await instalacion;
 assert.match(el('estadoActualizacion').textContent,/Reiniciando/);
 for(const [instalado,compatible] of [[false,true],[true,false],[true,true]]){
  acciones.length=0;
  const s=sala({...api,instalado,buscar:async()=>({...oferta,compatible}),instalar:async()=>{throw Error('Sin espacio')}});
  await s.pulsar('buscarActualizacion');
  if(instalado&&compatible){
   s.pulsar('instalarActualizacion');await s.pulsar('confirmarInstalacion');
   assert.match(s.el('textoActualizacion').textContent,/Sin espacio/);
  }
  assert(!s.el('descargaManual').hidden&&s.el('instalarActualizacion').hidden);
  assert.deepEqual(acciones,[]);
  await s.pulsar('descargaManual');assert.deepEqual(acciones,instalado?['manual '+oferta.version]:[]);
  if(!instalado)assert.doesNotMatch(s.el('textoActualizacion').textContent,/https?:|github/i);
  s.esc();assert(!s.el('actualizacion').open);
 }
 await verificarPortatil(oferta);
 console.log('Sala · búsqueda, cierre, instalación, ayuda, descarga portátil, progreso, firma rechazada y reinicio simulados.');
}
verificar().catch(error=>{console.error(error);process.exitCode=1});
