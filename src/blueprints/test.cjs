'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const text=fs.readFileSync(require('node:path').join(__dirname,'index.html'),'utf8')
 .replace('<script src="parts.js"></script>',()=>'<script>'+fs.readFileSync(require('node:path').join(__dirname,'parts.js'),'utf8')+'</script>');
class Path2D {constructor(path){assert.match(path,/^M/)}}
const script=[...text.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]).join('\n');
new vm.Script(script);
assert.doesNotMatch(text,/<(?:img|link|script|audio)\b[^>]*(?:src|href)=/);
const {Plan,W,H,LIMIT,KEY,catalog,examples,fitView,paintPlan,renderPiece,readPlan,savePlan,reflect}=vm.runInNewContext(
 script.slice(0,script.indexOf('const $=id=>'))+'\n;({Plan,W,H,LIMIT,KEY,catalog,examples,fitView,paintPlan,renderPiece,readPlan,savePlan,reflect})',{Path2D});
assert.equal(LIMIT,16000);
const sample=examples();
assert.equal(sample.length,9);
assert.ok(catalog.length>=220);
assert.equal(new Set(catalog.map(def=>def.name)).size,catalog.length);
assert.equal(catalog[86].name,'Valla');
for(const [i,def] of catalog.entries()){
 if(i>=87)assert.ok(def.labels.length===3&&def.labels.every(Boolean));
 for(let r=0;r<4;r++){
  const p=[i,0,0,i%16,r],mirrored=reflect(p);
  const model=new Plan();
  assert.ok(model.change([],[mirrored]));
  assert.equal(mirrored[5],1);
  assert.deepEqual([...reflect(mirrored)],p);
 }
}
for(const v of sample){
 const model=new Plan();
 for(const p of v.parts)assert.ok(model.change([],[p]),v.name+' · '+JSON.stringify(p));
 assert.equal(model.parts.size,v.parts.length);
 assert.ok(fitView(model,1024,600).s>0);
}
const tiny=new Plan(),light=catalog.findIndex(k=>k.name==='Luz');
const p=[0,0,0,2,0],q=[light,0,0,7,0];
assert.ok(tiny.change([],[p,q]));
assert.equal(tiny.hit(0,0),q);assert.equal(tiny.hit(0,0,true),p);
assert.ok(!tiny.change([],[p]));
assert.ok(!tiny.change([p],[[0,1,0,2,0],[0,1,0,9,0]]));
assert.equal(tiny.hit(0,0,true),p);assert.equal(tiny.hit(1,0),undefined);
for(const invalid of [[0,-1,0,0,0],[0,0,H,0,0],[0,W,0,0,0],[0,.1,0,0,0],[0,0,0,16,0],[0,0,0,0,4],[0,0,0,0,0,2],[0,0,0,0,0,1,1],[catalog.length,0,0,0,0],null,[NaN]])assert.ok(!tiny.change([],[invalid]));
assert.ok(tiny.change([] ,[[0,W-1,H-1,0,0]]));
assert.ok(!tiny.fits([1,W-1,H-2,0,0]));
assert.ok(tiny.fits([1,W-1,H-3,0,1]));
const many=new Plan();
for(let i=0;i<LIMIT;i++)assert.ok(many.change([],[[0,i%W,Math.floor(i/W),i%16,i%4]]));
assert.equal(many.parts.size,LIMIT);
assert.equal(many.past.length,250);
assert.ok(many.past.every(h=>h.old.length+h.next.length===1));
assert.ok(!many.change([],[[0,5,80,4,0]]));
const last=many.hit(W-1,39),moved=[0,5,80,4,0];
assert.ok(many.change([last],[moved]));
assert.equal(many.hit(5,80),moved);
assert.ok(many.history(false));
assert.equal(many.hit(W-1,39),last);
assert.ok(many.history(true));
assert.equal(many.hit(5,80),moved);
assert.ok(many.change([...many.parts.values()],[]));
assert.equal(many.parts.size,0);
assert.ok(many.history(false));
assert.equal(many.parts.size,LIMIT);
assert.equal(many.hit(5,80),moved);
assert.ok(many.change([moved],[last]));
assert.equal(many.future.length,0);
const memory={setItem(k,v){this[k]=v},getItem(k){return this[k]}};
for(const v of sample){
 assert.ok(savePlan(memory,KEY,v));
 assert.deepEqual(JSON.parse(JSON.stringify(readPlan(memory,KEY).parts)),JSON.parse(JSON.stringify(v.parts)));
}
delete memory[KEY];
for(let i=0;i<4;i++){
 many.name='Diseño <&> '+i;
 assert.ok(savePlan(memory,KEY+'.'+i,many.record()));
 const loaded=readPlan(memory,KEY+'.'+i);
 assert.equal(loaded.name,many.name);assert.equal(loaded.parts.length,LIMIT);
}
assert.equal(readPlan(memory,KEY+'.0').name,'Diseño <&> 0');
const denied={setItem(){throw Error()},getItem(){throw Error()}};
assert.equal(readPlan(denied,KEY),null);assert.equal(savePlan(denied,KEY,many.record()),false);
assert.equal(savePlan({setItem(){},getItem:()=>null},KEY,sample[0]),false);
for(const malformed of ['{','{}','null',JSON.stringify({v:1,name:'x',parts:[p,p]})])assert.equal(readPlan({getItem:()=>malformed},KEY),null);
let depth=0,rounds=0;
const g=new Proxy({save(){depth++},restore(){depth--},roundRect(){rounds++}},
 {get(target,k){return target[k]??(()=>{})}});
