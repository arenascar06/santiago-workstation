const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const inventions=require('../../locales/es-419/control-room/inventions.json');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('@@INVENTOS@@',()=>JSON.stringify(inventions));
const code=html.split('<script>')[1].split('</script>')[0];
assert.doesNotMatch(code,/@@(?:VIDEOS|INVENTOS)@@|sampleGroups|Investigar en (?:mi|el) diario/);
assert.doesNotMatch(html,/pruebasDiario|Notas de experimentos|Llevar al diario|borradorExperimento|saveNote|editNote|guardarBorradorNota/i);
const notePrevious={q:'¿Cómo se mueve la rueda?',guess:'Con la cinta',result:'Giró.'};
const memory={'album.v1':[{title:'A < B',img:'data:image/png;base64,AA=='}],'cielo.v1':{resueltos:['F01-01','F01-01','F02-03']}};
// Older versions may have left a note and a draft in the profile.
memory['sala.notas.v1']=[{...notePrevious}];
memory['sala.borradorNota.v1']={q:'Borrador de otra versión'};
memory['sala.diario.v1']=[{fecha:'2025-03-10',texto:'Dibujé un avión.'}];
let timer,allow=true;
function create(){
 const nodes={fechaDiario:{selectedOptions:[{textContent:''}]},estadoDiario:{toggleAttribute(k,on){this.warning=on}}};
 function dom(id){return nodes[id]??={innerHTML:'',value:'',focus(){},showModal(){this.open=true},close(){this.open=false}}}
 const ctx={document:{getElementById:dom},addEventListener(){},clearInterval(){timer=null},setInterval(fn){timer=fn;return 1},
 parent:{journalEnabled:()=>true,photoTemporary:()=>false,progress:j=>Array([5,50,50,50,50,5,50,50][j]).fill(true),
 readSession:(k,v)=>{assert(!['sala.notas.v1','sala.borradorNota.v1'].includes(k),'La Sala ya no debe leer '+k);return memory[k]??v},
 saveSession:(k,v)=>{memory[k]=v;return allow},album:()=>memory['album.v1'].slice()}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {ctx,dom,run:cmd=>vm.runInContext(cmd,ctx)};
}
const {ctx,dom,run}=create();
const page=()=>dom('page').innerHTML;
assert(page().includes('310 de 400')&&page().includes('2 escenarios'));
assert.equal((page().match(/5 de 50 retos/g)||[]).length,2);
ctx.parent.wonExtra=j=>j===0?9:45;ctx.show(0);
assert(page().includes('364 de 400')&&page().includes('14 de 50 retos')&&page().includes('50 de 50 retos'));
ctx.parent.wonExtra=()=>45;ctx.show(0);
assert(page().includes('400 de 400')&&page().includes('¡Has superado todas las pruebas'));
delete ctx.parent.wonExtra;ctx.show(0);
assert.equal((page().match(/data-room=/g)||[]).length,8);
for(const i of [0,1,2,4,5,6,7,8]){
 ctx.show(i);assert.match(page(),/<h2[ >]/);assert(!page().includes('undefined'));
 for(const [,action] of page().matchAll(/on(?:click|input|submit|change)="([^"]+)"/g))vm.compileFunction(action,[]);
}
assert.equal((dom('nav').innerHTML.match(/data-page=/g)||[]).length,4);
assert.doesNotMatch(dom('nav').innerHTML,/Mis inventos|data-page="3"/);
assert.match(page(),/data-sub="7"[^>]*>.*Mis fichas/);
assert(!page().includes('Guía del profesor'));
assert.equal((page().match(/data-experimento=/g)||[]).length,3);
// The selected tab must not reset a test in progress or replace a journal sheet.
const clickTab=(i,sub=false)=>{
 const source=sub?page():dom('nav').innerHTML;
 run(source.split('data-'+(sub?'sub':'page')+'="'+i+'"')[1].match(/onclick="([^"]+)"/)[1]);
};
ctx.chooseSetting(0);
assert(timer);
clickTab(8);clickTab(8,true);
assert(timer,'Returning to the current tab must not pause a running machine');
clickTab(1,true);
assert.match(page(),/id="challenge"/);
assert.equal((page().match(/(?:show|visitControlTab)\(8\)/g)||[]).length,1);
clickTab(2);
assert.match(page(),/id="miDiario"/);
dom('main').scrollTop=95;
clickTab(2);
assert.equal(dom('main').scrollTop,95);
// Each day can contain game activity, a personal entry or both.
const today=run("dateJournalLocal()");
assert.match(today,/^\d{4}-\d{2}-\d{2}$/);
const record=[
 {fecha:'2025-03-09',acciones:[{nombre:'Hangar',cantidad:3,detalle:'Entrega <motor>'}]},
 {fecha:today,acciones:[{nombre:'Circuito de ratones',cantidad:1,detalle:'Cinta y cámara'}]}
];
ctx.parent.dailyActivityLog=()=>structuredClone(record);
ctx.show(2);
for(const text of ['Lo que hice','En mis palabras','Circuito de ratones','Cinta y cámara'])assert(page().includes(text),text);
assert(!page().includes(notePrevious.q)&&!page().includes(memory['sala.borradorNota.v1'].q));
assert.deepEqual([...page().matchAll(/<option value="([\d-]+)"/g)].map(m=>m[1]),[today,'2025-03-10','2025-03-09']);
const openDay=date=>{
 ctx.changeDayJournal(date);
 return dom('hojaDiario').innerHTML;
};
assert(openDay('2025-03-10').includes('Dibujé un avión.'));
const dayWithFlight=openDay('2025-03-09');
assert(dayWithFlight.includes('Hangar')&&dayWithFlight.includes('Entrega &lt;motor&gt;'));
assert(!dayWithFlight.includes('Dibujé un avión.'));
const localField={dataset:{fecha:'2025-03-09'},defaultValue:''};
const writeJournal=value=>{localField.value=value;ctx.saveJournal(localField)};
writeJournal('Probé el motor.');
assert.match(dom('fechaDiario').selectedOptions[0].textContent,/✎/);
assert.equal(dom('guardarDiario').disabled,false);
Object.assign(dom('textoDiario'),localField);
ctx.prepareSheet(true);
assert.match(dom('estadoDiario').textContent,/Página guardada/);
assert.equal(memory['sala.diario.v1'].length,2);
const previousValue={dataset:localField.dataset,defaultValue:'',value:'Esto no debe sobrescribirlo.'};
ctx.saveJournal(previousValue);
assert.equal(previousValue.readOnly,true);
assert.match(dom('estadoDiario').textContent,/Otra ventana/);
assert(openDay('2025-03-09').includes('Probé el motor.'));
ctx.parent.journalEnabled=()=>false;
ctx.changeJournal();assert.doesNotMatch(page(),/textoDiario|Probé el motor|Notas de experimentos/);
ctx.parent.journalEnabled=()=>true;ctx.changeJournal();
writeJournal('Probé el motor.\n</textarea><b>¡Voló!</b>');
assert.equal(memory['sala.diario.v1'].length,2);
assert(openDay('2025-03-09').includes('&lt;/textarea&gt;&lt;b&gt;¡Voló!&lt;/b&gt;'));
assert(openDay('2025-03-10').includes('Dibujé un avión.'));
writeJournal('');
assert.equal(dom('guardarDiario').disabled,true);
assert.doesNotMatch(dom('fechaDiario').selectedOptions[0].textContent,/✎/);
assert.equal(memory['sala.diario.v1'].length,1);
assert(openDay('2025-03-09').includes('Hangar'));
// Exiting preserves the unfinished form without creating certificates.
{
 const trialRun=create();
 trialRun.ctx.show(7);
 trialRun.dom('name').value='Mi primer avión';
 trialRun.dom('how').value='Un resorte </textarea>';
 trialRun.ctx.saveDraftCard();
 const returnTrip=create();
 returnTrip.ctx.show(7);
 assert.match(returnTrip.dom('page').innerHTML,/Mi primer avión/);
 assert.match(returnTrip.dom('page').innerHTML,/Un resorte &lt;\/textarea&gt;/);
 assert.equal(memory['sala.patentes.v1'],undefined);
}
ctx.show(1);const start=ctx.challenge();ctx.changeIdea(0);assert.notEqual(start,ctx.challenge());
assert(page().includes(ctx.challenge()));
assert.doesNotMatch(page(),/show\(2\)|guarda la pregunta en el diario/i);
{
 ctx.show(4);
 assert.deepEqual([...page().matchAll(/<img [^>]*src="([^"]+)"/g)].map(m=>m[1]),memory['album.v1'].map(f=>f.img));
 assert(page().includes('A &lt; B'));
 ctx.viewPhoto(0);assert(dom('content').innerHTML.includes('A &lt; B'));dom('dialog').close()
}
ctx.confirmDelete('album',0);
assert.equal(memory['album.v1'].length,1);ctx.removeItem('album',0);assert.equal(memory['album.v1'].length,0);
ctx.show(4);assert.match(page(),/Tu primera foto/);assert.doesNotMatch(page(),/<img /);
ctx.show(5);assert(ctx.terms('helice').includes('Hélice'));
ctx.show(7);ctx.register();assert.equal(memory['sala.patentes.v1'],undefined);
for(const id of ['name','problem','how','novel'])dom(id).value='Mi idea';
ctx.register();assert.equal(memory['sala.patentes.v1'].length,1);assert(dom('content').innerHTML.includes('Mi idea'));
// A full storage quota can still allow the smaller write that clears the draft.
dom('name').value='Un auto azul';
ctx.saveDraftCard();
const saveSession=ctx.parent.saveSession;
ctx.parent.saveSession=(k,v)=>saveSession(k,v)&&k!=='sala.patentes.v1';
ctx.register();
assert.equal(memory['sala.borradorFicha.v1'].name,'Un auto azul');
assert.match(dom('state').textContent,/Temporal/);
assert.match(dom('content').innerHTML,/Guardado temporal/);
ctx.parent.saveSession=saveSession;
// Each challenge must show a different outcome depending on the part tested.
const experiments=[];
ctx.parent.logExperiment=name=>experiments.push(name);
const solutions=[[1,0,2],[1,2,0],[1,0]];
ctx.experiment(0);
ctx.chooseSetting(0);timer();
ctx.chooseSetting(1);
assert(timer);assert.equal(run('tick'),0);
timer();ctx.play();assert(!timer);
ctx.chooseSetting(2);assert(timer);assert.equal(run('tick'),0);
for(const [i,correctItems] of solutions.entries()){
 for(const [k,isCorrect] of correctItems.entries()){
  ctx.experiment(i,k);
  assert.equal(run('lab'),i);
  assert.equal(run("localChallenge"),k);
  assert.equal(run("setting"),-1);
  assert(!timer);
  assert.equal((page().match(/data-ajuste=/g)||[]).length,correctItems.length);
  assert.doesNotMatch(page(),/data-pronostico|id="step"/);
  for(let option=0;option<correctItems.length;option++){
   const before=experiments.length;
   ctx.chooseSetting(option);
   assert(timer);
   const startPoint=ctx.diagram();
   for(let j=0;j<40;j++)timer();
   assert.equal(experiments.length,before);
   assert.notEqual(startPoint,ctx.diagram());
   ctx.play();assert(!timer);
   ctx.play();
   for(let j=0;j<40;j++)timer();
   assert.equal(run('tick'),240);
   assert(!timer);
   const result=dom('resultado').innerHTML;
   assert.match(result,option===isCorrect?/¡Lo lograste!/:/Prueba otra vez/);
   assert.equal(result.includes('id="siguienteReto"'),option===isCorrect);
   assert.equal(run('active'),8);
   assert.doesNotMatch(result,/show\(2\)|logExperiment/);
   assert.equal(experiments.length,before+1);
   assert.equal(experiments.at(-1),run('labs[lab]'));
   ctx.play();
   for(let j=0;j<80;j++)timer();
   assert.equal(experiments.length,before+1,'Repetir no duplica el registro del diario');
   if(option===isCorrect){
    const next=result.match(/id="siguienteReto" onclick="([^"]+)"/);
    assert(next);
    run(next[1]);
    const last=k+1===correctItems.length;
    assert.equal(run('lab'),last?(i+1)%solutions.length:i);
    assert.equal(run('localChallenge'),last?0:k+1);
    ctx.experiment(i,k);
   }
  }
 }
}
assert.equal(experiments.length,22);
assert.deepEqual(memory['sala.notas.v1'],[notePrevious]);
assert.deepEqual(memory['sala.borradorNota.v1'],{q:'Borrador de otra versión'});
assert.equal(memory['sala.diario.v1'].length,1);
assert.equal(memory['sala.diario.v1'][0].texto,'Dibujé un avión.');
const destinations=[];
ctx.parent.openGame=j=>destinations.push(j);
for(const [,id,action] of page().matchAll(/data-taller="(\d+)" onclick="([^"]+)"/g)){
 run(action);assert.equal(destinations.at(-1),Number(id));
}
assert.deepEqual(destinations,[5,6,2]);
// Display sources as local text. Never fetch them when changing eras.
const periods=[2000,2005,2010,2015,2020,2025],localEscape=run('esc');
assert.deepEqual([...run("periods")],periods);
for(const i of inventions){
 assert(Number.isInteger(i.anio)&&i.anio>=2000&&i.anio<=2026,i.nombre);
 for(const k of ['nombre','categoria','descripcion','fuente','url'])assert(i[k]?.trim(),k);
 assert.equal(new URL(i.url).protocol,'https:',i.nombre)
}
ctx.show(6);
for(const year of periods){
 const block=inventions.filter(i=>i.anio>=year&&i.anio<year+5).sort((a,b)=>a.anio-b.anio);
 assert(block.length>=4,'Faltan inventos en '+year);
 const action=page().split('data-periodo="'+year+'"')[1].match(/onclick="([^"]+)"/)[1];
 run(action);
 assert(page().includes('data-periodo="'+year+'" aria-pressed="true"'));
 assert.deepEqual([...page().matchAll(/data-anio="(\d+)"/g)].map(m=>Number(m[1])),block.map(i=>i.anio));
 assert.doesNotMatch(page(),/\b(?:href|src)=|Investigar en|show\(2\)/);
 for(const i of block)for(const k of ['nombre','categoria','descripcion','fuente','url'])assert(page().includes(localEscape(i[k])),i.nombre+' · '+k)
}
// First reference playthrough and return to each adventure.
const navigation=[],book=require('../../locales/es-419/stories/catalog.json');
vm.runInContext(fs.readFileSync(path.join(__dirname,'../stories/progress.js'),'utf8'),ctx);
memory['tren.v1']={ganados:['R01-04','L01-12'],decisiones:{TR01:1,TR02:1},conPista:true};
memory['tinta.v1']={ganados:['D01-01','D01-02','D01-03','D01-04','D01-05','A01-01'],decisiones:{CI01:1,CI02:1},conPista:true};
ctx.parent.summaryStory=id=>ctx.storyProgress(id,memory[id+'.v1']);
ctx.parent.openGame=j=>navigation.push([j,ctx.parent.entradaCielo]);
ctx.parent.openBook=(...args)=>navigation.push(args);
ctx.show(0);
assert.equal((page().match(/<article data-aventura=/g)||[]).length,3);
assert.equal((page().match(/<section class="areaLibro"/g)||[]).length,9);
assert.equal((page().match(/<li data-juego=/g)||[]).length,90);
assert.match(page(),/2 retos de 400 · 2 de 12 capítulos · 3 de 30 logros · 20 de 6.000 puntos/);
assert.match(page(),/6 retos de 400 · 2 de 12 capítulos · 4 de 30 logros · 85 de 6.000 puntos/);
assert.match(page(),/1 de 80 series · 1 de 20 piezas/);
assert.match(page(),/data-juego="D01".*?5 de 20 · 1 de 4 grupos/);
for(const id of ['tren','cielo','tinta'])for(const destination of ['continuar','logros']){
 const button=page().split('data-abrir="'+id+'-'+destination+'"')[1].match(/onclick="([^"]+)"/)[1];
 run(button);assert.deepEqual(navigation.at(-1),[id==='cielo'?8:id,destination])
}
// This panel is read-only. Missing history need not mean zero achievements.
const copy=memory['cielo.v1'],reader=ctx.parent.readSession;
for(const invalid of [null,{resueltos:'?'},{resueltos:['F99-01']},{version:2,resueltos:[]},'error']){
 ctx.parent.readSession=(k,v)=>{if(k!=='cielo.v1')return reader(k,v);if(invalid==='error')throw Error();return invalid};
 ctx.show(0);const row=page().split('data-aventura="cielo"')[1].split('</article>')[0];
 assert.match(row,/Historial no disponible/);assert.doesNotMatch(row,/0 de 70 logros/);
 assert.match(row,/data-abrir="cielo-continuar"/);assert.equal(memory['cielo.v1'],copy)
}
ctx.parent.readSession=reader;
const oracle={scriptData:require('../../locales/es-419/pocket-sky/script.json'),rewards:require('../../locales/es-419/pocket-sky/achievements.json')};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../pocket-sky/progress.js'),'utf8'),oracle);
for(const j of [...book.juegos,...Object.values(oracle.scriptData.juegos)])assert.equal(run('namesGame["'+j.id[0]+'"]['+(+j.id.slice(1)-1)+']'),j.nombre);
const p=oracle.profile();memory['cielo.v1']=p;
function verify(){
 const real=oracle.summary(p),view=ctx.progressSky();
 assert.deepEqual([view.logros,view.puntos,view.series.length,view.piezas.length,view.modulos],
 [real.logros.length,real.puntos,real.cerradas.length,real.piezas.length,real.modulos.length]);
 for(const k of Object.keys(view.conteo))assert.equal(view.conteo[k],real.m['resueltos_'+k])
}
verify();
for(const b of Object.values(oracle.scriptData.juegos)){
 for(const m of b.misiones)for(const id of m.escenarios){
  oracle.solve(p,id,{variantes:['a','b'],pista:1});oracle.add(p,'leidos',id);oracle.add(p,'repetidos',id)
 }
 verify()
}
oracle.confirmPremiere(p);verify();
assert.equal(ctx.progressSky().logros,70);
memory['cielo.v1']=copy;
console.log('Sala · 3 aventuras, 9 áreas, 90 minijuegos, 6 accesos, 70 logros del cielo y adaptador no disponible OK.');
allow=false;writeJournal('Volveré mañana.');
assert.match(dom('estadoDiario').textContent,/temporal/i);
assert.equal(dom('estadoDiario').warning,true);
assert.equal(dom('guardarDiario').disabled,false);
assert(dom('state').textContent.includes('Temporal'));
console.log('Sala OK · 4 secciones, diario por fecha, 8 retos de 3 máquinas con 22 ensayos, álbum personal, glosario,',inventions.length,'inventos en 6 períodos, guardado, edición, borrado y modo temporal.');
