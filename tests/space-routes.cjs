'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const window={};
window.window=window;
const context=vm.createContext(window);
for(const moduleName of ['routes','guide','landscapes','vehicle','adventures','inner','giants','distant','missions']){
 const filename=path.resolve(__dirname,'../src/space',moduleName+'.js');
 vm.runInContext(fs.readFileSync(filename,'utf8'),context,{filename});
}
const {SpaceRoutes,SpaceGuide,SpaceArt,SpaceLandscapes,SpaceMissions}=window;
const {worlds,kinds,check,restore,count}=SpaceRoutes;
const locales=['es-419','en-US','pt-BR'];
const ids=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','proxima','kepler'];
assert.deepEqual(Array.from(worlds,w=>w.id),ids);
assert.deepEqual([...kinds],['hull','engine','tank','suit']);
const serialise=value=>JSON.parse(JSON.stringify(value));
const reload=value=>restore(serialise(value));
const plans={...require('./inner-adventures.cjs'),...require('./giants-adventures.cjs'),...require('./distant-adventures.cjs')};
const detours={
 caloris:[['jump',1]],portrait:[['snap',0]],balloon:[['go']],lava:[['flow']],
 tide:[['sail']],rain:[['rain']],sonar:[['echo'],['depth',1]],beacon:[['start'],['light',1]],
 relay:[['send',4]],dust:[['wipe',3],['wipe',5],['wipe',1]],
 cyclones:[['snap'],['snap'],['snap'],['undo'],['undo'],['undo']],
 frost:[['atom',2]],'red-depth':[['test']],'io-radio':[['beat',1]],
 'ice-run':[['pilot']],helium:[['sort',1]],'edge-on':[['photo']],hexagon:[['steer',1]],
 'outer-rings':[['look']],voyager:[['mark',1]],'light-clock':[['time',60]],
 watch:[['predict',2]],drift:[['net']],vanished:[['spot',1]],windmeter:[['hold']],reserve:[['hour']],
 doppler:[['shift',1]],dwarf:[['test']],hello:[['send']],flare:[['shield']],ruler:[['lay']],transit:[['mark']],water:[['test']]
};
let played=0;
for(const id of ids)for(let index=0;index<5;index++){
 const task=window.SpaceAdventures.get(id,index);
 if(!task)continue;
 const {slug,create}=task;
 for(const [lang,locale] of locales.entries()){
  const name=locale+' '+slug;
  let enabled,scene;
  const act=create({
   t:(...lines)=>lines[lang],
   btn:(key,label,value=0,disabled=false)=>disabled?'':key+':'+value+' ',
   draw:(svg,buttons,hint)=>{
    assert(hint.trim(),name);
    assert.doesNotMatch(svg+hint,/NaN|undefined|Infinity/,name);
    scene=svg;
    enabled=buttons.trim().split(' ');
   }
  });
  act();
  const steps=[...(detours[slug]||[]),...plans[slug]];
  let missed=false;
  for(const [i,[key,v=0]] of steps.entries()){
   assert(enabled.includes(key+':'+v),name+' unavailable '+key+' '+v);
   const result=act(key,v);
   if(result==='miss')missed=true;
   assert.equal(result==='done',i===steps.length-1,name+' step '+i);
   if(slug==='relay'&&v===1)assert.match(scene,/<circle cx="142" cy="31" r="138"/,name+' range must follow the relay');
   if(slug==='vanished'&&key==='width')assert(!scene.includes('data-sm="spot"'),name+' only the ruler should be active');
  }
  if(detours[slug])assert(missed,name+' missing feedback');
  played++;
 }
}
assert.equal(played,45*locales.length);
const allParts=Array.from({length:81},(_,n)=>({
 hull:n%3,engine:Math.floor(n/3)%3,tank:Math.floor(n/9)%3,suit:Math.floor(n/27)
}));

