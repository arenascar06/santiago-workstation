'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const codigo=fs.readFileSync(require.resolve('./perfiles.js'),'utf8');
function almacen(){
 const mapa=new Map();
 return {
  get length(){return mapa.size},key:i=>[...mapa.keys()][i]??null,
  getItem:k=>mapa.get(k)??null,setItem:(k,v)=>mapa.set(k,v),removeItem:k=>mapa.delete(k)
 }
}
const localStorage=almacen(),sessionStorage=almacen();
function iniciar(sesion=sessionStorage){
 const contexto={window:{addEventListener(){}},crypto:globalThis.crypto,localStorage,sessionStorage:sesion,location:{pathname:'/Taller.html',reload(){}}};
 vm.runInNewContext(codigo,contexto);
 return contexto.window.perfiles
}
const claves=['sala.diario.v1','album.v1','sala.patentes.v1','sala.notas.v1','cielo.v1','manual','misiones.v1'].map(k=>'tallerInventosRemake.'+k)
 .concat('TallerRemake.garaje.v1','taller.remake.aviacion.v1','taller.remake.planos.v1.0','taller.remake.maquinas.v1','taller.remake.circuitos.v1');
for(const k of claves)localStorage.setItem(k,'original');
const original=iniciar();
assert.equal(original.activo.nombre,'Santiago');
assert.equal(original.almacen.length,claves.length);
for(const nombre of ['<>','   ','Invitado','santiago','Apodo demasiado largo'])assert.throws(()=>original.guardar(nombre,1,false));
const id=original.guardar('Órbita',3,false);
assert(iniciar(almacen()).elegir);
original.entrar(id);
const segunda=iniciar();
assert(!segunda.elegir);
assert.equal(segunda.almacen.length,0);
for(const k of claves){
 assert.equal(segunda.almacen.getItem(k),null);
 segunda.almacen.setItem(k,'nuevo');
 assert.equal(original.almacen.getItem(k),'original')
}
assert.deepEqual(Array.from({length:segunda.almacen.length},(_,i)=>segunda.almacen.key(i)),claves);
segunda.guardar('Faro',5,true);
assert.equal(iniciar().activo.id,id);
assert.equal(iniciar().activo.nombre,'Faro');
segunda.entrar('visita');
const visita=iniciar(),cantidad=localStorage.length;
for(const k of claves)visita.almacen.setItem(k,'solo memoria');
assert.equal(localStorage.length,cantidad);
assert.equal(iniciar().almacen.length,0);
visita.entrar(id);
const regreso=iniciar();
for(const k of claves){
 assert.equal(regreso.almacen.getItem(k),'nuevo');
 regreso.almacen.removeItem(k)
}
regreso.olvidar();
assert.throws(()=>segunda.almacen.setItem(claves[0],'no resucitar'));
assert.equal(localStorage.length,claves.length);
assert.equal(iniciar().activo.nombre,'Santiago');
console.log('Perfiles · Partida anterior, inventos, actualización de apodo, invitado y eliminación aislada.');
