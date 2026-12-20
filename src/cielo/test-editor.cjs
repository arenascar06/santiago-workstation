/* Montaje en memoria. Los controles reales se prueban también en pruebas/edge-cielo.cjs. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const js=['progreso','inicio','matematica','fisica','quimica','programacion','observatorio','plaza','guia','miniaturas','editor'].map(f=>leer(f+'.js')).join('\n');
const html=leer('index.html').replace('@@CSS@@',()=>leer('estilo.css')).replace('@@GUION@@',()=>leer('Guion.json')).replace('@@LOGROS@@',()=>leer('logros.json')).replace('@@JS@@',()=>js);
assert(!html.includes('@@'));
const nodos={},memoria={},audio=[],errores=[];
function el(id){
 return nodos[id]??={querySelector:()=>({}),querySelectorAll:()=>[],scrollIntoView(){},scrollTop:0,innerHTML:'',textContent:''}
}
const ctx=vm.createContext({
 structuredClone,document:{getElementById:el},window:{addEventListener(){},scrollTo(){}},
 setTimeout(fn){ctx.pendiente=fn;return 1},clearTimeout(){delete ctx.pendiente},
 console:{error(e){errores.push(e)}},
 parent:{
  entradaCielo:'continuar',
  readSession:(k,d)=>memoria[k]??d,saveSession(k,v){memoria[k]=v;return true},
  pistaHoward(k){audio.push(k)},callar(){audio.push('silencio')},
  retratoInvitado:n=>'<svg aria-label="'+n+'"></svg>',home(){audio.push('salir')}
 }
});
const run=s=>vm.runInContext(s,ctx);
run(html.split('<script>')[1].split('</script>')[0]);
assert.match(el('escena').innerHTML,/data-personaje="Amanda"/);
assert.equal(audio.at(-1),'amanda-sobre');
ctx.carta(1);assert.deepEqual(audio.slice(-2),['silencio','amanda-carta']);
ctx.plaza();assert.equal(audio.at(-1),'silencio');
ctx.carta(1);ctx.jugar('M01-01');assert.equal(audio.at(-1),'silencio');
assert.doesNotMatch(el('escena').innerHTML,/id="probar"/);
ctx.editar({orden:['×2']});ctx.ensayar();ctx.pasoManual();
assert.equal(el('previa').disabled,false);
assert.equal(el('pausa').textContent,'Continuar');
ctx.pausa();assert.equal(el('previa').disabled,true);
ctx.pasoManual(0);assert.equal(el('paso').value,0);
assert.equal(el('previa').disabled,false);
ctx.ensayar();ctx.pausa();ctx.pista();ctx.demo();
const pasoDemo=ctx.pendiente;
ctx.editar({orden:['+2']});assert.equal(el('estado').textContent,'0 puntos');
ctx.demo();pasoDemo();
assert.equal(run('ensayo.a.orden[0]'),'×2');
ctx.banco('M01');ctx.jugar('M01-01');
assert.equal(run('ensayo.a.orden[0]'),'×2');assert.equal(el('estado').textContent,'0 puntos');
ctx.editar({orden:[]});ctx.deshacer();assert.equal(run('ensayo.a.orden[0]'),'×2');
ctx.editar({orden:['+2']});
assert.equal(el('estado').textContent,'10 puntos');assert.match(el('fiesta').innerHTML,/confeti/);
assert.equal(el('montaje').inert,true);assert.equal(run('jugador.comparados.length'),1);
ctx.editar({orden:['−2']});ctx.deshacer();ctx.ensayar();
assert.equal(run('ensayo.a.orden[0]'),'+2');assert.equal(run('jugador.repetidos.length'),0);
ctx.jugar('M01-01');assert.equal(el('fiesta').innerHTML,'');
ctx.jugar('M01-01',true);ctx.editar({orden:['+2']});
assert.equal(run('jugador.repetidos.length'),1);assert.equal(el('estado').textContent,'10 puntos');
assert.equal(el('fiesta').innerHTML,'');
ctx.jugar('F01-01');
assert.match(el('montaje').innerHTML,/oninput="ajustar/);
const velocidad=n=>({type:'number',valueAsNumber:n,value:String(n),min:'1',max:'6'});
ctx.ajustar(velocidad(0),['v1'],true);ctx.ajustar(velocidad(0),['v1']);
assert.equal(el('estado').textContent,'10 puntos');
ctx.ajustar(velocidad(1),['v1'],true);
assert.equal(el('estado').textContent,'20 puntos');
ctx.jugar('Q01-01');ctx.editar({flechas:['fundir']});
assert.equal(el('estado').textContent,'30 puntos');
ctx.jugar('P01-01');ctx.editar({cinta:'→'});assert.equal(el('estado').textContent,'30 puntos');
ctx.editar({cinta:'→→'});assert.equal(el('estado').textContent,'40 puntos');
ctx.jugar('I01-01');
for(const k of 'ABCD')ctx.ajustar({type:'select-one',value:JSON.stringify(k<'C'?'entra':'fuera')},['etiquetas',k]);
assert.equal(el('estado').textContent,'50 puntos');
memoria['efectos.v1']=false;
ctx.parent.entradaCielo='continuar';ctx.arrancar();assert.equal(el('estado').textContent,'50 puntos');
assert.equal(el('sonido').disabled,true);memoria['efectos.v1']=true;
assert.equal(run('actual.id'),'I01-01');assert.equal(ctx.parent.entradaCielo,undefined);
ctx.parent.entradaCielo='logros';ctx.arrancar();assert.match(el('escena').innerHTML,/Mi avance/);
ctx.arrancar();assert.match(el('escena').innerHTML,/data-portal=/);
for(const s of 'MFQPI')for(let i=2;i<=5;i++){
 ctx.jugar(s+'01-0'+i);ctx.editar(run('actual.solucion'))
}
assert.equal(el('estado').textContent,'375 puntos');
ctx.mesa();ctx.proyectar();for(let i=0;i<12;i++)ctx.avanzarLuz();
assert.equal(audio.filter(k=>k==='carmen-final').length,1);
assert.match(el('historia').innerHTML,/data-personaje="Carmen"/);
ctx.tablero();assert.equal(audio.at(-1),'silencio');
ctx.carta();ctx.salirCielo();assert.deepEqual(audio.slice(-2),['silencio','salir']);
// Los turnos de voz se simulan sin crear audio ni depender de temporizadores.
let activa=null;
ctx.parent.callar=()=>{activa=null};
ctx.parent.narrarDialogo=(nombre,texto,fin)=>{
 assert.equal(activa,null,'Dos diálogos a la vez');
 activa={nombre,texto,fin};return true
};
const oir=(nombre,texto)=>{
 assert.equal(activa?.nombre,nombre);
 if(texto)assert.equal(activa.texto,texto);
 const toma=activa;activa=null;toma.fin()
};
const guion=JSON.parse(leer('Guion.json')),tomas=guion.cartas_y_desenlace.map(x=>x.tomas);
ctx.carta();oir('Amanda',guion.apertura[0].tomas[1].texto);
ctx.carta(1);
const interrumpida=activa;
ctx.plaza();interrumpida.fin();assert.equal(activa,null);
for(const [s,v] of Object.entries(guion.salas)){
 ctx.plaza(s);assert.equal(activa,null);ctx.escucharPortal();oir('Howard',v.entrada)
}
ctx.carta(1);oir('Amanda',[3,5,6].map(i=>guion.apertura[0].tomas[i].texto).join(' '));
oir('Howard',guion.apertura[1].tomas[2].texto);
ctx.carta(2);assert.match(activa.texto,/bicicleta/);
ctx.repetirDialogo();oir('Amanda');
ctx.cartas();
const detalle={open:true,dataset:{carta:'4'},querySelector:()=>el('recuerdoPrueba')};
ctx.desplegarRecuerdo(detalle);oir('Carmen',tomas[1][5].texto);
detalle.dataset={recuerdo:'M01-R1'};ctx.desplegarRecuerdo(detalle);
assert.equal(activa.texto,guion.juegos.M01.misiones[0].escena_de_cierre.texto);
detalle.open=false;ctx.desplegarRecuerdo(detalle);assert.equal(activa,null);
run('jugador.resueltos=[...niveles.keys()]');
ctx.mesa();ctx.proyectar();oir('Amanda',tomas[3][2].texto);
for(let i=0;i<12;i++)ctx.avanzarLuz();
for(const [nombre,c,i] of [['Amanda',3,6],['Carmen',3,7],['Carmen',3,13],['Howard',4,9],['Amanda',4,12]])oir(nombre,tomas[c][i].texto);
ctx.repetirDialogo();const finalAnterior=activa;ctx.salirCielo();finalAnterior.fin();assert.equal(activa,null);
assert.equal(el('sonido').disabled,false);
const cierres=[],efectos=[];
ctx.parent.efecto=k=>efectos.push(k);
let total=0;
for(const b of run('juegos')){
 run('jugador=perfil()');
 for(const e of b.misiones.flatMap(m=>m.retos)){
  ctx.jugar(e.id);assert(!run('ensayo.cerrado'),e.id);
  ctx.editar(structuredClone(e.solucion));assert(run('ensayo.cerrado'),e.id);
  assert.match(el('fiesta').innerHTML,/confeti/,e.id);total++
  const m=b.misiones.find(m=>m.escenarios.at(-1)===e.id);
  if(m){
   cierres.push(activa.texto);
   oir('Amanda',m.escena_de_cierre.texto);
   if(m===b.misiones[0])oir('Amanda',tomas[0][2].texto)
  }
  assert.equal(activa,null,e.id)
 }
 assert.equal(el('estado').textContent,'300 puntos')
}
assert.deepEqual(errores,[]);assert.equal(total,1000);
assert.deepEqual(efectos,Array(total).fill('logro'));
assert.equal(new Set(cierres).size,200);
console.log('Voces · 200 cierres, cartas, recuerdos, portales a petición, desenlace y cancelación sin solaparse.');
console.log('Cielo · 1.000 aciertos automáticos en 5 salas, controles iniciales, borrador, ejemplo, repetición y relatos OK');
