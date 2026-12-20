/* node historias/test-tarjetas.cjs. Simula las cuatro entradas al mapa sin navegador. */
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const libro=require('./catalogo.json');
const fuente=['avance','escenas','libro','retos','tren','tinta','radio'].map(n=>fs.readFileSync(require.resolve('./'+n+'.js'),'utf8')).join('\n;\n');
const dibujos=new Set();
let juegos=0,series=0,retos=0,tandas=0;
for(const historia of libro.misiones){
 const elementos={},eventos=[],partida={presentacionVista:true};
 const elem=k=>elementos[k]??={scrollIntoView(){}};
 const document={getElementById:elem,addEventListener(){},body:{}};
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
