'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const libro=require('./catalogo.json');
const partida={obra:{},decisiones:{},creaciones:{}},nodos={};
let guardados=0,reproducciones=0,siguiente=null,saludos=[];
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
const ctx=vm.createContext({
  libro,partida,esc:String,paisaje:()=>'<svg/>',pagina:s=>{nodos.pagina=s},guardarHistoria:()=>guardados++,
  document:{getElementById:id=>nodos[id]??={classList:{toggle(){}},querySelectorAll:()=>[],children:[]}},
  parent:{callar(){},pistaHoward:k=>{saludos.push(k)}},
  setTimeout:f=>siguiente=f,clearTimeout:()=>{siguiente=null},
  window:{AudioContext:class {
    constructor(){this.currentTime=0}
    createGain(){return {gain:param,connect(){},disconnect(){}}}
    createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){reproducciones++},stop(){}}}
  }}
});
for(const f of ['tren.js','radio.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,f),'utf8'),ctx);
const juegos=libro.juegos.filter(j=>/^[RL]/.test(j.id));
assert.equal(juegos.length,20);
let n=0;
for(const j of juegos){
  for(const e of j.escenarios){
    const toma=ctx.radioToma(j,e.id,{[e.id]:e.solucion});
    assert.equal(toma.id,e.id);
    if(j.id[0]==='R'){
      const p=ctx.radioPatron(e,toma.a);
      assert.ok(p.partes>0&&p.notas.length&&p.notas.every(z=>z.z!==undefined&&z.pulsos>0),e.id);
    }else assert.ok(ctx.radioTexto(e,toma.a).every(x=>typeof x==='string'&&x.length),e.id);
    n++;
  }
}
assert.equal(n,400);
ctx.tallerRadio();
const muestra=partida.obra.radio;
assert.equal(muestra.marcas.length,12);
assert.equal(muestra.tempo,72);
assert.equal(muestra.marcas[1].musica,'');
assert.equal(reproducciones,0);
ctx.tallerRadio();
assert.equal(partida.obra.radio.version,muestra.version);
for(const j of juegos){
  const e=j.escenarios[0];
  partida.creaciones[e.id]=e.solucion;
}
for(const c of libro.capitulos.tren)partida.decisiones[c.id]=c.id+'-B';
const historial=JSON.stringify(partida.creaciones);
ctx.tallerRadio();
const mezcla=partida.obra.radio;
assert.equal(mezcla.tempo,108);
assert.equal(mezcla.marcas[1].musica,'R01-01');
assert.equal(mezcla.marcas[1].texto[0],'La carta vuela.');
assert.equal(mezcla.marcas[11].eleccion,'TR12-B');
for(let i=0;i<12;i++){
  for(const m of [muestra,mezcla]){
    const cola=ctx.radioSecuencia(m,i);
    assert.ok(cola.length<256&&cola.every(t=>t.ms>0&&t.vol>=0));
    const voz=cola.map(t=>t.linea).join(' ');
    for(const s of m.marcas[i].texto||[])assert.ok(voz.includes(s),s);
  }
}
for(const [nombre,k] of [['Carlos','carlos'],['Germán','german'],['Vanessa','vanessa']]){
  ctx.radioSaludo(k,nombre);
  assert.equal(nodos.radioLinea.textContent,libro.capitulos.tren[0].planos.find(p=>p[0]===nombre)[1]);
}
assert.deepEqual(saludos,['carlos','german','vanessa']);
ctx.radioElegir(1);
ctx.radioCambiar(0,'mi');
assert.equal(partida.obra.radio.marcas[1].patron.notas[0].z,'mi');
ctx.radioEmitir('toma');
const tardia=siguiente;
ctx.pararRadio();
const prev=reproducciones;
tardia();
assert.equal(reproducciones,prev);
ctx.radioMover(1);
assert.ok(!siguiente);
ctx.radioElegir(0);
ctx.radioEmitir('todo');
let pasos=0;
while(siguiente){
  const fn=siguiente;siguiente=null;fn();
  assert.ok(++pasos<512);
}
assert.equal(nodos.radioEstado.textContent,'Fin de la función');
assert.match(nodos.radioMesa.innerHTML,/El árbol del patio/);
assert.ok(reproducciones>20&&guardados>=3);
assert.equal(JSON.stringify(partida.creaciones),historial);
partida.decisiones.TR12='TR12-A';
ctx.tallerRadio();
ctx.radioElegir(11);
assert.match(nodos.radioMesa.innerHTML,/enredadera de la azotea/);
assert.equal(partida.obra.radio.marcas[1].musica,'libre');
assert.equal(partida.obra.radio.marcas[1].motivo[0],'mi');
assert.deepEqual(Object.keys(partida).sort(),['creaciones','decisiones','obra']);
console.log('Radio · 400 tomas, 12 marcas y sus dos variantes, memoria de mezcla, pasos, pausa y dos destinos. Web Audio simulado.');
