'use strict';
// Exercise a nested deployment, then stop the server: emulated offline mode
// can block the service worker itself on some WebKit test ports.
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {chromium,webkit}=require(process.env.PW_PATH||'playwright');
const preview=require('../scripts/preview-pwa.cjs');
const dist=path.resolve(__dirname,'../dist');
const host='127.0.0.1';
const locales=['es-419','en-US','pt-BR'];
const close=server=>new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
const listen=server=>new Promise(resolve=>server.listen(0,host,resolve));

function fixture(folder,interrupt){
 const server=preview(folder),handle=server.listeners('request')[0];
 const requests=[];
 let release=null;
 server.removeListener('request',handle);
 server.on('request',(req,res)=>{
  if(!req.url.startsWith('/workshop/'))return res.writeHead(404).end();
  req.url=req.url.slice('/workshop'.length);
  requests.push(req.url);
  if(release?.[req.url]){
   res.writeHead(200,{'Content-Type':'text/javascript','Cache-Control':'no-store'}).end(release[req.url]);
   return;
  }
  if(interrupt&&req.url==='/media/en-US-0.bin'){
   interrupt=false;
   res.writeHead(200).end('damaged');
  }else handle(req,res);
 });
 function publish(damaged){
  const newFile=fs.readFileSync(path.join(folder,'client.js'),'utf8')+'\nwindow.newEdition=true;';
  const sha=require('node:crypto').createHash('sha256').update(newFile).digest('hex');
  const script=fs.readFileSync(path.join(folder,'sw.js'),'utf8');
  const worker=script.replace(/"revision":"[a-f0-9]+"/,'"revision":"'+sha+'"')
   .replace(/"url":"client.js","size":\d+,"hash":"[a-f0-9]+"/,
    '"url":"client.js","size":'+Buffer.byteLength(newFile)+',"hash":"'+sha+'"');
  release={'/sw.js':worker,'/client.js':damaged?'corrupt':newFile};
 }
 return {server,requests,publish};
}

async function checkVoicePack(page,locale){
 const catalog=require('../src/laboratory/voice-catalog.cjs');
 const chapters=require('../locales/es-419/laboratory/chapters.json');
 const keys=[...Object.keys(catalog),...chapters.map((_,index)=>'howard.'+index)];
 // Check the bytes delivered through virtual URLs, including the start and end
 // of every pack. This catches shifted offsets even when the MP3 still decodes.
 const hashes=await page.evaluate(async ids=>{
  const result=[];
  for(const id of ids){
   const response=await fetch(workshopPWA.clip(id));
   if(!response.ok)throw Error(id);
   const bytes=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
   result.push(Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join(''));
  }
  return result;
 },keys);
 for(const [i,id] of keys.entries()){
  const source=locale==='es-419'?catalog[id]?.file||id.slice('howard.'.length)+'.mp3':id+'.mp3';
  const expected=fs.readFileSync(path.resolve(dist,'../assets/audio',locale,source));
  assert.equal(hashes[i],require('node:crypto').createHash('sha256').update(expected).digest('hex'),locale+' '+id);
 }
 console.log(locale,keys.length,'offline MP3 responses matched the original recordings');
}

async function checkMedia(page,locale,edge){
 const result=await page.evaluate(async()=>{
  async function sample(url,range){
   const response=await fetch(url,{headers:{Range:'bytes='+range}});
   return [response.status,response.headers.get('Content-Range'),(await response.arrayBuffer()).byteLength];
  }
  const clip=workshopAudio('pista-0'),movie=urlVideo('mp4');
  const audio=await fetch(clip);
  const bytes=await audio.arrayBuffer();
  // The Windows WebKit port ships without Web Audio. Validate the MP3
  // response there, and require actual audio decoding in the Edge run.
  const decoder=window.OfflineAudioContext&&new OfflineAudioContext(1,1,44100);
  const duration=decoder?(await decoder.decodeAudioData(bytes.slice(0))).duration:null;
  if(bytes.byteLength<1024||audio.headers.get('Content-Type')!=='audio/mpeg')throw Error('Missing MP3');
  return {clip,duration,probe:await sample(movie,'0-1'),end:await sample(movie,'-19'),
   seek:await sample(clip,'10-19'),invalid:await sample(clip,'999999999-')};
 });
 assert(result.clip.includes('/clips/'+locale+'/'));
 if(edge||result.duration!==null)assert(result.duration>0);
 else console.log('MP3 bytes checked, Web Audio unavailable in WebKit port');
 assert.deepEqual(result.probe,[206,'bytes 0-1/'+fs.statSync(path.join(dist,'pwa/media/intro.mp4')).size,2]);
 assert.equal(result.end[2],19);
 assert.deepEqual([result.seek[0],result.seek[2]],[206,10]);
 assert.equal(result.invalid[0],416);
}

