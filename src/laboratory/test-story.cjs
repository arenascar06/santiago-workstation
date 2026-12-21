// Unlock chapters based on each activity's achievements and the first five challenges of selected workbenches.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const js=read('lab.js'),menu=read('../menu.html'),chapterList=JSON.parse(read('../../locales/es-419/laboratory/chapters.json'));
const ctx={chapterList,journeyData:{},cielo:{resueltos:[]},achievements:new Set()};
const extras={};
ctx.readSession=k=>k==='cielo.v1'?ctx.cielo:extras[k]||[];
vm.runInNewContext(menu.slice(menu.indexOf('const ids=['),menu.indexOf('const earlier='))+
  '\nthis.lista=ids;\n'+menu.match(/function progress\(j\)[^\n]*/)[0]+'\n'+
  menu.slice(menu.indexOf('function wonExtra'),menu.indexOf('function totalWon'))+
  js.slice(js.indexOf('function marksExtra'),js.indexOf('function saveJourney')),ctx);
assert.equal(chapterList.length,13);
const localStages={garaje:'ruta-',maquinas:'MAQ-',hangar:'ala-'};
for(let i=0;i<12;i++){
 assert.equal(ctx.chapter(),i,chapterList[i][0]);
 for(const [fieldKey,n] of chapterList[i][2]){
  if(/^g\d$/.test(fieldKey))ctx.lista[+fieldKey[1]].slice(0,n).forEach(id=>ctx.achievements.add(id));
  else if(localStages[fieldKey])ctx.journeyData[fieldKey]=Array.from({length:n},(_,k)=>localStages[fieldKey]+String(k+1).padStart(2,'0'));
  else if(fieldKey==='estreno')ctx.cielo.estreno=true;
  else if(fieldKey!=='modulos')for(let j=1;j<=5;j++)ctx.cielo.resueltos.push(fieldKey+'-0'+j);
  assert.equal(ctx.progressState(fieldKey),n,'Objetivo '+fieldKey+' de '+chapterList[i][0]);
 }
}
assert.equal(ctx.chapter(),12);assert.equal(ctx.achievements.size,42);
assert.equal(Object.values(ctx.journeyData).flat().length,48);
for(const [j,type] of [[0,'garaje'],[5,'hangar']]){
 ctx.lista[j].forEach(id=>ctx.achievements.delete(id));
 extras['misiones-'+type+'.v1']=[6,6,8,12,14,50,51,0];
 assert.equal(ctx.progressState('g'+j),5);assert.equal(ctx.chapter(),12)
}
ctx.cielo.resueltos.shift();assert.equal(ctx.chapter(),0);
// Test a local date change without fabricating past activity or double-counting a repeated mission.
const local={},day={journalEnabled:()=>true,readSession:(k,d)=>local[k]??d,saveSession:(k,v)=>{local[k]=v;return true}};
let date=[2026,11,19,23,59];
day.Date=class extends Date{constructor(){super(...date)}};
vm.runInNewContext(menu.slice(menu.indexOf('const modulesJournal='),menu.indexOf('function progress(j)')),day);
assert.equal(day.dailyActivityLog().length,0);
day.logActivity('Garaje');
day.logActivity('Garaje','misión',8,'Pasaste la misión 8.');
day.logActivity('Garaje','misión',8,'Pasaste la misión 8.');
day.logActivity('Garaje','etapa','ruta-03','Terminaste la tercera etapa.');
date=[2026,11,20,0,1];
day.logActivity('Garaje','misión',8,'Pasaste la misión 8.');
day.logExperiment('Polea fija','8 cm');
day.logExperiment('Polea fija','8 cm');
day.logExperiment('Polea fija','16 cm');
const [today,yesterday]=day.dailyActivityLog();
assert.equal(yesterday.fecha,'2026-12-19');
assert.equal(yesterday.acciones[0].cantidad,2);
assert.equal(today.fecha,'2026-12-20');
assert.equal(today.acciones[0].cantidad,1);
assert.equal(today.acciones[1].cantidad,2);
assert.match(today.acciones[1].detalle,/16 cm/);
day.journalEnabled=()=>false;
day.logActivity('Hangar');
assert.equal(day.dailyActivityLog().length,0);
day.journalEnabled=()=>true;
assert.equal(day.dailyActivityLog()[0].acciones.length,2);
console.log('12 capítulos hasta el epílogo, 42 objetivos, 48 etapas, 25 retos y estreno comprobados con progreso simulado.');
