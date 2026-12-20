'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const g=require('./Guion.json'),dom={};
const c=vm.createContext({esc:x=>String(x).replaceAll('&','&amp;').replaceAll('"','&quot;'),el:id=>dom[id]??={}});
vm.runInContext(fs.readFileSync(require.resolve('./guia.js'),'utf8'),c);
const escenas=new Set(),acciones=new Set();
let total=0;
for(const j of Object.values(g.juegos))for(const e of j.misiones.flatMap(m=>m.retos)){
 const original=JSON.stringify(e);
 c.actual=e;
 for(let n=0;n<3;n++){
  const vista=c.ejemploCielo(e,n);
  assert.ok(vista.titulo&&vista.boton&&vista.accion,e.id);
  assert.doesNotMatch(JSON.stringify(vista),/undefined|NaN|Infinity/);
  assert.match(vista.dibujo,/^<svg .*<\/svg>$/);
  assert.doesNotMatch(vista.dibujo,/<script|<foreignObject|https?:/);
  c.mostrarMini(n);
  assert.equal(dom.miniDibujo.innerHTML,vista.dibujo);
  assert.equal(dom.miniAtras.disabled,n===0);
  assert.equal(dom.gesto.textContent,vista.accion);
  escenas.add(j.id+':'+vista.dibujo);acciones.add(j.id+':'+vista.accion);
  total++;
 }
 c.alternarMini();assert.ok(dom.miniCielo.hidden);
 c.alternarMini();assert.ok(!dom.miniCielo.hidden);
 assert.equal(JSON.stringify(e),original,e.id);
}
assert.equal(total,3000);assert.equal(escenas.size,150);assert.equal(acciones.size,200);
console.log('Guía de Cielo · 150 dibujos, 200 consignas por etapa, 3000 vistas comprobadas sin modificar retos.');
