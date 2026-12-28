'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const filename=path.resolve(__dirname,'../src/laboratory/wardrobe-progress.js');
const window={},saves={};
let workshopWins=0;
vm.runInNewContext(fs.readFileSync(filename,'utf8'),{
 window,totalWon:()=>workshopWins,readSession:(key,fallback)=>saves[key]??fallback
},{filename});
const {read,requirement,unlocked}=window.WardrobeProgress;
const categories=['outfit','hair','accessory'],stories=['cielo','tren','tinta'];
const count=progress=>categories.map(c=>Array.from({length:100},(_,i)=>unlocked(c,i,progress)).filter(Boolean).length);
const current=()=>JSON.parse(JSON.stringify(read()));
assert.deepEqual(current(),{missions:0,stories:[0,0,0]});
assert.deepEqual(count(read()),[3,3,3]);

// Check every threshold directly, including the last attainable reward.
const milestones={missions:[],cielo:[],tren:[],tinta:[]};
for(const [index,c] of categories.entries()){
 for(let id=0;id<100;id++){
  const {type,value}=requirement(c,id);
  if(id<3){
   assert.equal(type,'free');
   assert.equal(unlocked(c,id,read()),true);
   continue;
  }
  milestones[type].push(value);
  const at=amount=>{
   const progress={missions:0,stories:[0,0,0]};
   if(type==='missions')progress.missions=amount;
   else progress.stories[stories.indexOf(type)]=amount;
   return unlocked(c,id,progress);
  };
  assert.equal(at(value-1),false);
  assert.equal(at(value),true);
 }
 assert.equal(requirement(c,3).value,index+1);
 assert.equal(requirement(c,80).type,stories[index]);
 assert.equal(unlocked(c,100,read()),false);
}
assert.equal(unlocked('skin',0,read()),false);
assert.equal(milestones.missions.length,231);
assert.equal(new Set(milestones.missions).size,231);
assert.equal(Math.max(...milestones.missions),400);
for(const name of stories){
 assert.deepEqual(milestones[name].sort((a,b)=>a-b),Array.from({length:20},(_,i)=>5*(i+1)));
}

workshopWins=1;
assert.deepEqual(count(read()),[4,3,3]);
saves['central.v1']={casos:[0,0,-1,12,'1']};
assert.deepEqual(count(read()),[4,4,3]);
saves['space.v1']={stamps:[16,32,-1,'1'],returned:[true]};
assert.deepEqual(count(read()),[4,4,4]);
workshopWins=400;
saves['central.v1']={casos:Array.from({length:12},(_,n)=>n)};
saves['space.v1']={stamps:Array(11).fill(31)};
assert.equal(read().missions,462);
assert.deepEqual(count(read()),[80,80,80]);

// Scattered challenges, duplicates, broken saves and out-of-order choices.
saves['cielo.v1']={resueltos:['M01-01','M01-01','M01-06','M10-20','M11-01','L03-01'],estreno:true};
saves['tren.v1']={decisiones:{TR01:'TR02-A',TR02:'TR02-B'},ganados:['R01-01']};
saves['tinta.v1']={decisiones:{CI01:'CI01-B'},ganados:['A01-02','A01-04','D01-21','D02-02']};
assert.deepEqual(current().stories,[7,0,11]);
for(const story of stories)saves[story+'.v1']={resueltos:{},ganados:null,decisiones:null};
assert.deepEqual(current().stories,[0,0,0]);

// Walk all real rows and chapters so catalog changes cannot silently break rewards.
const sky=require('../locales/es-419/pocket-sky/script.json');
const player=saves['cielo.v1']={abierto:true,resueltos:[]};
assert.equal(read().stories[0],3);
for(const game of Object.values(sky.juegos)){
 for(const row of game.misiones){
  player.resueltos=row.escenarios;
  assert.equal(read().stories[0],22,row.id);
 }
}
player.resueltos=Object.values(sky.juegos).flatMap(game=>game.misiones.at(-1).escenarios);
assert.equal(read().stories[0],96);
player.estreno=true;
assert.equal(read().stories[0],100);

