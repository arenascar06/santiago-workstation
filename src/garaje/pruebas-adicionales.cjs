'use strict';
// Usa los controles de montaje, la simulación y la pantalla de resultados reales.
// Se omiten el dibujo en canvas, las animaciones y el almacenamiento del navegador.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const extra = Object.freeze({id:'faro-nevado', titulo:'El faro del paso nevado',
  zona:4, segundos:25, centilitros:40, cabina:1, ruedas:2, extra:3});
const nodos = new Map(), llamadas = [], prohibidas = [];
function nodo(){
  return {
    hidden:true, isConnected:true, style:{}, dataset:{},
    classList:{toggle(){}, add(){}, remove(){}},
    children:Array.from({length:5},()=>({classList:{add(){}}})),
    addEventListener(){}, removeAttribute(){}, focus(){}, querySelector:nodo,
    querySelectorAll:()=>[], append(b){this.ultimo=b}, insertAdjacentHTML(){}
  };
}
function buscar(id){
  if(!nodos.has(id))nodos.set(id,nodo());
  return nodos.get(id);
}
let salidas=0;
const rechazar = nombre => () => {prohibidas.push(nombre)};
const parent = {
  home(){salidas++},
  misionesExtra:{
    activa:()=>extra,
    async completar(id){
      llamadas.push(id);
      if(llamadas.length===1)throw Error('Sin espacio');
      return llamadas.length>2;
    }
  }
};
for(const k of ['progress','saveSession','readSession','award','anotarActividad','photo','openGame'])parent[k]=rechazar(k);
const contexto = vm.createContext({
  parent, window:{parent,addEventListener(){}}, innerWidth:1366, innerHeight:768,
  document:{getElementById:buscar,querySelector:nodo,querySelectorAll:()=>[],createElement:nodo,addEventListener(){}},
  localStorage:{getItem:rechazar('leer'),setItem:rechazar('grabar')},
  matchMedia:()=>({matches:true}), setTimeout(){}, clearTimeout(){},
  cancelAnimationFrame(){}, requestAnimationFrame(){}
});
const ejecutar = (s,nombre='prueba') => vm.runInContext(s,contexto,{filename:nombre});
function cargar(nombre){ejecutar(fs.readFileSync(path.join(__dirname,nombre),'utf8'),nombre)}
async function prueba(){
  for(const f of ['motor.js','banco.js','interfaz.js'])cargar(f);
  ejecutar('mini=dibujar=ponerLista=()=>{}');
  cargar('pista.js');
  ejecutar('dibujarRuta=()=>{}');
  assert.equal(buscar('app').dataset.extra,extra.id);
  assert.equal(buscar('title').textContent,extra.titulo);
  assert.match(buscar('mission').textContent,/Zona 4 .*25 s y 0,40 L/);
  assert.equal(ejecutar('misiones.length'),51);
  assert.equal(ejecutar('totalMisiones()'),0);
  ejecutar('resultados(simular(auto,4))');
  assert.doesNotMatch(buscar('panel').innerHTML,/guardadoExtra/);
  ejecutar('select("cabina"); elegir(1); select("ruedas"); elegir(2); select("extra"); elegir(3)');
  assert.equal(ejecutar('requisitos(auto,id).every(c=>c[0])'),true);
  // Probar el diseño libremente no completa el reto ni altera su configuración.
  const montaje=ejecutar('firma(auto)');
  buscar('probarLibre').onclick();
  for(let zona=1;zona<=6;zona++){
    assert.equal(ejecutar('run.n'),zona);
    assert.equal(buscar('ztop').textContent,'Conducción libre');
    assert.equal(buscar('track').hidden,true);
    assert.equal(buscar('cambiarPista').hidden,false);
    assert.equal(buscar('gas').disabled,false);
    ejecutar('run.x=run.meta-.001; run.litros=0; paso(run)');
    assert.ok(ejecutar('run.libre && run.x>run.meta && run.litros>0 && !run.fin'));
    buscar('cambiarPista').onclick();
  }
  assert.equal(ejecutar('run.n'),1);
  buscar('back').onclick();
  assert.equal(ejecutar('firma(auto)'),montaje);
  assert.equal(ejecutar('id.adicional'),extra.id);
  assert.deepEqual(llamadas,[]);
  ejecutar('$("test").onclick()');
  assert.match(buscar('panel').innerHTML,/zone target" data-act="ir4"/);
  ejecutar('salida(4)');
  assert.equal(buscar('ztop').textContent,extra.titulo);
  assert.equal(buscar('track').hidden,false);
  assert.equal(buscar('cambiarPista').hidden,true);
  assert.equal(buscar('gas').disabled,true);
  assert.equal(ejecutar('run.libre'),false);
  assert.match(buscar('metaPista').textContent,/Zona 4 .*25 s y 0,40 L/);
  ejecutar('const r=simular(auto,4)');
  for(const caso of ['simular(auto,1)','simular({...auto,traseras:1},4)',
    '{...r,fin:false}','{...r,t:25.05}','{...r,litros:r.v.litros-.41}']){
    assert.equal(ejecutar('evaluar('+caso+',id,{}).ok'),false,caso);
  }
  assert.equal(ejecutar('evaluar({...r,t:25,litros:r.v.litros-.4},id,{}).ok'),true);
  assert.equal(ejecutar('evaluar(r,id,{}).ok'),true);
  assert.deepEqual(llamadas,[]);
  ejecutar('resultados(r)');
  const estado=buscar('guardadoExtra');
  assert.equal(estado.dataset.estado,'pendiente');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(estado.dataset.estado,'error');
  assert.equal(estado.ultimo.id,'reintentarExtra');
  await estado.ultimo.onclick();
  assert.equal(estado.dataset.estado,'error');
  await estado.ultimo.onclick();
  assert.equal(estado.dataset.estado,'guardado');
  ejecutar('resultados(r); grabar(); cambiarMision(2); ganarMision(2)');
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(llamadas,[extra.id,extra.id,extra.id]);
  assert.equal(ejecutar('id.adicional'),extra.id);
  assert.equal(ejecutar('totalMisiones()'),0);
  assert.match(buscar('panel').innerHTML,/data-act="inicioExtra"/);
  buscar('panel').onclick({target:{closest:()=>({dataset:{act:'inicioExtra'}})}});
  assert.equal(salidas,1);
  assert.deepEqual(prohibidas,[]);
  console.log(JSON.stringify({id:extra.id,segundos:ejecutar('r.t'),litros:ejecutar('+(r.v.litros-r.litros).toFixed(2)'),reintentos:llamadas.length-1,accesosPartida:prohibidas.length}));
}
prueba().catch(e=>{console.error(e);process.exitCode=1});
