'use strict';
// Run node tests/test-limits.cjs. Read only engine.js and never write saves.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname,'../src/garage/engine.js'),'utf8');
const {baseCar,keys,catalog,piece,check,startUp,step,simulate,evaluate,signature} =
  new Function(source+'\nreturn {baseCar,keys,catalog,piece,check,startUp,step,simulate,evaluate,signature}')();
let checks=0;
const eq=(current,expected,note)=>{assert.deepEqual(current,expected,note);checks++};
const yes=(v,note)=>eq(Boolean(v),true,note);
const clone=v=>JSON.parse(JSON.stringify(v));
const familyPanel={...baseCar,chasis:1,cabina:1,carga:1,ruedas:1,traseras:1};
const truck={...baseCar,chasis:2,cabina:3,carga:2,ruedas:2,traseras:2,motor:2,extra:3};
const juice={...truck,cabina:0,carga:3,ruedas:1,traseras:1,extra:0};
const quarry={...baseCar,chasis:3,cabina:0,carga:4,ruedas:3,traseras:3,motor:3,cambio:0,tanque:2,extra:2};
const candy={...truck,cabina:2,carga:5,extra:0};
const trial=(a,n,id)=>evaluate(simulate(a,n),id,{});
const outcome=(r,id,fields)=>evaluate({...r,...fields},id,{}).ok;

for(const key of keys){
 for(const index of [-1,catalog[key].length,NaN,Infinity,null,undefined,0.5,'0','constructor','__proto__',true,{},[]]){
  const a={...baseCar,[key]:index};
  yes(!piece(a,key),'Índice inválido en '+key+' '+String(index));
  const v=check(a);
  eq(v.foco,key,'Debe indicar la pieza inválida');
  yes(v.problema,'No puede circular con una pieza inválida');
  eq(startUp(a,1).fin,true,'Debe detenerse antes de circular');
 }
 for(const index of [0,catalog[key].length-1])eq(piece({...baseCar,[key]:index},key),catalog[key][index]);
}
for(const k of ['color','constructor','__proto__','ajena','toString'])yes(!piece(baseCar,k),'Clave inválida '+k);
for(const n of [0,7,-1,1.5,NaN,Infinity,'1',null,undefined]){
 assert.throws(()=>startUp(baseCar,n),RangeError,'Zona fuera de rango '+String(n));checks++;
}
for(const n of [1,6])eq(startUp(baseCar,n).n,n);

