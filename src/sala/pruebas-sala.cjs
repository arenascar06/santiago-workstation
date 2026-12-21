const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const inventos=require('./inventos.json');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8').replace('@@INVENTOS@@',()=>JSON.stringify(inventos));
const code=html.split('<script>')[1].split('</script>')[0];
assert.doesNotMatch(code,/@@(?:VIDEOS|INVENTOS)@@|sampleGroups|Investigar en (?:mi|el) diario/);
assert.doesNotMatch(html,/pruebasDiario|Notas de experimentos|Llevar al diario|borradorExperimento|saveNote|editNote|guardarBorradorNota/i);
const notaAnterior={q:'¿Cómo se mueve la rueda?',guess:'Con la cinta',result:'Giró.'};
const memory={'album.v1':[{title:'A < B',img:'data:image/png;base64,AA=='}],'cielo.v1':{resueltos:['F01-01','F01-01','F02-03']}};
// Las versiones anteriores podían dejar una nota y un borrador en el perfil.
memory['sala.notas.v1']=[{...notaAnterior}];
memory['sala.borradorNota.v1']={q:'Borrador de otra versión'};
memory['sala.diario.v1']=[{fecha:'2025-03-10',texto:'Dibujé un avión.'}];
let timer,allow=true;
function create(){
 const nodes={};
 function dom(id){return nodes[id]??={innerHTML:'',value:'',focus(){},showModal(){this.open=true},close(){this.open=false}}}
 const ctx={document:{getElementById:dom},addEventListener(){},clearInterval(){timer=null},setInterval(fn){timer=fn;return 1},
 parent:{diarioActivo:()=>true,fotoTemporal:()=>false,progress:j=>Array([5,50,50,50,50,5,50,50][j]).fill(true),
 readSession:(k,v)=>{assert(!['sala.notas.v1','sala.borradorNota.v1'].includes(k),'La Sala ya no debe leer '+k);return memory[k]??v},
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
for(const i of [0,1,2,4,5,6,7,8]){
 ctx.show(i);assert.match(page(),/<h2[ >]/);assert(!page().includes('undefined'));
 for(const [,action] of page().matchAll(/on(?:click|input|submit|change)="([^"]+)"/g))vm.compileFunction(action,[]);
}
assert.equal((dom('nav').innerHTML.match(/data-page=/g)||[]).length,4);
assert.doesNotMatch(dom('nav').innerHTML,/Mis inventos|data-page="3"/);
assert.match(page(),/data-sub="7"[^>]*>.*Mis fichas/);
assert(!page().includes('Guía del profesor'));
assert.equal((page().match(/data-experimento=/g)||[]).length,3);
// Un día puede tener actividad del juego, una nota personal o ambas.
const hoy=run('fechaDiarioLocal()');
assert.match(hoy,/^\d{4}-\d{2}-\d{2}$/);
const registro=[
 {fecha:'2025-03-09',acciones:[{nombre:'Hangar',cantidad:3,detalle:'Entrega <motor>'}]},
 {fecha:hoy,acciones:[{nombre:'Circuito de ratones',cantidad:1,detalle:'Cinta y cámara'}]}
];
ctx.parent.bitacoraDiaria=()=>structuredClone(registro);
ctx.show(2);
for(const texto of ['Lo que hice','En mis palabras','Circuito de ratones','Cinta y cámara'])assert(page().includes(texto),texto);
assert(!page().includes(notaAnterior.q)&&!page().includes(memory['sala.borradorNota.v1'].q));
assert.deepEqual([...page().matchAll(/<option value="([\d-]+)"/g)].map(m=>m[1]),[hoy,'2025-03-10','2025-03-09']);
const abrirDia=fecha=>{
 ctx.cambiarDiaDiario(fecha);
 return dom('hojaDiario').innerHTML;
};
assert(abrirDia('2025-03-10').includes('Dibujé un avión.'));
const diaConVuelo=abrirDia('2025-03-09');
assert(diaConVuelo.includes('Hangar')&&diaConVuelo.includes('Entrega &lt;motor&gt;'));
assert(!diaConVuelo.includes('Dibujé un avión.'));
const campo={dataset:{fecha:'2025-03-09'},defaultValue:''};
const escribirDiario=value=>{campo.value=value;ctx.guardarDiario(campo)};
escribirDiario('Probé el motor.');
const antiguo={dataset:campo.dataset,defaultValue:'',value:'Esto no debe sobrescribirlo.'};
ctx.guardarDiario(antiguo);
assert.equal(antiguo.readOnly,true);
assert.match(dom('estadoDiario').textContent,/Otra ventana/);
assert(abrirDia('2025-03-09').includes('Probé el motor.'));
ctx.parent.diarioActivo=()=>false;
ctx.show(2);assert.doesNotMatch(page(),/textoDiario|Probé el motor|Notas de experimentos/);
ctx.parent.diarioActivo=()=>true;ctx.show(2);
escribirDiario('Probé el motor.\n</textarea><b>¡Voló!</b>');
assert.equal(memory['sala.diario.v1'].length,2);
assert(abrirDia('2025-03-09').includes('&lt;/textarea&gt;&lt;b&gt;¡Voló!&lt;/b&gt;'));
assert(abrirDia('2025-03-10').includes('Dibujé un avión.'));
escribirDiario('');
assert.equal(memory['sala.diario.v1'].length,1);
assert(abrirDia('2025-03-09').includes('Hangar'));
// Salir conserva la ficha parcial sin crear certificados.
{
 const prueba=create();
 prueba.ctx.show(7);
 prueba.dom('name').value='Mi primer avión';
 prueba.dom('how').value='Un resorte </textarea>';
 prueba.ctx.guardarBorradorFicha();
 const regreso=create();
 regreso.ctx.show(7);
 assert.match(regreso.dom('page').innerHTML,/Mi primer avión/);
 assert.match(regreso.dom('page').innerHTML,/Un resorte &lt;\/textarea&gt;/);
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
// Cada reto debe mostrar un resultado distinto según la pieza que se pruebe.
const experimentos=[];
ctx.parent.anotarExperimento=nombre=>experimentos.push(nombre);
const soluciones=[[1,0,2],[1,2,0],[1,0]];
ctx.experimentar(0);
ctx.elegirAjuste(0);timer();
ctx.elegirAjuste(1);
assert(timer);assert.equal(run('tick'),0);
timer();ctx.play();assert(!timer);
ctx.elegirAjuste(2);assert(timer);assert.equal(run('tick'),0);
for(const [i,correctas] of soluciones.entries()){
 for(const [k,correcta] of correctas.entries()){
  ctx.experimentar(i,k);
  assert.equal(run('lab'),i);
  assert.equal(run('reto'),k);
  assert.equal(run('ajuste'),-1);
  assert(!timer);
  assert.equal((page().match(/data-ajuste=/g)||[]).length,correctas.length);
  assert.doesNotMatch(page(),/data-pronostico|id="step"/);
  for(let opcion=0;opcion<correctas.length;opcion++){
   const antes=experimentos.length;
   ctx.elegirAjuste(opcion);
   assert(timer);
   const inicio=ctx.diagram();
   for(let j=0;j<40;j++)timer();
   assert.equal(experimentos.length,antes);
   assert.notEqual(inicio,ctx.diagram());
   ctx.play();assert(!timer);
   ctx.play();
   for(let j=0;j<40;j++)timer();
   assert.equal(run('tick'),240);
   assert(!timer);
   const resultado=dom('resultado').innerHTML;
   assert.match(resultado,opcion===correcta?/¡Lo lograste!/:/Prueba otra vez/);
   assert.equal(resultado.includes('id="siguienteReto"'),opcion===correcta);
   assert.equal(run('active'),8);
   assert.doesNotMatch(resultado,/show\(2\)|anotarExperimento/);
   assert.equal(experimentos.length,antes+1);
   assert.equal(experimentos.at(-1),run('labs[lab]'));
   ctx.play();
   for(let j=0;j<80;j++)timer();
   assert.equal(experimentos.length,antes+1,'Repetir no duplica el registro del diario');
  }
 }
}
assert.equal(experimentos.length,22);
assert.deepEqual(memory['sala.notas.v1'],[notaAnterior]);
assert.deepEqual(memory['sala.borradorNota.v1'],{q:'Borrador de otra versión'});
assert.equal(memory['sala.diario.v1'].length,1);
assert.equal(memory['sala.diario.v1'][0].texto,'Dibujé un avión.');
const destinos=[];
ctx.parent.openGame=j=>destinos.push(j);
for(const [,id,accion] of page().matchAll(/data-taller="(\d+)" onclick="([^"]+)"/g)){
 run(accion);assert.equal(destinos.at(-1),Number(id));
}
assert.deepEqual(destinos,[5,6,2]);
// Las fuentes se citan como texto local, nunca se consultan al cambiar de época.
const periodos=[2000,2005,2010,2015,2020,2025],escapar=run('esc');
assert.deepEqual([...run('periodos')],periodos);
for(const i of inventos){
 assert(Number.isInteger(i.anio)&&i.anio>=2000&&i.anio<=2026,i.nombre);
 for(const k of ['nombre','categoria','descripcion','fuente','url'])assert(i[k]?.trim(),k);
 assert.equal(new URL(i.url).protocol,'https:',i.nombre)
}
ctx.show(6);
for(const anio of periodos){
 const bloque=inventos.filter(i=>i.anio>=anio&&i.anio<anio+5).sort((a,b)=>a.anio-b.anio);
 assert(bloque.length>=4,'Faltan inventos en '+anio);
 const accion=page().split('data-periodo="'+anio+'"')[1].match(/onclick="([^"]+)"/)[1];
 run(accion);
 assert(page().includes('data-periodo="'+anio+'" aria-pressed="true"'));
 assert.deepEqual([...page().matchAll(/data-anio="(\d+)"/g)].map(m=>Number(m[1])),bloque.map(i=>i.anio));
 assert.doesNotMatch(page(),/\b(?:href|src)=|Investigar en|show\(2\)/);
 for(const i of bloque)for(const k of ['nombre','categoria','descripcion','fuente','url'])assert(page().includes(escapar(i[k])),i.nombre+' · '+k)
}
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
allow=false;escribirDiario('Volveré mañana.');
assert.match(dom('estadoDiario').textContent,/temporal/i);
assert(dom('state').textContent.includes('Temporal'));
console.log('Sala OK · 4 secciones, diario por fecha, 8 retos de 3 máquinas con 22 ensayos, álbum personal, glosario,',inventos.length,'inventos en 6 períodos, guardado, edición, borrado y modo temporal.');
