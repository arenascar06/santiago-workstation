'use strict';
// Ejecutar con node tests/pruebas-limites.cjs. Solo lee motor.js, sin escribir partidas.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname,'../src/garaje/motor.js'),'utf8');
const {baseAuto,claves,catalogo,pieza,comprobar,iniciar,paso,simular,evaluar,firma} =
  new Function(source+'\nreturn {baseAuto,claves,catalogo,pieza,comprobar,iniciar,paso,simular,evaluar,firma}')();
let checks=0;
const eq=(actual,esperado,nota)=>{assert.deepEqual(actual,esperado,nota);checks++};
const yes=(v,nota)=>eq(Boolean(v),true,nota);
const clone=v=>JSON.parse(JSON.stringify(v));
const familiar={...baseAuto,chasis:1,cabina:1,carga:1,ruedas:1,traseras:1};
const camion={...baseAuto,chasis:2,cabina:3,carga:2,ruedas:2,traseras:2,motor:2,extra:3};
const jugo={...camion,cabina:0,carga:3,ruedas:1,traseras:1,extra:0};
const cantera={...baseAuto,chasis:3,cabina:0,carga:4,ruedas:3,traseras:3,motor:3,cambio:0,tanque:2,extra:2};
const dulces={...camion,cabina:2,carga:5,extra:0};
const trial=(a,n,id)=>evaluar(simular(a,n),id,{});
const outcome=(r,id,fields)=>evaluar({...r,...fields},id,{}).ok;

for(const key of claves){
 for(const index of [-1,catalogo[key].length,NaN,Infinity,null,undefined,0.5,'0','constructor','__proto__',true,{},[]]){
  const a={...baseAuto,[key]:index};
  yes(!pieza(a,key),'Índice inválido en '+key+' '+String(index));
  const v=comprobar(a);
  eq(v.foco,key,'Debe indicar la pieza inválida');
  yes(v.problema,'No puede circular con una pieza inválida');
  eq(iniciar(a,1).fin,true,'Debe detenerse antes de circular');
 }
 for(const index of [0,catalogo[key].length-1])eq(pieza({...baseAuto,[key]:index},key),catalogo[key][index]);
}
for(const k of ['color','constructor','__proto__','ajena','toString'])yes(!pieza(baseAuto,k),'Clave inválida '+k);
for(const n of [0,7,-1,1.5,NaN,Infinity,'1',null,undefined]){
 assert.throws(()=>iniciar(baseAuto,n),RangeError,'Zona fuera de rango '+String(n));checks++;
}
for(const n of [1,6])eq(iniciar(baseAuto,n).n,n);

for(const [a,id,z,bad] of [[familiar,1,3,0],[jugo,3,5,3]]){
 for(const k of ['ruedas','traseras']){
  const b={...a,[k]:bad};

  const r=simular(b,z);
  yes(!r.fallo,'El ejemplo de ruedas debe llegar a meta');
  eq(evaluar(r,id,{}).parte,k,'Consejo al terminar la misión');
 }
}
const f=simular(familiar,3),j=simular(jugo,5);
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
eq(trial(cantera,6,4).ok,true);
const golpe=simular({...cantera,extra:0},6);
yes(golpe.impacto&&golpe.fallo&&golpe.x<golpe.meta,'El escudo evita el impacto');
for(let n=1;n<=6;n++)eq(trial(dulces,n,5).ok,true,'Los dulces admiten cualquier zona viable');
const reloj=iniciar(baseAuto,1);
for(let i=0;i<7199;i++)paso(reloj,0,false,.05);
eq(reloj.fin,false,'Aún queda un paso para 360 s');
eq(reloj.x,0);
paso(reloj,0,false,.05);
yes(reloj.fin&&reloj.fallo&&Math.abs(reloj.t-360)<1e-6,'Corte en el paso 7200');
const final=JSON.stringify(reloj);
paso(reloj,1);
eq(JSON.stringify(reloj),final,'No se altera un viaje ya cerrado');
const motor=iniciar(baseAuto,1),inicial=motor.litros;
for(let i=0;i<100;i++)paso(motor,1);
yes(motor.vel>0&&motor.litros<inicial,'Al acelerar avanza y consume combustible');
const antes=motor.vel;
paso(motor,1,true);
yes(motor.vel<antes,'El freno prevalece sobre el acelerador');
const reserva=iniciar(baseAuto,1);reserva.litros=1e-10;paso(reserva,1);
yes(reserva.fin&&reserva.fallo&&reserva.litros===0,'Agotar el combustible antes de la meta');
const llegada=iniciar(baseAuto,1);llegada.litros=1e-10;llegada.x=llegada.meta-.00001;llegada.vel=1;
paso(llegada,1);
yes(llegada.fin&&!llegada.fallo&&llegada.x===llegada.meta,'La meta cuenta si el último paso también agota el depósito');
const diseno={...camion},viaje=iniciar(diseno,4);
diseno.cabina=0;eq(viaje.a.cabina,3,'El viaje conserva una instantánea del vehículo');
for(let i=0;i<60;i++)paso(viaje);
const copia=clone(viaje);
while(!viaje.fin)paso(viaje);
while(!copia.fin)paso(copia);
eq(clone(copia),clone(viaje),'Restaurar un viaje serializado conserva el resultado');

// La firma es mecánica. Un color diferente no altera las marcas.
for(const k of claves)yes(firma({...camion,[k]:(camion[k]+1)%catalogo[k].length})!==firma(camion),'Cambio de firma por '+k);
const repintado={...camion,color:'#ffffff'};
eq(firma(repintado),firma(camion));
const otro={...camion,cambio:0};
const marca=(a,z,h)=>evaluar(simular(a,z),2,h);
let rutas=0;
function permuta(order,left){
 if(left.length){for(const n of left)permuta([...order,n],left.filter(v=>v!==n));return}
 // Se reutilizan las llegadas reales para separar el orden de las pruebas de la física.
 let h={},bits=0;
 for(const z of order){
  const response=evaluar(llegadas[z],2,h);
  bits|=1<<(z-1);eq(response.marcas,bits);eq(response.ok,bits===63);
  eq(evaluar(llegadas[z],2,h).marcas,bits,'Una repetición no duplica la zona');
  h=clone(h);
 }
 rutas++;
}
const llegadas=[null,...[1,2,3,4,5,6].map(z=>simular(camion,z))];
permuta([],[1,2,3,4,5,6]);
eq(rutas,720);
let h={};eq(marca(camion,6,h).marcas,32);eq(marca(repintado,2,h).marcas,34);
const respaldo=clone(h);
eq(marca(otro,1,h).marcas,1);
eq(h[firma(camion)],34);
eq(Object.keys(respaldo).length,1,'La copia no cambia con el progreso posterior');
h=clone(respaldo);eq(marca(camion,4,h).marcas,42);
const previo=clone(h);
eq(evaluar({...llegadas[1],fallo:'Interrumpido'},2,h).ok,false);
eq(evaluar({...llegadas[1],fin:false},2,h).ok,false);
eq(marca({...camion,cabina:0},1,h).ok,false);
eq(h,previo,'Un viaje fallido no concede marcas');
console.log(JSON.stringify({estado:'Correcto',comprobaciones:checks,ordenesDeRescate:rutas,pasosSinAcelerar:7200,alcance:'Motor Remake con copias JSON en memoria, sin interfaz ni almacenamiento del navegador'}));
