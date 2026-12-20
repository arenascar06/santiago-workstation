'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'programacion.js'),'utf8');
const juegos=Object.values(require('./Guion.json').juegos)
 .filter(b=>b.id.startsWith('P')&&b.id!=='P01')
 .map(b=>({...b,escenarios:b.misiones.flatMap(m=>m.retos)}));
const run=vm.runInNewContext(src+'\n;programacion',{esc:v=>String(v).replaceAll('<','&lt;')});
function opciones(html){
 const values=[...html.matchAll(/(?:onclick='editar\(([^']+)\)'|value='([^']+)')/g)];
 return values.map(m=>JSON.parse((m[1]||m[2]).replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&#39;',"'").replaceAll('&amp;','&')));
}
// Simula la selección de fichas sin ejecutar los manejadores de evento.
function coste(esperado,v){
 if(esperado===v)return 0;
 if(typeof esperado==='object'){
  const obj=v&&typeof v==='object'?v:{};
  return (v==null?1:0)+Object.keys(esperado).reduce((sum,k)=>sum+coste(esperado[k],obj[k]),0);
 }
 if(typeof esperado==='string'&&typeof v!=='string')return esperado.length;
 if(typeof esperado==='string')return [...esperado].filter((c,i)=>v[i]!==c).length+Math.max(0,v.length-esperado.length);
 return 1;
}
let total=0,pulsaciones=0;
const escenarios={};
for(const j of juegos){
 const antes=JSON.stringify(j);
 for(const e of j.escenarios){
  escenarios[e.id]=e;
  const testigo=e.solucion;
  const copia={...e};
  delete copia.solucion;
  const sol=run(copia,testigo);
  assert.equal(sol.ok,true,e.id+' · '+sol.mensaje);
  assert.ok(sol.pasos.length>0&&sol.pasos.length<=512,e.id);
  assert.ok(sol.pasos.every(x=>typeof x==='string'));
  const falta={...testigo};
  delete falta[Object.keys(falta)[0]];
  assert.equal(run(copia,falta).ok,false,e.id+' incompleto');
  let a={},r=run(copia,a);
  assert.equal(r.ok,false,e.id+' en blanco');
  for(let n=0;n<38&&!r.ok;n++){
   const alternativas=opciones(r.html);
   const mejor=alternativas.reduce((b,x)=>coste(testigo,x)<coste(testigo,b)?x:b,a);
   if(mejor===a)break;
   a=mejor;
   r=run(copia,a);
   pulsaciones++;
  }
  if(!r.ok)console.error('Revisar ruta de controles',e.id,JSON.stringify(a),JSON.stringify(testigo));
  else total++;
 }
 assert.equal(JSON.stringify(j),antes,j.id+' · catálogo modificado');
}
assert.equal(total,180);
function prueba(id,obj,ok=false){assert.equal(run(escenarios[id],obj).ok,ok,id+' · '+JSON.stringify(obj))}
prueba('P02-01',{marcos:[{cuerpo:'★',vueltas:7}]});
prueba('P02-01',{marcos:[{cuerpo:'○',vueltas:3}]});
prueba('P03-06',{inicio:61});prueba('P03-11',{orden:['+2','+2']});
prueba('P04-16',{a:2,b:2});prueba('P04-06',{limite:8.5});
prueba('P05-16',{primera:'X',segunda:'O'});
prueba('P06-01',{sonidos:[[2,'A'],[2,'A']]});
prueba('P06-01',{sonidos:[[13,'A']]});
const pareja=escenarios['P06-16'].solucion;
prueba('P06-16',{...pareja,toques:pareja.toques.toReversed()},true);
prueba('P07-16',{receta:[['insertar',0,'○'],['intercambiar',1,4]]});
prueba('P07-16',{receta:[['intercambiar',1,3],['insertar',2,'○']]},true);
prueba('P08-16',{F:'★x',G:'★▲'});
prueba('P08-16',{F:'x▲',G:'★x'},true);
prueba('P09-06',{cinta:'TTT'});prueba('P09-06',{cinta:'C'});
prueba('P10-01',{entrada:11});prueba('P10-16',{modulo:2,pruebas:[3,3]});
prueba('P10-16',{modulo:2,pruebas:[0,3]},true);
console.log(`Programación · P02–P10 · ${total} testigos, ${total} recorridos de controles (${pulsaciones} gestos), entradas incompletas, límites y soluciones alternativas.`);
