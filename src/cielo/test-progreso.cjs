/* node cielo/test-progreso.cjs · Verificación del oráculo de progreso y de los cinco recorridos del guion. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const guion=require('./Guion.json'),premios=require('./logros.json'),scope={guion,premios};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'progreso.js'),'utf8'),scope);
const {perfil,resumen,resolver,agregar,proximo,confirmarEstreno}=scope;
const canon=v=>JSON.parse(JSON.stringify(v));
const equal=(v,expected,label)=>assert.deepEqual(canon(v),expected,label);
const all=Object.values(guion.juegos).flatMap(b=>b.misiones.flatMap(m=>m.escenarios));
assert.equal(new Set(all).size,1000);
const rooms=['M','F','Q','P','I'];
const code=(room,n)=>room+'01-'+String(n).padStart(2,'0');
const attempt=(p,id,opts={})=>{
 const f={pista:0,demo:false,cerrado:false,variantes:[],...opts};
 resolver(p,id,f);
 return f;
};
function checkpoint(p,solved,closed,pieces,modules,points){
 const s=resumen(p);
 equal([s.m.resueltos,s.cerradas.length,s.piezas.length,s.modulos.length,s.puntos],[solved,closed,pieces,modules,points]);
 assert.equal(s.puntos,10*solved+25*closed);
 assert.equal(s.logros.length,new Set(s.logros).size);
 return s;
}
// Recorridos.md, primera visita a cada sala y confirmación repetida de la misma prueba.
const p=perfil();
checkpoint(p,0,0,0,0,0);
const f=attempt(p,'M01-01',{pista:2,variantes:['×2','+2']});
resolver(p,'M01-01',f);
assert.equal(f.cerrado,true);
equal(p.repetidos,[]);equal(p.sin_ayuda,[]);
equal(checkpoint(p,1,0,0,0,10).logros,['G01','G04','G05']);
for(let i=1;i<rooms.length;i++){
 attempt(p,code(rooms[i],1));
 const s=checkpoint(p,i+1,0,0,0,(i+1)*10);
 assert.equal(s.m.salas_visitadas,i+1);
 assert(s.logros.includes('G02'));
 assert.equal(s.logros.includes('G03'),i===4);
}
for(const [i,room] of rooms.entries()){
 for(const j of [5,3,4,2]){
  confirmarEstreno(p);
  assert(!p.estreno,'No se estrena hasta reunir los cinco módulos');
  attempt(p,code(room,j));
  const s=resumen(p);
  assert.equal(s.m['misiones_'+room],+(j===2));
  assert.equal(s.cerradas.length,i+(j===2?1:0));
  assert.equal(s.piezas.includes(room+'01'),j===2);
 }
}
const short=checkpoint(p,25,5,5,5,375);
assert(!short.logros.includes('G09'));
confirmarEstreno(p);confirmarEstreno(p);
assert(checkpoint(p,25,5,5,5,375).logros.includes('G09'));
assert.equal(all.filter(x=>!p.resueltos.includes(x)).length,975);
equal(resumen(perfil(canon(p))),canon(resumen(p)));
// Una pieza exige cinco retos del mismo banco. Pueden pertenecer a distintas misiones.
const split=perfil();
for(const n of [1,6,11,16,17])attempt(split,code('M',n));
checkpoint(split,5,0,1,0,50);
// Repetir en otro intento no otorga puntos. Una demostración no cuenta como resolución autónoma.
const q=perfil(),one='Q01-01';
agregar(q,'demostrados',one);agregar(q,'aplazados',one);
checkpoint(q,0,0,0,0,0);
attempt(q,one,{demo:true,variantes:['a']});
equal(q.sin_ayuda,[]);equal(q.comparados,[]);equal(q.aplazados,[]);
attempt(q,one,{pista:1});attempt(q,one);attempt(q,one);
for(const key of ['repetidos','con_pista','sin_ayuda','resueltos'])equal(q[key],[one],key);
checkpoint(q,1,0,0,0,10);
attempt(q,'Q00-00');checkpoint(q,1,0,0,0,10);
// Orden circular, exclusiones, universo con repetidos y fichas averiadas.
const route=perfil(),slice=all.slice(0,6);
assert.equal(proximo(route,slice[5],slice),slice[0]);
assert.equal(proximo(route,'ausente',['desconocido',...slice]),slice[0]);
assert.equal(proximo(route,slice[1],[slice[0],slice[1],slice[0],slice[2]]),slice[2]);
assert.equal(proximo(route,slice[0],slice,[slice[1]]),slice[2]);
attempt(route,slice[1]);
for(const id of slice.slice(2))agregar(route,'aplazados',id);
assert.equal(proximo(route,slice[0],slice),undefined);
route.aplazados=route.aplazados.filter(id=>id!==slice[4]);
assert.equal(proximo(route,slice[0],slice),slice[4]);
assert.equal(proximo(route,slice[0],[]),undefined);
// El perfil no carga versiones desconocidas ni acredita IDs inexistentes o duplicados.
equal(perfil(null),canon(perfil()));
equal(perfil({...p,version:99}),canon(perfil()));
equal(perfil({...p,resueltos:['???']}),canon(perfil()));
assert(!perfil({...perfil(),estreno:true}).estreno);
const dupe=perfil({...q,resueltos:[one,one],comparados:[one,one],ultimo:'???'});
checkpoint(dupe,1,0,0,0,10);equal(dupe.comparados,[one]);assert.equal(dupe.ultimo,'M01-01');
// Límite de 1.000 escenarios, 200 misiones, 50 piezas y todos los logros del catálogo.
const full=perfil();
for(const id of all){
 const event=attempt(full,id,{pista:2,variantes:['a','b']});
 resolver(full,id,event);
 agregar(full,'leidos',id);agregar(full,'leidos',id);
}
assert.equal(full.repetidos.length,0);
checkpoint(full,1000,200,50,5,15000);
for(const id of all)attempt(full,id);
confirmarEstreno(full);
const finalBoard=checkpoint(full,1000,200,50,5,15000);
for(const key of ['con_pista','comparados','relecturas','repetidos'])assert.equal(finalBoard.m[key],1000);
assert.equal(full.sin_ayuda.length,1000);
for(const room of rooms)assert.equal(finalBoard.m['misiones_'+room],40);
assert.equal(proximo(full,all[0],all),undefined);
equal([...finalBoard.logros].sort(),premios.map(x=>x.id).sort());
console.log('Progreso · 5 salas, estreno con 375 puntos, 1.000 escenarios, 200 misiones, 50 piezas, '+premios.length+' logros y máximo de 15.000 puntos.');