async function play(page,locale,store,edge){
 await page.locator('#language').selectOption(locale);
 await page.locator('#play').tap();
 await page.waitForFunction(()=>window.workshopLocale&&window.workshopAudio&&window.actualizaciones);
 assert.equal(await page.evaluate(()=>workshopLocale),locale);
 assert.equal(await page.evaluate(()=>actualizaciones.store),store);
 await page.locator('#skip').tap();
 await page.evaluate(()=>muteVoice());
 await checkMedia(page,locale,edge);
 await page.locator('#wardrobe-open').tap();
 await page.locator('[data-closet-tab="hair"]').tap();
 await page.locator('#wardrobe [data-wear="2"]').tap();
 await page.locator('#wardrobe-apply').tap();
 assert.equal(await page.evaluate(()=>currentLook().hair),2);
 const frame=page.frameLocator('#game');
 for(const index of store?[12,9]:[0,1,2,3,4,5,6,7,8,10,12,'tren','tinta',9]){
  await page.evaluate(index=>{
   // A previous expedition has a stamp but predates the narrated discoveries.
   if(index===12){
    const previous=readSession('space.v1',null);
    if(!previous)saveSession('space.v1',{id:'mars',stamps:[0,0,0,2]});
   }
   if(typeof index==='string')openBook(index,'inicio');
   else openGame(index);
  },index);
  await frame.locator('body').waitFor({state:'attached'});
  await page.waitForFunction(()=>game.contentDocument?.body?.querySelector('button'));
  if(index===0)await page.evaluate(()=>award(0,0));
  if(index===12){
   const atlas=frame.locator('body[data-page="map"]');
   await atlas.waitFor();
   assert.equal(await atlas.evaluate(el=>el.ownerDocument.documentElement.lang),locale);
   await frame.locator('[data-act="planet-3"]').tap();
   const saved=await page.evaluate(()=>readSession('space.v1',null));
   await frame.locator('[data-act="facts"]').tap();
   await frame.locator('[data-discovery]').waitFor();
   assert.equal(await frame.locator('nav [data-act^="fact-"]').count(),1);
   await frame.locator('[data-act="listen"]').tap();
   await page.waitForFunction(()=>recording.src===workshopAudio('discovery-mars-1'));
   if(edge)await page.waitForFunction(()=>!recording.paused&&recording.currentTime>0);
   await frame.locator('[data-act="map"]').tap();
   assert.deepEqual(await page.evaluate(()=>readSession('space.v1',null)),saved,'Atlas playback changed a saved expedition');
   await frame.locator('[data-act="planet-5"]').tap();
   await frame.locator('[data-act="build"]').tap();
   await frame.locator('#replay').tap();
   await page.waitForFunction(()=>recording.src===workshopAudio('space-build'));
   if(edge)await page.waitForFunction(()=>!recording.paused&&recording.currentTime>0);
   assert.equal(await page.evaluate(()=>readSession('space.v1',null).id),'saturn');
   // The cabin and spacesuit only show Santiago after a suit is selected.
   await frame.locator('[data-act="part-3"]').tap();
   await frame.locator('[data-act="choice-2"]').tap();
   await frame.locator('.model-suit image.sw-style').waitFor({state:'attached'});
  }
  if(index===9){
   await frame.locator('#actualizarJuego').tap();
   await frame.locator('#actualizacion[open]').waitFor();
   assert.equal(await frame.locator('#buscarActualizacion').isVisible(),false);
   assert.equal((await frame.locator('#textoActualizacion').innerText()).includes('Microsoft Store'),store);
   await frame.locator('#cerrarActualizacion').tap();
  }
  await page.evaluate(()=>{home();if(cur===0)home()});
  await page.waitForFunction(()=>!game.contentDocument?.body?.querySelector('button'));
 }
}