// Art is generated locally. A card and the flight view can display the same planet at once.
const definitions=new Set();
function verifyArt(svg,label){
 assert.match(svg,/^<svg\b.*viewBox=/s,label);
 assert.match(svg,/<path\b/,label);
 assert.doesNotMatch(svg,/undefined|NaN|Infinity|<image\b|<script\b/,label);
 const own=new Set();
 for(const [,id] of svg.matchAll(/\sid="([^"]+)"/g)){
  assert(!definitions.has(id),label+' duplicate SVG id '+id);
  definitions.add(id);
  own.add(id);
 }
 for(const [,id] of svg.matchAll(/url\(#([^)]+)\)/g))assert(own.has(id),label+' missing '+id);
}
for(const kind of kinds){
 for(let i=0;i<3;i++)verifyArt(SpaceArt.part(kind,i,'kit'),kind+i);
}
for(let suit=0;suit<3;suit++)verifyArt(SpaceArt.astronaut({suit,walking:true}),'suit '+suit);
for(const parts of allParts){
 for(const flying of [false,true])verifyArt(SpaceArt.ship({...parts,flying}),'ship '+JSON.stringify(parts));
}

// Catch subtitle changes that would leave a stale recording in one of the three editions.
const catalog=require('../src/laboratory/voice-catalog.cjs');
for(const [language,locale] of locales.entries()){
 const lines=language?require('../locales/'+locale+'/voices.json'):require('../locales/es-419/laboratory/cues-space.json');
 const expected=Object.fromEntries(Object.entries(SpaceGuide).map(([key,text])=>['space-'+key,text[language]]));
 const unique=new Set(),instructions=new Set();
 for(let index=0;index<5;index++){
  const key='space-task-'+index;
  for(const id of ids){
   const {adventure,help}=SpaceMissions.describe(id,index,locale);
   unique.add(adventure||key);
   instructions.add(help);
   if(!adventure){
    expected[key]=help;
    continue;
   }
   const cue='adventure-'+adventure;
   assert.equal(language?lines[cue]:catalog[cue].text,help,locale+' '+cue);
   if(!language)assert(fs.statSync(catalog[cue].file).size>3200,cue);
  }
 }
 assert.equal(unique.size,50);
 assert.equal(instructions.size,50);
 assert.equal(Object.keys(expected).length,19);
 for(const [key,text] of Object.entries(expected)){
  assert.equal(lines[key],text,locale+' '+key);
  if(!language)assert(fs.statSync(catalog[key].file).size>1000,key);
 }
}

const completed=worlds.map(()=>0),returned=worlds.map(()=>false);
let attempts=0,solved=0;
for(const [i,w] of worlds.entries()){
 const {id}=w;
 assert.equal(w.index,i,id);
 assert.equal(w.zone,i<4?0:i<8?1:2,id);
 assert(w.range>0&&Number.isInteger(w.range));
 if(i<8){
  assert(Number.isFinite(w.temp)&&w.gravity>0&&w.diameter>0,id);
 }else{
  assert(w.period>0&&w.radius>0,id);
 }
 verifyArt(SpaceLandscapes.scene(id),id+' landing');
 for(const view of ['map','flight'])verifyArt(SpaceLandscapes.planet(id,view),id+' '+view);
 for(const [language,locale] of locales.entries()){
  assert(w.names[language].trim()&&SpaceGuide[id][language].trim(),id+' '+locale);
  const titles=new Set();
  for(let j=0;j<5;j++){
   const {title,help}=SpaceMissions.describe(id,j,locale);
   assert(title.trim()&&help.trim(),id+' '+locale+' '+j);
   titles.add(title);
  }
  assert.equal(titles.size,5,id+' '+locale);
 }

 let working;
 for(const parts of allParts){
  const {hull,engine,tank,suit}=parts,flight=check(w,parts);
  const label=id+' '+JSON.stringify(parts);
  // Independent budget: outbound engine ignition plus one extra unit to bring samples back.
  const left=[8,16,24][tank]-engine-w.range,home=w.range+1;
  const fits=hull===w.hull&&suit===w.suit&&[3,8,10][engine]>=w.range&&left>=home;
  assert.equal(flight.ready,fits,label);
  assert.equal(flight.energy-flight.out,left,label);
  assert.equal(flight.back,home,label);
  assert.equal(flight.valid.hull,hull===w.hull,label);
  assert.equal(flight.valid.suit,suit===w.suit,label);
  assert.equal(reload({id,parts,docked:true}).docked,fits,label+' reload');
  attempts++;
  if(fits){
   assert(flight.energy>=flight.out+flight.back,label);
   working=parts;
  }
 }
 assert(working,id+' has no way home');
 for(const kind of kinds){
  const parts={...working,[kind]:-1};
  assert.equal(check(w,parts).ready,false,id+' missing '+kind);
  assert.equal(reload({id,parts,docked:true}).docked,false);
 }
 for(let mask=0;mask<32;mask++){
  const stamps=completed.slice();
  stamps[i]=mask;
  const state=reload({id,parts:working,docked:true,stamps,returned:worlds.map(()=>true)});
  assert.equal(state.stamps[i],mask);
  assert.equal(count(state.stamps[i]),mask.toString(2).replaceAll('0','').length);
  assert.equal(state.returned[i],mask===31);
  assert.equal(state.id,id);
  assert.deepEqual({...state.parts},working);
 }
 for(let j=0;j<5;j++){
  completed[i]|=1<<j;
  const state=reload({id,parts:working,docked:true,stamps:completed,returned});
  assert.equal(state.stamps.reduce((sum,n)=>sum+count(n),0),++solved);
  assert.equal(state.returned[i],false,'Must travel home after completing missions');
 }
 returned[i]=true;
 const home=reload({id,parts:working,docked:false,stamps:completed,returned});
 assert(!home.docked&&home.returned[i]);
 assert.deepEqual([...home.returned],[...returned]);
}
assert.equal(attempts,810);
assert.equal(solved,50);
for(const invalid of [null,undefined,false,true,{},[],NaN,Infinity,-1,32,2.5,'1','__proto__']){
 const state=restore({id:invalid,docked:true,parts:Object.fromEntries(kinds.map(k=>[k,invalid])),
  stamps:worlds.map(()=>invalid),returned:worlds.map(()=>true)});
 assert(ids.includes(state.id)&&!state.docked);
 assert(Object.values(state.parts).every(k=>k===-1));
 assert(state.stamps.every(n=>n===0)&&state.returned.every(r=>!r));
}
console.log('Space · 10 destinations, 810 flight plans, 320 mission masks, 50 persistent missions, '+played+' adventure runs and local artwork in all 3 languages passed.');
