const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const script=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(script.length,2);
const modelos=require('./soluciones.json');
assert.equal(modelos.length,50);
const winners=modelos.slice(0,5);
let nuevas=[];
let storage={},deny=false,events=[],frame=null,inventos=[];
function mock(){
 const nodes={};
 function element(){
  return {style:{},children:[],dataset:{},setAttribute(){},remove(){},insertAdjacentHTML(){},showModal(){},close(){},
   set innerHTML(s){this.html=s;this.children=Array.from(s.matchAll(/<button/g),element)}};
 }
 const dom=id=>nodes[id]??=element();
 const context={
  performance:{now:()=>0},requestAnimationFrame:f=>{frame=f;return 1},cancelAnimationFrame:()=>frame=null,addEventListener(){},
  document:{getElementById:dom,querySelector:dom,querySelectorAll:()=>[]},
  localStorage:{setItem:(k,v)=>{if(deny)throw Error('quota');storage[k]=v},getItem:k=>{if(deny)throw Error('blocked');return storage[k]}},
  parent:{readSession:(k,d)=>k==='misiones-hangar.v1'?nuevas:d,saveSession:(k,v)=>{if(k==='misiones-hangar.v1'){nuevas=Array.from(v);return true}assert.equal(k,'invento.hangar.v1');inventos.push(structuredClone(v));return true},progress:()=>[],award:(...x)=>events.push(x),photo:(label,svg)=>svg.startsWith('<svg xmlns=')}
 };
 vm.createContext(context);
 vm.runInContext(script.join('\n')+'\nthis.api={valid,catalog,base,flight,requirement,model,plane,photoSVG,KEY}',context);
 return {dom,context,...context.api};
}
const {valid,catalog,base,flight,requirement,dom,context,KEY}=mock();
// Misterios extrae únicamente la paleta y la función que dibuja el avión.
const paleta=html.slice(html.indexOf('const colors='),html.indexOf(';',html.indexOf('const colors='))+1);
const avion=html.slice(html.indexOf('function plane('),html.indexOf('function photoSVG('));
const plane=vm.runInNewContext(paleta+'\n'+avion+'\nplane');
for(const a of [base,...modelos]){
 assert.equal(plane(a),context.plane(a));
 assert.doesNotMatch(context.photoSVG(a),/NaN|undefined|<image|<script|<canvas|<foreignObject/);
 const libre=plane(a,true);
 assert.equal((libre.match(/<canvas [^>]*id="santiagoPiloto"/g)||[]).length,1);
 assert.doesNotMatch(libre,/NaN|undefined/);
}
assert.match(html,/<header>\s*<button id="home" class="navbtn">Volver al laboratorio/);
const count=Array(50).fill(0),fail=new Set();
let complete=0;
function enumerate(a){
 if(a.length<9){for(let j=0;j<catalog[a.length].length;j++)enumerate([...a,j]);return}
 complete++;
 a.push(0);
 for(let i=-3;i<50;i++){
  const v=flight(a,i<0?-1:i,i<0?i+3:0);
  assert(v.end>=0&&v.end<=1&&v.arrival>0&&v.total>v.empty&&v.arrival<=v.total);
  if(v.won){
   assert(!v.reason&&v.end===1);
   if(i>=0)count[i]++;
  }else{assert(v.reason);fail.add(v.reason)}
 }
}
enumerate([]);
assert.deepEqual(count,[2,200,405,22,12,5,53,40,25,8,59,6,2,37,18,9,2,1,17,1,
 18,16,13,12,11,11,10,9,8,8,7,6,6,6,5,5,5,4,4,3,3,3,3,2,2,2,2,1,1,1]);
