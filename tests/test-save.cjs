'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const source=f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8');
const between=(t,a,b)=>{const i=t.indexOf(a),j=t.indexOf(b,i+1);assert(i>=0&&j>i,a);return t.slice(i,j)};
const menu=source('menu.html'),lab=source('laboratory/lab.js');
const parentNode=between(menu,'const key=','function fit(')+source('laboratory/backup.js')+'\n'+
  between(lab,'const stations=','function muteVoice(')+
  between(lab,'function saveGame(','function startLab(')+source('stories/progress.js');
const prefix='tallerInventosRemake.',manual=prefix+'manual';
const data=new Map();
let deny=false,failure='',quiet='';
const localStorage={
  get length(){return data.size},
  key:i=>[...data.keys()][i]??null,
  getItem(k){if(deny)throw Error('Sin lectura');return data.get(k)??null},
  setItem(k,v){
    if(deny||failure===k)throw Error('Sin espacio');
    if(quiet!==k)data.set(k,String(v))
  },
  removeItem(k){if(deny)throw Error('Sin permiso');data.delete(k)}
};
function openPanel(){
  const ctx=vm.createContext({
    window:{addEventListener(){}},Audio:class{},$:()=>({}),localStorage,btoa,
    chapterList:JSON.parse(source('../locales/es-419/laboratory/chapters.json')),location:{reload(){ctx.recarga=true}},
    dialogue:s=>ctx.aviso=s
  });
  vm.runInContext(parentNode,ctx);
  return ctx;
}
const read=(p,k)=>JSON.parse(JSON.stringify(p.readSession(k,{})));
function checkManual(p,expected){
  assert.equal(p.saveGame(),expected);
  assert.equal(p.aviso.includes('Partida guardada'),expected);
  assert.equal(p.aviso.includes('No se pudo guardar'),!expected);
}
const book=require('../locales/es-419/stories/catalog.json');
function solveBook(p,story,id){
  const parent={...p,activeBook:()=>story,muteVoice(){}};
  const elements={},document={addEventListener(){},getElementById:k=>elements[k]??={scrollIntoView(){}}};
  const ctx=vm.createContext({parent,book,document,structuredClone,window:{scrollTo(){},addEventListener(){}},requestAnimationFrame(){},cancelAnimationFrame(){},stopMusic(){},stopTrain(){},stopRadio(){}});
  const js=['book','challenges',{tren:'train',tinta:'ink'}[story]].map(k=>source('stories/'+k+'.js')).join('\n;\n');
  vm.runInContext(js+'\n;confettiBook=()=>{};pageData=()=>{};',ctx);
  const localChallenge=book.juegos.find(j=>j.id===id.slice(0,3)).escenarios.find(e=>e.id===id);
  ctx.playChallenge(id);
  ctx.setValue(localChallenge.solucion);
  assert.match(elements.veredicto.innerHTML,/Lo lograste/);
  return elements;
}
function solveSky(parent){
  const scriptData=require('../locales/es-419/pocket-sky/script.json'),rewards=require('../locales/es-419/pocket-sky/achievements.json');
  const nothing=()=>{},nodes={};
  const ctx=vm.createContext({parent,scriptData,rewards,structuredClone,document:{getElementById:k=>nodes[k]??={scrollIntoView(){}}},
    result:{pasos:[]},stopPlayback:nothing,prepare:nothing,showStep:nothing,sound:nothing,visibleSteps:nothing,celebrate:nothing,message:nothing,equal:()=>true,letterWon:()=>scriptData.cartas_y_desenlace[0].tomas[2],
    esc:String,narrativeSky:takes=>takes.map(t=>t.texto).join(' '),narrate:takes=>{nodes.frases=takes.map(t=>t.texto)}});
  const square=source('pocket-sky/square.js'),editor=source('pocket-sky/editor.js');
  const js=source('pocket-sky/progress.js')+'\n'+source('pocket-sky/guide.js')+'\n'+square.slice(0,square.indexOf('function sound('))+'\n'+editor.slice(editor.indexOf('function markComplete('));
  vm.runInContext(js+`
    player=profile(parent.readSession(fieldKey,null));
    for(const id of scriptData.juegos.M01.misiones[0].escenarios){
      current=levels.get(id);
      trial={cerrado:false,pista:0,demo:false,variantes:[],a:current.solucion};
      player.borradores[id]=trial;
      markComplete({ok:true});
    }
  `,ctx);
  assert.equal(read(parent,'cielo.v1').resueltos.length,5);
  assert.equal(nodes.frases[0],scriptData.juegos.M01.misiones[0].escena_de_cierre.texto);
  assert.equal(nodes.frases[1],scriptData.cartas_y_desenlace[0].tomas[2].texto);
}
// Each launch uses a fresh VM without calling home, triggering pagehide or pressing Guardar.
let p=openPanel();
for(const [story,id] of [['tren','R01-01'],['tinta','D01-01']]){
  solveBook(p,story,id);
  p=openPanel();
  const state=read(p,story+'.v1');
  assert.deepEqual(state.ganados,[id]);
  assert.ok(state.creaciones[id]);
}
solveSky(p);
p=openPanel();
assert.ok(read(p,'cielo.v1').resueltos.includes('M01-01'));
vm.runInContext("cur=0;award(0,0);cur=6;award(6,0);extraProgress('maquinas','MAQ-01')",p);
p=openPanel();
assert.ok(p.progress(0)[0]&&p.progress(6)[0]);
assert.equal(p.marksExtra('maquinas').length,1);
p.saveSession('aventuraActiva.v1','tren');
const privateKeys=['diario','bitacora','notas','borradorNota','borradorFicha'].map(k=>prefix+'sala.'+k+'.v1');
for(const k of privateKeys)data.set(k,'["privado"]');
data.set(prefix+'otro.juego','datos ajenos');
checkManual(p,true);
const firstEntry=data.get(manual);
const copy=JSON.parse(firstEntry).copia;
for(const k of [...privateKeys,prefix+'otro.juego'])assert(!Object.hasOwn(copy,k),k);
for(const k of ['cielo.v1','tren.v1','tinta.v1','aventura.v1','logros.v1','misiones.v1'])assert.ok(copy[prefix+k],k);
p=openPanel();
p.recovery();
assert.match(p.aviso,/Guardar ahora/);
assert.match(p.aviso,/Recuperar copia/);
solveBook(p,'tren','R01-02');
failure=manual;
checkManual(p,false);
assert.equal(data.get(manual),firstEntry);
assert.equal(read(openPanel(),'tren.v1').ganados.length,2);
failure='';quiet=manual;
checkManual(p,false);
assert.equal(data.get(manual),firstEntry);
quiet='';
checkManual(p,true);
assert.notEqual(data.get(manual),firstEntry);
const secondEntry=data.get(manual);
failure=prefix+'tinta.v1';
solveBook(p,'tinta','D01-02');
assert.equal(read(p,'tinta.v1').ganados.length,2);
assert.equal(read(openPanel(),'tinta.v1').ganados.length,1);
checkManual(p,false);
assert.equal(data.get(manual),secondEntry);
failure='';
checkManual(p,true);
assert.equal(read(openPanel(),'tinta.v1').ganados.length,2);
data.set('otraAplicacion','conservar');
solveBook(p,'tinta','D01-03');
assert.equal(read(openPanel(),'tinta.v1').ganados.length,3);
const withoutRecover=new Map(data);
quiet=prefix+'tinta.v1';
p.recoverManual();
assert.match(p.aviso,/No se pudo recuperar/);
assert.deepEqual(data,withoutRecover);
quiet='';
const inherited=JSON.parse(data.get(manual));
for(const k of [...privateKeys,prefix+'otro.juego'])inherited.copia[k]='["antiguo"]';
data.set(manual,JSON.stringify(inherited));
data.delete(privateKeys[0]);
p.recoverManual();
assert.equal(p.recarga,true);
assert(!data.has(privateKeys[0]));
for(const k of privateKeys.slice(1))assert.equal(data.get(k),withoutRecover.get(k));
assert.equal(data.get(prefix+'otro.juego'),'datos ajenos');
assert.equal(read(openPanel(),'tinta.v1').ganados.length,2);
assert.equal(data.get('otraAplicacion'),'conservar');
const stable=data.get(manual);
failure=prefix+'album.v1';
assert.equal(p.photo('Mi avión','data:image/png;base64,AA=='),'temporal');
assert.equal(p.photoTemporary(),true);
assert.equal(p.album()[0].title,'Mi avión');
assert.equal(data.has(failure),false);
failure='';
assert.equal(p.retrySaved(),true);
assert.equal(p.photoTemporary(),false);
assert.equal(openPanel().album()[0].title,'Mi avión');
deny=true;
p=openPanel();
solveBook(p,'tinta','D01-01');
const elements=solveBook(p,'tinta','D01-01');
assert.equal(elements.temporal.hidden,false);
assert.doesNotMatch(elements.veredicto.innerHTML,/quedó guardada/);
assert.equal(read(p,'tinta.v1').ganados.length,1);
checkManual(p,false);
assert.equal(data.get(manual),stable);
console.log('Autoguardado · Cielo, Tren, Tinta, retos y campaña. Copia y recuperación manual, cuota, escritura silenciosa, reintento y bloqueo total.');