async function test(engine,channel){
 const store=channel==='store',edge=engine===chromium;
 const {server,requests,publish}=fixture(path.join(dist,channel),!store);
 await listen(server);
 const url='http://'+host+':'+server.address().port+'/workshop/';
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'workshop-pwa-'));
 const errors=[];
 let context;
 async function launch(){
  context=await engine.launchPersistentContext(profile,{
   headless:true,
   ...(edge?{executablePath:process.env.EDGE_PATH,args:['--disable-gpu','--mute-audio']}:{}),
   hasTouch:true,isMobile:true,viewport:{width:820,height:1180},reducedMotion:'reduce'
  });
  context.on('weberror',event=>errors.push(event.error().message));
  context.setDefaultTimeout(45000);
 }
 try{
  await launch();
  let page=context.pages()[0]||await context.newPage();
  await page.goto(url);
  if(!store){
   await page.locator('#retry').waitFor();
   assert.equal(await page.locator('#play').isVisible(),false);
   await page.locator('#retry').tap();
  }
  await page.locator('#play').waitFor();
  assert.equal(requests.filter(name=>name==='/media/es-419-0.bin').length,1,'Resume from verified packs');
  assert.equal(requests.filter(name=>name==='/media/en-US-0.bin').length,store?1:2);
  // Simulate partial eviction, then repair and verify the missing entry.
  await page.evaluate(async()=>{
   const name=(await caches.keys()).find(key=>key.startsWith('santiago:'));
   const cache=await caches.open(name);
   if(!await cache.delete('./media/pt-BR-0.bin'))throw Error('Missing voice pack');
  });
  await page.reload();
  await page.locator('#play').waitFor();
  assert.equal(requests.filter(name=>name==='/media/pt-BR-0.bin').length,2);
  if(edge&&!store){
   await page.evaluate(()=>localStorage.setItem('test-save','keep'));
   const update=()=>page.evaluate(async()=>{
    const registration=await navigator.serviceWorker.ready;
    await registration.update();
    const worker=registration.installing||registration.waiting;
    if(!worker)return 'failed';
    return new Promise(resolve=>{
     function check(){
      if(worker.state==='redundant')resolve('failed');
      if(worker.state==='installed')resolve('waiting');
     }
     worker.addEventListener('statechange',check);check();
    });
   });
   publish(true);
   assert.equal(await update(),'failed');
   assert(!(await page.evaluate(async()=>(await (await fetch('./client.js')).text()).includes('newEdition'))));
   publish(false);
   assert.equal(await update(),'waiting');
   assert(!(await page.evaluate(async()=>(await (await fetch('./client.js')).text()).includes('newEdition'))));
   assert.equal(requests.filter(name=>name==='/media/es-419-0.bin').length,1,'Updates reuse unchanged media');
   await page.close();
   page=await context.newPage();
   await page.goto(url);
   await page.locator('#play').waitFor();
   await page.waitForFunction(async()=>(await (await fetch('./client.js')).text()).includes('newEdition'));
   assert.equal(await page.evaluate(()=>localStorage.getItem('test-save')),'keep');
   console.log('Failed update, staged activation, unchanged media and retained storage passed');
  }
  await close(server);
  for(const locale of store?['en-US']:locales){
   if(page)await page.close();
   page=await context.newPage();
   await page.goto(url+'?offline');
   await page.locator('#play').waitFor();
   await play(page,locale,store,edge);
   assert.equal(context.pages().length,1,'Expected one offline game window');
   if(edge&&!store)await checkVoicePack(page,locale);
   console.log(engine.name(),channel,locale,'offline, voice files, media ranges, games and updates passed');
  }
  if(!store){
   // Reopen a closed Edge profile, with the original server still stopped.
   if(edge){await context.close();await launch()}
   else await page.close();
   page=context.pages()[0]||await context.newPage();
   await page.goto(url);
   await page.locator('#play').tap();
   await page.waitForFunction(()=>window.workshopLocale);
   assert.equal(await page.evaluate(()=>workshopLocale),'pt-BR');
   assert(await page.evaluate(()=>progress(0)[0]),'Progress survives restart');
   assert.equal(await page.evaluate(()=>currentLook().hair),2,'Wardrobe survives an offline restart');
  }
  assert.deepEqual(errors,[]);
 }finally{
  if(server.listening)await close(server);
  await context?.close();
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:5});
 }
}

(async()=>{
 if(!process.argv.includes('--webkit-only')){
  await test(chromium,'pwa');
  await test(chromium,'store');
 }
 if(!process.argv.includes('--edge-only'))await test(webkit,'pwa');
})().catch(error=>{console.error(error);process.exitCode=1});