assert.equal(complete,34992);
for(let i=0;i<winners.length;i++){
 const a=winners[i];
 for(let color=0;color<6;color++)assert(flight([...a.slice(0,9),color],i,0).won);
 const bad=[...a];bad[3]=i===2?2:0;
 assert(!flight(bad,i,0).won);
 for(let mask=1;mask<256;mask++){
  const missing=a.map((v,j)=>mask&(1<<j)?-1:v);
  assert(valid(missing,true)&&!valid(missing));
  assert(flight(missing,i,0).incomplete);
 }
}
for(const [i,field,value,step] of [[1,'total',82000,1],[2,'total',35999,1],[3,'arrival',145000,-1],[4,'speed',1000,-1],[4,'empty',78000,1]]){
 const v={...flight(winners[i],i,0),[field]:value};
 assert(!requirement(winners[i],i,v));
 v[field]+=step;assert(requirement(winners[i],i,v));
}
const click=id=>dom(id).onclick();
for(let i=0;i<catalog.length;i++){
 context.seleccionar(i);assert.equal(dom('choices').children.length,catalog[i].length);
 assert.doesNotMatch(dom('choices').html,/undefined|NaN/);
 assert.equal((dom('choices').html.match(/<svg /g)||[]).length,catalog[i].length);
 assert.equal((dom('choices').html.match(/aria-pressed="true"/g)||[]).length,1);
 assert.equal(new Set(catalog[i].map((_,j)=>context.dibujo(i,j))).size,catalog[i].length);
 assert.equal((context.puntos().match(/class="target"/g)||[]).length,catalog.length);
 for(let j=0;j<catalog[i].length;j++){
  assert.match(context.dibujo(i,j),/^<svg /);
  context.cambiar(i,j);assert.doesNotMatch(dom('status').textContent,/undefined|NaN/);
  assert.doesNotMatch(dom('checklist').html,/undefined|NaN/);
  if(base[i]!==j)click('undo');
 }
}
context.seleccionar(4);click('remove');assert.match(dom('status').textContent,/Falta/);
assert.equal(dom('guideGo').textContent,'Ver Hélices');
click('undo');assert.equal(vm.runInContext('model.join()',context),base.join());
click('run');click('skip');assert.equal(inventos.length,0,'El vuelo libre no sustituye el avión premiado');
context.selectMission(2);click('run');assert(frame);
let seed=17,now=0;
for(let i=0;i<10;i++){seed=(seed*16807)%2147483647;frame(now+=1+seed%80)}
click('run');assert.equal(frame,null);
context.setDesign(winners[0]);context.selectMission(0);
assert.equal(vm.runInContext('mission',context),2);
assert.equal(vm.runInContext('model.join()',context),base.join());
click('run');click('reset');assert(!frame&&events.length===0);
for(const [i,a] of winners.entries()){
 context.selectMission(i);context.setDesign(a);click('run');
 if(i===2){let n=0;now=0;while(frame&&n<1000){seed=(seed*16807)%2147483647;n++;frame(now+=1+seed%90)}assert(!frame)}
 click('skip');click('skip');
 assert.deepEqual(events.at(-1),[5,i]);
 const entrega=inventos.at(-1),v=flight(a,i,0);
 assert.deepEqual(entrega.modelo,a);assert.equal(entrega.mision,i);
 assert.equal(entrega.contrato,null);assert.equal(entrega.version,1);assert.match(entrega.svg,/^<svg xmlns=/);
 assert.doesNotMatch(entrega.svg,/NaN|undefined|<script|<image/);
 assert.deepEqual([entrega.velocidad,entrega.altura,entrega.alcance,entrega.masa],[v.speed,v.ceiling,v.range,v.total]);
}
assert.equal(events.length,5);assert.equal(inventos.length,5);
click('photo');assert(dom('status').className==='win');
click('models');dom('slots').onclick({target:{dataset:{save:'0'}}});
context.setDesign(base);dom('slots').onclick({target:{dataset:{load:'0'}}});
assert.equal(mock().model.join(),winners[4].join());
// Campaña. Validar cada contrato sobre todas las configuraciones mecánicas.
const expected=[3,34,15,24,1,8,17,4,3,4,1,16,3,2,8,9,1,1];
const manifests=["0010100000","1121210210","0102020000","1111120210","2222022130","0021200000","1101100010","0020100200","2203022120","1111220110","0212010200","1122011110","0000200200","2203002130","1122021110","1221210210","2203002120","2122022130"].map(s=>Array.from(s,Number));
const counter=vm.runInContext(`(()=>{
 const matches=legs.map(()=>0);
 function visit(a){
  if(a.length<9){for(let i=0;i<catalog[a.length].length;i++)visit([...a,i]);return}
  a.push(0);
  legs.forEach((l,i)=>{if(trial(a,l).won)matches[i]++});
 }
 visit([]);return matches;
})()`,context);
assert.deepEqual(Array.from(counter),expected);
const campaign=mock(),win=campaign.context,hit=k=>campaign.dom(k).onclick(),get=s=>vm.runInContext(s,win);
const extra=[],spoken=[];
win.parent.avanceExtra=(...args)=>extra.push(args);
const hints=require('../laboratorio/pistas-hangar.json');
assert(Object.keys(hints).length<=9&&Object.values(hints).join('').length<540);
assert(!html.includes('parent.hablar'));
win.parent.pistaHoward=k=>{assert(hints[k]);spoken.push(k);return hints[k]};
win.chooseLeg(2);assert.equal(get('stage'),-1);
hit('contracts');assert(campaign.dom('stages').html.includes('data-contract="17"'));
win.chooseLeg(0);win.setDesign(base);hit('hint');assert.equal(spoken.length,0);
hit('voice');assert.equal(spoken[0],'av-pedido');assert.equal(campaign.dom('spoken').textContent,hints['av-pedido']);
hit('more');assert(campaign.dom('hintText').textContent.includes('Santiago'));assert.equal(campaign.dom('spoken').textContent,'');
hit('closeHint');
for(const [a,key] of [[[...base.slice(0,3),2,...base.slice(4)],'av-helice'],[[-1,...base.slice(1)],'av-falta'],[manifests[0],'av-vuelo']]){
 win.setDesign(a);hit('hint');hit('voice');hit('closeHint');assert.equal(spoken.at(-1),key);
}
win.setDesign(base);hit('run');hit('skip');assert.equal(extra.length,0);assert.equal(inventos.length,5);
for(let i=0;i<18;i++){
 win.chooseLeg(i);assert.equal(get('stage'),i);
 if(i)assert(!get('verdict().won'),'Dos tramos consecutivos aceptan el mismo diseño');
 win.setDesign(manifests[i]);assert(get('verdict().won'),'Entrega '+(i+1));
 hit('run');assert(frame);
 win.chooseLeg(0);assert.equal(get('stage'),i);
 hit('skip');hit('closeBoard');
 assert.deepEqual(extra.at(-1),['hangar','ala-'+('0'+(i+1)).slice(-2)]);
 assert.equal(vm.runInContext('stamps.size',mock().context),i+1);
 assert.equal(inventos.at(-1).contrato,extra.at(-1)[1]);assert.equal(inventos.at(-1).mision,-1);assert.deepEqual(inventos.at(-1).modelo,manifests[i]);
}
win.chooseLeg(17);hit('run');hit('skip');assert.equal(extra.length,18);
win.selectMission(2);assert.equal(get('stage'),-1);
assert.equal(events.length,5);
console.log('Contratos · 18 entregas ×',complete,'montajes · victorias',Array.from(counter).join(', '));
// Los vuelos 6 a 50 guardan sus premios sin cambiar los cinco logros originales.
const otras=modelos.slice(5);
const ampliado=mock(),aer=ampliado.context,boton=id=>ampliado.dom(id).onclick();
aer.parent.progress=()=>[true,true,true,true,true];
const av=s=>vm.runInContext(s,aer);
assert.equal(av('missions.length'),50);
assert.equal(av('new Set(missions.map(m=>m[0])).size'),50);
boton('missions');
for(let g=0;g<10;g++){
 ampliado.dom('missionTabs').children[g].onclick();
 for(let k=1;k<=5;k++)assert(ampliado.dom('flightList').html.includes('data-flight="'+(5*g+k)+'"'));
 assert(ampliado.dom('flightList').html.includes('data-flight="0"'));
 assert.doesNotMatch(ampliado.dom('flightList').html,/NaN|undefined/);
}
boton('closeMissions');boton('free');
boton('angle');assert.equal(av('separado'),true);assert.equal((aer.piezasSueltas(aer.api.base).match(/data-plane-part=/g)||[]).length,10);
boton('clear');assert(!av('valid(model)'));boton('undo');assert(av('valid(model)'));
for(const [j,a] of otras.entries()){
 const n=j+6;
 ampliado.dom('flightList').onclick({target:{closest:()=>({dataset:{flight:String(n)}})}});
 assert.equal(av('mission'),n-1);aer.setDesign(a);
 assert(av('verdict().won'));assert.match(ampliado.dom('requirements').html,/cumple/);
 boton('run');assert(!av('separado'));boton('skip');
 assert.equal(inventos.at(-1).mision,n-1);
 assert.deepEqual(inventos.at(-1).modelo,a);
 assert.equal(events.length,5);
 assert.equal(ampliado.dom('count').textContent,n+' / 50');
 assert.equal(av('ganadas.size'),j+1);
}
boton('run');boton('skip');
assert.deepEqual(nuevas,Array.from({length:45},(_,i)=>i+6));
assert.equal(events.length,5);
const recarga=mock();
assert.equal(vm.runInContext('ganadas.size',recarga.context),45);
assert.equal(vm.runInContext('mission',recarga.context),49);
nuevas=[5,6,6,20,51,10.3,'7'];
assert.equal(vm.runInContext('ganadas.size',mock().context),2);
console.log('50 misiones · 5 clásicas y 45 adicionales, selección, repetición, perfil e inventos de Misterios.');
storage[KEY]='{"model":[-20],"slots":[9]}';assert.equal(mock().model.join(),base.join());
storage[KEY]='{';assert.equal(mock().model.join(),base.join());
deny=true;const blocked=mock();assert.equal(blocked.dom('mode').textContent,'Temporal');
blocked.context.selectMission(2);blocked.dom('run').onclick();blocked.dom('skip').onclick();
assert.deepEqual(events.at(-1),[5,2]);
console.log('Hangar OK',complete,'diseños × 53 rutas y misiones. Victorias',count,'fallos distintos',fail.size);
