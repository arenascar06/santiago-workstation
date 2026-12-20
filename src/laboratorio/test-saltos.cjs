(function(){
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,f));
function escenario(i){
 const ruta=[[0,1366,662]];
 const inicio=170+i%3*20;
 for(let k=0;k<5;k++){
  const h= k===4?310+(i%2)*80:550-[0,101,198,300][k]+(k===1&&i%2?22:0);
  const izq=inicio+202*k;
  ruta.push([izq,izq+154-(i%4)*9,h])
 }
 if(i%2)for(let j=1;j<ruta.length;j++){
  let [a,b,y]=ruta[j];ruta[j]=[1366-b,1366-a,y]
 }
 return ruta
}
const m=new WebAssembly.Instance(new WebAssembly.Module(leer('movimiento.wasm'))).exports;
for(let caso=0;caso<12;caso++){
 const p=escenario(caso),dir=caso%2?-1:1;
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