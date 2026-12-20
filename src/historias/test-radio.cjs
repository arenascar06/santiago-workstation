'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const libro=require('./catalogo.json');
const partida={obra:{},decisiones:{},creaciones:{}},nodos={};
let guardados=0,reproducciones=0,siguiente=null,saludos=[];
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
const ctx=vm.createContext({
  libro,partida,esc:String,escenaCapitulo:(h,i)=>'<svg data-escena="'+i+'"/>',paisaje:()=>'<svg/>',pagina:s=>{nodos.pagina=s},guardarHistoria:()=>guardados++,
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
assert.match(ctx.radioSecuencia(muestra,0).find(t=>t.voz).linea,/Tú eliges los sonidos y lo que pasa en el viaje/);
for(const i of [9,10,11]){
  ctx.radioElegir(i);
  const cola=ctx.radioSecuencia(muestra,i);
  assert.ok(cola.length&&cola.every(t=>!t.voz||t.propia));
  assert.doesNotMatch(nodos.radioMesa.innerHTML,/semilla|maceta|enredadera|sombra|Busco un poco de tierra/i);
}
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

// Todos los diálogos y sus dos ramas. Una voz larga no se corta al terminar la música.
const grabadas=[],claves=new Set(),clave=(nombre,texto)=>nombre+'|'+texto;
let finVoz=null,leerPropia=0;
ctx.parent.narrarDialogo=(nombre,texto,fin)=>{
  assert.equal(finVoz,null,'Dos voces a la vez');
  assert.ok(texto&&typeof fin==='function');
  grabadas.push(clave(nombre,texto));finVoz=fin;return true;
};
ctx.parent.callar=()=>{finVoz=null};
function pulso(){
  const fn=siguiente;siguiente=null;fn();
  if(nodos.radioEstado.textContent==='Tu turno de leer'){
    assert.match(nodos.radioVoz.textContent,/Santiago/);
    leerPropia++;
  }
}
function acabarVoz(motivo){
  const fin=finVoz;finVoz=null;fin(motivo);
}
function emitir(rama,breve=false){
  for(const c of libro.capitulos.tren)partida.decisiones[c.id]=c.id+'-'+rama;
  ctx.tallerRadio();ctx.radioElegir(0);ctx.radioEmitir();
  const inicio=grabadas.length;
  let pasos=0;
  while(siguiente||finVoz){
    if(finVoz&&(breve||!siguiente))acabarVoz();
    else pulso();
    assert.ok(++pasos<512);
  }
  assert.equal(nodos.radioEstado.textContent,'Fin de la función');
  const emitidas=grabadas.slice(inicio);
  const esperadas=libro.capitulos.tren.map(c=>libro.elecciones[c.id].opciones.find(o=>o.id.endsWith('-'+rama)));
  const fijas=[clave('Vanessa',libro.capitulos.tren[11].planos.find(p=>p[0]==='Vanessa')[1])];
  for(const [i,op] of esperadas.entries()){
    if(i===1)fijas.push(rama==='A'?clave('Germán','Suban al tren.'):clave('Vanessa','Ya viene el tren.'));
    if(i===6)fijas.push(clave('Vanessa',rama==='A'?'No, esperen.':'No esperen.'));
    if(op.id==='TR11-A'){
      fijas.push(clave('Vanessa','Ahí. Escuché cómo se abría el'),clave('Vanessa','papel.'));
    }else fijas.push(clave(op.voz,op.replica));
  }
  assert.deepEqual(emitidas,fijas,'El orden de las voces debe respetar el montaje '+rama);
  for(const k of emitidas)claves.add(k);
}
emitir('A');emitir('B');emitir('B',true);
assert.equal(claves.size,30);assert.ok(leerPropia>0);
ctx.radioElegir(10);ctx.radioEmitir('marca');
while(!finVoz)pulso();
assert.ok(siguiente,'La música debe seguir bajo la réplica de Carlos');
const cortada=finVoz;pulso();
ctx.pararRadio();assert.equal(siguiente,null);assert.equal(finVoz,null);
cortada();assert.equal(siguiente,null,'Una voz anterior no debe reanudar el montaje');
ctx.radioEmitir();
assert.ok(finVoz,'Continuar debe recuperar la frase pausada');
acabarVoz('silencio');
while(siguiente&&!finVoz)pulso();
assert.ok(finVoz);acabarVoz();
assert.equal(nodos.radioEstado.textContent,'Fin de la función');
ctx.radioElegir(0);ctx.radioEmitir('marca');while(siguiente)pulso();
assert.ok(finVoz);acabarVoz('silencio');assert.ok(finVoz);acabarVoz();
assert.equal(nodos.radioEstado.textContent,'Fin de la toma');
// Aunque coincida con una línea grabada, la frase del jugador no pertenece al reparto.
const propia=partida.obra.radio.marcas[9],anterior=propia.texto;
propia.texto=['No esperen.'];
const desde=grabadas.length;
ctx.radioElegir(9);ctx.radioEmitir('marca');
while(siguiente||finVoz){if(finVoz)acabarVoz();else pulso()}
assert.equal(grabadas.length,desde+1);
assert.notEqual(grabadas.at(-1),clave('Vanessa','No esperen.'));
propia.texto=anterior;
ctx.parent.narrarDialogo=()=>false;
ctx.radioElegir(0);ctx.radioEmitir('marca');
while(siguiente)pulso();
assert.equal(nodos.radioEstado.textContent,'Fin de la toma','El texto debe avanzar si no hay clip');
assert.equal(JSON.stringify(partida.creaciones),historial);
console.log('Radioteatro · 24 intervenciones, 6 fragmentos, lectura del jugador, música simultánea, pausa y voz silenciada.');

// La despedida empieza después de la última réplica, solo en la función elegida.
for(const salida of ['A','B'])for(const llegada of ['A','B']){
  partida.decisiones.TR01='TR01-'+salida;
  partida.decisiones.TR12='TR12-'+llegada;
  ctx.tallerRadio();
  assert.match(nodos.radioMesa.innerHTML,/id="radioDesenlace"/);
  ctx.radioElegir(11);
  ctx.radioEmitir('marca');
  while(siguiente)pulso();
  assert.doesNotMatch(nodos.radioMesa.innerHTML,/radioLibroAbierto/);
  ctx.parent.narrarDialogo=(nombre,texto,fin)=>{finVoz=fin;return true};
  ctx.radioEmitir();
  while(siguiente)pulso();
  assert.ok(finVoz);
  assert.doesNotMatch(nodos.radioMesa.innerHTML,/radioLibroAbierto/);
  acabarVoz();
  const fin=nodos.radioMesa.innerHTML;
  assert.match(fin,/radioLibroAbierto/);
  assert.match(fin,/Vanessa y Santiago/);
  assert.ok(fin.includes("escucharDecision('TR12','TR12-"+llegada+"')"));
  assert.match(fin,/página estaba en blanco/);
  assert.match(fin,/Sin ella, nadie habría oído el «ras, ras» de la semilla/);
  assert.match(fin,salida==='A'?/tus dos golpes/:/el sonido de la hoja de papel/);
  assert.match(fin,llegada==='A'?/En la azotea/:/En el patio de la escuela/);
  ctx.radioEmitir('paso',0);
  assert.doesNotMatch(nodos.radioMesa.innerHTML,/radioLibroAbierto/);
  ctx.parent.narrarDialogo=()=>false;
}
delete partida.decisiones.TR03;
ctx.tallerRadio();
assert.doesNotMatch(nodos.radioMesa.innerHTML,/radioDesenlace/);
ctx.radioElegir(11);ctx.radioEmitir();
while(siguiente)pulso();
assert.doesNotMatch(nodos.radioMesa.innerHTML,/radioLibroAbierto|radioArbol|radioEnredadera|semilla|sombra|maceta/);
console.log('Última página · 4 combinaciones de salida y destino. Sin desenlace en ensayos o tomas sueltas.');
