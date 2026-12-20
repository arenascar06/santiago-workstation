'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const juegos=require('./catalogo.json').juegos.filter(x=>/^[RL]\d\d$/.test(x.id));
const casos=juegos.flatMap(j=>j.escenarios);
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const ctx=vm.createContext({esc,setTimeout,clearTimeout});
vm.runInContext(fs.readFileSync(path.join(__dirname,'tren.js'),'utf8'),ctx);
const {tableroTren,trOir,pararTren}=ctx;
assert.equal(juegos.length,20);
assert.equal(new Set(casos.map(e=>e.id)).size,400);
// Sigue los controles que realmente genera el tablero. La distancia solo sirve al robot de prueba.
function opciones(html){
  return [...html.matchAll(/<button [^>]*?onclick='trEditar\(([^']*)\)'|<option value='([^']+)'/g)]
    .filter(m=>!m[0].includes(' disabled ')).map(m=>JSON.parse((m[1]||m[2]).replaceAll('&#39;',"'").replaceAll('&lt;','<').replaceAll('&amp;','&')));
}
function distancia(a,b,clave=''){
  if(a===b)return 0;
  if(Array.isArray(b)){
    if(clave==='pagina')return distancia(Object.fromEntries(a||[]),Object.fromEntries(b));
    if(['marcas','pulsos'].includes(clave))return [...(a||[])].filter(x=>!b.includes(x)).length+b.filter(x=>!a?.includes(x)).length;
    return Math.max(0,(a||[]).length-b.length)+b.reduce((tot,x,k)=>tot+distancia(a?.[k],x),0);
  }
  if(b&&typeof b==='object')return Object.entries(b).reduce((tot,[k,v])=>tot+distancia(a?.[k],v,k),0);
  if(typeof b!=='string')return 1;
  if(['forma','fila','pañuelo','gorra'].includes(clave))return [...b].filter((z,k)=>z!==a?.[k]).length;
  return a&&b.startsWith(a)?0.5:1;
}
function jugar(e){
  let a={},vistos=new Set();
  for(let k=0;k<36;k++){
    const {html,ok}=tableroTren(e,a);
    if(ok)return k;
    vistos.add(JSON.stringify(a));
    const op=opciones(html).filter(x=>!vistos.has(JSON.stringify(x)));
    let coste=Infinity,proximo;
    for(const o of op){
      const c=distancia(o,e.solucion);
      if(c<coste){proximo=o;coste=c}
    }
    if(!proximo)break;
    a=proximo;
  }
  throw Error(e.id+' sin recorrido desde los controles, último paso '+JSON.stringify(a));
}
let acciones=0;
for(const e of casos){
  const original=JSON.stringify(e);
  const muestra=tableroTren(e,e.solucion),inicio=tableroTren(e,{});
  assert.equal(muestra.ok,true,e.id+' '+muestra.mensaje);
  assert.equal(inicio.ok,false,e.id+' vacío');
  assert.match(inicio.html,/class="trenTab"/);
  assert.doesNotMatch(inicio.html,/\bundefined\b|\bNaN\b|\[object Object\]/);
  assert.ok(inicio.mensaje.length,e.id+' requiere una pista');
  const incompleto={...e.solucion},k=Object.keys(incompleto)[0];
  delete incompleto[k];
  assert.equal(tableroTren(e,incompleto).ok,false,e.id+' incompleto');
  const mal=structuredClone(e.solucion);
  if(Array.isArray(mal[k]))mal[k].pop();
  else if(typeof mal[k]==='object')delete mal[k][Object.keys(mal[k])[0]];
  else mal[k]=typeof mal[k]==='string'?'?':-1;
  assert.equal(tableroTren(e,mal).ok,false,e.id+' inválido');
  acciones+=jugar(e);
  assert.equal(JSON.stringify(e),original,e.id+' mutado');
}
function probar(id,estado,ok=true){
  const e=casos.find(z=>z.id===id);
  if(ok)assert.notDeepEqual(estado,e.solucion,id+' alternativa igual al ejemplo');
  assert.equal(tableroTren(e,estado).ok,ok,id);
}
probar('R01-20',{fila:'XoXoXoXooo'});
probar('R01-20',{fila:'XXoXooXooo'},false);
probar('R02-11',{fuentes:['caja','boleto']});
probar('R03-16',{niveles:[1,2,3,3,2]},false);
probar('R04-16',{piezas:['aire','tan','tic']});
probar('R06-05',{desde:1,hasta:3});
probar('R07-16',{pañuelo:'oXXoX',gorra:'XoXXo'});
probar('R08-20',{motores:[[3,10],[5,6]]});
probar('R08-20',{motores:[[3,10],[3,10]]},false);
probar('R09-16',{forma:'ACABA'});
probar('R10-16',{toma:['o','o','re','si','do','toc','tin']});
probar('L01-16',{grupos:['Germán','sella','un boleto','al amanecer']});
probar('L02-06',{golpes:[2],impresion:['vagon']},false);
probar('L03-01',{molde:'AABB',versos:['Duerme el buzón','Salta un botón','Baila la cola de una rana','Se despereza la mañana']});
probar('L06-16',{tonos:['aviso','pregunta'],lineas:['El tren canta.','¿El tren canta?']});
for(const juego of ['L04','L05','L07','L08','L09','L10']){
  const e=casos.find(z=>z.id===juego+'-16');
  const [clave]=Object.keys(e.solucion);
  const [b,c]=e.solucion[clave];
  probar(e.id,{[clave]:[c,b]});
  probar(e.id,{[clave]:[b,b]},false);
}
// Reproducción con un doble de Web Audio. No hay sonidos antes de un gesto.
let altas=0,notas=0,bajas=0;
const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}};
ctx.window={AudioContext:class {
  constructor(){altas++;this.currentTime=0}
  createGain(){return {gain:param,connect(){},disconnect(){}}}
  createOscillator(){return {frequency:param,connect(){},disconnect(){},start(){notas++},stop(){bajas++}}}
}};
const cursor=[],datos={tira:JSON.stringify(['do','=',0,['tin','toc']]),tiempo:'250'};
const celdas=Array.from({length:4},(_,k)=>({classList:{toggle(_,si){if(si)cursor.push(k)},remove(){}}}));
const panel={dataset:datos,querySelectorAll:()=>celdas,querySelector:()=>({})};
const btn={closest:()=>panel};
assert.equal(altas,0);
for(let k=0;k<4;k++)trOir(btn,1);
assert.equal(altas,1);
assert.equal(notas,3);
trOir(btn,-1);
assert.deepEqual(cursor,[0,1,2,3,2]);
trOir(btn,0);
pararTren();
assert.ok(bajas>notas);
console.log('Tren de papel · 20 tableros, 400 ejemplos y recorridos, '+acciones+' acciones, 1200 respuestas rechazadas, alternativas y audio simulado.');
