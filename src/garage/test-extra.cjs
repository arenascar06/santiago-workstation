'use strict';
// Use the actual assembly controls, simulation and results screen.
// Skip canvas drawing, animations and browser storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const extra = Object.freeze({id:'faro-nevado', titulo:'El faro del paso nevado',
  zona:4, segundos:25, centilitros:40, cabina:1, ruedas:2, extra:3});
const nodes = new Map(), calls = [], forbiddenItems = [];
function node(){
  return {
    hidden:true, isConnected:true, style:{}, dataset:{},
    classList:{toggle(){}, add(){}, remove(){}},
    children:Array.from({length:5},()=>({classList:{add(){}}})),
    addEventListener(){}, removeAttribute(){}, focus(){}, querySelector:node,
    querySelectorAll:()=>[], append(b){this.ultimo=b}, insertAdjacentHTML(){}
  };
}
function findItem(id){
  if(!nodes.has(id))nodes.set(id,node());
  return nodes.get(id);
}
let exits=0;
const reject = name => () => {forbiddenItems.push(name)};
const parent = {
  home(){exits++},
  misionesExtra:{
    activa:()=>extra,
    async completar(id){
      calls.push(id);
      if(calls.length===1)throw Error('Sin espacio');
      return calls.length>2;
    }
  }
};
for(const k of ['progress','saveSession','readSession','award','logActivity','photo','openGame'])parent[k]=reject(k);
const context = vm.createContext({
  parent, window:{parent,addEventListener(){}}, innerWidth:1366, innerHeight:768,
  document:{getElementById:findItem,querySelector:node,querySelectorAll:()=>[],createElement:node,addEventListener(){}},
  localStorage:{getItem:reject('leer'),setItem:reject('grabar')},
  matchMedia:()=>({matches:true}), setTimeout(){}, clearTimeout(){},
  cancelAnimationFrame(){}, requestAnimationFrame(){}
});
const run = (s,name='prueba') => vm.runInContext(s,context,{filename:name});
function load(name){run(fs.readFileSync(path.join(__dirname,name),'utf8'),name)}
async function trialRun(){
  for(const f of ['engine.js','racetrack.js','interface.js'])load(f);
  run("mini=draw=placeList=()=>{}");
  load('track.js');
  run("drawRoute=()=>{}");
  assert.equal(findItem('app').dataset.extra,extra.id);
  assert.equal(findItem('title').textContent,extra.titulo);
  assert.match(findItem('mission').textContent,/Zona 4 .*25 s y 0,40 L/);
  assert.equal(run("missions.length"),51);
  assert.equal(run("totalMissions()"),0);
  run("results(simulate(car,4))");
  assert.doesNotMatch(findItem('panel').innerHTML,/guardadoExtra/);
  run("select(\"cabina\"); choose(1); select(\"ruedas\"); choose(2); select(\"extra\"); choose(3)");
  assert.equal(run("requirements(car,id).every(c=>c[0])"),true);
  // Free practice preserves the challenge settings and never awards a win.
  const assembly=run("signature(car)");
  findItem('probarLibre').onclick();
  for(let zone=1;zone<=6;zone++){
    assert.equal(run('run.n'),zone);
    assert.equal(findItem('ztop').textContent,'Conducción libre');
    assert.equal(findItem('track').hidden,true);
    assert.equal(findItem('cambiarPista').hidden,false);
    assert.equal(findItem('gas').disabled,false);
    run("run.x=run.meta-.001; run.litros=0; step(run)");
    assert.ok(run('run.libre && run.x>run.meta && run.litros>0 && !run.fin'));
    findItem('cambiarPista').onclick();
  }
  assert.equal(run('run.n'),1);
  findItem('back').onclick();
  assert.equal(run("signature(car)"),assembly);
  assert.equal(run('id.adicional'),extra.id);
  assert.deepEqual(calls,[]);
  run('$("test").onclick()');
  assert.match(findItem('panel').innerHTML,/zone target" data-act="ir4"/);
  run("output(4)");
  assert.equal(findItem('ztop').textContent,extra.titulo);
  assert.equal(findItem('track').hidden,false);
  assert.equal(findItem('cambiarPista').hidden,true);
  assert.equal(findItem('gas').disabled,true);
  assert.equal(run('run.libre'),false);
  assert.match(findItem('metaPista').textContent,/Zona 4 .*25 s y 0,40 L/);
  run("const r=simulate(car,4)");
  for(const caseData of ['simulate(car,1)','simulate({...car,traseras:1},4)',
    '{...r,fin:false}','{...r,t:25.05}','{...r,litros:r.v.litros-.41}']){
    assert.equal(run('evaluate('+caseData+',id,{}).ok'),false,caseData);
  }
  assert.equal(run("evaluate({...r,t:25,litros:r.v.litros-.4},id,{}).ok"),true);
  assert.equal(run("evaluate(r,id,{}).ok"),true);
  assert.deepEqual(calls,[]);
  run("results(r)");
  const state=findItem('guardadoExtra');
  assert.equal(state.dataset.estado,'pendiente');
  await new Promise(resolve=>setImmediate(resolve));
  assert.equal(state.dataset.estado,'error');
  assert.equal(state.ultimo.id,'reintentarExtra');
  await state.ultimo.onclick();
  assert.equal(state.dataset.estado,'error');
  await state.ultimo.onclick();
  assert.equal(state.dataset.estado,'guardado');
  run("results(r); recordAudio(); changeMission(2); winMission(2)");
  await new Promise(resolve=>setImmediate(resolve));
  assert.deepEqual(calls,[extra.id,extra.id,extra.id]);
  assert.equal(run('id.adicional'),extra.id);
  assert.equal(run("totalMissions()"),0);
  assert.match(findItem('panel').innerHTML,/data-act="inicioExtra"/);
  findItem('panel').onclick({target:{closest:()=>({dataset:{act:'inicioExtra'}})}});
  assert.equal(exits,1);
  assert.deepEqual(forbiddenItems,[]);
  console.log(JSON.stringify({id:extra.id,segundos:run('r.t'),litros:run('+(r.v.litros-r.litros).toFixed(2)'),reintentos:calls.length-1,accesosPartida:forbiddenItems.length}));
}
trialRun().catch(e=>{console.error(e);process.exitCode=1});
