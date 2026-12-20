const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const script=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
assert.equal(script.length,2);
const winners=[
 [2,2,2,2,0,2,2,1,2,0],
 [1,1,0,1,2,1,1,2,1,0],
 [0,0,0,0,1,0,0,0,0,0],
 [2,2,2,3,0,2,2,1,3,1],
 [2,2,0,2,0,2,2,1,3,3]
];
let storage={},deny=false,events=[],frame=null;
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
  parent:{progress:()=>[],award:(...x)=>events.push(x),photo:(label,svg)=>svg.startsWith('<svg xmlns=')}
 };
 vm.createContext(context);
 vm.runInContext(script.join('\n')+'\nthis.api={valid,catalog,base,flight,requirement,model,plane,photoSVG,KEY}',context);
 return {dom,context,...context.api};
}
const {valid,catalog,base,flight,requirement,dom,context,KEY}=mock();
const count=[0,0,0,0,0],fail=new Set();
let complete=0;
function enumerate(a){
 if(a.length<9){for(let j=0;j<catalog[a.length].length;j++)enumerate([...a,j]);return}
 complete++;
 a.push(0);
 for(let i=-3;i<5;i++){
  const v=flight(a,i<0?-1:i,i<0?i+3:0);
  assert(v.end>=0&&v.end<=1&&v.arrival>0&&v.total>v.empty&&v.arrival<=v.total);
  if(v.won){
   assert(!v.reason&&v.end===1);
   if(i>=0)count[i]++;
  }else{assert(v.reason);fail.add(v.reason)}
 }
}
enumerate([]);
assert.deepEqual(count,[2,200,405,22,12]);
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
}
assert.equal(events.length,5);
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
win.setDesign(base);hit('run');hit('skip');assert.equal(extra.length,0);
for(let i=0;i<18;i++){
 win.chooseLeg(i);assert.equal(get('stage'),i);
 if(i)assert(!get('verdict().won'),'Dos tramos consecutivos aceptan el mismo diseño');
 win.setDesign(manifests[i]);assert(get('verdict().won'),'Entrega '+(i+1));
 hit('run');assert(frame);
 win.chooseLeg(0);assert.equal(get('stage'),i);
 hit('skip');hit('closeBoard');
 assert.deepEqual(extra.at(-1),['hangar','ala-'+('0'+(i+1)).slice(-2)]);
 assert.equal(vm.runInContext('stamps.size',mock().context),i+1);
}
win.chooseLeg(17);hit('run');hit('skip');assert.equal(extra.length,18);
win.selectMission(2);assert.equal(get('stage'),-1);
assert.equal(events.length,5);
console.log('Contratos · 18 entregas ×',complete,'montajes · victorias',Array.from(counter).join(', '));
storage[KEY]='{"model":[-20],"slots":[9]}';assert.equal(mock().model.join(),base.join());
storage[KEY]='{';assert.equal(mock().model.join(),base.join());
deny=true;const blocked=mock();assert.equal(blocked.dom('mode').textContent,'Temporal');
blocked.context.selectMission(2);blocked.dom('run').onclick();blocked.dom('skip').onclick();
assert.deepEqual(events.at(-1),[5,2]);
console.log('Hangar OK',complete,'diseños × 8 rutas y misiones. Victorias',count,'fallos distintos',fail.size);