for(let i=0;i<catalog.length;i++)for(let r=0;r<4;r++)renderPiece(g,[i,0,0,i%16,r],.4);
assert.equal(depth,0);
rounds=0;
paintPlan(g,many,960,500,{x:11,y:10,s:40});
assert.ok(rounds>0&&rounds<6000,'Solo se dibujan las piezas de la ventana');
rounds=0;
paintPlan(g,many,960,500,{x:100,y:200,s:40});
assert.equal(rounds,0);
paintPlan(g,many,960,500,fitView(many,960,500));
assert.equal(rounds,0,'Vista distante simplificada');
const nodes={},events={};
function element(){
 return {dataset:{},style:{},clientWidth:920,clientHeight:525,getContext:()=>g,
  getBoundingClientRect:()=>({left:0,top:0,width:920,height:525}),
  setAttribute(){},addEventListener(){},querySelectorAll:()=>[],focus(){},setPointerCapture(){},replaceChildren(...items){this.children=items},append(...items){(this.children??=[]).push(...items)},
  click(){if(!this.disabled)this.onclick?.()},showModal(){this.open=true},close(){this.open=false},toDataURL:()=>'data:image/png;base64,AAAA'};
}
const el=k=>nodes[k]??=element();
let output=false,photo=false;
const voice=[],cues=require('../../locales/es-419/laboratory/cues-mouse-circuit.json');
const ctx={Path2D,window:{localStorage:memory},document:{getElementById:el,createElement:element,createTextNode:String,querySelectorAll:()=>[],body:element()},
 addEventListener(k,fn){events[k]=fn},innerHeight:768,innerWidth:1366,devicePixelRatio:1,
 clearTimeout(){},setTimeout(){return 1},requestAnimationFrame(){return 1},
 parent:{home(){output=true},howardHint(k){voice.push(k);return cues[k]},photo(t,u){photo=u.startsWith('data:image/png');return true}}};
vm.runInNewContext(script,ctx);
const api=ctx.window.planos;
assert.equal(api.total(),sample[0].parts.length);
el('clear').click();assert.ok(el('confirm').open);assert.ok(api.total()>0);
el('clearYes').click();assert.equal(api.total(),0);
assert.ok(api.agregar([p]));
el('undo').click();assert.equal(api.total(),0);el('redo').click();assert.equal(api.total(),1);
function listen(k){
 const before=voice.length;
 el('voice').click();
 assert.equal(voice.length,before+1);
 assert.equal(voice.at(-1),k);
 assert.ok(el('message').textContent.startsWith(cues[k]));
}
assert.equal(voice.length,0);
listen('mq-plano');
el('pan').click();listen('mq-vista');
el('tray').onclick({target:{closest:()=>({dataset:{piece:'0'}})}});listen('mq-encaje');
el('play').click();assert.match(el('play').textContent,/Detener/);listen('mq-prueba');el('play').click();
assert.ok(api.agregar([[0,W/2,H/2,1,0]]));
const cursor={clientX:460,clientY:262.5,pointerId:1,button:0};
el('board').onpointerdown(cursor);el('board').onpointerup(cursor);
listen('mq-mover');
assert.equal(new Set(voice).size,5);
el('undo').click();
el('photo').click();assert.ok(photo);
el('models').click();el('name').value='Borrador de prueba';
const slot=(key,i)=>el('slots').onclick({target:{dataset:{[key]:String(i)}}});
slot('save',0);slot('save',0);assert.equal(readPlan(memory,KEY+'.0').name,'Borrador de prueba');
el('clearYes').click();slot('load',0);assert.equal(api.total(),1);
el('home').click();assert.ok(output);assert.equal(readPlan(memory,KEY).parts.length,1);
const found=new Set();
for(const category of el('categories').children){
 el('categories').onclick({target:{closest:()=>category}});
 for(const button of el('tray').children){
  const id=Number(button.dataset.piece);
  assert.ok(!found.has(id));found.add(id);
 }
}
assert.equal(found.size,catalog.length);
el('query').value='ala dragon';el('query').oninput();
assert.equal(el('tray').children.length,1);
const wing=el('tray').children[0];
el('clearYes').click();
el('tray').onclick({target:{closest:()=>wing}});
el('rotate').click();el('flip').click();
el('board').onpointerdown(cursor);el('board').onpointerup(cursor);
el('select').click();
el('board').onpointerdown(cursor);el('board').onpointerup(cursor);
el('copy').click();
const second={...cursor,clientX:690};
el('board').onpointerdown(second);el('board').onpointerup(second);
el('home').click();
const pairs=readPlan(memory,KEY).parts;
assert.equal(pairs.length,2);
for(const tile of pairs){
 assert.equal(catalog[tile[0]].name,'Ala dragón');
 assert.equal(tile[4],3);assert.equal(tile[5],1);
}
// A slow touch may overlap autosave. Cancelling must leave the previous edit intact.
el('clearYes').click();
el('tray').onclick({target:{closest:()=>({dataset:{piece:'0'}})}});
el('board').onpointerdown(cursor);
assert.equal(api.total(),1);
ctx.persist();
el('board').onpointercancel(cursor);
assert.equal(api.total(),0);
el('home').click();
assert.equal(readPlan(memory,KEY).parts.length,0);
// Switching tools with a second finger must not leave pieces outside undo history.
el('board').onpointerdown(cursor);
events.click({target:el('select')});
el('select').click();
el('board').onpointerup(cursor);
assert.equal(api.total(),1);
el('undo').click();
assert.equal(api.total(),0);
console.log('Planos · '+catalog.length+' piezas, 16 colores, nueve plantillas y reflejos, 16.000 colocaciones, colisiones, capas, recorte, deshacer y cuatro plazas. DOM y Canvas simulados.');
