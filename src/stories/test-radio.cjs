'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const book=require('../../locales/es-419/stories/catalog.json');
const gameSave={obra:{},decisiones:{},creaciones:{}},nodes={};
let savedItems=0,plays=0,localNext=null,greetings=[];
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
const ctx=vm.createContext({
  book,gameSave,esc:String,sceneChapter:(h,i)=>'<svg data-escena="'+i+'"/>',scenery:()=>'<svg/>',pageData:s=>{nodes.pagina=s},saveStory:()=>savedItems++,
  document:{getElementById:id=>nodes[id]??={classList:{toggle(){}},querySelectorAll:()=>[],children:[]}},
  parent:{muteVoice(){},howardHint:k=>{greetings.push(k)}},
  setTimeout:f=>localNext=f,clearTimeout:()=>{localNext=null},
  window:{AudioContext:class {
    constructor(){this.currentTime=0}
    createGain(){return {gain:param,connect(){},disconnect(){}}}
    createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){plays++},stop(){}}}
  }}
});
for(const f of ['train.js','radio.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
const games=book.juegos.filter(j=>/^[RL]/.test(j.id));
assert.equal(games.length,20);
let n=0;
for(const j of games){
  for(const e of j.escenarios){
    const take=ctx.radioTake(j,e.id,{[e.id]:e.solucion});
    assert.equal(take.id,e.id);
    if(j.id[0]==='R'){
      const p=ctx.radioPattern(e,take.a);
      assert.ok(p.partes>0&&p.notas.length&&p.notas.every(z=>z.z!==undefined&&z.pulsos>0),e.id);
    }else assert.ok(ctx.radioText(e,take.a).every(x=>typeof x==='string'&&x.length),e.id);
    n++;
  }
}
assert.equal(n,400);
ctx.workshopRadio();
const sample=gameSave.obra.radio;
assert.equal(sample.marcas.length,12);
assert.equal(sample.tempo,72);
assert.equal(sample.marcas[1].musica,'');
assert.match(ctx.radioSequence(sample,0).find(t=>t.voz).linea,/Tú eliges los sonidos y lo que pasa en el viaje/);
for(const i of [9,10,11]){
  ctx.radioChoose(i);
  const queue=ctx.radioSequence(sample,i);
  assert.ok(queue.length&&queue.every(t=>!t.voz||t.propia));
  assert.doesNotMatch(nodes.radioMesa.innerHTML,/semilla|maceta|enredadera|sombra|Busco un poco de tierra/i);
}
assert.equal(plays,0);
ctx.workshopRadio();
assert.equal(gameSave.obra.radio.version,sample.version);
for(const j of games){
  const e=j.escenarios[0];
  gameSave.creaciones[e.id]=e.solucion;
}
for(const c of book.capitulos.tren)gameSave.decisiones[c.id]=c.id+'-B';
const historyLog=JSON.stringify(gameSave.creaciones);
ctx.workshopRadio();
const mix=gameSave.obra.radio;
assert.equal(mix.tempo,108);
assert.equal(mix.marcas[1].musica,'R01-01');
assert.equal(mix.marcas[1].texto[0],'La carta vuela.');
assert.equal(mix.marcas[11].eleccion,'TR12-B');
for(let i=0;i<12;i++){
  for(const m of [sample,mix]){
    const queue=ctx.radioSequence(m,i);
    assert.ok(queue.length<256&&queue.every(t=>t.ms>0&&t.vol>=0));
    const voice=queue.map(t=>t.linea).join(' ');
    for(const s of m.marcas[i].texto||[])assert.ok(voice.includes(s),s);
  }
}
for(const [name,k] of [['Carlos','carlos'],['Germán','german'],['Vanessa','vanessa']]){
  ctx.radioGreeting(k,name);
  assert.equal(nodes.radioLinea.textContent,book.capitulos.tren[0].planos.find(p=>p[0]===name)[1]);
}
assert.deepEqual(greetings,['carlos','german','vanessa']);
ctx.radioChoose(1);
ctx.radioChange(0,'mi');
assert.equal(gameSave.obra.radio.marcas[1].patron.notas[0].z,'mi');
ctx.radioEmit('toma');
const late=localNext;
ctx.stopRadio();
const prev=plays;
late();
assert.equal(plays,prev);
ctx.radioMove(1);
assert.ok(!localNext);
ctx.radioChoose(0);
ctx.radioEmit('todo');
let stepList=0;
while(localNext){
  const fn=localNext;localNext=null;fn();
  assert.ok(++stepList<512);
}
assert.equal(nodes.radioEstado.textContent,'Fin de la función');
assert.match(nodes.radioMesa.innerHTML,/El árbol del patio/);
assert.ok(plays>20&&savedItems>=3);
assert.equal(JSON.stringify(gameSave.creaciones),historyLog);
gameSave.decisiones.TR12='TR12-A';
ctx.workshopRadio();
ctx.radioChoose(11);
assert.match(nodes.radioMesa.innerHTML,/enredadera de la azotea/);
assert.equal(gameSave.obra.radio.marcas[1].musica,'libre');
assert.equal(gameSave.obra.radio.marcas[1].motivo[0],'mi');
assert.deepEqual(Object.keys(gameSave).sort(),['creaciones','decisiones','obra']);
console.log('Radio · 400 tomas, 12 marcas y sus dos variantes, memoria de mezcla, pasos, pausa y dos destinos. Web Audio simulado.');

// Test every dialogue and both branches. Long voice lines must finish even after the music ends.
const recorded=[],keys=new Set(),fieldKey=(name,text)=>name+'|'+text;
let endVoice=null,readOwn=0;
const clips=new Map(Object.values(require('../laboratory/voice-catalog.cjs')).filter(t=>t.cue).map(t=>[t.cue,t]));
ctx.parent.playDialogue=(cue,end)=>{
  const clip=clips.get(cue);
  assert.ok(clip,'Missing voice cue '+cue);
  const {speaker:name,texto:text}=clip;
  assert.equal(endVoice,null,'Dos voces a la vez');
  assert.ok(text&&typeof end==='function');
  recorded.push(fieldKey(name,text));endVoice=end;return true;
};
ctx.parent.muteVoice=()=>{endVoice=null};
function pulse(){
  const fn=localNext;localNext=null;fn();
  if(nodes.radioEstado.textContent==='Tu turno de leer'){
    assert.match(nodes.radioVoz.textContent,/Santiago/);
    readOwn++;
  }
}
function finishVoice(motif){
  const end=endVoice;endVoice=null;end(motif);
}
function emit(branch,brief=false){
  for(const c of book.capitulos.tren)gameSave.decisiones[c.id]=c.id+'-'+branch;
  ctx.workshopRadio();ctx.radioChoose(0);ctx.radioEmit();
  const startPoint=recorded.length;
  let stepList=0;
  while(localNext||endVoice){
    if(endVoice&&(brief||!localNext))finishVoice();
    else pulse();
    assert.ok(++stepList<512);
  }
  assert.equal(nodes.radioEstado.textContent,'Fin de la función');
  const issued=recorded.slice(startPoint);
  const expectedItems=book.capitulos.tren.map(c=>book.elecciones[c.id].opciones.find(o=>o.id.endsWith('-'+branch)));
  const fixedItems=[fieldKey('Vanessa',book.capitulos.tren[11].planos.find(p=>p[0]==='Vanessa')[1])];
  for(const [i,op] of expectedItems.entries()){
    if(i===1)fixedItems.push(branch==='A'?fieldKey('Germán','Suban al tren.'):fieldKey('Vanessa','Ya viene el tren.'));
    if(i===6)fixedItems.push(fieldKey('Vanessa',branch==='A'?'No, esperen.':'No esperen.'));
    if(op.id==='TR11-A'){
      fixedItems.push(fieldKey('Vanessa','Ahí. Escuché cómo se abría el'),fieldKey('Vanessa','papel.'));
    }else fixedItems.push(fieldKey(op.voz,op.replica));
  }
  assert.deepEqual(issued,fixedItems,'El orden de las voces debe respetar el montaje '+branch);
  for(const k of issued)keys.add(k);
}
emit('A');emit('B');emit('B',true);
assert.equal(keys.size,30);assert.ok(readOwn>0);
ctx.radioChoose(10);ctx.radioEmit('marca');
while(!endVoice)pulse();
assert.ok(localNext,'La música debe seguir bajo la réplica de Carlos');
const truncated=endVoice;pulse();
ctx.stopRadio();assert.equal(localNext,null);assert.equal(endVoice,null);
truncated();assert.equal(localNext,null,'Una voz anterior no debe reanudar el montaje');
ctx.radioEmit();
assert.ok(endVoice,'Continuar debe recuperar la frase pausada');
finishVoice('silencio');
while(localNext&&!endVoice)pulse();
assert.ok(endVoice);finishVoice();
assert.equal(nodes.radioEstado.textContent,'Fin de la función');
ctx.radioChoose(0);ctx.radioEmit('marca');while(localNext)pulse();
assert.ok(endVoice);finishVoice('silencio');assert.ok(endVoice);finishVoice();
assert.equal(nodes.radioEstado.textContent,'Fin de la toma');
// Text by the player stays outside the cast even if it matches a recorded line.
const own=gameSave.obra.radio.marcas[9],previous=own.texto;
own.texto=['No esperen.'];
const from=recorded.length;
ctx.radioChoose(9);ctx.radioEmit('marca');
while(localNext||endVoice){if(endVoice)finishVoice();else pulse()}
assert.equal(recorded.length,from+1);
assert.notEqual(recorded.at(-1),fieldKey('Vanessa','No esperen.'));
own.texto=previous;
ctx.parent.playDialogue=()=>false;
ctx.radioChoose(0);ctx.radioEmit('marca');
while(localNext)pulse();
assert.equal(nodes.radioEstado.textContent,'Fin de la toma','El texto debe avanzar si no hay clip');
assert.equal(JSON.stringify(gameSave.creaciones),historyLog);
console.log('Radioteatro · 24 intervenciones, 6 fragmentos, lectura del jugador, música simultánea, pausa y voz silenciada.');

// Start the farewell after the last reply in the selected show only.
for(const output of ['A','B'])for(const arrival of ['A','B']){
  gameSave.decisiones.TR01='TR01-'+output;
  gameSave.decisiones.TR12='TR12-'+arrival;
  ctx.workshopRadio();
  assert.match(nodes.radioMesa.innerHTML,/id="radioDesenlace"/);
  ctx.radioChoose(11);
  ctx.radioEmit('marca');
  while(localNext)pulse();
  assert.doesNotMatch(nodes.radioMesa.innerHTML,/radioLibroAbierto/);
  ctx.parent.playDialogue=(cue,end)=>{endVoice=end;return true};
  ctx.radioEmit();
  while(localNext)pulse();
  assert.ok(endVoice);
  assert.doesNotMatch(nodes.radioMesa.innerHTML,/radioLibroAbierto/);
  finishVoice();
  const end=nodes.radioMesa.innerHTML;
  assert.match(end,/radioLibroAbierto/);
  assert.match(end,/Vanessa y Santiago/);
  assert.ok(end.includes("listenDecision('TR12','TR12-"+arrival+"')"));
  assert.match(end,/página estaba en blanco/);
  assert.match(end,/Sin ella, nadie habría oído el «ras, ras» de la semilla/);
  assert.match(end,output==='A'?/tus dos golpes/:/el sonido de la hoja de papel/);
  assert.match(end,arrival==='A'?/En la azotea/:/En el patio de la escuela/);
  ctx.radioEmit('paso',0);
  assert.doesNotMatch(nodes.radioMesa.innerHTML,/radioLibroAbierto/);
  ctx.parent.playDialogue=()=>false;
}
delete gameSave.decisiones.TR03;
ctx.workshopRadio();
assert.doesNotMatch(nodes.radioMesa.innerHTML,/radioDesenlace/);
ctx.radioChoose(11);ctx.radioEmit();
while(localNext)pulse();
assert.doesNotMatch(nodes.radioMesa.innerHTML,/radioLibroAbierto|radioArbol|radioEnredadera|semilla|sombra|maceta/);
console.log('Última página · 4 combinaciones de salida y destino. Sin desenlace en ensayos o tomas sueltas.');
