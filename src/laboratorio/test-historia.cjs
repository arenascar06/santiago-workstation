// Los capítulos se habilitan por los logros de cada actividad y los primeros cinco retos de los bancos elegidos.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const leer=nombre=>fs.readFileSync(path.join(__dirname,nombre),'utf8');
const js=leer('lab.js'),menu=leer('../menu.html'),capitulos=JSON.parse(leer('capitulos.json'));
const ctx={capitulos,viaje:{},cielo:{resueltos:[]},logros:new Set()};
const extras={};
ctx.readSession=k=>k==='cielo.v1'?ctx.cielo:extras[k]||[];
vm.runInNewContext(menu.slice(menu.indexOf('const ids=['),menu.indexOf('const anteriores='))+
  '\nthis.lista=ids;\n'+menu.match(/function progress\(j\)[^\n]*/)[0]+'\n'+
  menu.slice(menu.indexOf('function ganadasExtra'),menu.indexOf('function totalGanados'))+
  js.slice(js.indexOf('function marcasExtra'),js.indexOf('function guardarViaje')),ctx);
assert.equal(capitulos.length,13);
const etapas={garaje:'ruta-',maquinas:'MAQ-',hangar:'ala-'};
for(let i=0;i<12;i++){
 assert.equal(ctx.capitulo(),i,capitulos[i][0]);
 for(const [clave,n] of capitulos[i][2]){
  if(/^g\d$/.test(clave))ctx.lista[+clave[1]].slice(0,n).forEach(id=>ctx.logros.add(id));
  else if(etapas[clave])ctx.viaje[clave]=Array.from({length:n},(_,k)=>etapas[clave]+String(k+1).padStart(2,'0'));
  else if(clave==='estreno')ctx.cielo.estreno=true;
  else if(clave!=='modulos')for(let j=1;j<=5;j++)ctx.cielo.resueltos.push(clave+'-0'+j);
  assert.equal(ctx.avance(clave),n,'Objetivo '+clave+' de '+capitulos[i][0]);
 }
}
assert.equal(ctx.capitulo(),12);assert.equal(ctx.logros.size,42);
assert.equal(Object.values(ctx.viaje).flat().length,48);
for(const [j,tipo] of [[0,'garaje'],[5,'hangar']]){
 ctx.lista[j].forEach(id=>ctx.logros.delete(id));
 extras['misiones-'+tipo+'.v1']=[6,6,8,12,14,20,21,0];
 assert.equal(ctx.avance('g'+j),5);assert.equal(ctx.capitulo(),12)
}
ctx.cielo.resueltos.shift();assert.equal(ctx.capitulo(),0);
console.log('12 capítulos hasta el epílogo, 42 objetivos, 48 etapas, 25 retos y estreno comprobados con progreso simulado.');
