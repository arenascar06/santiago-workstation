/* node test-garage-missions.cjs · Leaves the player's save untouched. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const game=new Function('parent','wins',read('engine.js')+
 '\nconst $=()=>({}),localActive=()=>true,alStart=()=>{},hashes={},marks={};let car,id;\n'+read('interface.js')+
 '\nreturn {presets,missions,signature,keys,catalog,simulate,evaluate,winMission,totalMissions,passed,startUp,step,'+
 'nextPiece(a,i){car=a;id=i;return suggestion(check(a),requirements(a,i))}}');
const rewards=[],wins=Array(5).fill(false),lookupKey='misiones-garaje.v1';
let saved;
const parentNode={
 readSession(k,def){assert.equal(k,lookupKey);return saved??def},
 saveSession(k,a){assert.equal(k,lookupKey);saved=JSON.parse(JSON.stringify(a));return true},
 award(j,i){rewards.push([j,i])}
};
const api=game(parentNode,wins);
const {missions,presets,simulate,evaluate,keys,catalog,signature}=api;
assert.equal(missions.length,51);
assert.equal(presets.length,51);
assert.equal(new Set(presets.slice(1).map(signature)).size,50,'Cada ejemplo usa una configuración distinta');
assert.equal(api.totalMissions(),0);
const zones=i=>missions[i].zonas.length?missions[i].zonas:[1];
function markComplete(a,i){
 const hashes={};
 let v;
 for(const z of zones(i)){
  const r=simulate(a,z);
  assert(!r.fallo,'Misión '+i+' · '+r.fallo);
  v=evaluate(r,i,hashes);
  if(i===2&&z<6)assert.equal(v.parte,'zona');
 }
 assert(v.ok,'Misión '+i+' · '+v.texto+' · '+signature(a));
}
const disassembled=Object.fromEntries(keys.map(k=>[k,-1]));
let assemblies=0,maxSteps=0,choices=0;
for(let i=1;i<=50;i++){
 markComplete(presets[i],i);
 // Practice continues after crossing the finish line with low fuel and over six minutes elapsed.
 for(let zone=1;zone<=6;zone++){
  const r=api.startUp(presets[i],zone);
  Object.assign(r,{libre:true,x:r.meta-.01,vel:10,litros:.000001,t:360});
  api.step(r);
  assert(r.x>r.meta&&!r.fin&&!r.fallo&&r.litros>0,'La pista libre se interrumpió en la zona '+zone+' con el auto '+i)
 }
 // Keep the vehicle when switching missions. Hints must lead to a
 // solution from any example, even if all parts are missing.
 for(const initial of [...presets,disassembled]){
  const a={...initial},seen=new Set();
  for(;;){
   const {k,i:piece}=api.nextPiece(a,i);
   if(!k)break;
   assert(!seen.has(signature(a))&&seen.size<12,'Ciclo de ayuda en misión '+i+' desde '+signature(initial));
   seen.add(signature(a));
   assert(catalog[k]?.[piece],'Pista fuera de catálogo');
   a[k]=piece;
   if(k==='ruedas')a.traseras=piece;
  }
  markComplete(a,i);
  assemblies++;maxSteps=Math.max(maxSteps,seen.size);
 }
 if(i>5){
  const a=presets[i],n=zones(i)[0],r=simulate(a,n),m=missions[i].meta;
  const errorState=localChange=>assert(!evaluate({...r,...localChange},i,{}).ok,'Se aceptó un incumplimiento en '+i);
  errorState({fin:false});errorState({x:r.meta-1});errorState({fallo:'Avería'});errorState({n:n%6+1});
  if(m.seg)errorState({t:m.seg+.05});
  if(m.kmh)errorState({pico:m.kmh-.01});
  if(m.litros)errorState({litros:r.v.litros-m.litros-.01});
  assert(!evaluate(simulate(presets[0],n),i,{}).ok,'No debe bastar el modelo inicial en '+i);
  const another=keys.some(k=>catalog[k].some((_,j)=>j!==a[k]&&evaluate(simulate({...a,[k]:j},n),i,{}).ok));
  assert(another,'Falta una segunda solución en la misión '+i);
  choices++;
 }
 api.winMission(i);
 assert.equal(api.totalMissions(),i);
}
api.winMission(50);
assert.deepEqual(rewards,Array.from({length:5},(_,i)=>[0,i]));
assert.deepEqual(wins,Array(5).fill(true));
assert.deepEqual(saved,Array.from({length:45},(_,i)=>i+6));
const reopened=game(parentNode,wins);
assert.equal(reopened.totalMissions(),50);
saved=[20,20,-1,0,5,6.1,51,'6'];
const sanitized=game(parentNode,wins);
assert(sanitized.passed(20)&&!sanitized.passed(6));
assert.equal(sanitized.totalMissions(),6);
console.log(JSON.stringify({misiones:50,montajes:assemblies,maxPasos:maxSteps,alternativas:choices,logrosClasicos:rewards.length,recuperadas:reopened.totalMissions()}));
