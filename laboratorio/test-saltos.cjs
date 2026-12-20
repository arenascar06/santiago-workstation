(function(){
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,f));
const src=String(leer('plataformas.js'));
const ctx={};vm.runInNewContext(src.slice(src.indexOf('function escenario'),src.indexOf('function casos')),ctx);
const m=new WebAssembly.Instance(new WebAssembly.Module(leer('movimiento.wasm'))).exports;
for(let caso=0;caso<12;caso++){
 const p=ctx.escenario(caso),dir=caso%2?-1:1;
 m.reiniciar(caso%2?1285:80,662);p.forEach(r=>m.plataforma(...r));
 for(let j=1;j<p.length;j++){
  const meta=(p[j][0]+p[j][1])/2;
  for(let tick=0;tick<140;tick++)m.paso(Math.abs(m.pos_x()-meta)>1.41?dir:0,tick===0?1:0);
  assert.equal(m.suelo(),j,'Caso '+caso+' plataforma '+j);
  assert(Math.abs(meta-m.pos_x())<2);
 }
 m.paso(0,1);for(let i=0;i<300;i++)m.paso(dir,0);
 assert.equal(m.pos_y(),662)
}
console.log('Rust · 60 aterrizajes en 12 recorridos y regreso al piso sin caer fuera del plano')
})()