for(const [a,id,z,bad] of [[familyPanel,1,3,0],[juice,3,5,3]]){
 for(const k of ['ruedas','traseras']){
  const b={...a,[k]:bad};

  const r=simulate(b,z);
  yes(!r.fallo,'El ejemplo de ruedas debe llegar a meta');
  eq(evaluate(r,id,{}).parte,k,'Consejo al terminar la misión');
 }
}
const f=simulate(familyPanel,3),j=simulate(juice,5);
eq(outcome(f,1,{pico:164.99}),false);
eq(outcome(f,1,{pico:165}),true);
eq(outcome(f,1,{pico:165.01}),true);
eq(outcome(f,1,{n:2}),false);
eq(outcome(f,1,{fin:false}),false);
eq(outcome(f,1,{x:f.meta-0.0001}),false);
for(const t of [119.95,120,120.05])eq(outcome(j,3,{t}),t<=120,'Plazo de 120 s');
eq(outcome(j,3,{agitado:100}),false);
eq(outcome(j,3,{agitado:100.01}),true);
eq(outcome(j,3,{agitado:undefined}),false);
eq(trial(quarry,6,4).ok,true);
const hit=simulate({...quarry,extra:0},6);
yes(hit.impacto&&hit.fallo&&hit.x<hit.meta,'El escudo evita el impacto');
for(let n=1;n<=6;n++)eq(trial(candy,n,5).ok,true,'Los dulces admiten cualquier zona viable');
const clock=startUp(baseCar,1);
for(let i=0;i<7199;i++)step(clock,0,false,.05);
eq(clock.fin,false,'Aún queda un paso para 360 s');
eq(clock.x,0);
step(clock,0,false,.05);
yes(clock.fin&&clock.fallo&&Math.abs(clock.t-360)<1e-6,'Corte en el paso 7200');
const final=JSON.stringify(clock);
step(clock,1);
eq(JSON.stringify(clock),final,'No se altera un viaje ya cerrado');
const engineModel=startUp(baseCar,1),initial=engineModel.litros;
for(let i=0;i<100;i++)step(engineModel,1);
yes(engineModel.vel>0&&engineModel.litros<initial,'Al acelerar avanza y consume combustible');
const before=engineModel.vel;
step(engineModel,1,true);
yes(engineModel.vel<before,'El freno prevalece sobre el acelerador');
const reserve=startUp(baseCar,1);reserve.litros=1e-10;step(reserve,1);
yes(reserve.fin&&reserve.fallo&&reserve.litros===0,'Agotar el combustible antes de la meta');
const arrival=startUp(baseCar,1);arrival.litros=1e-10;arrival.x=arrival.meta-.00001;arrival.vel=1;
step(arrival,1);
yes(arrival.fin&&!arrival.fallo&&arrival.x===arrival.meta,'La meta cuenta si el último paso también agota el depósito');
const design={...truck},journeyData=startUp(design,4);
design.cabina=0;eq(journeyData.a.cabina,3,'El viaje conserva una instantánea del vehículo');
for(let i=0;i<60;i++)step(journeyData);
const copy=clone(journeyData);
while(!journeyData.fin)step(journeyData);
while(!copy.fin)step(copy);
eq(clone(copy),clone(journeyData),'Restaurar un viaje serializado conserva el resultado');

// The signature reflects mechanical properties. Changing color does not affect records.
for(const k of keys)yes(signature({...truck,[k]:(truck[k]+1)%catalog[k].length})!==signature(truck),'Cambio de firma por '+k);
const redraw={...truck,color:'#ffffff'};
eq(signature(redraw),signature(truck));
const other={...truck,cambio:0};
const marker=(a,z,h)=>evaluate(simulate(a,z),2,h);
let routes=0;
function permute(order,left){
 if(left.length){for(const n of left)permute([...order,n],left.filter(v=>v!==n));return}
 // Reuse actual race finishes to keep the test order independent of the physics.
 let h={},bits=0;
 for(const z of order){
  const response=evaluate(arrivals[z],2,h);
  bits|=1<<(z-1);eq(response.marcas,bits);eq(response.ok,bits===63);
  eq(evaluate(arrivals[z],2,h).marcas,bits,'Una repetición no duplica la zona');
  h=clone(h);
 }
 routes++;
}
const arrivals=[null,...[1,2,3,4,5,6].map(z=>simulate(truck,z))];
permute([],[1,2,3,4,5,6]);
eq(routes,720);
let h={};eq(marker(truck,6,h).marcas,32);eq(marker(redraw,2,h).marcas,34);
const backup=clone(h);
eq(marker(other,1,h).marcas,1);
eq(h[signature(truck)],34);
eq(Object.keys(backup).length,1,'La copia no cambia con el progreso posterior');
h=clone(backup);eq(marker(truck,4,h).marcas,42);
const prior=clone(h);
eq(evaluate({...arrivals[1],fallo:'Interrumpido'},2,h).ok,false);
eq(evaluate({...arrivals[1],fin:false},2,h).ok,false);
eq(marker({...truck,cabina:0},1,h).ok,false);
eq(h,prior,'Un viaje fallido no concede marcas');
console.log(JSON.stringify({estado:'Correcto',comprobaciones:checks,ordenesDeRescate:routes,pasosSinAcelerar:7200,alcance:'Motor Remake con copias JSON en memoria, sin interfaz ni almacenamiento del navegador'}));
