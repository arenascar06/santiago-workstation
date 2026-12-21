/* In-memory fixture. The real controls are also tested in tests/edge-pocket-sky.cjs. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const js=['progress','start','math','physics','chemistry','programming','observatory','square','guide','thumbnails','editor'].map(f=>read(f+'.js')).join('\n');
const html=read('index.html').replace('@@CSS@@',()=>read('style.css')).replace('@@GUION@@',()=>read('../../locales/es-419/pocket-sky/script.json')).replace('@@LOGROS@@',()=>read('../../locales/es-419/pocket-sky/achievements.json')).replace('@@JS@@',()=>js);
assert(!html.includes('@@'));
const nodes={},memory={},audio=[],errors=[];
function el(id){
 return nodes[id]??={querySelector:()=>({}),querySelectorAll:()=>[],scrollIntoView(){},scrollTop:0,innerHTML:'',textContent:''}
}
const ctx=vm.createContext({
 structuredClone,document:{getElementById:el},window:{addEventListener(){},scrollTo(){}},
 setTimeout(fn){ctx.pending=fn;return 1},clearTimeout(){delete ctx.pending},
 console:{error(e){errors.push(e)}},
 parent:{
  entradaCielo:'continuar',
  readSession:(k,d)=>memory[k]??d,saveSession(k,v){memory[k]=v;return true},
  howardHint(k){audio.push(k)},muteVoice(){audio.push('silencio')},
  portraitGuest:n=>'<svg aria-label="'+n+'"></svg>',home(){audio.push('salir')}
 }
});
const run=s=>vm.runInContext(s,ctx);
run(html.split('<script>')[1].split('</script>')[0]);
assert.match(el('escena').innerHTML,/data-personaje="Amanda"/);
assert.equal(audio.at(-1),'amanda-sobre');
ctx.storyLetter(1);assert.deepEqual(audio.slice(-2),['silencio','amanda-carta']);
ctx.square();assert.equal(audio.at(-1),'silencio');
ctx.storyLetter(1);ctx.localPlay('M01-01');assert.equal(audio.at(-1),'silencio');
assert.doesNotMatch(el('escena').innerHTML,/id="probar"/);
ctx.edit({orden:['×2']});ctx.rehearse();ctx.manualStep();
assert.equal(el('previa').disabled,false);
assert.equal(el('pausa').textContent,'Continuar');
ctx.pause();assert.equal(el('previa').disabled,true);
ctx.manualStep(0);assert.equal(el('paso').value,0);
assert.equal(el('previa').disabled,false);
ctx.rehearse();ctx.pause();ctx.localHint();ctx.demo();
const stepDemo=ctx.pending;
ctx.edit({orden:['+2']});assert.equal(el('estado').textContent,'0 puntos');
ctx.demo();stepDemo();
assert.equal(run("trial.a.orden[0]"),'×2');
ctx.bench('M01');ctx.localPlay('M01-01');
assert.equal(run("trial.a.orden[0]"),'×2');assert.equal(el('estado').textContent,'0 puntos');
ctx.edit({orden:[]});ctx.undo();assert.equal(run("trial.a.orden[0]"),'×2');
ctx.edit({orden:['+2']});
assert.equal(el('estado').textContent,'10 puntos');assert.match(el('fiesta').innerHTML,/confeti/);
assert.equal(el('montaje').inert,true);assert.equal(run("player.comparados.length"),1);
ctx.edit({orden:['−2']});ctx.undo();ctx.rehearse();
assert.equal(run("trial.a.orden[0]"),'+2');assert.equal(run("player.repetidos.length"),0);
ctx.localPlay('M01-01');assert.equal(el('fiesta').innerHTML,'');
ctx.localPlay('M01-01',true);ctx.edit({orden:['+2']});
assert.equal(run("player.repetidos.length"),1);assert.equal(el('estado').textContent,'10 puntos');
assert.equal(el('fiesta').innerHTML,'');
ctx.localPlay('F01-01');
assert.match(el('montaje').innerHTML,/oninput="adjust/);
const speed=n=>({type:'number',valueAsNumber:n,value:String(n),min:'1',max:'6'});
ctx.adjust(speed(0),['v1'],true);ctx.adjust(speed(0),['v1']);
assert.equal(el('estado').textContent,'10 puntos');
ctx.adjust(speed(1),['v1'],true);
assert.equal(el('estado').textContent,'20 puntos');
ctx.localPlay('Q01-01');ctx.edit({flechas:['fundir']});
assert.equal(el('estado').textContent,'30 puntos');
ctx.localPlay('P01-01');ctx.edit({cinta:'→'});assert.equal(el('estado').textContent,'30 puntos');
ctx.edit({cinta:'→→'});assert.equal(el('estado').textContent,'40 puntos');
ctx.localPlay('I01-01');
for(const k of 'ABCD')ctx.adjust({type:'select-one',value:JSON.stringify(k<'C'?'entra':'fuera')},['etiquetas',k]);
assert.equal(el('estado').textContent,'50 puntos');
memory['efectos.v1']=false;
ctx.parent.entradaCielo='continuar';ctx.boot();assert.equal(el('estado').textContent,'50 puntos');
assert.equal(el('sonido').disabled,true);memory['efectos.v1']=true;
assert.equal(run("current.id"),'I01-01');assert.equal(ctx.parent.entradaCielo,undefined);
ctx.parent.entradaCielo='logros';ctx.boot();assert.match(el('escena').innerHTML,/Mi avance/);
ctx.boot();assert.match(el('escena').innerHTML,/data-portal=/);
ctx.parent.entradaCielo='carta';ctx.boot();assert.match(el('escena').innerHTML,/La promesa de Amanda/);
ctx.storyLetter(1);assert.match(el('escena').innerHTML,/Tocar la tarjeta/);
ctx.storyLetter(2);for(const idea of ['prensa','luz','mesa'])assert.ok(el('escena').innerHTML.includes('data-idea="'+idea+'"'));
assert.equal(run("headingSky(summary(player)).id"),'I01-02');
ctx.benchView();assert.match(el('escena').innerHTML,/0\/5 PIEZAS PROPIAS/);
ctx.project();ctx.pauseLight();assert.equal(run("projectorRunning"),false);
for(let i=0;i<12;i++)ctx.advanceLight();
assert.equal(run("player.estreno"),false);assert.match(el('historia').textContent,/prestadas/);
for(const s of 'MFQPI')for(let i=2;i<=5;i++){
 ctx.localPlay(s+'01-0'+i);ctx.edit(run("current.solucion"))
}
assert.equal(el('estado').textContent,'375 puntos');
ctx.benchView();ctx.project();for(let i=0;i<12;i++)ctx.advanceLight();
assert.equal(audio.filter(k=>k==='carmen-final').length,1);
assert.match(el('historia').innerHTML,/data-personaje="Carmen"/);
assert.equal(run("headingSky(summary(player))"),undefined);
assert.match(el('historia').innerHTML,/Carmen ya ve el cielo/);
assert.match(el('proyeccion').innerHTML,/camaCarmen/);assert.match(el('historia').innerHTML,/cinco piezas de Santiago/);
ctx.board();assert.equal(audio.at(-1),'silencio');
ctx.storyLetter();ctx.exitSky();assert.deepEqual(audio.slice(-2),['silencio','salir']);
// Simulate voice turns without audio or timers.
let isActive=null;
ctx.parent.muteVoice=()=>{isActive=null};
const clips=new Map(Object.values(require('../laboratory/voice-catalog.cjs')).filter(t=>t.cue).map(t=>[t.cue,t]));
ctx.parent.playDialogue=(cue,end)=>{
 assert.equal(isActive,null,'Dos diálogos a la vez');
 const clip=clips.get(cue);
 assert.ok(clip,'Missing voice cue '+cue);
 isActive={nombre:clip.speaker,texto:clip.texto,fin:end};return true
};
const hear=(name,text)=>{
 assert.equal(isActive?.nombre,name);
 if(text)assert.equal(isActive.texto,text);
 const take=isActive;isActive=null;take.fin()
};
const scriptData=JSON.parse(read('../../locales/es-419/pocket-sky/script.json')),takes=scriptData.cartas_y_desenlace.map(x=>x.tomas);
ctx.storyLetter();hear('Amanda',scriptData.apertura[0].tomas[1].texto);
ctx.narrate([{canal:'Amanda',texto:'Otro subtítulo',cue:'opening.envelope'}]);
hear('Amanda',scriptData.apertura[0].tomas[1].texto);
ctx.storyLetter(1);
const interrupted=isActive;
ctx.square();interrupted.fin();assert.equal(isActive,null);
for(const [s,v] of Object.entries(scriptData.salas)){
 ctx.square(s);assert.equal(isActive,null);ctx.listenPortal();hear('Howard',v.entrada);
 const destination=el('escena').innerHTML.match(new RegExp('data-portal="'+s+'"[^>]+onclick="([^"]+)"'));
 assert.doesNotMatch(el('escena').innerHTML,/id="entrar"/);
 run(destination[1]);
 assert.equal(el('escena').innerHTML.split('data-banco="'+s).length-1,10)
}
ctx.storyLetter(1);hear('Amanda',[3,5,6].map(i=>scriptData.apertura[0].tomas[i].texto).join(' '));
hear('Howard',scriptData.apertura[1].tomas[2].texto);
ctx.storyLetter(2);assert.match(isActive.texto,/bicicleta/);
ctx.repeatDialogue();hear('Amanda');
ctx.lettersList();
const detail={open:true,dataset:{carta:'4'},querySelector:()=>el('recuerdoPrueba')};
ctx.expandMemory(detail);hear('Carmen',takes[1][5].texto);
detail.dataset={recuerdo:'M01-R1'};ctx.expandMemory(detail);
assert.equal(isActive.texto,scriptData.juegos.M01.misiones[0].escena_de_cierre.texto);
detail.open=false;ctx.expandMemory(detail);assert.equal(isActive,null);
let turns=0;
ctx.parent.returnToFairMission=()=>turns++;
for(const group of ['M01','P01','F03','Q01','I01']){
 ctx.parent.encargoFeria={grupo:group,cantidad:5};
 run("player=profile()");ctx.square();
 assert.match(el('escena').innerHTML,/id="seguirFeria"/);
 for(const id of scriptData.juegos[group].misiones[0].escenarios){
  ctx.localPlay(id);ctx.edit(run("current.solucion"));
  assert.equal(el('rumboPieza').innerHTML.includes('Volver a mi misión'),id.endsWith('05'))
 }
 ctx.returnToFair();assert.equal(isActive,null);
 ctx.square();assert.match(el('escena').innerHTML,/id="volverMision"/);
}
assert.equal(turns,5);
delete ctx.parent.encargoFeria;delete ctx.parent.returnToFairMission;
// First-time players can watch or skip the video. The letter can always be replayed.
let tour,endVideo;
ctx.showTour=data=>tour=data;
ctx.seeIntroSky=onClose=>endVideo=onClose;
delete memory['cielo.v1'];
ctx.boot();endVideo(true);
assert.equal(isActive,null);
assert.match(el('escena').innerHTML,/storyLetter\(1,true\)/);
ctx.repeatDialogue();hear('Amanda');
ctx.storyLetter(1,true);hear('Howard',scriptData.apertura[1].tomas[2].texto);
ctx.repeatDialogue();hear('Amanda');hear('Howard');
ctx.boot();endVideo(false);hear('Amanda');
function states(){
 ctx.storyTimeline();
 assert.equal(tour.pasos.length,7);
 for(const step of tour.pasos)assert.equal(!!step.abrir,step.estado!=='bloqueado');
 return tour.pasos.map(p=>p.estado[0]).join('')
}
function progressVisible(){
 const html=el('escena').innerHTML;
 assert.match(html,/id="pasosCielo"/);
 return [...html.matchAll(/data-estado="(\w+)"/g)].map(m=>m[1][0]).join('')
}
assert.equal(progressVisible(),'abbbbbb');assert.equal(states(),'abbbbbb');
ctx.storyLetter(2);hear('Amanda');assert.equal(states(),'habbbbb');
assert.equal(progressVisible(),'habbbbb');
// Any row on the map can earn the first part.
for(const i of [15,12,14,13,11]){
 ctx.localPlay('F08-'+i);ctx.edit(run("current.solucion"))
}
ctx.localPlay('M01-01');ctx.edit(run("current.solucion"));
ctx.localPlay('P01-02');ctx.edit({cinta:'↓'});
assert.equal(states(),'hhabbbb');
assert.equal(tour.pasos[1].titulo,scriptData.salas.F.modulo);
assert.equal(tour.pasos[1].tareas[0].titulo,scriptData.juegos.F08.misiones[2].retos[0].nombre);
assert.equal(tour.pasos[2].titulo,scriptData.salas.P.modulo);
const original=JSON.stringify(memory['cielo.v1']);
tour=null;ctx.parent.entradaCielo='recorrido';ctx.boot();
assert.equal(progressVisible(),'hhabbbb');
assert.match(el('escena').innerHTML,/data-portal=/);
assert.equal(tour.pasos[2].titulo,scriptData.salas.P.modulo);
tour.pasos[1].tareas[0].abrir();assert.equal(run("current.id"),'F08-11');
tour.pasos[0].abrir();hear('Amanda');
assert.equal(JSON.stringify(memory['cielo.v1']),original);
ctx.parent.entradaCielo='continuar';ctx.boot();
assert.equal(run("current.id"),'P01-02');assert.equal(run("trial.a.cinta"),'↓');
assert.equal(states(),'hhabbbb');
tour.pasos[2].abrir();assert.equal(run("trial.a.cinta"),'↓');
tour.intro();assert.equal(endVideo,undefined);
run("player.resueltos.push(...[\"M\",\"Q\",\"I\",\"P\"].flatMap(s=>scriptData.juegos[s+\"02\"].misiones[1].escenarios))");
assert.equal(states(),'hhhhhha');
tour.pasos[6].abrir();ctx.project();
assert.equal(states(),'hhhhhha');assert.equal(run("projectorRunning"),false);
for(let i=1;i<12;i++)ctx.advanceLight();
assert.equal(states(),'hhhhhhh');assert.equal(memory['cielo.v1'].estreno,true);
console.log('Recorrido de Cielo · intro y voces, 7 pasos, piezas en otro orden, borrador y estreno OK.');
run("player=profile();player.resueltos=[\"M\",\"F\",\"Q\"].flatMap(s=>scriptData.juegos[s+\"01\"].misiones[0].escenarios)");
ctx.benchView();assert.match(el('historia').innerHTML,/esquinaCarmen/);assert.doesNotMatch(el('historia').innerHTML,/ritmoCarmen/);
ctx.adjustCarmen('rincon');assert.equal(run("profile(player).opciones.rincon"),1);
assert.match(el('proyeccion').innerHTML,/scale\(\.84\)/);
run("player.resueltos.push(...scriptData.juegos.P01.misiones[0].escenarios)");
ctx.benchView();assert.match(el('historia').innerHTML,/ritmoCarmen/);
ctx.adjustCarmen('ritmo');ctx.project();
assert.equal(isActive,null);assert.equal(run("points"),1);assert.equal(run("projectorRunning"),false);
assert.doesNotMatch(el('proyeccion').innerHTML,/camaCarmen/);
for(let i=1;i<12;i++)ctx.advanceLight();
assert.equal(run("player.estreno"),false);assert.equal(isActive,null);
console.log('Cinco encargos de la feria, vuelta a la misión, pistas de Carmen y ensayo sin adelantar el estreno OK.');
run("player.resueltos=[...levels.keys()]");
ctx.benchView();ctx.project();hear('Amanda',takes[3][2].texto);
for(let i=0;i<12;i++)ctx.advanceLight();
for(const [name,c,i] of [['Amanda',3,6],['Carmen',3,7],['Carmen',3,13],['Howard',4,9],['Amanda',4,12]])hear(name,takes[c][i].texto);
ctx.repeatDialogue();const finalPrevious=isActive;ctx.exitSky();finalPrevious.fin();assert.equal(isActive,null);
assert.equal(el('sonido').disabled,false);
// Follow the selected portal when recommending a challenge, even after a row change.
for(const s of 'MFQPI'){
 run("player=profile()");
 ctx.square(s);
 assert(el('escena').innerHTML.includes('onclick="localPlay(\''+s+'01-01\')"'));
 assert(el('escena').innerHTML.includes('efectoProyector efecto'+s));
 run('player.resueltos=scriptData.juegos.'+s+'01.misiones[0].escenarios.slice()');
 assert.equal(run('headingSky(summary(player),"'+s+'").id'),s+'01-06');
 assert.notEqual(run("headingSky(summary(player)).id[0]"),s)
}
run("player=profile()");
ctx.localPlay('F08-15');ctx.edit(run("current.solucion"));ctx.localNext();
assert.equal(run("current.id"),'F08-11','Siguiente recupera un hueco de la misma fila');
const endings=[],effects=[];
ctx.parent.effect=k=>effects.push(k);
let total=0;
for(const b of run("games")){
 run("player=profile()");
 for(const e of b.misiones.flatMap(m=>m.retos)){
  ctx.localPlay(e.id);assert(!run("trial.cerrado"),e.id);
  const row=b.misiones.find(m=>m.escenarios.includes(e.id));
  assert(el('fase').textContent.includes(ctx.testPocketSky(row)),e.id);
  assert.equal(el('motivoPieza').textContent,run('projectsSky.'+b.id+'[0]'),e.id);
  assert(el('metaPieza').textContent.includes(scriptData.salas[b.id[0]].modulo),e.id);
  assert.equal(el('filaPruebas').innerHTML.match(/<i /g).length,5,e.id);
  if(b.id==='P01')assert.match(el('montaje').innerHTML,/enchufeMeta/,e.id);
  ctx.edit(structuredClone(e.solucion));assert(run("trial.cerrado"),e.id);
  assert.match(el('fiesta').innerHTML,/confeti/,e.id);total++
  const m=b.misiones.find(m=>m.escenarios.at(-1)===e.id);
  if(m){
   assert.equal(el('filaPruebas').innerHTML.match(/ganada/g).length,5,e.id);
   assert.equal(el('motivoPieza').textContent,run('usesSky.'+b.id[0]),e.id);
   assert(el('lecturaPremio').innerHTML.includes(ctx.testPocketSky(m)),e.id);
   if(m===b.misiones[0])assert.match(el('lecturaPremio').innerHTML,/claveCarta/,e.id);
   endings.push(isActive.texto);
   hear('Amanda',m.escena_de_cierre.texto);
   if(m===b.misiones[0])hear('Amanda',takes[0][2].texto)
  }
  assert.equal(isActive,null,e.id)
 }
 assert.equal(el('estado').textContent,'300 puntos')
}
assert.deepEqual(errors,[]);assert.equal(total,1000);
assert.deepEqual(effects,Array(total).fill('logro'));
assert.equal(new Set(endings).size,200);
console.log('Voces · 200 cierres, cartas, recuerdos, portales a petición, desenlace y cancelación sin solaparse.');
console.log('Cielo · 1.000 aciertos automáticos en 5 salas, controles iniciales, borrador, ejemplo, repetición y relatos OK');