const books=require('../locales/es-419/stories/catalog.json');
for(const name of ['tren','tinta']){
 const key=name+'.v1',percent=()=>read().stories[stories.indexOf(name)];
 const book=saves[key]={decisiones:{},ganados:[]};
 for(const [i,{id}] of books.capitulos[name].entries()){
  const {bancos,opciones}=books.elecciones[id];
  for(const [j,bench] of bancos.entries()){
   book.ganados.push(books.juegos.find(g=>g.id===bench).escenarios.at(-1).id);
   assert.equal(percent(),Math.floor(100*(i+(j+1)/3)/12),id);
  }
  if(id==='CI12'){
   book.obra={marcas:[{x:2,y:3}]};
   assert.equal(percent(),95);
  }
  book.decisiones[id]=opciones[i%2].id;
  assert.equal(percent(),Math.floor(100*(i+1)/12),id);
 }
 delete book.ganados;
 assert.equal(percent(),100);
}
saves['tinta.v1'].obra={marcas:[]};
assert.equal(read().stories[2],91);
saves['tinta.v1'].obra.vacia=true;
assert.deepEqual(count(read()),[100,100,100]);
// A pre-wardrobe profile can edit a completed mural before trying any clothes.
// Its final reward must survive the next launch without replaying notifications.
const stub={setAttribute(){},addEventListener(){}};
const parentWindow={WardrobeProgress:window.WardrobeProgress,...stub};
const wardrobeFile=path.join(path.dirname(filename),'wardrobe.js');
let writes=0;
vm.runInNewContext(fs.readFileSync(wardrobeFile,'utf8'),{
 window:parentWindow,
 document:{createElement:()=>({...stub}),body:{append(){}}},
 panel:stub,$:()=>({}),queueMicrotask:fn=>fn(),
 readSession:k=>saves[k],saveSession(k,v){writes++;saves[k]=structuredClone(v)}
},{filename:wardrobeFile});
const closet=parentWindow.Wardrobe;
assert.equal(writes,0);
saves['tinta.v1'].obra={marcas:[]};
assert.equal(read().stories[2],91);
closet.changed('tinta.v1');
assert.equal(saves['wardrobe.v1']?.progress.stories[2],100);
closet.changed('tinta.v1');
assert.equal(writes,1);
console.log('Wardrobe progression OK: 300 items, 462 mission wins, 3 stories.');

// Two windows of the same PWA can have different in-memory snapshots.
const menu=fs.readFileSync(path.join(path.dirname(filename),'../menu.html'),'utf8');
const script=menu.slice(menu.indexOf('const key='),menu.indexOf('function fit('));
const prefix='tallerInventosRemake.',space='space.v1',wardrobe='wardrobe.v1';
const store=new Map(),initial={stamps:Array(10).fill(0),returned:Array(10).fill(false)};
const original={look:{outfit:0,hair:0,accessory:0},progress:{missions:0,stories:[0,0,0]}};
store.set(prefix+space,JSON.stringify(initial));
store.set(prefix+wardrobe,JSON.stringify(original));
store.set(prefix+'aventura.v1','{}');
function tab(){
 const listeners=[];
 const page={...stub,addEventListener(type,cb){if(type==='storage')listeners.push(cb)}};
 const ctx=vm.createContext({
  window:page,document:{createElement:()=>({...stub}),body:{append(){}}},
  panel:{open:true,addEventListener(){}},$:()=>({}),queueMicrotask:fn=>fn(),location:{protocol:'https:'},
  localStorage:{getItem:k=>store.get(k)??null,setItem(k,v){
   if(ctx.full)throw Error('Quota');
   store.set(k,v)
  },removeItem:k=>store.delete(k)}
 });
 for(const code of [script,fs.readFileSync(path.join(path.dirname(filename),'backup.js'),'utf8'),
  fs.readFileSync(filename,'utf8'),fs.readFileSync(wardrobeFile,'utf8')])vm.runInContext(code,ctx);
 ctx.notify=k=>listeners.forEach(fn=>fn({key:prefix+k}));
 return ctx
}
const first=tab(),second=tab();
const point=first.window.backup.leerManual();
const mars=structuredClone(initial),another=structuredClone(initial);
mars.stamps[3]=1;
mars.stamps[1]=31;
mars.returned[1]=true;
first.saveSession(space,mars);
second.notify(space);
assert.equal(second.readSession(space).stamps[3],1,'Reopening Spaceport must see the other window’s mission');
const remoteLook={outfit:1,hair:2,accessory:1};
first.saveSession(wardrobe,{look:remoteLook,progress:{missions:14,stories:[7,0,0]}});
second.notify(wardrobe);
another.stamps[3]=2;
second.saveSession(space,another);
second.saveSession('tren.v1',{decisiones:{TR01:'TR01-A'}});
const stored=k=>JSON.parse(store.get(prefix+k));
assert.equal(stored(space).stamps[3],3,'Keep both completed missions');
assert.equal(stored(space).returned[1],true,'Keep badges from other windows');
assert.deepEqual(stored(wardrobe).look,remoteLook);
assert.deepEqual(stored(wardrobe).progress,{missions:14,stories:[7,8,0]});
// A delayed quota retry must include missions completed in the meantime.
second.full=true;
const later=structuredClone(initial);
later.stamps[3]=4;
assert.equal(second.saveSession(space,later),false);
mars.stamps[3]=8;
first.saveSession(space,mars);
second.full=false;
assert.equal(second.retrySaved(),true);
assert.equal(stored(space).stamps[3],15);
// An automatic reward while storage is full must retain the outfit awaiting retry.
second.full=true;
const newLook={outfit:2,hair:1,accessory:1};
assert.equal(second.saveSession(wardrobe,{look:newLook,progress:stored(wardrobe).progress}),false);
second.saveSession('tren.v1',{decisiones:{TR01:'TR01-A',TR02:'TR02-B'}});
second.full=false;
assert.equal(second.retrySaved(),true);
assert.deepEqual(stored(wardrobe).look,newLook);
assert.equal(stored(wardrobe).progress.stories[1],16);
// Explicit restores must replace the save rather than union the newer awards.
first.window.backup.recuperarManual(point);
assert.deepEqual(stored(space),initial);
assert.deepEqual(stored(wardrobe),original);
console.log('Spaceport and wardrobe · two windows, quota retry and manual rollback passed.');
