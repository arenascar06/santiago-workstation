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
   if(b.id==='M01'&&e.datos.meta===0)assert(!r.html.includes('<circle'),'El molde vacío aún tiene un punto');
   const inicio=context.modelo(e,{}).html;
   if(b.id==='M04'&&e.datos.puntos)e.datos.puntos.forEach((p,i)=>assert(inicio.includes('>'+String.fromCharCode(65+i)+'</button>'),'Falta etiqueta de la estrella '+p));
   if(b.id==='Q01')for(const [paso,marca] of Object.entries(e.datos.marcas))assert(inicio.includes('Paso '+paso+' · '+marca),'No se ve la marca del paso '+paso);
   if(b.id==='P01'&&e.datos.cinta_averiada)assert.equal((inicio.match(/aria-label="Cambiar flecha /g)||[]).length,e.datos.cinta_averiada.length);
   if(b.id==='M10')assert(!inicio.includes('aria-label=""'));
   probados++;
  }catch(err){fallos.push(e.id+' '+err.message)}
 }
}
console.log(probados,'testigos aprobados y montajes vacíos rechazados',fallos.length,'fallos',fallos.slice(0,24));
if(fallos.length||!process.argv.includes('--parcial')&&probados!==1000)process.exitCode=1;
