/* node laboratorio/test-expedicion.cjs. Los testigos solo existen en esta prueba. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const engine=src('../garaje/motor.js'),extra=src('expedicion.js'),ctx={};
vm.createContext(ctx);
vm.runInContext(engine+'\n'+extra+'\nthis.model={...expedicionGaraje(),claves,baseAuto,simular}',ctx);
const {claves,baseAuto,simular,rutas,restaurar,registrar,codigo,revisar}=ctx.model;
const design=digits=>({...baseAuto,...Object.fromEntries(claves.map((k,i)=>[k,+digits[i]]))});
const light='001001110',family='111110111',eco='000000010',fast='001001020',trail='001200102';
const patrol='101103011',tow='232223212',juice='202230112',candy='222253212',rock='303342203',six='121111111';
const witnesses=[light,family,light,eco,family,trail,[light,fast],patrol,tow,juice,candy,rock,
 [light,family,fast],trail,six,[family,tow,juice,candy],family,[fast,six,candy,tow,juice,rock]];
assert.equal(rutas.length,18);
let p=restaurar(null),tramos=0;
for(const [i,ruta] of rutas.entries()){
 for(let cycle=0;cycle<2;cycle++){
  for(const [j,t] of ruta.tramos.entries()){
   const digits=Array.isArray(witnesses[i])?witnesses[i][j]:witnesses[i];
   const r=simular(design(digits),t.zona),before=JSON.stringify(p);
   assert(!r.fallo,codigo(i)+' · '+r.fallo);
   if(!cycle)tramos++;
   const invalid=changes=>{
    assert(registrar(p,i,{...r,...changes}).error,codigo(i)+' acepta intento fallido');
    assert.equal(JSON.stringify(p),before,'Avance indebidamente alterado');
   };
   invalid({fin:false});invalid({x:r.meta-1});invalid({fallo:'Sin combustible'});invalid({n:t.zona%6+1});
   const exact=changes=>assert.equal(revisar(i,p.registros[i],{...r,...changes}),'');
   if(t.seg){invalid({t:t.seg+.05});exact({t:t.seg});}
   if(t.kmh){invalid({pico:t.kmh-.01});exact({pico:t.kmh});}
   if(t.litros){invalid({litros:r.v.litros-t.litros-.01});exact({litros:r.v.litros-t.litros});}
   if(t.kg){invalid({v:{...r.v,kg:t.kg+1}});exact({v:{...r.v,kg:t.kg}});}
   if(t.plazas)invalid({v:{...r.v,plazas:t.plazas-1}});
   if(t.carga)invalid({a:{...r.a,carga:0}});
   if(t.extra)invalid({a:{...r.a,extra:0}});
   const result=registrar(p,i,r);
   assert(!result.error,codigo(i)+' tramo '+(j+1)+' · '+result.error);
   if(j===ruta.tramos.length-1){
    assert(result.completa);assert.equal(result.premio,cycle?null:codigo(i));
   }else assert.equal(result.siguiente,j+2);
   p=restaurar(JSON.parse(JSON.stringify(p)));
  }
 }
}
assert.equal(new Set(p.completadas).size,18);
assert.equal(p.completadas[0],'ruta-01');assert.equal(p.completadas.at(-1),'ruta-18');
const partial=restaurar({completadas:['ruta-01','ruta-01','ruta-99'],registros:[['desconocido']]});
assert.equal(partial.completadas.length,1);assert.equal(partial.registros[0].length,0);
registrar(partial,6,simular(design(light),1));
assert(registrar(partial,6,simular({...design(light),color:'#123456'},1)).error,'La pintura no cambia el diseño');
registrar(partial,7,simular(design(patrol),2));
assert(registrar(partial,7,simular({...design(patrol),tanque:1},5)).error,'Mantener la mecánica');
assert(registrar(partial,7,simular({...design(patrol),color:'#123456'},5)).completa);
// Adaptador del garaje. Comprueba la selección explícita, el modo clásico y el registro en el menú.
const dom={},prizes=[],sessions=[];
const el=k=>dom[k]??={style:{},classList:{remove(){},toggle(){}},append(b){dom[b.id]=b;},focus(){},
 querySelector:el,querySelectorAll:s=>s==='[data-ruta]'?buttons:[]};
const buttons=rutas.map((_,i)=>({dataset:{ruta:String(i+1)}}));
const ui={
 window:{},document:{createElement:()=>({style:{},focus(){}}),querySelector:el},$:el,txt:(id,v)=>el(id).textContent=v,
 parent:{readSession:()=>({}),saveSession:(k,v)=>{sessions.push([k,JSON.stringify(v)]);return true;},avanceExtra:(k,c)=>prizes.push([k,c])},
 id:3,auto:baseAuto,vista(){},cambiarMision(i){ui.id=i;},cerrar(){},cuadro(){},btn(){return '';},volver(){ui.vista();},
 zonas(){},salida(){},resultados(){ui.seen=ui.id;},grabar(){}
};
el('race').hidden=true;
vm.createContext(ui);
vm.runInContext(engine+'\n'+extra,ui);
const first=simular(design(light),1);
ui.resultados(first);assert.equal(ui.seen,3);assert(!prizes.length);
const frases=require('./pistas-aparatos.json');
let voice;
ui.parent.pistaHoward=k=>{voice=k;return frases[k];};
function oir(button,label,key){
 el(button).onclick();assert.equal(voice,key);assert(el(label).textContent.endsWith(frases[key]));
}
ui.window.abrirExpedicion();oir('narrarMapa','ecoMapa','ap-ruta');buttons[0].onclick();
oir('oirRuta','ecoRuta','ap-zona');oir('tip','ecoRuta','ap-zona');
ui.resultados(first);oir('oirResultado','p','ap-bien');
assert.equal(ui.seen,0);assert.equal(ui.id,3);assert.deepEqual(prizes,[['garaje','ruta-01']]);
assert.equal(sessions[0][0],'expedicion.v1');
ui.resultados(first);assert.equal(prizes.length,1);
buttons[6].onclick();ui.resultados(first);oir('oirResultado','p','ap-zona');
ui.vista();oir('oirRuta','ecoRuta','ap-distinto');
ui.resultados(first);oir('oirResultado','p','ap-ajuste');
buttons[7].onclick();ui.resultados(simular(design(patrol),2));ui.vista();oir('oirRuta','ecoRuta','ap-mismo');
el('dejarExpedicion').onclick();ui.resultados(first);assert.equal(ui.seen,3);
console.log('Expedición · 18 rutas, '+tramos+' tramos automáticos, 2 vueltas con testigos del motor, límites, diseños, persistencia y menú simulado correctos.');

