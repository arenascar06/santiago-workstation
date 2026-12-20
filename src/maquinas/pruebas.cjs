'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict');
const page=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const js=page.split('<script>')[1].split('</script>')[0];
const nodes={};
const node=id=>nodes[id]??={style:{},dataset:{},setAttribute(){},classList:{toggle(){},add(){},remove(){}},click(){if(!this.disabled)this.onclick()}};
const awards=[];
let raf,disposed=false;
const ctx={
 document:{body:node("body"),getElementById:node,querySelectorAll:()=>[],querySelector:node,addEventListener(){}},
 parent:{progress:()=>Array(10).fill(false),award:(m,i)=>awards.push([m,i]),home(){disposed=true}},
 window:{get localStorage(){throw Error('Sin permiso')},addEventListener(){}},
 innerHeight:768,innerWidth:1366,
 requestAnimationFrame:fn=>{raf=fn;return 1},cancelAnimationFrame:()=>{raf=null}
};
const api=vm.runInNewContext(js+'\n;({guiaAccion,stages,journey,journeyRead,journeySave,start,advance,valid,initial,read,save,cost,pieces,drawing,choose,edit,play,reset,get:()=>({attempt,d,active})})',ctx);
const {start,advance,valid,initial,read,save,cost,pieces,drawing}=api;
const repeat=(k,n)=>Array(n).fill(k);
const solutions=[
 ['ducha',...repeat('cinta',4)],['espera','camara'],['muelle','helio','corte','camara'],
 ['ascensor','cinta','cinta','canon','portal','ducha'],['portal','subida','bajada','curva','camara'],
 ['tubo','muelle','helio','ascensor'],
 ['canon','muelle','muelle','muelle','ascensor','ascensor','cinta','cinta','cinta'],
 ['feria','tunel','portal','tobogan'],repeat('portal',6),[...repeat('ascensor',12),...repeat('muelle',4)]
].map((path,id)=>({...initial(id),path,b:[1,1,1,1,1,1,2,1,3,3][id],m:Math.ceil(path.length/8)}));
function run(id,d){
 assert.ok(valid(d,id));
 const r=start(id,d);
 for(let i=0;!r.finished&&i<121;i++)advance(r);
 assert.ok(r.finished);assert.ok(r.spent<=d.b*30);
 return r;
}
for(const [id,d] of solutions.entries()){
 const r=run(id,d);
 assert.equal(r.error,'','Misión '+(id+1));
 assert.equal(r.steps,d.path.length*d.n);assert.equal(r.spent,cost(d));
 assert.ok(run(id,{...d,path:[]}).error);
 assert.ok(run(id,{...d,path:d.path.slice(1)}).error);
 assert.ok(run(id,{...d,b:0}).error);assert.ok(run(id,{...d,m:0}).error);
 assert.equal((drawing(d).match(/data-slot=/g)||[]).length,d.path.length);
 if([0,2,3,4].includes(id))assert.ok(run(id,{...d,path:d.path.toReversed()}).error);
}
assert.equal(run(0,solutions[0]).spent,30);
assert.equal(run(0,{...solutions[0],path:[...solutions[0].path,'cinta']}).steps,25);
assert.ok(run(8,{...solutions[8],b:2}).error);
assert.ok(run(8,{...solutions[8],path:[...solutions[8].path,'muelle']}).error);
assert.ok(!run(9,{...solutions[9],path:[...solutions[9].path,'canon'],m:3}).error);
assert.ok(!run(2,{...solutions[2],path:['canon','helio','corte','camara']}).error);
assert.ok(!run(-1,{...initial(-1),path:repeat('ascensor',24),b:4,m:3}).error);
assert.ok(run(-1,{...initial(-1),path:repeat('cinta',9)}).error);
assert.ok(!valid({...solutions[9],path:repeat('cinta',25)},9));
assert.ok(!valid({...solutions[0],n:1},0));assert.ok(!valid({...solutions[1],b:2},1));
let permutations=0;
function perm(path,left){
 if(!left.length){
  assert.equal(run(6,{...solutions[6],path}).error,'');permutations++;return;
 }
 for(const k of new Set(left)){
  const next=left.slice();next.splice(next.indexOf(k),1);perm([...path,k],next);
 }
}
perm([],solutions[6].path);assert.equal(permutations,5040);
let cases=0;
const keys=Object.keys(pieces);
for(const a of keys)for(const b of keys)for(const c of keys)for(const n of [1,5])for(const batteries of [1,4]){
 const d={path:[a,b,c],n,b:batteries,m:1};
 assert.equal(!run(-1,d).error,cost(d)<=30*batteries);cases++;
}
let seed=6000;
function random(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n)}
for(let i=0;i<3000;i++){
 const d={path:Array.from({length:random(25)},()=>keys[random(18)]),n:1+random(5),m:random(4),b:random(5)};
 assert.equal(!run(-1,d).error,d.path.length>0&&d.path.length<=d.m*8&&d.b>0&&cost(d)<=30*d.b);
}
const state={mission:2,designs:{2:solutions[2],4:{path:['x']}}};
const mem={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
assert.ok(save(mem,state));assert.equal(read(mem).mission,2);assert.equal(read(mem).designs[4],undefined);
assert.equal(JSON.stringify(read(mem).designs[2]),JSON.stringify(solutions[2]));
assert.ok(!save({setItem(){throw Error()}},state));assert.equal(read({getItem:()=>'{'}).mission,0);
assert.match(node('storage').textContent,/temporal/);
api.choose(0);api.edit(()=>api.get().d.path.push('cinta','cinta'));api.play(false);
for(let i=0;i<11;i++)raf(i*70);
api.play(false);
assert.equal(raf,null);assert.equal(api.get().active,false);
assert.equal(api.get().attempt.steps,1);
api.edit(()=>assert.fail('No se debe editar en pausa'));
api.play(true);assert.equal(api.get().attempt.steps,2);
api.reset();assert.equal(api.get().attempt,null);
api.play(false);
for(let i=0;raf&&i<1000;i++)raf(i*70);
assert.deepEqual(awards,[[6,0]]);
const extra=[],voz=[];
ctx.parent.avanceExtra=(k,id)=>extra.push([k,id]);
const pistas=require('../laboratorio/pistas-maquinas.json');
assert.ok(Object.keys(pistas).length<=14&&Object.values(pistas).join('').length<825);
assert.ok(Object.keys(pistas).every(k=>k.startsWith('mq-')&&typeof pistas[k]==='string'));
ctx.parent.pistaHoward=clave=>{voz.push(clave);return pistas[clave]};
function escuchar(clave){
 const antes=voz.length;
 node('howard').click();
 assert.equal(voz.length,antes+1);
 assert.equal(voz.at(-1),clave);
 assert.ok(node('log').textContent.startsWith(pistas[clave]));
}
const {stages,journey,journeyRead,journeySave}=api;
const barrios=['ducha','corte','tunel','feria'].flatMap(k=>['ascensor','cinta',k,'bajada','camara','enlace']);
const etapas=[
 'cinta camara','subida espera bajada camara','ducha cinta cinta subida bajada tunel',
 'muelle tubo cinta muelle helio bajada espera camara','ascensor cinta portal bajada cinta espera curva cinta bajada camara',
 'ascensor camara bajada canon cinta curva ducha cinta cinta corte camara enlace',
 'subida feria tobogan tunel portal ascensor muelle bajada curva camara cinta espera ducha enlace',
 'ascensor bajada subida bajada '.repeat(4).trim(),keys.join(' '),
 'portal helio tobogan subida bajada cinta camara espera muelle tunel '.repeat(2).trim(),
 'ascensor cinta espera subida camara bajada tubo cinta muelle ducha feria feria ducha muelle cinta tubo bajada camara subida espera cinta ascensor',
 barrios.join(' ')
].map(s=>s.split(' '));
assert.equal(stages.length,12);
api.choose(0);api.choose(11);assert.equal(node('mission').value,'0');
assert.equal(voz.length,0);
escuchar('mq-pasos');
assert.equal(node('guideTitle').textContent,'Pulsa Paso a paso');
node('journey').click();escuchar('mq-inicio');
assert.match(node('log').textContent,/2 piezas para 3 ratones/);
for(const [i,path] of etapas.entries()){
 const id=i+10;
 const plan={...initial(id),path,b:stages[i].b,m:Math.ceil(path.length/8)};
 assert.equal(node('mission').value,String(id));
 assert.equal(path.length,(i+1)*2);
 const r=run(id,plan);
 assert.equal(r.error,'','Etapa '+(i+1)+' · '+r.error);
 assert.equal(r.steps,path.length*plan.n);
 assert.ok(run(id,{...plan,path:path.slice(1)}).error);
 assert.ok(run(id,{...plan,path:Array(path.length).fill('cinta')}).error);
 assert.ok(run(id,{...plan,b:0}).error);
 assert.ok(run(id,{...plan,m:0}).error);
 if(i===7||i===9||i===10){
  api.edit(()=>Object.assign(api.get().d,{...plan,path:path.slice(0,path.length/2)}));
  node('copy').click();
  assert.equal(api.get().d.path.join(),path.join());
 }else api.edit(()=>Object.assign(api.get().d,plan));
 for(let step=0;step<r.steps;step++)api.play(true);
 assert.equal(extra.length,i+1);
 assert.deepEqual(extra.at(-1),['maquinas','MAQ-'+String(i+1).padStart(2,'0')]);
 assert.equal(node('next').hidden,false);
 assert.ok(journeySave(mem,journey));
 const saved=journeyRead(mem);
 assert.equal(saved.active,id);
 assert.equal(saved.done.length,i+1);
 assert.equal(saved.designs[id].path.join(),path.join());
 node('next').click();
}
assert.equal(node('mission').value,'-1');
assert.deepEqual(awards,[[6,0]]);
api.choose(10);
for(let i=0;i<6;i++)api.play(true);
assert.equal(extra.length,12);
assert.equal(journeyRead({getItem:()=>'{"active":20,"done":["MAQ-04"]}'}).active,null);
assert.equal(journeySave({setItem(){throw Error()}},journey),false);
assert.equal(read(mem).mission,2);
assert.equal(run(18,{...initial(18),b:4,m:3,path:keys.toReversed()}).error,'');
assert.equal(run(21,{...initial(21),b:4,m:3,path:[...barrios.slice(6),...barrios.slice(0,6)]}).error,'');
escuchar('mq-meta');
assert.equal(node('guideTitle').textContent,'Elige otra misión arriba');
api.choose(-1);
api.edit(()=>Object.assign(api.get().d,{path:['cinta'],m:0,b:1}));
escuchar('mq-motor');
api.edit(()=>Object.assign(api.get().d,{path:repeat('portal',3),m:1}));
escuchar('mq-bateria');
api.edit(()=>Object.assign(api.get().d,{path:['cinta']}));
api.play(false);escuchar('mq-pausa');
api.play(false);escuchar('mq-seguir');
api.reset();api.choose(0);
api.edit(()=>api.get().d.path.push('portal'));
escuchar('mq-ahorro');
api.edit(()=>{api.get().d.path=['cinta','ducha','cinta','cinta','cinta']});
escuchar('mq-orden');
assert.equal(new Set(voz).size,9);
console.log('Santiago · 12 etapas, copias y espejo, 9 pistas de Howard por solicitud, avance sin duplicados, guardado y alternativas');
node('home').click();assert.ok(disposed);
console.log('Máquinas OK · 10 misiones · '+permutations+' permutaciones del lote · '+cases+' tríos · 3000 diseños con semilla 6000 · almacenamiento y controles simulados');
function recorreGuia(id){
 const d=initial(id);
 let duplica=0;
 for(let i=0;i<45;i++){
  const {selector,titulo,texto}=api.guiaAccion(id,d,d.path.length-1,null,false);
  assert.ok(titulo&&texto);
  if(selector==='#play'){
   assert.equal(run(id,d).error,'','Guía de la misión '+id);
   return duplica;
  }
  const parte=selector.match(/data-part="(\w+)"/),ajuste=selector.match(/data-adjust="(\w+)".*data-delta="(-?\d+)"/);
  if(parte){
   assert.ok(Object.hasOwn(pieces,parte[1]));
   d.path.push(parte[1]);
  }else if(ajuste)d[ajuste[1]]+=Number(ajuste[2]);
  else if(selector==='#copy'){
   d.path.push(...(id===20?d.path.toReversed():[...d.path]));duplica++;
  }else assert.fail('Sugerencia inesperada en '+id+' · '+selector);
 }
 assert.fail('La guía no llegó a Probar en '+id)
}
for(let id=-1;id<22;id++)assert.equal(recorreGuia(id),id===17?2:id===19||id===20?1:0);
assert.equal(api.guiaAccion(0,initial(0),2,null,false).selector,'[data-part="cinta"]');
assert.equal(api.guiaAccion(10,initial(10),-1,null,false).selector,'[data-part="cinta"]');
assert.equal(api.guiaAccion(0,{...initial(0),path:['portal']},0,null,false).selector,'#remove');
assert.doesNotMatch(js,/speechSynthesis|SpeechSynthesisUtterance|parent\.hablar|new Audio/);
assert.match(js,/parent\.callar/);
assert.doesNotMatch(js,/Alí/);
assert.match(drawing(solutions[0]),/id="traveller"/);
assert.ok(drawing({...initial(-1),path:Array(24).fill('cinta')}).length<170000);
console.log('Guía visual · 10 misiones, 12 etapas, diseño libre, copias y reparación comprobados.');
