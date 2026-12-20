const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const videos=require('./videos.json');
assert.equal(videos.length,67);
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('@@VIDEOS@@',()=>JSON.stringify(videos));
const code=html.split('<script>')[1].split('</script>')[0];
assert(!code.includes('@@VIDEOS@@'));
const memory={'album.v1':[{title:'A < B',img:'data:image/png;base64,AA=='}],'cielo.v1':{resueltos:['F01-01','F01-01','F02-03']}};
let timer,allow=true;
function create(){
 const nodes={};
 function dom(id){return nodes[id]??={innerHTML:'',value:'',focus(){},showModal(){this.open=true},close(){this.open=false}}}
 const ctx={document:{getElementById:dom},addEventListener(){},clearInterval(){timer=null},setInterval(fn){timer=fn;return 1},
 parent:{progress:j=>Array([5,50,50,50,50,5,50,50][j]).fill(true),readSession:(k,v)=>memory[k]??v,
 saveSession:(k,v)=>{memory[k]=v;return allow},album:()=>memory['album.v1'].slice()}};
 vm.createContext(ctx);vm.runInContext(code,ctx);
 return {ctx,dom,run:cmd=>vm.runInContext(cmd,ctx)};
}
const {ctx,dom,run}=create();
const page=()=>dom('page').innerHTML;
assert(page().includes('310 de 400')&&page().includes('2 escenarios'));
assert.equal((page().match(/5 de 50 retos/g)||[]).length,2);
ctx.parent.ganadasExtra=j=>j===0?9:45;ctx.show(0);
assert(page().includes('364 de 400')&&page().includes('14 de 50 retos')&&page().includes('50 de 50 retos'));
ctx.parent.ganadasExtra=()=>45;ctx.show(0);
assert(page().includes('400 de 400')&&page().includes('¡Has superado todas las pruebas'));
delete ctx.parent.ganadasExtra;ctx.show(0);
assert.equal((page().match(/data-room=/g)||[]).length,8);
for(let i=0;i<9;i++){
 ctx.show(i);assert.match(page(),/<h2[ >]/);assert(!page().includes('undefined'));
 for(const [,action] of page().matchAll(/on(?:click|input|submit)="([^"]+)"/g))vm.compileFunction(action,[]);
}
assert.equal((dom('nav').innerHTML.match(/data-page=/g)||[]).length,5);
assert(!page().includes('Guía del profesor'));
assert.equal((page().match(/data-experimento=/g)||[]).length,3);
ctx.show(1);const start=ctx.challenge();ctx.changeIdea(0);assert.notEqual(start,ctx.challenge());
run('draft=challenge();show(2)');assert(page().includes(ctx.challenge()));
dom('question').value='<img onerror=foo>';dom('guess').value='Avanza';ctx.saveNote(-1);assert(page().includes('&lt;img onerror=foo&gt;'));
dom('result').value='Llegó';ctx.saveNote(0);ctx.editNote(0);assert(dom('editor').innerHTML.includes('Llegó'));
const fresh=create();fresh.ctx.show(2);assert(fresh.dom('page').innerHTML.includes('Prueba anotada'));
ctx.show(3);ctx.viewPhoto(0);assert(dom('content').innerHTML.includes('A &lt; B'));ctx.confirmDelete('album',0);
assert.equal(memory['album.v1'].length,1);ctx.removeItem('album',0);assert.equal(memory['album.v1'].length,0);
assert(ctx.terms('helice').includes('Hélice'));assert.equal(run('stories.length'),6);
ctx.show(7);ctx.register();assert.equal(memory['sala.patentes.v1'],undefined);
for(const id of ['name','problem','how','novel'])dom(id).value='Mi idea';
ctx.register();assert.equal(memory['sala.patentes.v1'].length,1);assert(dom('content').innerHTML.includes('Mi idea'));
for(let i=0;i<3;i++){
 run('medium=0;lab='+i+';tick=0;show(4)');const first=ctx.diagram();ctx.play();
 for(let j=0;j<120;j++)timer();
 assert.notEqual(first,ctx.diagram());ctx.play();assert(!timer);ctx.play();run('move(240)');assert(!timer);
 run('move(0)');assert.equal(first,ctx.diagram());
}
const seen=new Set();
for(let i=1;i<=3;i++){
 run('medium='+i+';show(4)');
 for(const n of run('sampleGroups[medium-1][1]')){
  assert(!seen.has(n));seen.add(n);assert(page().includes('still('+n+')')&&page().includes('base64,'+videos[n][2]));
  assert(!page().includes('>'+videos[n][0]+'<'));
  ctx.still(n);assert(!dom('content').innerHTML.includes('undefined'));dom('dialog').close();
 }
}
assert(![7,13,42,43,44,45,53,64].some(i=>seen.has(i)));
// Primer recorrido de referencia y retorno a cada aventura.
const navegacion=[],libro=require('../historias/catalogo.json');
vm.runInContext(fs.readFileSync(path.join(__dirname,'../historias/avance.js'),'utf8'),ctx);
memory['tren.v1']={ganados:['R01-04','L01-12'],decisiones:{TR01:1,TR02:1},conPista:true};
memory['tinta.v1']={ganados:['D01-01','D01-02','D01-03','D01-04','D01-05','A01-01'],decisiones:{CI01:1,CI02:1},conPista:true};
ctx.parent.resumenHistoria=id=>ctx.avanceHistoria(id,memory[id+'.v1']);
ctx.parent.openGame=j=>navegacion.push([j,ctx.parent.entradaCielo]);
ctx.parent.abrirLibro=(...args)=>navegacion.push(args);
ctx.show(0);
assert.equal((page().match(/<article data-aventura=/g)||[]).length,3);
assert.equal((page().match(/<section class="areaLibro"/g)||[]).length,9);
assert.equal((page().match(/<li data-juego=/g)||[]).length,90);
assert.match(page(),/2 retos de 400 · 2 de 12 capítulos · 3 de 30 logros · 20 de 6.000 puntos/);
assert.match(page(),/6 retos de 400 · 2 de 12 capítulos · 4 de 30 logros · 85 de 6.000 puntos/);
assert.match(page(),/1 de 80 series · 1 de 20 piezas/);
assert.match(page(),/data-juego="D01".*?5 de 20 · 1 de 4 grupos/);
for(const id of ['tren','cielo','tinta'])for(const destino of ['continuar','logros']){
 const boton=page().split('data-abrir="'+id+'-'+destino+'"')[1].match(/onclick="([^"]+)"/)[1];
 run(boton);assert.deepEqual(navegacion.at(-1),[id==='cielo'?8:id,destino])
}
// El panel es de solo lectura. La falta de historial no equivale a cero logros ganados.
const copia=memory['cielo.v1'],lector=ctx.parent.readSession;
for(const invalido of [null,{resueltos:'?'},{resueltos:['F99-01']},{version:2,resueltos:[]},'error']){
 ctx.parent.readSession=(k,v)=>{if(k!=='cielo.v1')return lector(k,v);if(invalido==='error')throw Error();return invalido};
 ctx.show(0);const fila=page().split('data-aventura="cielo"')[1].split('</article>')[0];
 assert.match(fila,/Historial no disponible/);assert.doesNotMatch(fila,/0 de 70 logros/);
 assert.match(fila,/data-abrir="cielo-continuar"/);assert.equal(memory['cielo.v1'],copia)
}
ctx.parent.readSession=lector;
const oracle={guion:require('../cielo/Guion.json'),premios:require('../cielo/logros.json')};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../cielo/progreso.js'),'utf8'),oracle);
for(const j of [...libro.juegos,...Object.values(oracle.guion.juegos)])assert.equal(run('nombresJuego["'+j.id[0]+'"]['+(+j.id.slice(1)-1)+']'),j.nombre);
const p=oracle.perfil();memory['cielo.v1']=p;
function verificar(){
 const real=oracle.resumen(p),vista=ctx.avanceCielo();
 assert.deepEqual([vista.logros,vista.puntos,vista.series.length,vista.piezas.length,vista.modulos],
 [real.logros.length,real.puntos,real.cerradas.length,real.piezas.length,real.modulos.length]);
 for(const k of Object.keys(vista.conteo))assert.equal(vista.conteo[k],real.m['resueltos_'+k])
}
verificar();
for(const b of Object.values(oracle.guion.juegos)){
 for(const m of b.misiones)for(const id of m.escenarios){
  oracle.resolver(p,id,{variantes:['a','b'],pista:1});oracle.agregar(p,'leidos',id);oracle.agregar(p,'repetidos',id)
 }
 verificar()
}
oracle.confirmarEstreno(p);verificar();
assert.equal(ctx.avanceCielo().logros,70);
memory['cielo.v1']=copia;
console.log('Sala · 3 aventuras, 9 áreas, 90 minijuegos, 6 accesos, 70 logros del cielo y adaptador no disponible OK.');
allow=false;ctx.saveNote(0);assert(dom('state').textContent.includes('Temporal'));
console.log('Sala OK · 5 secciones, 3 experimentos, 3 animaciones,',seen.size,'fotogramas de 67, guardado, edición, borrado y modo temporal.');
