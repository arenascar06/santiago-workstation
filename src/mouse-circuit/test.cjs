'use strict';
const vm=require('node:vm'),assert=require('node:assert/strict');
const page=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
const js=page.split('<script>')[1].split('</script>')[0];
const nodes={};
const node=id=>nodes[id]??={style:{},dataset:{},attrs:{},setAttribute(k,v){this.attrs[k]=String(v)},classList:{toggle(){},add(){},remove(){}},click(){if(!this.disabled)this.onclick()}};
const awards=[];
const option=node('insertarMuelle'),direct=node('cintaRapida');
option.dataset.insert='muelle';direct.dataset.part='cinta';
const dialogue=node('insertMenu');
dialogue.showModal=()=>{dialogue.open=true};dialogue.close=()=>{dialogue.open=false};
node('board').setPointerCapture=()=>{};
let raf,disposed=false;
const ctx={
 document:{body:node("body"),getElementById:node,querySelectorAll:s=>s==='[data-insert]'?[option]:s==='[data-part]'?[direct]:[],querySelector:node,addEventListener(){}},
 parent:{progress:()=>Array(50).fill(false),award:(m,i)=>awards.push([m,i]),home(){disposed=true}},
 window:{get localStorage(){throw Error('Sin permiso')},addEventListener(){}},
 innerHeight:768,innerWidth:1366,
 requestAnimationFrame:fn=>{
  assert.ok(!raf,'No se pueden programar dos viajes en paralelo');
  raf=now=>{raf=null;fn(now)};return 1
 },cancelAnimationFrame:()=>{raf=null}
};
function finishAnimation(){
 for(let i=0;raf&&i<=120*16;i++)raf(100000+i*50);
 assert.ok(!raf,'Quedó una animación en marcha');
}
const api=vm.runInNewContext(js+'\n;({guideAction,orders,stages,journey,journeyRead,journeySave,start,advance,valid,initial,read,save,cost,pieces,drawing,choose,edit,play,reset,get:()=>({attempt,d,active})})',ctx);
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
api.play(true);assert.equal(api.get().attempt.steps,1,'Paso a paso debe animar antes de terminar la estación');
finishAnimation();assert.equal(api.get().attempt.steps,2);
api.reset();assert.equal(api.get().attempt,null);
api.play(false);
for(let i=0;raf&&i<1000;i++)raf(i*70);
assert.deepEqual(awards,[[6,0]]);
const extra=[],voice=[];
ctx.parent.extraProgress=(k,id)=>extra.push([k,id]);
const cues=require('../../locales/es-419/laboratory/cues-mouse-circuit.json');
assert.ok(Object.keys(cues).length<=14&&Object.values(cues).join('').length<825);
assert.ok(Object.keys(cues).every(k=>k.startsWith('mq-')&&typeof cues[k]==='string'));
ctx.parent.howardHint=fieldKey=>{voice.push(fieldKey);return cues[fieldKey]};
function listen(fieldKey){
 const before=voice.length;
 node('howard').click();
 assert.equal(voice.length,before+1);
 assert.equal(voice.at(-1),fieldKey);
 assert.ok(node('log').textContent.startsWith(cues[fieldKey]));
}
const {stages,journey,journeyRead,journeySave}=api;
const districts=['ducha','corte','tunel','feria'].flatMap(k=>['ascensor','cinta',k,'bajada','camara','enlace']);
const localStages=[
 'cinta camara','subida espera bajada camara','ducha cinta cinta subida bajada tunel',
 'muelle tubo cinta muelle helio bajada espera camara','ascensor cinta portal bajada cinta espera curva cinta bajada camara',
 'ascensor camara bajada canon cinta curva ducha cinta cinta corte camara enlace',
 'subida feria tobogan tunel portal ascensor muelle bajada curva camara cinta espera ducha enlace',
 'ascensor bajada subida bajada '.repeat(4).trim(),keys.join(' '),
 'portal helio tobogan subida bajada cinta camara espera muelle tunel '.repeat(2).trim(),
 'ascensor cinta espera subida camara bajada tubo cinta muelle ducha feria feria ducha muelle cinta tubo bajada camara subida espera cinta ascensor',
 districts.join(' ')
].map(s=>s.split(' '));
assert.equal(stages.length,12);
api.choose(0);api.choose(11);assert.equal(node('mission').value,'0');
assert.equal(voice.length,0);
listen('mq-pasos');
assert.equal(node('guideTitle').textContent,'Pulsa Paso a paso');
node('journey').click();listen('mq-inicio');
assert.match(node('log').textContent,/2 piezas para 3 ratones/);
for(const [i,path] of localStages.entries()){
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
 finishAnimation();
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
finishAnimation();
assert.equal(extra.length,12);
assert.equal(journeyRead({getItem:()=>'{"active":20,"done":["MAQ-04"]}'}).active,null);
assert.equal(journeySave({setItem(){throw Error()}},journey),false);
assert.equal(read(mem).mission,2);
assert.equal(run(18,{...initial(18),b:4,m:3,path:keys.toReversed()}).error,'');
assert.equal(run(21,{...initial(21),b:4,m:3,path:[...districts.slice(6),...districts.slice(0,6)]}).error,'');
listen('mq-meta');
assert.equal(node('guideTitle').textContent,'Elige otra misión arriba');
api.choose(-1);
api.edit(()=>Object.assign(api.get().d,{path:['cinta'],m:0,b:1}));
listen('mq-motor');
api.edit(()=>Object.assign(api.get().d,{path:repeat('portal',3),m:1}));
listen('mq-bateria');
api.edit(()=>Object.assign(api.get().d,{path:['cinta']}));
api.play(false);listen('mq-pausa');
api.play(false);listen('mq-seguir');
api.reset();api.choose(0);
api.edit(()=>api.get().d.path.push('portal'));
listen('mq-ahorro');
api.edit(()=>{api.get().d.path=['cinta','ducha','cinta','cinta','cinta']});
listen('mq-orden');
assert.equal(new Set(voice).size,9);
console.log('Santiago · 12 etapas, copias y espejo, 9 pistas de Howard por solicitud, avance sin duplicados, guardado y alternativas');
// “Probar” uses real time. Move the mouse only in the panorama and highlight the active part in the editor.
function checkJourney(){
 const tour=[...keys,...repeat('enlace',6)],plan={path:tour,m:3,b:4,n:2};
 assert.equal(tour.length,24);
 assert.ok(cost(plan)<=plan.b*30);
 const svg=drawing(plan);
 for(const id of ['viaCircuito','traveller','effect','active'])
  assert.equal(svg.split('id="'+id+'"').length,2,'Falta o se duplica el grupo SVG '+id);
 const startPoint=svg.lastIndexOf('<g',svg.indexOf('id="viaCircuito"'));
 assert.ok(startPoint>=0);
 // Find the end of the group even when parts contain nested groups.
 let depth=0,end=0;
 for(const t of svg.slice(startPoint).matchAll(/<\/?g\b[^>]*>/g)){
  if(t[0].endsWith('/>'))continue;
  depth+=t[0].startsWith('</')?-1:1;
  if(!depth){end=startPoint+t.index;break}
 }
 assert.ok(end>startPoint&&end<svg.indexOf('data-slot='),'La vía debe estar antes del editor');
 const track=svg.slice(startPoint,end);
 assert.deepEqual([...track.matchAll(/data-estacion="(\d+)"/g)].map(t=>Number(t[1])),tour.map((_,i)=>i));
 assert.ok(track.indexOf('id="traveller"')>track.lastIndexOf('data-estacion='),'El ratón debe ir encima de las piezas');
 assert.match(track,/id="effect"/);
 assert.ok(svg.indexOf('id="active"')>end);
 assert.doesNotMatch(svg.slice(end),/id="(?:larry|avanceRaton|huella)"/);
 // Use the local synthesizer with a mock destination. Fail on cues without an associated sound.
 const hintsSounds=[],starts=[],button={setAttribute(){}},doc={addEventListener(){}};
 const AudioContext=class{
  sampleRate=22050;
  createBuffer(_,spanLength){const data=new Float32Array(spanLength);return {getChannelData:()=>data}}
  createBufferSource(){return {connect(){},start(){starts.push(this.buffer);this.onended()},stop(){}}}
 };
 const sounds=require('node:fs').readFileSync(require('node:path').join(__dirname,'../laboratory/sounds.js'),'utf8');
 const playAudio=vm.runInNewContext(sounds+'\n;effect',{document:doc,game:doc,window:{AudioContext},AudioContext,$:()=>button,readSession:()=>true,saveSession(){}});
 const clips=new Map();
 ctx.parent.effect=k=>{
  const n=starts.length;
  playAudio(k);
  assert.equal(starts.length,n+1,'No arrancó el efecto de '+k);
  const data=starts[n].getChannelData(0);
  if(!clips.has(k)){
   assert.ok(data.length>0&&data.every(Number.isFinite)&&data.some(v=>Math.abs(v)>.001),'Clip vacío o inválido de '+k);
   clips.set(k,data);
  }
  hintsSounds.push(k);
 };
 const pos=id=>{
  const tr=node(id).attrs.transform;
  const m=tr?.match(/^translate\(([^ ,]+)[ ,]+([^)]+)\)/);
  assert.ok(m&&Number.isFinite(+m[1])&&Number.isFinite(+m[2]),'Posición no válida de '+id+': '+tr);
  return [+m[1],+m[2]];
 };
 const square=i=>[74+124*(Math.floor(i/6)%2?5-i%6:i%6),212+82*Math.floor(i/6)];
 const near=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' no coincide con '+b);
 api.choose(-1);api.edit(()=>Object.assign(api.get().d,plan));
 api.play(false);
 let clock=0,journeys=0;
 for(let step=0;step<48;step++){
  const i=step%24,k=tour[i],x=94+i*132;
  let previous=x,travels=false,shine=false,sceneFrames=0;
  while(api.get().attempt.steps===step){
   assert.ok(raf&&sceneFrames++<20,'El ratón quedó detenido en '+(i+1));
   raf(clock);clock+=50;
   const [px,py]=pos('traveller'),[dx,dy]=pos('viaCircuito');
   assert.notEqual(node('traveller').attrs.visibility,'hidden');
   assert.equal(node('active').attrs.visibility,'visible');
   assert.deepEqual(pos('active'),square(i));
   assert.equal(node('sceneName').textContent,pieces[k][0]);
   assert.equal(hintsSounds[step],k,'Efecto fuera de orden');
   shine||=Number(node('effect').attrs.opacity)>.85&&node('effect').innerHTML.length>0;
   assert.ok(px>=previous-.01&&px<=x+132.01,'Retroceso o salto en la estación '+(i+1));
   previous=px;
   if(px>x+8&&px<x+124)travels=true;
   near(dy,0);
   assert.ok(dx<=0&&px+dx>=93.99&&px+dx<=674.01,'El ratón sale del panorama en '+(i+1));
   if(step===6&&sceneFrames===4){
    api.play(false);
    assert.equal(raf,null);
    api.play(false);
    assert.deepEqual(pos('traveller'),[px,py]);
    assert.deepEqual(pos('viaCircuito'),[dx,dy]);
   }
  }
  assert.ok(travels,'Saltó directamente a la estación '+(i+1));
  assert.ok(shine,'No se vio el efecto de '+k);
  const [px,py]=pos('traveller');near(px,x+132);near(py,104);
  if(i===23){
   assert.ok(pos('viaCircuito')[0]<-2500,'La cámara no recorrió el circuito largo');
   journeys++;
  }
 }
 assert.equal(journeys,2);
 assert.deepEqual(hintsSounds,[...tour,...tour,'logro']);
 assert.equal(new Set(clips.values()).size,keys.length+1);
 assert.equal(api.get().attempt.error,'');
 // Restarting a run replays the first effect. Muting still allows travel.
 api.reset();api.play(true);finishAnimation();assert.equal(hintsSounds.at(-1),'cinta');
 const before=starts.length;
 ctx.parent.effect=playAudio;
 button.onclick();api.play(true);finishAnimation();
 assert.equal(starts.length,before);
 assert.equal(api.get().attempt.steps,2);
 delete ctx.parent.effect;
 console.log('Ratón · 2 viajes de 24 estaciones, cámara y recorrido continuo, 18 sonidos con señal, pausa, reinicio y silencio.');
}
checkJourney();
function checkSteps(){
 const route='ascensor muelle bajada tunel tubo corte helio canon ducha camara'.split(' ');
 const sounds=[],inventions=[];
 ctx.parent.effect=k=>sounds.push(k);
 ctx.parent.saveSession=(k,v)=>inventions.push([k,v]);
 const stepList=n=>{for(let i=0;i<n;i++)node('step').click()};
 const localAdvance=()=>node('play').click();
 const x=id=>Number(node(id).attrs.transform.match(/^translate\(([^ ]+)/)[1]);
 api.choose(-1);api.edit(()=>Object.assign(api.get().d,{path:route,b:2,m:2,n:1}));
 for(const [i,k] of route.entries()){
  stepList(1);
  const r=api.get().attempt;
  assert.equal(r.steps,i);
  assert.equal(r.spent,cost({...r.d,path:route.slice(0,i)}));
  const startPoint=94+132*i;
  raf(0);
  assert.equal(x('traveller'),startPoint);
  for(let t=50;t<=300;t+=50)raf(t);
  assert.ok(x('traveller')>startPoint+40&&x('traveller')<startPoint+90);
  assert.ok(x('viaCircuito')<-74*i&&x('viaCircuito')>-74*(i+1));
  assert.ok(+node('effect').attrs.opacity>.9);
  assert.equal(node('sceneName').textContent,pieces[k][0]);
  assert.equal(r.steps,i);
  assert.equal(inventions.length,0);
  finishAnimation();
  assert.equal(x('traveller'),startPoint+132);
  assert.equal(x('viaCircuito'),-74*(i+1));
  assert.equal(r.steps,i+1);
  assert.equal(api.get().active,false);
  assert.equal(node('play').textContent,i<9?'Seguir':'Probar');
 }
 assert.deepEqual(sounds,[...route,'logro']);
 assert.equal(api.get().attempt.spent,33);
 assert.equal(inventions.length,1);
 // Pausing preserves the mouse position and cancels pending clicks.
 api.reset();stepList(4);raf(0);raf(75);localAdvance();
 const before=x('traveller');
 assert.equal(raf,null);stepList(1);raf(1000);
 assert.equal(x('traveller'),before);
 finishAnimation();assert.equal(api.get().attempt.steps,1);
 stepList(3);raf(100);raf(160);node('reset').click();
 assert.equal(api.get().attempt,null);assert.equal(raf,null);
 stepList(1);finishAnimation();localAdvance();finishAnimation();
 assert.equal(api.get().attempt.steps,10);
 assert.equal(inventions.length,2);
 api.reset();api.edit(()=>{api.get().d.b=1});
 stepList(10);finishAnimation();
 assert.equal(api.get().attempt.steps,8);assert.equal(api.get().attempt.spent,29);
 assert.match(api.get().attempt.error,/agotó/);assert.equal(inventions.length,2);
 // The first mission requires five mice to visit five stations each.
 api.choose(0);api.edit(()=>Object.assign(api.get().d,solutions[0]));
 const won=awards.length;
 sounds.length=0;stepList(25);assert.equal(node('step').disabled,true);
 assert.equal(awards.length,won);assert.equal(inventions.length,2);
 finishAnimation();
 assert.deepEqual(sounds,[...Array(5).fill(solutions[0].path).flat(),'logro']);
 assert.deepEqual(awards.slice(won),[[6,0]]);assert.equal(inventions.length,3);
 assert.equal(node('step').disabled,false);assert.equal(node('energy').textContent,'30 / 30');
 delete ctx.parent.effect;delete ctx.parent.saveSession;
 console.log('Paso a paso · 10 tramos individuales, pausa, continuar, reinicio, batería agotada y 25 clics en cola.');
}
checkSteps();
// Both the quick tray and the menu insert items after the selected cell and preserve their order.
api.choose(-1);
node('clear').click();
assert.ok(node('remove').disabled&&!node('add').disabled);
assert.equal((node('insertOptions').innerHTML.match(/data-insert=/g)||[]).length,keys.length);
node('add').click();assert.equal(dialogue.open,true);
assert.match(node('insertTitle').textContent,/casilla 1$/);
node('cancelAdd').click();assert.equal(dialogue.open,false);assert.equal(api.get().d.path.length,0);
direct.click();direct.click();
const mark=i=>node('board').onpointerdown({button:0,pointerId:1,target:{closest:()=>({dataset:{slot:i}})}});
mark(0);node('add').click();
assert.match(node('insertTitle').textContent,/casilla 2$/);
assert.match(node('insertAfter').textContent,/Cinta \(1\)/);
option.click();
assert.equal(dialogue.open,false);assert.equal(api.get().d.path.join(),'cinta,muelle,cinta');
assert.match(node('board').innerHTML,/data-slot="1" data-marked/);
assert.match(node('remove').title,/Muelle/);
node('remove').click();assert.equal(api.get().d.path.join(),'cinta,cinta');
assert.match(node('log').textContent,/Quitaste Muelle de la casilla 2/);
node('undo').click();assert.equal(api.get().d.path.join(),'cinta,muelle,cinta');
assert.match(node('remove').title,/Muelle/);
node('undo').click();assert.equal(api.get().d.path.join(),'cinta,cinta');
assert.match(node('board').innerHTML,/data-slot="0" data-marked/);
api.play(false);assert.ok(node('add').disabled&&node('remove').disabled&&direct.disabled);
api.play(false);assert.ok(node('add').disabled&&node('remove').disabled);
api.reset();assert.ok(!node('add').disabled&&!node('remove').disabled);
api.edit(()=>{api.get().d.path=repeat('enlace',24)});
assert.ok(node('add').disabled&&direct.disabled);assert.equal(node('remove').disabled,false);
node('remove').click();assert.equal(node('add').disabled,false);
node('undo').click();assert.equal(node('add').disabled,true);
console.log('Circuito · menú, selección, quitar, deshacer, inserción rápida y límite de 24 piezas.');
node('home').click();assert.ok(disposed);
console.log('Máquinas OK · 10 misiones · '+permutations+' permutaciones del lote · '+cases+' tríos · 3000 diseños con semilla 6000 · almacenamiento y controles simulados');
function traverseGuide(id){
 const d=initial(id);
 let duplicateItem=0;
 for(let i=0;i<45;i++){
  const {selector,titulo:title,texto:text}=api.guideAction(id,d,d.path.length-1,null,false);
  assert.ok(title&&text);
  if(selector==='#play'){
   assert.equal(run(id,d).error,'','Guía de la misión '+id);
   return id>=22?d:duplicateItem;
  }
  const part=selector.match(/data-part="(\w+)"/),setting=selector.match(/data-adjust="(\w+)".*data-delta="(-?\d+)"/);
  if(part){
   assert.ok(Object.hasOwn(pieces,part[1]));
   d.path.push(part[1]);
  }else if(setting)d[setting[1]]+=Number(setting[2]);
  else if(selector==='#copy'){
   d.path.push(...(id===20||id>=42&&id<52?d.path.toReversed():[...d.path]));duplicateItem++;
  }else assert.fail('Sugerencia inesperada en '+id+' · '+selector);
 }
 assert.fail('La guía no llegó a Probar en '+id)
}
for(let id=-1;id<22;id++)assert.equal(traverseGuide(id),id===17?2:id===19||id===20?1:0);
assert.equal(api.guideAction(0,initial(0),2,null,false).selector,'[data-part="cinta"]');
assert.equal(api.guideAction(10,initial(10),-1,null,false).selector,'[data-part="cinta"]');
assert.equal(api.guideAction(0,{...initial(0),path:['portal']},0,null,false).selector,'#remove');
assert.doesNotMatch(js,/speechSynthesis|SpeechSynthesisUtterance|parent\.speak|new Audio/);
assert.match(js,/parent\.muteVoice/);
assert.doesNotMatch(js,/Alí/);
assert.match(drawing(solutions[0]),/id="traveller"/);
assert.ok(drawing({...initial(-1),path:Array(24).fill('cinta')}).length<170000);
// Check each assignment independently. Test the rule itself as well as the suggested route.
assert.equal(api.orders.length,40);
const titles=new Set();
for(const [i,e] of api.orders.entries()){
 const id=22+i,number=i+11;
 const order=e.tramo.toReversed();
 const path=e.tipo==='lote'?[e.tramo[0],...order.slice(1,-1),e.tramo.at(-1)]:
  e.tipo==='doble'?[...e.tramo,...e.tramo]:
  e.tipo==='espejo'?[...order,...e.tramo]:
  e.paradas.toReversed().flatMap(p=>e.tramo.map(k=>k==='*'?p:k));
 const d={...initial(id),path,b:e.b,m:Math.ceil(path.length/8)};
 assert.ok(!titles.has(e.texto[0]));titles.add(e.texto[0]);
 assert.ok(e.texto.slice(1).every(t=>t.length>30&&!t.includes('undefined')));
 const correctHit=run(id,d);
 assert.equal(correctHit.error,'','Encargo '+number);
 assert.equal(correctHit.steps,path.length*d.n);
 assert.equal(correctHit.spent,cost(d));
 assert.ok(run(id,{...d,path:path.slice(0,-1)}).error,'Incompleto '+number);
 assert.ok(run(id,{...d,b:d.b-1}).error,'Sin energía '+number);
 assert.ok(run(id,{...d,m:d.m-1}).error,'Sin motor '+number);
 const wrong=[...path];
 if(e.tipo==='parque'){
  const firstEntry=e.tramo.indexOf('*');
  wrong[firstEntry+e.tramo.length]=wrong[firstEntry]
 }else wrong[wrong.length-1]=wrong.at(-1)==='enlace'?'bajada':'enlace';
 assert.ok(run(id,{...d,path:wrong}).error,'Cambio de pieza '+number);
 const game={mission:id,designs:{[id]:d}};
 assert.ok(save(mem,game));
 assert.equal(read(mem).mission,id);
 assert.equal(read(mem).designs[id].path.join(),path.join());
}
const report=[];
for(let i=0;i<50;i++){
 const id=i<10?i:i+12,plan=i<10?solutions[i]:traverseGuide(id);
 node('mission').onchange({target:{value:String(id)}});
 assert.match(node('number').textContent,new RegExp('^Misión '+(i+1)+' de 50'));
 assert.ok(node('title').textContent&&node('brief').textContent.length>35);
 for(let j=0;j<2;j++){node('hint').click();assert.match(node('log').textContent,/^Pista · .{20}/)}
 api.edit(()=>Object.assign(api.get().d,{...plan,path:[...plan.path]}));
 node('play').click();finishAnimation();
 assert.deepEqual(awards.at(-1),[6,i]);
 assert.equal(node('log').dataset.tone,'good');
 assert.ok(!node('next').hidden);
 report.push({numero:i+1,titulo:node('title').textContent,piezas:plan.path.length,energia:cost(plan)});
 node('next').click();
 assert.equal(node('mission').value,String(i===49?-1:i===9?22:id+1));
}
assert.equal(node('stars').textContent,'★ 50 / 50');
assert.equal(extra.length,12,'Las 50 misiones no cambian las etapas de Santiago');
console.log('Ratones · '+report.length+'/50 misiones con victoria, premio, dos pistas y avance. Diseños y etapas conservados.');
console.log('Guía visual · 50 misiones, 12 etapas, diseño libre, copias y reparación comprobados.');
