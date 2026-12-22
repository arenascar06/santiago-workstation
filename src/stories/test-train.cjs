'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const games=require('../../locales/es-419/stories/catalog.json').juegos.filter(x=>/^[RL]\d\d$/.test(x.id));
const cases=games.flatMap(j=>j.escenarios);
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ctx=vm.createContext({esc,setTimeout,clearTimeout});
vm.runInContext(fs.readFileSync(path.join(__dirname,'train.js'),'utf8'),ctx);
const {boardTrain,trHear,stopTrain}=ctx;
assert.equal(games.length,20);
assert.equal(new Set(cases.map(e=>e.id)).size,400);
// Follow the controls the board generates. Only the test driver uses the distance metric.
function options(html){
  return [...html.matchAll(/<button [^>]*?onclick='trEdit\(([^']*)\)'|<option value='([^']+)'/g)]
    .filter(m=>!m[0].includes(' disabled ')).map(m=>JSON.parse((m[1]||m[2]).replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&amp;','&')));
}
function distance(a,b,fieldKey=''){
  if(a===b)return 0;
  if(Array.isArray(b)){
    if(fieldKey==='pagina')return distance(Object.fromEntries(a||[]),Object.fromEntries(b));
    if(['marcas','pulsos'].includes(fieldKey))return [...(a||[])].filter(x=>!b.includes(x)).length+b.filter(x=>!a?.includes(x)).length;
    return Math.max(0,(a||[]).length-b.length)+b.reduce((tot,x,k)=>tot+distance(a?.[k],x),0);
  }
  if(b&&typeof b==='object')return Object.entries(b).reduce((tot,[k,v])=>tot+distance(a?.[k],v,k),0);
  if(typeof b!=='string')return 1;
  if(['forma','fila','pañuelo','gorra'].includes(fieldKey))return [...b].filter((z,k)=>z!==a?.[k]).length;
  return a&&b.startsWith(a)?0.5:1;
}
function localPlay(e){
  let a={},seen=new Set();
  for(let k=0;k<36;k++){
    const {html,ok}=boardTrain(e,a);
    if(ok)return k;
    seen.add(JSON.stringify(a));
    const op=options(html).filter(x=>!seen.has(JSON.stringify(x)));
    let cost=Infinity,upcoming;
    for(const o of op){
      const c=distance(o,e.solucion);
      if(c<cost){upcoming=o;cost=c}
    }
    if(!upcoming)break;
    a=upcoming;
  }
  throw Error(e.id+' sin recorrido desde los controles, último paso '+JSON.stringify(a));
}
let actions=0;
for(const e of cases){
  const original=JSON.stringify(e);
  const sample=boardTrain(e,e.solucion),startPoint=boardTrain(e,{});
  assert.equal(sample.ok,true,e.id+' '+sample.mensaje);
  assert.equal(startPoint.ok,false,e.id+' vacío');
  assert.match(startPoint.html,/class="trenTab"/);
  assert.doesNotMatch(startPoint.html,/\bundefined\b|\bNaN\b|\[object Object\]/);
  assert.ok(startPoint.mensaje.length,e.id+' requiere una pista');
  const incomplete={...e.solucion},k=Object.keys(incomplete)[0];
  delete incomplete[k];
  assert.equal(boardTrain(e,incomplete).ok,false,e.id+' incompleto');
  const wrong=structuredClone(e.solucion);
  if(Array.isArray(wrong[k]))wrong[k].pop();
  else if(typeof wrong[k]==='object')delete wrong[k][Object.keys(wrong[k])[0]];
  else wrong[k]=typeof wrong[k]==='string'?'?':-1;
  assert.equal(boardTrain(e,wrong).ok,false,e.id+' inválido');
  actions+=localPlay(e);
  assert.equal(JSON.stringify(e),original,e.id+' mutado');
}
// Localized words and rhymes must still produce exactly the original edits.
for(const e of cases.filter(e=>e.id.startsWith('L'))){
  const original=options(boardTrain(e).html);
  for(const locale of ['en-US','pt-BR']){
    ctx.parent={workshopLocale:locale};
    const {html}=boardTrain(e);
    assert.deepEqual(options(html),original,e.id+' '+locale);
    assert.doesNotMatch(html,/\bundefined\b|\bNaN\b|\[object Object\]/);
    assert.ok(localPlay(e)>0,e.id+' '+locale);
    const lesson=ctx.trWordplay(e);
    if(lesson?.example)assert.ok(lesson.example(e.solucion));
    if(e.id.startsWith('L01'))assert.equal(new Set(e.datos.fichas.map(lesson.part)).size,e.datos.fichas.length);
    if(e.id.startsWith('L02'))assert.match(html,/translate="no" lang="es"/);
    if(e.id.startsWith('L07'))for(const stop of e.datos.pines){
      assert.ok(e.datos.diario.map(lesson.clue).join(' ').includes(lesson.part(stop)),e.id+' '+stop);
    }
    if(e.id==='L09-01')assert.ok(lesson.example(e.solucion).includes(locale==='en-US'?'I stretch my root.':'Eu estico minha raiz.'));
    if(e.id.startsWith('L03'))for(const verse of e.datos.tiras){
      assert.notEqual(ctx.trVerse(verse),verse);
      assert.ok(html.includes(esc(ctx.trVerse(verse))));
    }
    delete ctx.parent;
  }
}
function tryOut(id,state,ok=true){
  const e=cases.find(z=>z.id===id);
  if(ok)assert.notDeepEqual(state,e.solucion,id+' alternativa igual al ejemplo');
  assert.equal(boardTrain(e,state).ok,ok,id);
}
tryOut('R01-20',{fila:'XoXoXoXooo'});
tryOut('R01-20',{fila:'XXoXooXooo'},false);
tryOut('R02-11',{fuentes:['caja','boleto']});
tryOut('R03-16',{niveles:[1,2,3,3,2]},false);
tryOut('R04-16',{piezas:['aire','tan','tic']});
tryOut('R06-05',{desde:1,hasta:3});
tryOut('R07-16',{pañuelo:'oXXoX',gorra:'XoXXo'});
tryOut('R08-20',{motores:[[3,10],[5,6]]});
tryOut('R08-20',{motores:[[3,10],[3,10]]},false);
tryOut('R09-16',{forma:'ACABA'});
tryOut('R10-16',{toma:['o','o','re','si','do','toc','tin']});
tryOut('L01-16',{grupos:['Germán','sella','un boleto','al amanecer']});
tryOut('L02-06',{golpes:[2],impresion:['vagon']},false);
tryOut('L03-01',{molde:'AABB',versos:['Duerme el buzón','Salta un botón','Baila la cola de una rana','Se despereza la mañana']});
tryOut('L06-16',{tonos:['aviso','pregunta'],lineas:['El tren canta.','¿El tren canta?']});
for(const game of ['L04','L05','L07','L08','L09','L10']){
  const e=cases.find(z=>z.id===game+'-16');
  const [fieldKey]=Object.keys(e.solucion);
  const [b,c]=e.solucion[fieldKey];
  tryOut(e.id,{[fieldKey]:[c,b]});
  tryOut(e.id,{[fieldKey]:[b,b]},false);
}
// Test playback with a Web Audio stub. No sound before a user gesture.
let high=0,notes=0,lowItems=0;
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
ctx.window={AudioContext:class {
  constructor(){high++;this.currentTime=0}
  createGain(){return {gain:param,connect(){},disconnect(){}}}
  createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){notes++},stop(){lowItems++}}}
}};
const cursor=[],data={tira:JSON.stringify(['do','=',0,['tin','toc']]),tiempo:'250'};
const cells=Array.from({length:4},(_,k)=>({classList:{toggle(_,si){if(si)cursor.push(k)},remove(){}}}));
const panel={dataset:data,querySelectorAll:()=>cells,querySelector:()=>({})};
const btn={closest:()=>panel};
assert.equal(high,0);
for(let k=0;k<4;k++)trHear(btn,1);
assert.equal(high,1);
assert.equal(notes,3);
trHear(btn,-1);
assert.deepEqual(cursor,[0,1,2,3,2]);
trHear(btn,0);
stopTrain();
assert.ok(lowItems>notes);
console.log('Tren de papel · 20 tableros, 400 ejemplos y recorridos, '+actions+' acciones, 1200 respuestas rechazadas, 400 recorridos EN/PT, alternativas y audio simulado.');
