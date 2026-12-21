'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const g=require('../../locales/es-419/pocket-sky/script.json'),dom={};
const c=vm.createContext({esc:x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;'),el:id=>dom[id]??={}});
vm.runInContext(fs.readFileSync(require.resolve('./guide.js'),'utf8'),c);
const scenes=new Set(),actions=new Set();
let total=0;
for(const j of Object.values(g.juegos))for(const e of j.misiones.flatMap(m=>m.retos)){
 const original=JSON.stringify(e);
 c.current=e;
 for(let n=0;n<3;n++){
  const view=c.exampleSky(e,n);
  assert.ok(view.titulo&&view.boton&&view.accion,e.id);
  assert.doesNotMatch(JSON.stringify(view),/undefined|NaN|Infinity/);
  assert.match(view.dibujo,/^<svg .*<\/svg>$/);
  assert.doesNotMatch(view.dibujo,/<script|<foreignObject|https?:/);
  c.showMini(n);
  assert.equal(dom.miniDibujo.innerHTML,view.dibujo);
  assert.equal(dom.miniAtras.disabled,n===0);
  assert.equal(dom.gesto.textContent,view.accion);
  scenes.add(j.id+':'+view.dibujo);actions.add(j.id+':'+view.accion);
  total++;
 }
 c.toggleMini();assert.ok(dom.miniCielo.hidden);
 c.toggleMini();assert.ok(!dom.miniCielo.hidden);
 assert.equal(JSON.stringify(e),original,e.id);
}
assert.equal(total,3000);assert.equal(scenes.size,150);assert.equal(actions.size,200);
console.log('Guía de Cielo · 150 dibujos, 200 consignas por etapa, 3000 vistas comprobadas sin modificar retos.');
// Each itinerary card has an illustration before the player enters the challenge.
vm.runInContext(fs.readFileSync(require.resolve('./thumbnails.js'),'utf8'),c);
const postcards=new Set(),benches=new Set();
function checkPostcard(e,type){
 const original=JSON.stringify(e);
 const {solucion:solution,...visible}=e;
 const svg=c.thumbnailSky(visible,type);
 assert.ok(svg.includes('data-arte="'+e.id.slice(0,3)+'"'));
 assert.match(svg,/^<svg .*class="figuraCielo">.+<\/svg>$/);
 assert.doesNotMatch(svg,/undefined|\bnull\b|NaN|Infinity|<script|<foreignObject|https?:|\[object /);
 assert.equal(JSON.stringify(e),original,e.id);
 postcards.add(svg);
 if(type==='juego')benches.add(svg.split('class="figuraCielo">')[1].split('</g><g transform="translate(145 39)')[0]);
}
for(const b of Object.values(g.juegos)){
 checkPostcard(b.misiones[0].retos[0],'juego');
 for(const m of b.misiones){
  checkPostcard(m.retos[2],'mision');
  for(const e of m.retos)checkPostcard(e,'reto')
 }
}
assert.equal(postcards.size,1250);
assert.equal(benches.size,50);
console.log('Tarjetas · 50 juegos, 200 misiones y 1.000 retos con ilustraciones SVG locales, sin consultar las respuestas.');
