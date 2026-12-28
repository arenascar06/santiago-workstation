'use strict';
// Run node test-delivery.cjs
// Use local route data, the HTML file and Node's standard library. Run without a browser.
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path'), assert=require('node:assert/strict');
const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
const source=html.match(/<script>([\s\S]*?)<\/script>/)[1];
assert(html.includes('href="../Inicio.html"'));
assert(source.includes('stars=new Set()')&&source.includes('stars.add(level);'));

function sandbox(reduce=false,deliveries=[]){
 const elements=new Map(),queue=new Map();let id=0;
 function elem(){
  const e={children:[],style:{},className:'',disabled:false,innerHTML:'',textContent:'',
   setAttribute(k,v){this[k]=String(v)},append(b){this.children.push(b)},insertBefore(b){this.append(b)},
   click(){if(!this.disabled)this.onclick()}};
  e.classList={add(k){if(!this.contains(k))e.className+=' '+k},contains(k){return e.className.split(/\s+/).includes(k)}};
  return e;
 }
 const lookup=k=>{if(!elements.has(k))elements.set(k,elem());return elements.get(k)};
 const env={document:{querySelector:lookup,getElementById:lookup,createElement:elem},
   deliveries,parent:{},innerWidth:1366,innerHeight:768,matchMedia:()=>({matches:reduce}),addEventListener(){},
   setTimeout(fn,ms){queue.set(++id,{fn,ms});return id},clearTimeout(i){queue.delete(i)}};
 const api=vm.runInNewContext(source+'\n;({levels,plan,movement,tiles,stars,taken,place,choose,get state(){return {a,level,map,hist,tool,run,next,speed}}})',env,{filename:'index.html',timeout:2500});
 const tick=()=>{assert.equal(queue.size,1,'Debe quedar un solo temporizador');const [key,item]=queue.entries().next().value;queue.delete(key);item.fn();return item.ms};
 const drain=()=>{let k=0;while(queue.size){assert(++k<=41,'Animación sin fin');tick()}};
 return Object.assign({tick,drain,el:lookup,pending:()=>queue.size}, {api});
}
const {levels,plan,movement}=sandbox().api;
assert.equal(levels.length,3);
const directions=['R','L','U','D'],choices=[undefined,...directions],universe=Array.from({length:40},(_,i)=>i);
const blocks=(a,i)=>a.start===i||a.end===i||a.walls.includes(i);
const fields=a=>universe.filter(i=>!blocks(a,i));
const codes=['win','miss','edge','empty','wall','loop'];
const seed=712841;
let s=seed;
function rnd(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}
function pick(list){return list[Math.floor(rnd()*list.length)]}
function countUnique(a){return new Set(a).size}
// The independent oracle uses (row, column) coordinates instead of flat array offsets.
function neighbor(a,i,d){
 if(a.walls.includes(i))return 'blocked';
 if(i===a.end)return 'end';
 if(i===a.start)d='R';
 let x=i%8,y=Math.floor(i/8);
 switch(d){case 'R':x++;break;case 'L':x--;break;case 'D':y++;break;case 'U':y--;break;default:return 'empty'}
 if(x<0||x>7||y<0||y>4)return 'edge';
 const j=y*8+x;return a.walls.includes(j)?'wall':j;
}
function oracle(a,map){
 const path=[a.start];let at=a.start;
 for(let n=0;n<=40;n++){
  const j=neighbor(a,at,map[at]),bags=a.boxes.filter(i=>path.includes(i)).length;
  if(typeof j==='string')return {code:j==='end'?(bags===a.boxes.length?'win':'miss'):j,path,at,bags};
  const repeated=path.includes(j);at=j;path.push(j);
  if(repeated)return {code:'loop',path,at,bags}
 }
 throw Error('Trayectoria demasiado larga');
}
function compare(a,map){
 const ref=oracle(a,map),result=plan(a,map);
 assert.equal(result.code,ref.code);assert.equal(result.at,ref.at);assert.equal(result.bags,ref.bags);
 assert.equal(result.path.join(','),ref.path.join(','));return ref;
}
function fromPath(a,path){
 const m={};
 for(let j=1;j<path.length-1;j++)m[path[j]]=directions.find(d=>neighbor(a,path[j],d)===path[j+1]);
 return m;
}
function directionsOf(a,path){return path.slice(1).map((p,k)=>directions.find(d=>neighbor(a,path[k],d)===p)).join('')}
const suites=[];
const oldRoutes=['RRUURRRRR','RUURRRDDDRRUUUR','RRUULLUURRRRDDDRRUUUR'];
function fromMoves(a,str){
 let i=a.start,m={};
 for(let d of str){if(i!==a.start)m[i]=d;i=neighbor(a,i,d);assert.equal(typeof i,'number')}
 return m;
}
function exhaust(a,n){
 const vars=fields(a),fixed=[a.start,a.end,...a.boxes,...a.walls];
 assert.equal(countUnique(fixed),fixed.length);assert(fixed.every(i=>Number.isInteger(i)&&i>=0&&i<40));
 assert.equal(a.boxes.length,n+1);assert.equal(neighbor(a,a.start,'L'),a.start+1);
 let locales=0;
 for(let i of universe)for(let d of choices){
  assert.equal(movement(a,i,d),neighbor(a,i,d));locales++;
 }
 const samples={},winning=[],terminals=Object.fromEntries(codes.map(k=>[k,0]));
 const weights=Object.fromEntries(codes.map(k=>[k,0n]));
 const states=new Set(),locations=new Set(),map={};
 // Revisiting a cell on a static board repeats the same arrow and leads to a cycle.
 // At each leaf, unvisited cells have five indistinguishable possible values.
 function leaf(code,k){
  const r=compare(a,map);
  assert.equal(r.code,code);terminals[code]++;weights[code]+=5n**BigInt(vars.length-k);
  if(!samples[code]||r.path.length<samples[code].path.length)samples[code]=r;
  if(code==='win')winning.push(r);
 }
 function visit(i,seen,mask){
  if(seen.has(i)){leaf('loop',seen.size-1);return}
  const bit=a.boxes.indexOf(i);if(bit>=0)mask|=1<<bit;
  states.add(i+'|'+mask);locations.add(i);
  if(i===a.end){leaf(mask===(1<<a.boxes.length)-1?'win':'miss',seen.size-1);return}
  seen.add(i);
  for(let d of i===a.start?['R']:choices){
   if(i!==a.start)map[i]=d;
   const next=neighbor(a,i,d);
   if(typeof next==='string')leaf(next,seen.size-1);
   else visit(next,seen,mask);
   delete map[i];
  }
  seen.delete(i);
 }
 visit(a.start,new Set(),0);
 const total=5n**BigInt(vars.length);
 assert.equal(Object.values(weights).reduce((x,y)=>x+y,0n),total);
 for(const key of codes)assert(terminals[key]>0,'Sin cobertura de '+key);
 const best=samples.win,steps=best.path.length-1;
 assert.equal(steps,[9,15,21][n]);
 assert.equal(compare(a,fromMoves(a,oldRoutes[n])).code,'win');
 let omission=0;
 for(let x of winning){
  let m=fromPath(a,x.path);
  for(let k of Object.keys(m)){
   let short={...m};delete short[k];assert.equal(compare(a,short).code,'empty');omission++
  }
 }
 const even=5000,mutations=5000;
 for(let j=0;j<even+mutations;j++){
  const m={};for(let i of vars)m[i]=pick(choices);
  if(j>=even){
   Object.assign(m,fromPath(a,pick(winning).path));
   for(let k=1+j%4;k>0;k--)m[pick(vars)]=pick(choices);
  }
  compare(a,m);
 }
 suites.push({a,n,best,samples,winning});
 return {ruta:n+1,nombre:a.name,casillasEditables:vars.length,transicionesLocales:locales,
  posicionesAlcanzables:locations.size,estadosPosicionPaquetes:states.size,
  recorridosTerminales:Object.values(terminals).reduce((x,y)=>x+y,0),porResultado:terminals,
  configuracionesRepresentadas:String(total),pesoPorResultado:Object.fromEntries(codes.map(k=>[k,String(weights[k])])),
  pasosMinimos:steps,ejemploOptimo:directionsOf(a,best.path),casillasDelEjemplo:best.path,
  ejemploSinTodaLaCarga:directionsOf(a,samples.miss.path),
  retiradasDePiezaProbadas:omission,aleatorias:even,mutaciones:mutations};
}
const stats=Array.from(levels,exhaust);

