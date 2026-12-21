/* node pocket-sky/test-chemistry.cjs · Evaluate and exercise the controls without a DOM. */
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const benches=Object.values(require('../../locales/es-419/pocket-sky/script.json').juegos).filter(b=>b.id[0]==='Q').map(b=>({...b,escenarios:b.misiones.flatMap(m=>m.retos)}));
const scope={esc:v=>String(v).replace(/</g,'&lt;').replace(/>/g,'&gt;')};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'chemistry.js'),'utf8'),scope);
const evaluate=scope.chemistry;
const cases=benches.filter(g=>g.id!=='Q01').flatMap(g=>g.escenarios);
assert.equal(cases.length,180);
function wrong(s){
 const bad=structuredClone(s);
 const k=Object.keys(s)[0],value=s[k];
 bad[k]=typeof value==='number'?-1:Array.isArray(value)?[]:'';
 return bad;
}
function controls(html){
 return Array.from(html.matchAll(/onclick='edit\(([^']*)\)'|<option value='([^']*)'/g),m=>JSON.parse((m[1]||m[2]).replace(/&#39;/g,"'").replace(/&lt;/g,'<').replace(/&amp;/g,'&')));
}
function distance(value,target){
 if(typeof target==='object'&&target!==null){
  return Object.keys(target).reduce((n,k)=>n+distance(value?.[k],target[k]),0);
 }
 return value===target?0:1;
}
let moves=0;
for(const e of cases){
 const before=JSON.stringify(e);
 const {solucion:solution,...play}=e;
 const witness=evaluate(play,solution);
 assert.equal(witness.ok,true,e.id+' · '+witness.mensaje);
 assert(witness.mensaje&&witness.pasos.length);
 assert(!/NaN|undefined|<script|<iframe/.test(witness.html),e.id);
 assert.equal(evaluate(play,wrong(solution)).ok,false,e.id+' acepta un intento inválido');
 let result=evaluate(play,{});
 assert.equal(result.ok,false,e.id+' acepta respuesta vacía');
 // Exercise real buttons and options. Never inject the reference solution during play.
 for(let i=0;i<25&&!result.ok;i++){
  const choices=controls(result.html);
  assert(choices.length,e.id+' sin controles');
  let nearest=Infinity,next;
  for(const candidate of choices){
   const diff=distance(candidate,solution);
   if(diff<nearest){nearest=diff;next=candidate;}
  }
  result=evaluate(play,next);
  moves++;
 }
 assert(result.ok,e.id+' inaccesible desde controles · '+result.mensaje);
 assert.equal(JSON.stringify(e),before,e.id+' alteró el banco de escenarios');
}
const check=(id,a,expected=true)=>assert.equal(evaluate(cases.find(e=>e.id===id),a).ok,expected,id);
check('Q02-01',{copias:1,por_molde:{O:2},agregar:{O:1}},false);
check('Q02-20',{copias:2,por_molde:{C:12,H:22,O:11},agregar:{C:24,H:44,O:22}},false);
check('Q03-11',{agregar:'H2O'});
check('Q03-20',{conservar:[8,4,5,2]});
check('Q04-20',{sobres:[1,2,3]});
check('Q04-20',{sobres:[2,2,2]},false);
check('Q05-06',{ruta:[{maquina:'imán',salida:'pasa'},{maquina:'rodillo',salida:'pasa'}]});
check('Q05-11',{ruta:[{maquina:'imán',salida:'pasa'},{maquina:'malla',salida:'pasa'}]},false);
check('Q06-20',{vasitos:3,cuentas:20});
check('Q06-06',{agregar:2},false);
check('Q07-06',{hipotesis:[['pino','aurora']]});
check('Q07-11',{hipotesis:[['luna'],['pino']]});
check('Q07-11',{hipotesis:[['luna'],['luna']]},false);
check('Q08-20',{cartuchos:[5,3]});
check('Q09-16',{perillas:[4,2,4]},false);
check('Q10-20',{capas:['lino','malva']},false);
console.log('Q02–Q10 · '+cases.length+' testigos y recorridos por controles, '+moves+' ediciones, 360 rechazos y 16 casos adicionales.');

