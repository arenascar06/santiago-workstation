const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const guion=require('./Guion.json'),premios=require('./logros.json'),context={guion,premios,console,structuredClone};
vm.createContext(context);
for(const name of ['progreso','inicio','matematica','observatorio','fisica','programacion','quimica']){
 const file=path.join(__dirname,name+'.js');
 if(fs.existsSync(file))vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file})
}
let probados=0,fallos=[];
for(const b of Object.values(guion.juegos)){
 const fn={M:'matematica',I:'observatorio',P:'programacion',Q:'quimica',F:'fisica'}[b.id[0]];
 if(!context[fn]&&!b.id.endsWith('01'))continue;
 for(const e of b.misiones.flatMap(x=>x.retos)){
  try{
   const r=context.modelo(e,structuredClone(e.solucion));
   assert(r.ok,'Testigo rechazado '+r.mensaje);
   assert(!context.modelo(e,{}).ok,'vacío aprobado');
   assert(r.html.length>20&&Array.isArray(r.pasos)&&r.pasos.length<=512);
   probados++;
  }catch(err){fallos.push(e.id+' '+err.message)}
 }
}
console.log(probados,'testigos aprobados y montajes vacíos rechazados',fallos.length,'fallos',fallos.slice(0,24));
if(fallos.length||!process.argv.includes('--parcial')&&probados!==1000)process.exitCode=1;