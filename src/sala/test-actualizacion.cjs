// node sala/test-actualizacion.cjs. Todas las respuestas son locales y simuladas.
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(require.resolve('./index.html'),'utf8');
const fuente=html.split('<script>')[1].split('</script>')[0].replace('@@INVENTOS@@','[]');
function sala(api){
 const nodos={},listeners={};
 function el(id){
  assert(html.includes('id="'+id+'"'),id);
  return nodos[id]??={focus(){},setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false},click(){return this.onclick()}};
 }
 const parent={actualizaciones:api,home(){throw Error('Salida accidental')},readSession:(k,d)=>d,progress:()=>[],album:()=>[]};
 const ctx=vm.createContext({parent,document:{getElementById:el},clearInterval(){},addEventListener(k,fn){listeners[k]=fn}});
 vm.runInContext(fuente,ctx);
 const pulsar=id=>el(id).click(),esc=()=>listeners.keydown({key:'Escape',preventDefault(){}});
 pulsar('actualizarJuego');
 return {el,pulsar,esc}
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
  await s.pulsar('descargaManual');assert.deepEqual(acciones,['manual '+oferta.version]);
  s.esc();assert(!s.el('actualizacion').open);
 }
 console.log('Sala · búsqueda, cierre, respuesta tardía, permisos, instalación, errores y descarga manual simulados.');
}
verificar().catch(error=>{console.error(error);process.exitCode=1});
