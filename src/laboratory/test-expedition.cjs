/* node laboratory/test-expedition.cjs. Reference solutions exist only in this test. */
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const src=name=>fs.readFileSync(path.join(__dirname,name),'utf8');
const engine=src('../garage/engine.js'),extra=src('expedition.js'),ctx={};
vm.createContext(ctx);
vm.runInContext(engine+'\n'+extra+'\nthis.model={...expeditionGarage(),keys,baseCar,simulate}',ctx);
const {keys,baseCar,simulate,rutas:routes,restaurar:restore,registrar:register,codigo:codeValue,revisar:review}=ctx.model;
const design=digits=>({...baseCar,...Object.fromEntries(keys.map((k,i)=>[k,+digits[i]]))});
const light='001001110',family='111110111',echo='000000010',fast='001001020',trail='001200102';
const patrol='101103011',tow='232223212',juice='202230112',candy='222253212',rock='303342203',six='121111111';
const witnesses=[light,family,light,echo,family,trail,[light,fast],patrol,tow,juice,candy,rock,
 [light,family,fast],trail,six,[family,tow,juice,candy],family,[fast,six,candy,tow,juice,rock]];
assert.equal(routes.length,18);
let p=restore(null),segments=0;
for(const [i,route] of routes.entries()){
 for(let cycle=0;cycle<2;cycle++){
  for(const [j,t] of route.tramos.entries()){
   const digits=Array.isArray(witnesses[i])?witnesses[i][j]:witnesses[i];
   const r=simulate(design(digits),t.zona),before=JSON.stringify(p);
   assert(!r.fallo,codeValue(i)+' · '+r.fallo);
   if(!cycle)segments++;
   const invalid=changes=>{
    assert(register(p,i,{...r,...changes}).error,codeValue(i)+' acepta intento fallido');
    assert.equal(JSON.stringify(p),before,'Avance indebidamente alterado');
   };
   invalid({fin:false});invalid({x:r.meta-1});invalid({fallo:'Sin combustible'});invalid({n:t.zona%6+1});
   const exact=changes=>assert.equal(review(i,p.registros[i],{...r,...changes}),'');
   if(t.seg){invalid({t:t.seg+.05});exact({t:t.seg});}
   if(t.kmh){invalid({pico:t.kmh-.01});exact({pico:t.kmh});}
   if(t.litros){invalid({litros:r.v.litros-t.litros-.01});exact({litros:r.v.litros-t.litros});}
   if(t.kg){invalid({v:{...r.v,kg:t.kg+1}});exact({v:{...r.v,kg:t.kg}});}
   if(t.plazas)invalid({v:{...r.v,plazas:t.plazas-1}});
   if(t.carga)invalid({a:{...r.a,carga:0}});
   if(t.extra)invalid({a:{...r.a,extra:0}});
   const result=register(p,i,r);
   assert(!result.error,codeValue(i)+' tramo '+(j+1)+' · '+result.error);
   if(j===route.tramos.length-1){
    assert(result.completa);assert.equal(result.premio,cycle?null:codeValue(i));
   }else assert.equal(result.siguiente,j+2);
   p=restore(JSON.parse(JSON.stringify(p)));
  }
 }
}
assert.equal(new Set(p.completadas).size,18);
assert.equal(p.completadas[0],'ruta-01');assert.equal(p.completadas.at(-1),'ruta-18');
const partial=restore({completadas:['ruta-01','ruta-01','ruta-99'],registros:[['desconocido']]});
assert.equal(partial.completadas.length,1);assert.equal(partial.registros[0].length,0);
register(partial,6,simulate(design(light),1));
assert(register(partial,6,simulate({...design(light),color:'#123456'},1)).error,'La pintura no cambia el diseño');
register(partial,7,simulate(design(patrol),2));
assert(register(partial,7,simulate({...design(patrol),tanque:1},5)).error,'Mantener la mecánica');
assert(register(partial,7,simulate({...design(patrol),color:'#123456'},5)).completa);
// Garage adapter. Check explicit selection, classic mode and menu progress.
const dom={},prizes=[],sessions=[];
const el=k=>dom[k]??={style:{},classList:{remove(){},toggle(){}},append(b){dom[b.id]=b;},focus(){},
 querySelector:el,querySelectorAll:s=>s==='[data-ruta]'?buttons:[]};
const buttons=routes.map((_,i)=>({dataset:{ruta:String(i+1)}}));
const ui={
 window:{},document:{createElement:()=>({style:{},focus(){}}),querySelector:el},$:el,txt:(id,v)=>el(id).textContent=v,
 parent:{readSession:()=>({}),saveSession:(k,v)=>{sessions.push([k,JSON.stringify(v)]);return true;},extraProgress:(k,c)=>prizes.push([k,c])},
 id:3,car:baseCar,view(){},changeMission(i){ui.id=i;},dismiss(){},sceneFrame(){},btn(){return '';},back(){ui.view();},
 zones(){},output(){},results(){ui.seen=ui.id;},recordAudio(){}
};
el('race').hidden=true;
vm.createContext(ui);
vm.runInContext(engine+'\n'+extra,ui);
const first=simulate(design(light),1);
ui.results(first);assert.equal(ui.seen,3);assert(!prizes.length);
const phrases=require('../../locales/es-419/laboratory/cues-devices.json');
let voice;
ui.parent.howardHint=k=>{voice=k;return phrases[k];};
function hear(button,label,key){
 el(button).onclick();assert.equal(voice,key);assert(el(label).textContent.endsWith(phrases[key]));
}
ui.window.abrirExpedicion();hear('narrarMapa','ecoMapa','ap-ruta');buttons[0].onclick();
hear('oirRuta','ecoRuta','ap-zona');hear('tip','ecoRuta','ap-zona');
ui.results(first);hear('oirResultado','p','ap-bien');
assert.equal(ui.seen,0);assert.equal(ui.id,3);assert.deepEqual(prizes,[['garaje','ruta-01']]);
assert.equal(sessions[0][0],'expedicion.v1');
ui.results(first);assert.equal(prizes.length,1);
buttons[6].onclick();ui.results(first);hear('oirResultado','p','ap-zona');
ui.view();hear('oirRuta','ecoRuta','ap-distinto');
ui.results(first);hear('oirResultado','p','ap-ajuste');
buttons[7].onclick();ui.results(simulate(design(patrol),2));ui.view();hear('oirRuta','ecoRuta','ap-mismo');
el('dejarExpedicion').onclick();ui.results(first);assert.equal(ui.seen,3);
console.log('Expedición · 18 rutas, '+segments+' tramos automáticos, 2 vueltas con testigos del motor, límites, diseños, persistencia y menú simulado correctos.');
