'use strict';
// Store reports separately from Santiago's save.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const dist=path.resolve(__dirname,'../dist'),dir=path.join(dist,'evidencia');
const html=path.join(dist,'El taller de los inventos de Santiago.html');
fs.mkdirSync(dir,{recursive:true});
for(const [name,trialRun] of [
 ['cielo','../src/pocket-sky/verify-missions.cjs'],
 ['tren','../src/stories/verify-missions-train.cjs'],
 ['tinta','../src/stories/verify-missions-ink.cjs'],
 ['capitulos','../src/stories/verify-chapters.cjs'],
 ['talleres','verify-workshops.cjs'],
 ['vehiculos','verify-vehicles.cjs'],
 ['objetivos','verify-goals.cjs'],
 ['relato-cielo','../src/pocket-sky/verify-narrative.cjs'],
 ['reparto','../src/delivery/verify-deliveries.cjs'],
 ['pasos-ratones','../src/mouse-circuit/verify-steps.cjs']
]){
 console.log('Revisando',name);
 const r=spawnSync(process.execPath,[path.resolve(__dirname,trialRun),html,path.join(dir,name+'.json')],{windowsHide:true,stdio:'inherit'});
 if(r.error)throw r.error;
 if(r.status!==0)process.exitCode=1
}
