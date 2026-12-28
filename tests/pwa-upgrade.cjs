'use strict';
// node tests/pwa-upgrade.cjs path/to/previous/dist/pwa
// Install both revisions on the same loopback origin with a fresh profile per engine.
const {chromium,webkit}=require(process.env.PW_PATH||'playwright'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const preview=require('../scripts/preview-pwa.cjs');
const version=require('../package.json').version;
assert(process.argv[2],'Pass the original v2.2.0 or v2.3.0 PWA directory');
const gameVersion=p=>p.locator('meta[name="taller-version"]').getAttribute('content');
async function run(engine){
 const handler=folder=>preview(folder).listeners('request')[0];
 const before=handler(path.resolve(process.argv[2])),after=handler(path.join(__dirname,'../dist/pwa'));
 let published=false;
 const server=http.createServer((req,res)=>(published?after:before)(req,res));
 const b=await engine.launch(engine===webkit?{}:{executablePath:process.env.EDGE_PATH||undefined,args:['--mute-audio','--disable-gpu']});
 const close=()=>new Promise(r=>{server.close(r);server.closeAllConnections()});
 const portrait={width:768,height:1024},landscape={width:1024,height:768};
 const errors=[];
 try{
  const ctx=await b.newContext({viewport:portrait,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  ctx.setDefaultTimeout(25000);
  ctx.on('weberror',e=>errors.push(e.error().message.slice(0,140)));
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const boot=async first=>{
   const p=await ctx.newPage();
   await p.goto(url);
   await p.locator('#play').waitFor({timeout:90000});
   if(first)await p.locator('#language').selectOption('pt-BR');
   await p.tap('#play');await p.waitForFunction(()=>window.workshopLocale&&document.getElementById('skip'));
   if(await p.locator('#skip').isVisible())await p.tap('#skip');await p.locator('#lab').waitFor();
   assert.equal(await p.evaluate(()=>window.workshopLocale),'pt-BR');
   return p
  };
  const journal=async p=>{
   await p.tap('#consola');const f=p.frameLocator('#game');
   await f.locator('[data-page="2"]').tap();
   const entry=f.locator('#textoDiario');
   await entry.waitFor();return entry
  };
  const note='Uma ideia para o próximo voo.\nSol, céu, planetas e ação!';
  let p=await boot(true);
  const previous=await gameVersion(p);
  assert(['2.2.0','2.3.0'].includes(previous));
  assert.notEqual(previous,version);
  if(previous==='2.3.0'){
   await p.tap('#wardrobe-open');
   await p.tap('#wardrobe [data-closet-tab="hair"]');
   await p.tap('#wardrobe [data-wear="2"]');
   await p.tap('#wardrobe-apply');
   await p.locator('#wardrobe').waitFor({state:'hidden'});
   assert.equal(await p.evaluate(()=>window.currentLook().hair),2);
   await p.evaluate(()=>{
    const stamps=Array(10).fill(0),returned=Array(10).fill(false);
    stamps[3]=31;returned[3]=true;
    saveSession('space.v1',{id:'mars',parts:{},stamps,returned});
   });
  }
  for(const [j,i] of [[0,0],[5,2]]){
   await p.evaluate(j=>openGame(j),j);
   await p.frameLocator('#game').locator('header').first().waitFor();
   assert(await p.evaluate(([j,i])=>{award(j,i);return progress(j)[i]},[j,i]));
   await p.evaluate(()=>home());await p.locator('#lab').waitFor()
  }
  await p.evaluate(()=>saveSession('aventuraActiva.v1','tren'));
  const input=await journal(p);await input.fill(note);
  assert.equal(await input.inputValue(),note);
  await p.frameLocator('#game').locator('[data-page="0"]').tap();
  console.log(engine.name(),previous,'progress and note recorded');
  published=true;
  const staged=await p.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready;await reg.update();
   const worker=reg.installing||reg.waiting;
   if(!worker)return 'absent';
   return new Promise(resolve=>{
    const timeout=setTimeout(()=>resolve('timeout'),90000);
    function check(){
     if(['installed','activated','redundant'].includes(worker.state)){
      clearTimeout(timeout);resolve(worker.state)
     }
    }
    worker.addEventListener('statechange',check);check()
   });
  });
  console.log(engine.name(),'update',staged);
  assert(['installed','activated'].includes(staged));
  await p.close();
  // Everything after this point must work from the new local cache.
  await close();
  p=await boot(false);
  assert.equal(await gameVersion(p),version);
  assert(await p.evaluate(()=>!!window.howardTours));
  if(previous==='2.3.0'){
   assert.equal(await p.evaluate(()=>window.currentLook().hair),2);
   assert.deepEqual(await p.evaluate(()=>{
    const trip=readSession('space.v1',null);
    return [trip.stamps[3],trip.returned[3]]
   }),[31,true]);
  }
  assert.deepEqual(await p.evaluate(()=>[!!progress(0)[0],!!progress(5)[2],readSession('aventuraActiva.v1',null)]),[true,true,'tren']);
  await p.setViewportSize(landscape);
  const second=await journal(p);
  assert.equal(await second.inputValue(),note);
  const helper=p.frameLocator('#game').locator('#howard-tour-button[data-tour="control-journal"]');
  await helper.tap();
  await p.locator('#howard-next').waitFor();
  await p.waitForFunction(()=>recording.src===workshopAudio('guide-control-journal'));
  if(engine===chromium)await p.waitForFunction(()=>!recording.paused&&recording.currentTime>0);
  else assert(await p.evaluate(async()=>(await (await fetch(workshopAudio('guide-control-journal'))).arrayBuffer()).byteLength>4000));
  await p.setViewportSize(portrait);await p.tap('#howard-next');await p.tap('#howard-dismiss');
  assert.equal(await second.inputValue(),note);await p.close();
  p=await boot(false);
  assert.equal(await gameVersion(p),version);
  assert.equal(await (await journal(p)).inputValue(),note);
  assert.deepEqual(errors,[]);
  console.log(engine.name(),previous,'->',version,'PWA offline, language, progress, selected story, journal, guide audio, rotation and second launch OK');
 }finally{if(server.listening)await close();await b.close()}
}
(async()=>{
 for(const engine of [chromium,webkit]){
  try{await run(engine)}catch(e){console.error(engine.name(),e);process.exitCode=1}
 }
})();
