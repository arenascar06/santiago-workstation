/* node pruebas-misiones-garaje.cjs · No modifica la partida del usuario. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const leer=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const juego=new Function('parent','victorias',leer('motor.js')+
 '\nconst $=()=>({}),activo=()=>true,alInicio=()=>{},huellas={},marcas={};let auto,id;\n'+leer('interfaz.js')+
 '\nreturn {presets,misiones,firma,claves,catalogo,simular,evaluar,ganarMision,totalMisiones,superada,iniciar,avanzar:paso,'+
 'paso(a,i){auto=a;id=i;return sugerencia(comprobar(a),requisitos(a,i))}}');
const premios=[],victorias=Array(5).fill(false),llave='misiones-garaje.v1';
let guardado;
const padre={
 readSession(k,def){assert.equal(k,llave);return guardado??def},
 saveSession(k,a){assert.equal(k,llave);guardado=JSON.parse(JSON.stringify(a));return true},
 award(j,i){premios.push([j,i])}
};
const api=juego(padre,victorias);
const {misiones,presets,simular,evaluar,claves,catalogo,firma}=api;
assert.equal(misiones.length,51);
assert.equal(presets.length,51);
assert.equal(new Set(presets.slice(1).map(firma)).size,50,'Cada ejemplo usa una configuración distinta');
assert.equal(api.totalMisiones(),0);
const zonas=i=>misiones[i].zonas.length?misiones[i].zonas:[1];
function completar(a,i){
 const huellas={};
 let v;
 for(const z of zonas(i)){
  const r=simular(a,z);
  assert(!r.fallo,'Misión '+i+' · '+r.fallo);
  v=evaluar(r,i,huellas);
  if(i===2&&z<6)assert.equal(v.parte,'zona');
 }
 assert(v.ok,'Misión '+i+' · '+v.texto+' · '+firma(a));
}
const desarmado=Object.fromEntries(claves.map(k=>[k,-1]));
let montajes=0,maxPasos=0,alternativas=0;
for(let i=1;i<=50;i++){
 completar(presets[i],i);
 // La práctica continúa incluso al cruzar la meta con poco combustible y más de seis minutos.
 for(let zona=1;zona<=6;zona++){
  const r=api.iniciar(presets[i],zona);
  Object.assign(r,{libre:true,x:r.meta-.01,vel:10,litros:.000001,t:360});
  api.avanzar(r);
  assert(r.x>r.meta&&!r.fin&&!r.fallo&&r.litros>0,'La pista libre se interrumpió en la zona '+zona+' con el auto '+i)
 }
 // Al cambiar de misión el vehículo se conserva. La ayuda debe conducir a una
 // solución desde cualquier ejemplo, incluso si faltan todas las piezas.
 for(const inicial of [...presets,desarmado]){
  const a={...inicial},vistos=new Set();
  for(;;){
   const {k,i:pieza}=api.paso(a,i);
   if(!k)break;
   assert(!vistos.has(firma(a))&&vistos.size<12,'Ciclo de ayuda en misión '+i+' desde '+firma(inicial));
   vistos.add(firma(a));
   assert(catalogo[k]?.[pieza],'Pista fuera de catálogo');
   a[k]=pieza;
   if(k==='ruedas')a.traseras=pieza;
  }
  completar(a,i);
  montajes++;maxPasos=Math.max(maxPasos,vistos.size);
 }
 if(i>5){
  const a=presets[i],n=zonas(i)[0],r=simular(a,n),m=misiones[i].meta;
  const falla=cambio=>assert(!evaluar({...r,...cambio},i,{}).ok,'Se aceptó un incumplimiento en '+i);
  falla({fin:false});falla({x:r.meta-1});falla({fallo:'Avería'});falla({n:n%6+1});
  if(m.seg)falla({t:m.seg+.05});
  if(m.kmh)falla({pico:m.kmh-.01});
  if(m.litros)falla({litros:r.v.litros-m.litros-.01});
  assert(!evaluar(simular(presets[0],n),i,{}).ok,'No debe bastar el modelo inicial en '+i);
  const otra=claves.some(k=>catalogo[k].some((_,j)=>j!==a[k]&&evaluar(simular({...a,[k]:j},n),i,{}).ok));
  assert(otra,'Falta una segunda solución en la misión '+i);
  alternativas++;
 }
 api.ganarMision(i);
 assert.equal(api.totalMisiones(),i);
}
api.ganarMision(50);
assert.deepEqual(premios,Array.from({length:5},(_,i)=>[0,i]));
assert.deepEqual(victorias,Array(5).fill(true));
assert.deepEqual(guardado,Array.from({length:45},(_,i)=>i+6));
const reabierto=juego(padre,victorias);
assert.equal(reabierto.totalMisiones(),50);
guardado=[20,20,-1,0,5,6.1,51,'6'];
const saneado=juego(padre,victorias);
assert(saneado.superada(20)&&!saneado.superada(6));
assert.equal(saneado.totalMisiones(),6);
console.log(JSON.stringify({misiones:50,montajes,maxPasos,alternativas,logrosClasicos:premios.length,recuperadas:reabierto.totalMisiones()}));
