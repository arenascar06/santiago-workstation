'use strict';
const fs=require('node:fs');
const model=fs.readFileSync(require('node:path').join(__dirname,'../src/garage/engine.js'),'utf8');
const {paintings,baseCar,missions,simulate,evaluate,keys,check,catalog}=
 new Function(model+'\nreturn {paintings,baseCar,missions,simulate,evaluate,keys,check,catalog}')();
const assert=require('node:assert/strict');
function design(chasis,cabina,engineModel,ruedas,carga,extra=0,tanque=1,cambio=1,traseras=ruedas){return {chasis,cabina,motor:engineModel,ruedas,traseras,carga,extra,tanque,cambio,color:paintings[0]}}
const solutions=[baseCar,design(1,1,1,1,1),design(2,3,2,2,2,3),design(2,0,2,1,3),design(3,0,3,3,4,2,2,0),design(2,2,2,2,5)];
const save={};
for(let i=0;i<6;i++){
 const a=solutions[i],trips=missions[i].zonas.length?missions[i].zonas:i?[1]:[1,2,3,4,5,6];
 for(let z of trips){
  let r=simulate(a,z),resp=evaluate(r,i,save);console.log(i,z,r.v.kg,r.t.toFixed(1),r.pico.toFixed(1),r.litros.toFixed(1),resp.titulo,r.fallo);
  if(i!==2||z===6)assert(resp.ok,resp.texto);else assert.equal(resp.marcas,(1<<z)-1)
 }
}
for(const k of keys)assert(check({...baseCar,[k]:-1}).problema);
assert.equal(evaluate(simulate(solutions[1],4),1,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[1],motor:0},3),1,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[2],cabina:0},6),2,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[3],carga:2},5),3,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[4],extra:0},6),4,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[5],cabina:0},1),5,{}).ok,false);
assert.equal(evaluate(simulate(solutions[2],1),2,{}).ok,false);
assert.equal(evaluate(simulate({...solutions[2],cambio:0},1),2,save).marcas,1);
let total=0,viables=0;
function tryOut(m,a){
 if(m===keys.length){
  total++;const p=check(a);
  if(!p.problema){viables++;assert(p.kg>0&&p.kw>0&&p.litros>0&&p.tope>0)}
  return;
 }
 let k=keys[m];for(let i=0;i<catalog[k].length;i++){a[k]=i;tryOut(m+1,a)}
}
tryOut(0,{});console.log('Diseños posibles',total,'Aptos para prueba',viables);