// Interaction tests use the same controller as the HTML and a deterministic virtual clock.
let motionChecks=0,completed=0,errorRuns=0,editChecks=0,interruptions=0;
function clicks(reduce){
 const {api,el,pending,tick,drain}=sandbox(reduce),S=()=>api.state;
 const nav=el('nav').children,tool=d=>d==='X'?el('erase'):el('tools').children.find(b=>b.value===d);
 const robot=i=>'translate('+(i%8*109+13)+'px,'+(Math.floor(i/8)*100+4)+'px)';
 function stamp(i,d){tool(d).click();api.tiles[i].click()}
 function reset(n){
  nav[n].click();el('reset').click();
  assert.equal(S().level,n);assert.equal(S().run,false);assert.equal(pending(),0);
  assert.equal(api.taken.size,0);assert.equal(Object.keys(S().map).length,0);assert.equal(S().hist.length,0);
  assert.equal(el('robot').style.transform,robot(levels[n].start));
 }
 function draw(n,m){
  reset(n);for(const [k,v] of Object.entries(m))stamp(+k,v);
  assert.equal(JSON.stringify(S().map),JSON.stringify(m));
 }
 function locked(){
  const before=JSON.stringify(S());
  for(const b of [...api.tiles,...nav,...el('tools').children,el('erase'),el('undo')]){
   assert.equal(b.disabled,true);b.click();
  }
  api.choose('L');api.place(S().a.start+1);el('undo').onclick();
  assert.equal(JSON.stringify(S()),before);
  assert.equal(pending(),1);motionChecks++;
 }
 function checkAnimation(n,ref){
  el('play').click();assert(S().run);
  const visited=new Set();
  for(const [j,i] of ref.path.entries()){
   locked();assert.equal(el('robot').style.transform,robot(i));
   if(j>0)assert.equal(el('robot').style.transition,reduce?'none':'transform .28s linear');
   assert.equal(tick(),j===0?230:reduce?170:310);
   visited.add(i);
   assert(api.tiles[i].classList.contains('visited'));
   assert.equal(api.taken.size,levels[n].boxes.filter(b=>visited.has(b)).length);
  }
  assert(!S().run);assert.equal(pending(),0);
  const marked=api.tiles.map((b,k)=>b.classList.contains('bad')?k:-1).filter(i=>i>=0);
  if(ref.code==='win'){
   assert(api.stars.has(n));assert.equal(el('tip').className,'good');assert.equal(marked.length,0);
   assert.equal(el('#tip div').textContent.includes('más corta posible'),ref.path.length-1===stats[n].pasosMinimos);completed++;
  }else{
   assert.equal(el('tip').className,'error');assert(marked.length>0);
   for(let i of marked)assert(!api.tiles[i].disabled,'Casilla de corrección bloqueada');
   if(ref.code==='loop')assert.equal(marked[0],ref.path.at(-2));
   if(ref.code==='miss'){
    assert.equal(marked.join(','),levels[n].boxes.filter(i=>!visited.has(i)).sort((x,y)=>x-y).join(','));
    if(marked.length>1)assert(el('#tip strong').textContent.includes('Faltan '+marked.length));
   }
   errorRuns++;
  }
 }
 assert.equal(S().speed,reduce?170:310);
 for(const {a,n,best,samples,winning} of suites){
  reset(n);
  for(let i of universe){
   assert.equal(api.tiles[i].disabled,blocks(a,i));
   for(let d of [...directions,'X']){
    const before=JSON.stringify(S().map),count=S().hist.length;
    stamp(i,d);
    if(blocks(a,i)||d==='X'){assert.equal(S().hist.length,count);assert.equal(JSON.stringify(S().map),before)}
    else{
     assert.equal(S().map[i],d);assert.equal(S().hist.length,count+1);
     stamp(i,d);assert.equal(S().hist.length,count+1);
     assert.equal(el('counter').textContent,'1 pieza');
     nav[n].click();assert.equal(S().map[i],d);
     stamp(i,'X');assert(!(i in S().map));
     el('undo').click();assert.equal(S().map[i],d);
     el('undo').click();assert.equal(JSON.stringify(S().map),before);
    }
    editChecks++;
   }
  }
  stamp(a.start+1,'D');stamp(a.start+1,'U');el('undo').click();assert.equal(S().map[a.start+1],'D');
  const back={[a.start+1]:'L'};
  draw(n,back);checkAnimation(n,oracle(a,back));
  assert(api.tiles[a.start+1].classList.contains('bad'));
  stamp(a.start+1,'R');assert(!api.tiles[a.start+1].classList.contains('bad'));
  for(const key of codes.filter(k=>k!=='win')){
   const r=samples[key],m=fromPath(a,r.path);
   if(key==='wall'||key==='edge')m[r.at]=directions.find(d=>neighbor(a,r.at,d)===key);
   assert.equal(oracle(a,m).code,key);draw(n,m);checkAnimation(n,r);
  }
  assert(!api.stars.has(n));
  const solution=fromPath(a,best.path);
  for(let idx=0;idx<best.path.length;idx++)for(let stop of ['play','reset']){
   draw(n,solution);el('play').click();
   for(let j=0;j<idx;j++)tick();
   locked();el(stop).click();drain();assert(!S().run);assert.equal(api.taken.size,0);
   assert.equal(JSON.stringify(S().map),JSON.stringify(stop==='play'?solution:{}));
   assert(!api.stars.has(n));assert.equal(el('robot').style.transform,robot(a.start));
   assert.equal(S().next,-1);interruptions++;
  }
  for(let w of winning){draw(n,fromPath(a,w.path));checkAnimation(n,w)}
  assert.equal(api.stars.size,n+1);
  if(n<2){assert.equal(S().next,n+1);el('play').click();assert.equal(S().level,n+1);assert(!S().run)}
  else{assert.equal(S().next,-1);el('play').click();drain();assert.equal(api.stars.size,3)}
 }
}
clicks(false);clicks(true);
// Route 7 starts one turn away from parcel 2. Passing it early must leave it on the board.
{
 const extra=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'deliveries.js'),'utf8')+'\ndeliveries');
 const {api,el,drain}=sandbox(false,extra);
 el('ruta').value='6';el('ruta').onchange();
 api.choose('D');api.tiles[2].click();
 el('play').click();drain();
 assert(api.tiles[6].classList.contains('bad'));
 assert.equal(api.taken.size,0,'No recoger el segundo paquete antes del primero');
 assert.match(api.tiles[10]['aria-label'],/Paquete 2/);
 assert.equal(api.stars.size,0);
 el('undo').click();
 assert(!api.tiles[6].classList.contains('bad'));
 for(const [j,solution] of require('./solutions.json').entries()){
  el('ruta').value=String(j+3);el('ruta').onchange();
  for(const [i,d] of Object.entries(solution)){api.choose(d);api.tiles[i].click()}
  el('play').click();drain();
  assert(api.stars.has(j+3),'Entrega '+(j+4));
  assert.equal(api.taken.size,api.state.a.boxes.length);
 }
}
for(const order of [[2,0,1],[1,2,0],[1,0,2],[0,2,1],[2,1,0]]){
 const {api,el,drain}=sandbox();
 for(let n of order){
  el('nav').children[n].click();
  const m=fromPath(levels[n],suites[n].best.path);
  for(const [k,v] of Object.entries(m)){api.choose(v);api.tiles[k].click()}
  el('play').click();drain();assert.equal(api.state.next,levels.findIndex((_,k)=>!api.stars.has(k)));
 }
 assert.equal(api.stars.size,3);
}
const sum=k=>stats.reduce((v,b)=>v+b[k],0);
const summary={actividad:'Rutas de reparto · Remake',estado:'Correcto',metodo:[
 'Se ejecuta el script de index.html con node:vm, un DOM mínimo y temporizadores controlados.',
 'En cada casilla se comparan las cuatro flechas y la ausencia de pieza con un modelo independiente de filas y columnas.',
 'Se exploran todos los recorridos posibles de un tablero estático. Al volver a la misma casilla las flechas se repetirán y la prueba termina.',
 'Cada hoja cuenta como cinco elevado al número de casillas editables no consultadas. La suma debe coincidir con todas las asignaciones de flechas y huecos. Los enteros grandes se guardan en texto.',
 'Las rutas de ejemplo incluyen el primer movimiento automático. R derecha, L izquierda, U subir, D bajar. Las casillas se numeran desde 0 por filas de ocho.'
],alcance:'Se comprueban lógica, eventos y texto. No se representan los gráficos ni se mide el tiempo del navegador. Los recorridos equivalentes se agrupan y se verifican por su peso, sin iterar cada tablero completo.',
 semilla:seed,totales:{transicionesLocales:sum('transicionesLocales'),estadosPosicionPaquetes:sum('estadosPosicionPaquetes'),recorridosTerminales:sum('recorridosTerminales'),ganadores:stats.reduce((s,b)=>s+b.porResultado.win,0),configuracionesRepresentadas:String(stats.reduce((s,b)=>s+BigInt(b.configuracionesRepresentadas),0n)),retiradasDePiezaProbadas:sum('retiradasDePiezaProbadas'),aleatorias:sum('aleatorias'),mutaciones:sum('mutaciones')},interfaz:{ediciones:editChecks,victoriasAnimadasEnDosModos:completed,fallosAnimados:errorRuns,interrupciones:interruptions,bloqueosDuranteAnimacion:motionChecks,ordenesDeNivel:6},rutas:stats};
fs.writeFileSync(path.join(__dirname,'resultados-rutas.json'),JSON.stringify(summary,null,2)+'\n','utf8');
console.log(JSON.stringify(summary,null,2));
