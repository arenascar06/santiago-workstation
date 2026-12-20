const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const src=fs.readFileSync(path.join(__dirname,'fisica.js'),'utf8');
const ctx={esc:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')};
vm.runInNewContext(src,ctx);
const bankPath=path.resolve(__dirname,'../../Guion y desarrollo/datos/F.json');
const games=fs.existsSync(bankPath)?JSON.parse(fs.readFileSync(bankPath,'utf8')):require('./Guion.json');
const bank=Array.isArray(games)?games:Object.values(games.juegos);
const entries=bank.filter(g=>/^F(0[2-9]|10)$/.test(g.id)).flatMap(g=>g.escenarios??g.misiones.flatMap(m=>m.retos));
assert.equal(entries.length,180);
let interactions=0;
for(const e of entries){
 const q=JSON.stringify(e);
 const empty=ctx.fisica(e,{}),result=ctx.fisica(e,e.solucion);
 assert.equal(empty.ok,false,e.id+' vacío');
 assert.equal(result.ok,true,e.id+' '+result.mensaje);
 assert(result.pasos.length&&result.mensaje&&result.html.includes('<svg'),e.id);
 const invalid=Object.fromEntries(Object.keys(e.solucion).map(k=>[k,[-10]]));
 assert.equal(ctx.fisica(e,invalid).ok,false,e.id+' inválido');
 for(const key of Object.keys(e.solucion)){
  const partial={...e.solucion};delete partial[key];
  assert.equal(ctx.fisica(e,partial).ok,false,e.id+' sin '+key);
 }
 for(const html of [empty.html,result.html]){
  assert(!html.match(/NaN|undefined|Infinity/),e.id);
  for(const [,action] of html.matchAll(/on(?:click|change)="([^"]+)"/g)){
   const code=action.replaceAll('&quot;','"').replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&amp;','&');
   let answer;
   const handler=vm.compileFunction(code,['editar']);
   handler.call({selectedIndex:1},x=>answer=x);
   assert(answer,e.id);
   ctx.fisica(e,answer);interactions++;
  }
 }
 assert.equal(JSON.stringify(e),q,e.id+' datos originales alterados');
}
const wins=(id,a)=>ctx.fisica(entries.find(e=>e.id===id),a).ok;
assert(wins('F09-16',{alto:4,figura_en:10})); // Otro cartón y otra posición, misma proporción.
assert(!wins('F09-16',{alto:4,figura_en:0}));
assert(!wins('F07-06',{cerradas:['A']}));
assert(!wins('F07-16',{cerradas:['A','C']}));
assert(!wins('F08-06',{montaje:[[4,1,'/'],[4,1,'/']]}));
assert(!wins('F08-11',{montaje:[[4,3,'/']]}));
assert(!wins('F10-16',{luces:[2,1,1]}));
assert(!wins('F10-09',{prediccion:[0,null,0]}));
assert(!wins('F03-11',{tramos:0}));
assert(!wins('F02-06',{hueco:8}));
console.log('F02 a F10 ·',entries.length,'testigos, vacíos, campos ausentes, negativos y',interactions,'mandos comprobados.');
