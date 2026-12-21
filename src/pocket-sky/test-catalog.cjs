const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const scriptData=require('../../locales/es-419/pocket-sky/script.json'),rewards=require('../../locales/es-419/pocket-sky/achievements.json'),context={scriptData,rewards,console,structuredClone};
vm.createContext(context);
for(const name of ['progress','start','math','observatory','physics','programming','chemistry']){
 const file=path.join(__dirname,name+'.js');
 if(fs.existsSync(file))vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
}
let tested=0,failures=[];
for(const b of Object.values(scriptData.juegos)){
 const fn={M:'math',I:'observatory',P:'coding',Q:'chemistry',F:'physics'}[b.id[0]];
 if(!context[fn]&&!b.id.endsWith('01'))continue;
 for(const e of b.misiones.flatMap(x=>x.retos)){
  try{
   const r=context.model(e,structuredClone(e.solucion));
   assert(r.ok,'Testigo rechazado '+r.mensaje);
   assert(!context.model(e,{}).ok,'vacío aprobado');
   assert(r.html.length>20&&Array.isArray(r.pasos)&&r.pasos.length<=512);
   if(b.id==='M01'&&e.datos.meta===0)assert(!r.html.includes('<circle'),'El molde vacío aún tiene un punto');
   const startPoint=context.model(e,{}).html;
   if(b.id==='M04'&&e.datos.puntos)e.datos.puntos.forEach((p,i)=>assert(startPoint.includes('>'+String.fromCharCode(65+i)+'</button>'),'Falta etiqueta de la estrella '+p));
   if(b.id==='Q01')for(const [step,marker] of Object.entries(e.datos.marcas))assert(startPoint.includes('Paso '+step+' · '+marker),'No se ve la marca del paso '+step);
   if(b.id==='P01'&&e.datos.cinta_averiada)assert.equal((startPoint.match(/aria-label="Cambiar flecha /g)||[]).length,e.datos.cinta_averiada.length);
   if(b.id==='M10')assert(!startPoint.includes('aria-label=""'));
   tested++;
  }catch(err){failures.push(e.id+' '+err.message)}
 }
}
console.log(tested,'testigos aprobados y montajes vacíos rechazados',failures.length,'fallos',failures.slice(0,24));
if(failures.length||!process.argv.includes('--parcial')&&tested!==1000)process.exitCode=1;
