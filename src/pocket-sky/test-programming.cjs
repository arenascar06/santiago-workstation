'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'programming.js'),'utf8');
const games=Object.values(require('../../locales/es-419/pocket-sky/script.json').juegos)
 .filter(b=>b.id.startsWith('P')&&b.id!=='P01')
 .map(b=>({...b,escenarios:b.misiones.flatMap(m=>m.retos)}));
const run=vm.runInNewContext(src+'\n;coding',{esc:v=>String(v).replaceAll('<','&lt;')});
function options(html){
 const values=[...html.matchAll(/(?:onclick='edit\(([^']+)\)'|value='([^']+)')/g)];
 return values.map(m=>JSON.parse((m[1]||m[2]).replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&#39;',"'").replaceAll('&amp;','&')));
}
// Simulate token selection without running event handlers.
function cost(expected,v){
 if(expected===v)return 0;
 if(typeof expected==='object'){
  const obj=v&&typeof v==='object'?v:{};
  return (v==null?1:0)+Object.keys(expected).reduce((sum,k)=>sum+cost(expected[k],obj[k]),0);
 }
 if(typeof expected==='string'&&typeof v!=='string')return expected.length;
 if(typeof expected==='string')return [...expected].filter((c,i)=>v[i]!==c).length+Math.max(0,v.length-expected.length);
 return 1;
}
let total=0,presses=0;
const scenarios={};
for(const j of games){
 const before=JSON.stringify(j);
 for(const e of j.escenarios){
  scenarios[e.id]=e;
  const witness=e.solucion;
  const copy={...e};
  delete copy.solucion;
  const sun=run(copy,witness);
  assert.equal(sun.ok,true,e.id+' · '+sun.mensaje);
  assert.ok(sun.pasos.length>0&&sun.pasos.length<=512,e.id);
  assert.ok(sun.pasos.every(x=>typeof x==='string'));
  const missing={...witness};
  delete missing[Object.keys(missing)[0]];
  assert.equal(run(copy,missing).ok,false,e.id+' incompleto');
  let a={},r=run(copy,a);
  assert.equal(r.ok,false,e.id+' en blanco');
  for(let n=0;n<38&&!r.ok;n++){
   const choices=options(r.html);
   const best=choices.reduce((b,x)=>cost(witness,x)<cost(witness,b)?x:b,a);
   if(best===a)break;
   a=best;
   r=run(copy,a);
   presses++;
  }
  if(!r.ok)console.error('Revisar ruta de controles',e.id,JSON.stringify(a),JSON.stringify(witness));
  else total++;
 }
 assert.equal(JSON.stringify(j),before,j.id+' · catálogo modificado');
}
assert.equal(total,180);
function trialRun(id,obj,ok=false){assert.equal(run(scenarios[id],obj).ok,ok,id+' · '+JSON.stringify(obj))}
trialRun('P02-01',{marcos:[{cuerpo:'★',vueltas:7}]});
trialRun('P02-01',{marcos:[{cuerpo:'○',vueltas:3}]});
trialRun('P03-06',{inicio:61});trialRun('P03-11',{orden:['+2','+2']});
trialRun('P04-16',{a:2,b:2});trialRun('P04-06',{limite:8.5});
trialRun('P05-16',{primera:'X',segunda:'O'});
trialRun('P06-01',{sonidos:[[2,'A'],[2,'A']]});
trialRun('P06-01',{sonidos:[[13,'A']]});
const matchPair=scenarios['P06-16'].solucion;
trialRun('P06-16',{...matchPair,toques:matchPair.toques.toReversed()},true);
trialRun('P07-16',{receta:[['insertar',0,'○'],['intercambiar',1,4]]});
trialRun('P07-16',{receta:[['intercambiar',1,3],['insertar',2,'○']]},true);
trialRun('P08-16',{F:'★x',G:'★▲'});
trialRun('P08-16',{F:'x▲',G:'★x'},true);
trialRun('P09-06',{cinta:'TTT'});trialRun('P09-06',{cinta:'C'});
trialRun('P10-01',{entrada:11});trialRun('P10-16',{modulo:2,pruebas:[3,3]});
trialRun('P10-16',{modulo:2,pruebas:[0,3]},true);
console.log(`Programación · P02–P10 · ${total} testigos, ${total} recorridos de controles (${presses} gestos), entradas incompletas, límites y soluciones alternativas.`);
