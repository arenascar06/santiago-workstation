/* node historias/test-tarjetas.cjs. Simula las cuatro entradas al mapa sin navegador. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const libro=require('./catalogo.json');
const fuente=['avance','escenas','libro','retos','tren','tinta','radio','mural'].map(n=>fs.readFileSync(require.resolve('./'+n+'.js'),'utf8')).join('\n;\n');
const dibujos=new Set();
let juegos=0,series=0,retos=0,tandas=0;
for(const historia of libro.misiones){
 const elementos={},eventos=[],partida={presentacionVista:true};
 const elem=k=>elementos[k]??={scrollIntoView(){}};
 const document={getElementById:elem,addEventListener(){},body:{},querySelector:elem,querySelectorAll:()=>[]};
 const parent={
  activaLibro:()=>historia.id,destinoLibro:()=>historia.estaciones[0].id,
  estadoVozLibro:()=>false,readSession:()=>partida,saveSession:()=>true,
  callar(){},efecto:k=>eventos.push(k),narrarDialogo(){},retratoInvitado:()=>''
 };
 const ctx=vm.createContext({parent,document,libro,structuredClone,clearTimeout,window:{scrollTo(){},addEventListener(){}},
  pararMusica(){},explicarViaje(){},matchMedia:()=>({matches:true})});
 vm.runInContext(fuente,ctx);
 parent.avanceHistoria=ctx.avanceHistoria;
 ctx.iniciarHistoria();
 const vista=()=>elem('vista').innerHTML;
 const cuenta=t=>(vista().match(t)||[]).length;
 let recorrido;
 ctx.mostrarRecorrido=r=>recorrido=r;
 function pasos(){
  ctx.recorridoHistoria();
  assert.equal(recorrido.titulo,historia.titulo);
  assert.equal(recorrido.pasos.length,12);
  return recorrido.pasos
 }
 // El mapa es libre. Solo una elección abre el capítulo siguiente.
 for(const [i,c] of libro.capitulos[historia.id].entries()){
  const lista=pasos(),op=libro.elecciones[c.id];
  assert.equal(lista[i].estado,'actual');
  assert(lista.slice(0,i).every(p=>p.estado==='hecho'));
  assert(lista.slice(i+1).every(p=>p.estado==='bloqueado'&&!p.abrir&&!p.tareas));
  lista[i].abrir();assert(vista().includes('<h1>'+c.titulo+'</h1>'));
  for(const [j,id] of op.bancos.entries()){
   assert(!lista[i].tareas[j].hecha);
   lista[i].tareas[j].abrir();
   assert.equal(partida.ultimo,ctx.retoCapitulo(id));
   ctx.poner(ctx.retoActual().solucion);
   assert(pasos()[i].tareas[j].hecha);
   assert.equal(pasos()[i].estado,'actual')
  }
  if(c.id==='CI12'){
   assert(!lista[i].tareas[0].hecha);
   partida.obra.vacia=true;
   assert(pasos()[i].tareas[0].hecha)
  }
  lista[i].abrir();ctx.decidir(i,op.opciones[0].id);
  assert.equal(pasos()[i].estado,'hecho');
  assert(pasos()[i].detalle.includes(op.opciones[0].boton));
 }
 const listo=pasos(),antes=JSON.stringify(partida.decisiones);
 assert.equal(listo[11].accion,'Ver mi obra');
 listo[11].tareas[0].abrir();assert(vista().includes('Capítulo 12'));
 listo[1].tareas[0].abrir();assert(partida.ganados.includes(partida.ultimo));
 listo[0].abrir();assert(vista().includes('Capítulo 1 de 12'));
 assert.equal(JSON.stringify(partida.decisiones),antes);
 assert(pasos().every(p=>p.estado==='hecho'));
 // Partida anterior con otro reto del mismo juego resuelto desde el mapa.
 const primerJuego=historia.estaciones[0].id+'01',alterno=primerJuego+'-12';
 const primerCapitulo=libro.capitulos[historia.id][0].id;
 partida.decisiones={[primerCapitulo]:partida.decisiones[primerCapitulo]};
 partida.creaciones={};partida.ganados=[alterno];
 pasos()[1].tareas[0].abrir();
 assert.equal(partida.ultimo,alterno);
 // Al mirar un trabajo anterior, la próxima entrada sigue siendo el reto a medias.
 const pendiente=historia.estaciones[1].id+'01-02';
 ctx.jugarReto(pendiente);ctx.poner({});
 pasos()[0].abrir();assert.equal(partida.vista,'reto');
 pasos()[1].tareas[0].abrir();
 assert.equal(ctx.retoActual().id,alterno);
 ctx.retomarHistoria('continuar');
 assert.equal(ctx.retoActual().id,pendiente);
 assert.equal(pasos()[2].estado,'bloqueado');
 partida.decisiones={};partida.creaciones={};partida.borradores={};partida.ganados=[];
 const icono=(e,tipo,a)=>{
  const svg=ctx.miniaturaLibro(e,tipo,a);
  assert.match(svg,/^<svg .*class="selloLibro"/,e.id);
  assert.match(svg,/class="gesto /,e.id);
  assert.doesNotMatch(svg,/NaN|Infinity|undefined|<script|<image|onload=/,e.id);
  return svg;
 };
 for(const est of historia.estaciones){
  ctx.mapaLibro(est.id);
  assert.equal(cuenta(/data-juego=/g),10);
  assert.equal(cuenta(/class="selloLibro"/g),10);
  for(const g of libro.juegos.filter(g=>g.id[0]===est.id)){
   assert(vista().includes('data-juego="'+g.id+'" data-sonido="enlace"'));
   ctx.listaRetos(g.id);
   assert.equal(cuenta(/data-serie=/g),4);
   assert.equal(cuenta(/data-reto=/g),20);
   assert.equal(cuenta(/class="selloLibro"/g),24);
   assert.equal(cuenta(/data-sonido="pista"/g),4);
   assert(vista().includes("mapaLibro('"+est.id+"')"));
   juegos++;series+=4;
   for(const e of g.escenarios){
    dibujos.add(icono(e,'reto',{}));
    icono(e,'mesa',e.solucion);
    ctx.jugarReto(e.id);
    assert(elem('arteReto').innerHTML.includes('selloLibro'));
    assert(!ctx.evaluarLibro({}).ok,e.id);
    ctx.pedirPista();assert.equal(elem('pistaTexto').textContent,e.pista1);
    ctx.pedirPista();assert.equal(elem('pistaTexto').textContent,e.pista2);
    ctx.orientarReto();assert(elem('veredicto').textContent);
    ctx.alternarEjemplo();assert(elem('mesaHistoria').inert);
    assert(ctx.evaluarLibro(e.solucion).ok,e.id);
    assert(!partida.ganados.includes(e.id),'Un ejemplo no debe dar premios');
    ctx.alternarEjemplo();assert(!elem('mesaHistoria').inert);
    for(let vuelta=0;vuelta<2;vuelta++){
     if(vuelta)ctx.jugarReto(e.id);
     eventos.length=0;ctx.poner(e.solucion);
     assert.deepEqual(eventos,['logro'],e.id);
     assert(partida.ganados.includes(e.id));
     assert(elem('veredicto').innerHTML.includes('ganaste'));
     tandas++;
    }
    retos++;
   }
   ctx.mapaLibro(est.id);
  }
 }
 const saldo=parent.avanceHistoria(historia.id,partida);
 assert.equal(saldo.retos,400);assert.equal(saldo.series.length,80);
 assert.equal(saldo.puntos,6000);
}
assert.equal(dibujos.size,800);
console.log({juegos,series,retos,tandas,dibujos:dibujos.size});
