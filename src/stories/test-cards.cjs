/* node stories/test-cards.cjs. Simulate all four routes to the map without a browser. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const book=require('../../locales/es-419/stories/catalog.json');
const source=['progress','scenes','book','challenges','train','ink','radio','mural'].map(n=>fs.readFileSync(require.resolve('./'+n+'.js'),'utf8')).join('\n;\n');
const drawings=new Set();
let games=0,series=0,challenges=0,sets=0;
for(const story of book.misiones){
 const elements={},events=[],gameSave={presentacionVista:true};
 const elem=k=>elements[k]??={scrollIntoView(){}};
 const document={getElementById:elem,addEventListener(){},body:{},querySelector:elem,querySelectorAll:()=>[]};
 const parent={
  activeBook:()=>story.id,destinationBook:()=>story.estaciones[0].id,
  bookVoiceState:()=>false,readSession:()=>gameSave,saveSession:()=>true,
  muteVoice(){},effect:k=>events.push(k),playDialogue(){},portraitGuest:()=>''
 };
 const ctx=vm.createContext({parent,document,book,structuredClone,clearTimeout,window:{scrollTo(){},addEventListener(){}},
  stopMusic(){},explainJourney(){},matchMedia:()=>({matches:true})});
 vm.runInContext(source,ctx);
 parent.storyProgress=ctx.storyProgress;
 ctx.startStory();
 const view=()=>elem('vista').innerHTML;
 const count=t=>(view().match(t)||[]).length;
 let tour;
 ctx.showTour=r=>tour=r;
 function stepList(){
  ctx.storyTimeline();
  assert.equal(tour.titulo,story.titulo);
  assert.equal(tour.pasos.length,12);
  return tour.pasos
 }
 // Explore the map freely. Only a choice unlocks the next chapter.
 for(const [i,c] of book.capitulos[story.id].entries()){
  const itemList=stepList(),op=book.elecciones[c.id];
  assert.equal(itemList[i].estado,'actual');
  assert(itemList.slice(0,i).every(p=>p.estado==='hecho'));
  assert(itemList.slice(i+1).every(p=>p.estado==='bloqueado'&&!p.abrir&&!p.tareas));
  itemList[i].abrir();assert(view().includes('<h1>'+c.titulo+'</h1>'));
  for(const [j,id] of op.bancos.entries()){
   assert(!itemList[i].tareas[j].hecha);
   itemList[i].tareas[j].abrir();
   assert.equal(gameSave.ultimo,ctx.challengeChapter(id));
   ctx.setValue(ctx.currentChallenge().solucion);
   assert(stepList()[i].tareas[j].hecha);
   assert.equal(stepList()[i].estado,'actual')
  }
  if(c.id==='CI12'){
   assert(!itemList[i].tareas[0].hecha);
   gameSave.obra.vacia=true;
   assert(stepList()[i].tareas[0].hecha)
  }
  itemList[i].abrir();ctx.decide(i,op.opciones[0].id);
  assert.equal(stepList()[i].estado,'hecho');
  assert(stepList()[i].detalle.includes(op.opciones[0].boton));
 }
 const ready=stepList(),before=JSON.stringify(gameSave.decisiones);
 assert.equal(ready[11].accion,'Ver mi obra');
 ready[11].tareas[0].abrir();assert(view().includes('Capítulo 12'));
 ready[1].tareas[0].abrir();assert(gameSave.ganados.includes(gameSave.ultimo));
 ready[0].abrir();assert(view().includes('Capítulo 1 de 12'));
 assert.equal(JSON.stringify(gameSave.decisiones),before);
 assert(stepList().every(p=>p.estado==='hecho'));
 // Older save with a different challenge in the same game solved from the map.
 const firstGame=story.estaciones[0].id+'01',alternate=firstGame+'-12';
 const firstChapter=book.capitulos[story.id][0].id;
 gameSave.decisiones={[firstChapter]:gameSave.decisiones[firstChapter]};
 gameSave.creaciones={};gameSave.ganados=[alternate];
 stepList()[1].tareas[0].abrir();
 assert.equal(gameSave.ultimo,alternate);
 // Reviewing earlier work preserves the unfinished challenge as the next entry point.
 const pending=story.estaciones[1].id+'01-02';
 ctx.playChallenge(pending);ctx.setValue({});
 stepList()[0].abrir();assert.equal(gameSave.vista,'reto');
 stepList()[1].tareas[0].abrir();
 assert.equal(ctx.currentChallenge().id,alternate);
 ctx.resumeStory('continuar');
 assert.equal(ctx.currentChallenge().id,pending);
 assert.equal(stepList()[2].estado,'bloqueado');
 gameSave.decisiones={};gameSave.creaciones={};gameSave.borradores={};gameSave.ganados=[];
 const iconName=(e,type,a)=>{
  const svg=ctx.thumbnailBook(e,type,a);
  assert.match(svg,/^<svg .*class="selloLibro"/,e.id);
  assert.match(svg,/class="gesto /,e.id);
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image|onload=/,e.id);
  return svg;
 };
 for(const est of story.estaciones){
  ctx.bookMap(est.id);
  assert.equal(count(/data-juego=/g),10);
  assert.equal(count(/class="selloLibro"/g),10);
  for(const g of book.juegos.filter(g=>g.id[0]===est.id)){
   assert(view().includes('data-juego="'+g.id+'" data-sonido="enlace"'));
   ctx.listChallenges(g.id);
   assert.equal(count(/data-serie=/g),4);
   assert.equal(count(/data-reto=/g),20);
   assert.equal(count(/class="selloLibro"/g),24);
   assert.equal(count(/data-sonido="pista"/g),4);
   assert(view().includes("bookMap('"+est.id+"')"));
   games++;series+=4;
   for(const e of g.escenarios){
    drawings.add(iconName(e,'reto',{}));
    iconName(e,'mesa',e.solucion);
    ctx.playChallenge(e.id);
    assert(elem('arteReto').innerHTML.includes('selloLibro'));
    assert(!ctx.evaluateBook({}).ok,e.id);
    ctx.requestHint();assert.equal(elem('pistaTexto').textContent,e.pista1);
    ctx.requestHint();assert.equal(elem('pistaTexto').textContent,e.pista2);
    ctx.orientChallenge();assert(elem('veredicto').textContent);
    ctx.toggleExample();assert(elem('mesaHistoria').inert);
    assert(ctx.evaluateBook(e.solucion).ok,e.id);
    assert(!gameSave.ganados.includes(e.id),'Un ejemplo no debe dar premios');
    ctx.toggleExample();assert(!elem('mesaHistoria').inert);
    for(let lap=0;lap<2;lap++){
     if(lap)ctx.playChallenge(e.id);
     events.length=0;ctx.setValue(e.solucion);
     assert.deepEqual(events,['logro'],e.id);
     assert(gameSave.ganados.includes(e.id));
     assert(elem('veredicto').innerHTML.includes('ganaste'));
     sets++;
    }
    challenges++;
   }
   ctx.bookMap(est.id);
  }
 }
 const balance=parent.storyProgress(story.id,gameSave);
 assert.equal(balance.retos,400);assert.equal(balance.series.length,80);
 assert.equal(balance.puntos,6000);
}
assert.equal(drawings.size,800);
console.log({juegos:games,series,retos:challenges,tandas:sets,dibujos:drawings.size});
