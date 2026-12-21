/* node pocket-sky/test-progress.cjs · Check the progress oracle and the five paths through the story. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const scriptData=require('../../locales/es-419/pocket-sky/script.json'),rewards=require('../../locales/es-419/pocket-sky/achievements.json'),scope={scriptData,rewards};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'progress.js'),'utf8'),scope);
const {profile,summary,solve,add,upcoming,confirmPremiere}=scope;
const cannon=v=>JSON.parse(JSON.stringify(v));
const equal=(v,expected,label)=>assert.deepEqual(cannon(v),expected,label);
const all=Object.values(scriptData.juegos).flatMap(b=>b.misiones.flatMap(m=>m.escenarios));
assert.equal(new Set(all).size,1000);
const rooms=['M','F','Q','P','I'];
const code=(room,n)=>room+'01-'+String(n).padStart(2,'0');
const attempt=(p,id,opts={})=>{
 const f={pista:0,demo:false,cerrado:false,variantes:[],...opts};
 solve(p,id,f);
 return f;
};
function checkpoint(p,solved,closed,pieces,modules,points){
 const s=summary(p);
 equal([s.m.resueltos,s.cerradas.length,s.piezas.length,s.modulos.length,s.puntos],[solved,closed,pieces,modules,points]);
 assert.equal(s.puntos,10*solved+25*closed);
 assert.equal(s.logros.length,new Set(s.logros).size);
 return s;
}
// Recorridos.md, first visit to each room and repeated confirmation of the same trial.
const p=profile();
checkpoint(p,0,0,0,0,0);
const f=attempt(p,'M01-01',{pista:2,variantes:['×2','+2']});
solve(p,'M01-01',f);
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
  confirmPremiere(p);
  assert(!p.estreno,'No se estrena hasta reunir los cinco módulos');
  attempt(p,code(room,j));
  const s=summary(p);
  assert.equal(s.m['misiones_'+room],+(j===2));
  assert.equal(s.cerradas.length,i+(j===2?1:0));
  assert.equal(s.piezas.includes(room+'01'),j===2);
 }
}
const short=checkpoint(p,25,5,5,5,375);
assert(!short.logros.includes('G09'));
confirmPremiere(p);confirmPremiere(p);
assert(checkpoint(p,25,5,5,5,375).logros.includes('G09'));
assert.equal(all.filter(x=>!p.resueltos.includes(x)).length,975);
equal(summary(profile(cannon(p))),cannon(summary(p)));
// A part requires five challenges from the same workbench, possibly across different missions.
const split=profile();
for(const n of [1,6,11,16,17])attempt(split,code('M',n));
checkpoint(split,5,0,1,0,50);
// Repeat attempts award no extra points. A demonstration does not count as an independent solution.
const q=profile(),one='Q01-01';
add(q,'demostrados',one);add(q,'aplazados',one);
checkpoint(q,0,0,0,0,0);
attempt(q,one,{demo:true,variantes:['a']});
equal(q.sin_ayuda,[]);equal(q.comparados,[]);equal(q.aplazados,[]);
attempt(q,one,{pista:1});attempt(q,one);attempt(q,one);
for(const key of ['repetidos','con_pista','sin_ayuda','resueltos'])equal(q[key],[one],key);
checkpoint(q,1,0,0,0,10);
attempt(q,'Q00-00');checkpoint(q,1,0,0,0,10);
// Circular order, exclusions, repeated elements in the input set and broken tokens.
const route=profile(),slice=all.slice(0,6);
assert.equal(upcoming(route,slice[5],slice),slice[0]);
assert.equal(upcoming(route,'ausente',['desconocido',...slice]),slice[0]);
assert.equal(upcoming(route,slice[1],[slice[0],slice[1],slice[0],slice[2]]),slice[2]);
assert.equal(upcoming(route,slice[0],slice,[slice[1]]),slice[2]);
attempt(route,slice[1]);
for(const id of slice.slice(2))add(route,'aplazados',id);
assert.equal(upcoming(route,slice[0],slice),undefined);
route.aplazados=route.aplazados.filter(id=>id!==slice[4]);
assert.equal(upcoming(route,slice[0],slice),slice[4]);
assert.equal(upcoming(route,slice[0],[]),undefined);
// Reject unknown profile versions and ignore unknown or duplicate IDs when awarding progress.
equal(profile(null),cannon(profile()));
equal(profile({...p,version:99}),cannon(profile()));
equal(profile({...p,resueltos:['???']}),cannon(profile()));
assert(!profile({...profile(),estreno:true}).estreno);
const dupe=profile({...q,resueltos:[one,one],comparados:[one,one],ultimo:'???'});
checkpoint(dupe,1,0,0,0,10);equal(dupe.comparados,[one]);assert.equal(dupe.ultimo,'M01-01');
// Full catalog limits of 1,000 scenarios, 200 missions, 50 parts and all achievements.
const full=profile();
for(const id of all){
 const event=attempt(full,id,{pista:2,variantes:['a','b']});
 solve(full,id,event);
 add(full,'leidos',id);add(full,'leidos',id);
}
assert.equal(full.repetidos.length,0);
checkpoint(full,1000,200,50,5,15000);
for(const id of all)attempt(full,id);
confirmPremiere(full);
const finalBoard=checkpoint(full,1000,200,50,5,15000);
for(const key of ['con_pista','comparados','relecturas','repetidos'])assert.equal(finalBoard.m[key],1000);
assert.equal(full.sin_ayuda.length,1000);
for(const room of rooms)assert.equal(finalBoard.m['misiones_'+room],40);
assert.equal(upcoming(full,all[0],all),undefined);
equal([...finalBoard.logros].sort(),rewards.map(x=>x.id).sort());
console.log('Progreso · 5 salas, estreno con 375 puntos, 1.000 escenarios, 200 misiones, 50 piezas, '+rewards.length+' logros y máximo de 15.000 puntos.');

