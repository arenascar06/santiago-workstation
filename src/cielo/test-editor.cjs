/* Montaje en memoria. Los controles reales se prueban también en pruebas/edge-cielo.cjs. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const leer=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const js=['progreso','inicio','matematica','fisica','quimica','programacion','observatorio','plaza','editor'].map(f=>leer(f+'.js')).join('\n');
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
ctx.editar({orden:['×2']});ctx.ensayar();ctx.pausa();ctx.pista();ctx.demo();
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
ctx.parent.entradaCielo='continuar';ctx.arrancar();assert.equal(el('estado').textContent,'50 puntos');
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
let total=0;
for(const b of run('juegos')){
 run('jugador=perfil()');
 for(const e of b.misiones.flatMap(m=>m.retos)){
  ctx.jugar(e.id);assert(!run('ensayo.cerrado'),e.id);
  ctx.editar(structuredClone(e.solucion));assert(run('ensayo.cerrado'),e.id);
  assert.match(el('fiesta').innerHTML,/confeti/,e.id);total++
 }
 assert.equal(el('estado').textContent,'300 puntos')
}
assert.deepEqual(errores,[]);assert.equal(total,1000);
console.log('Cielo · 1.000 aciertos automáticos en 5 salas, controles iniciales, borrador, ejemplo, repetición y relatos OK');
