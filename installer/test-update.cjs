'use strict';
// Simulate a second release inside the isolated test installation.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process'),{once}=require('node:events'),{pathToFileURL}=require('node:url');
const wait=ms=>new Promise(done=>setTimeout(done,ms));
module.exports=async function testUpdates(chromium,pagePath,profile,testKey){
 const folder=path.dirname(pagePath),filePath=n=>path.join(folder,n);
 const game=fs.readFileSync(pagePath),start=game.subarray(0,1024).toString('utf8');
 const currentVersion=start.match(/name="taller-version" content="([\d.]+)"/)[1],parts=currentVersion.split('.').map(Number);
 const nextVersion=parts[0]+'.'+(parts[1]+10)+'.0';
 const marker='name="taller-version" content="',pos=game.indexOf(marker)+marker.length;
 const newGame=Buffer.concat([game.subarray(0,pos),Buffer.from(nextVersion),game.subarray(pos+currentVersion.length)]);
 const {indice:index}=require('../scripts/publish-portable.cjs').pack(newGame,nextVersion,testKey);
 const invalidIndex={...index,firma:(index.firma[0]==='A'?'B':'A')+index.firma.slice(1)};
 const errorLog=filePath('update-error.log');
 function checkLog(version,stage,code){
  const entry=fs.readFileSync(errorLog,'ascii').trimEnd();
  assert.match(entry,/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{7}Z version=[\d.-]+ stage=[a-z]+ code=[a-z]+$/);
  assert.equal(entry.slice(entry.indexOf(' ')), ' version='+version+' stage='+stage+' code='+code);
 }
 const startService=async()=>{
  const child=spawn(filePath('TallerSantiago.exe'),[],{windowsHide:true,stdio:'ignore',cwd:folder});
  const closed=once(child,'close');
  for(let i=0;i<200&&!fs.existsSync(filePath('session.txt'));i++)await wait(50);
  const fragment=fs.readFileSync(filePath('session.txt'),'utf8');
  assert.match(fragment,/^#taller=\d+\.[0-9a-f]{64}$/);
  return {fragment,stop:async()=>{
   fs.writeFileSync(filePath('stop.txt'),'');
   assert.equal((await closed)[0],0);
   for(const n of ['session.txt','stop.txt'])fs.unlinkSync(filePath(n))
  }}
 };
 const mockRelease=v=>({tag_name:'v'+v,draft:false,prerelease:false,body:'Santiago, explora una nueva pista.',assets:[{
  name:'Taller-Santiago-v'+v+'.html',size:newGame.length,digest:'sha256:'+index.datos.sha256,state:'uploaded',
  browser_download_url:'https://github.com/arenascar06/santiago-workstation/releases/download/v'+v+'/Taller-Santiago-v'+v+'.html'}]});
 fs.writeFileSync(filePath('fixture.release'),JSON.stringify(mockRelease(nextVersion)));
 fs.writeFileSync(filePath('fixture.html'),newGame);
 for(const height of [600,768]){
  const s=await startService();
  const ctx=await chromium.launchPersistentContext(profile,{channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,viewport:{width:1366,height}});
  try{
   const p=ctx.pages()[0]||await ctx.newPage(),errors=[];
   let network='offline',queries=0,installs=0,launches=0,indexRequests=0;
   p.setDefaultTimeout(10000);
   p.on('pageerror',e=>errors.push(e.message.slice(0,150)));
   await ctx.route(/^https?:/,async r=>{
    const url=new URL(r.request().url());
    if(url.origin==='http://127.0.0.1:'+s.fragment.split('=')[1].split('.')[0]){
     if(url.pathname.includes('/instalar/'))installs++;else launches++;
     return r.continue()
    }
    if(url.href==='https://api.github.com/repos/arenascar06/santiago-workstation/contents/indice.json?ref=taller-portatil-v'+nextVersion){
     indexRequests++;
     return r.fulfill({status:404,body:'',headers:{'Access-Control-Allow-Origin':'*'}})
    }
    if(url.origin+url.pathname!=='https://api.github.com/repos/arenascar06/santiago-workstation/releases'){
     errors.push(url.hostname);return r.abort()
    }
    queries++;
    if(network==='offline')return r.abort();
    const list=[mockRelease(currentVersion),mockRelease('0.0.1'),{...mockRelease('400.0.0'),draft:true},{...mockRelease('300.0.0'),prerelease:true},mockRelease('2.0.0-rc.1')];
    if(network==='incompatible')list.push({...mockRelease(nextVersion),assets:[]});
    if(network==='available')list.push(mockRelease(nextVersion),mockRelease(parts[0]+'.'+(parts[1]+2)+'.0'));
    return r.fulfill({json:list,headers:{'Access-Control-Allow-Origin':'*'}})
   });
   await p.addInitScript(()=>{if(window===top&&location.protocol==='file:')sessionStorage.setItem('tallerInventosRemake.intro.v2','1')});
   const url=pathToFileURL(pagePath).href;
   const f=p.frameLocator('#game'),openUpdater=async()=>{
    await p.click('#consola');await f.locator('#actualizarJuego').click();
    assert.equal(await f.locator('#versionLocal').innerText(),currentVersion)
   },checkForUpdates=()=>f.locator('#buscarActualizacion').click();
   await p.goto(url+s.fragment,{timeout:60000});
   assert(await p.evaluate(()=>actualizaciones.listo()),'The launcher did not confirm the initial startup');
   await openUpdater();assert.equal(queries,0);
   const before=await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]);
   assert(before[0].length&&before[1]);
   await checkForUpdates();await f.locator('#buscarActualizacion:visible').waitFor();
   assert.match(await f.locator('#estadoActualizacion').innerText(),/No se pudo/);
   network='current';await checkForUpdates();await f.getByText('Tu juego está al día',{exact:true}).waitFor();
   network='available';await checkForUpdates();await f.locator('#instalarActualizacion:visible').waitFor();
   assert.equal(await f.locator('#versionNueva').innerText(),nextVersion);assert(launches>0);
   await f.locator('#instalarActualizacion').click();await f.locator('#cancelarInstalacion').click();
   assert.equal(installs,0);
   const confirm=async()=>{await f.locator('#instalarActualizacion').click();await f.locator('#confirmarInstalacion').click()};
   fs.writeFileSync(filePath('fixture.index'),JSON.stringify(invalidIndex));
   // A blocked log file must not interfere with rejection or the next installation.
   if(height===600)fs.mkdirSync(errorLog);
   else fs.writeFileSync(errorLog,'discard this previous record');
   const rejection=p.waitForResponse(r=>r.request().method()==='POST'&&r.url().includes('/instalar/'));
   await confirm();await f.getByText('No se pudo instalar la actualización',{exact:true}).waitFor();
   assert.deepEqual(await (await rejection).json(),{ok:false,code:'validation'});
   if(height===600)fs.rmdirSync(errorLog);
   else checkLog(nextVersion,'index','validation');
   assert.equal(installs,1,'The request with an invalid signature must reach the launcher');
   assert(fs.readFileSync(pagePath).equals(game));assert(!fs.existsSync(pagePath+'.descarga'));
   fs.writeFileSync(filePath('fixture.index'),JSON.stringify(index));
   await checkForUpdates();await confirm();
   // This includes two Windows file replacements and the offline game reload.
   await p.getByText('¡Juego actualizado!',{exact:true}).waitFor({timeout:90000});
   assert.equal(await p.evaluate(()=>actualizaciones.version),nextVersion);
   assert.equal(installs,2);
   assert.deepEqual(await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]),before);
   assert(fs.readFileSync(pagePath+'.anterior').equals(game));assert(!fs.existsSync(pagePath+'.pendiente'));
   // Restore the baseline for the second run and portable update check.
   fs.copyFileSync(pagePath+'.anterior',pagePath);
   await p.goto('about:blank');await p.goto(url,{timeout:60000});await openUpdater();await checkForUpdates();
   if(await p.evaluate(()=>actualizaciones.portatil)){
    await f.getByText('No se pudo actualizar el juego',{exact:true}).waitFor();
    assert.equal(indexRequests,1);assert(await f.locator('#descargaManual').isHidden());
    assert.equal(await p.evaluate(()=>actualizaciones.version),currentVersion);
    assert(fs.readFileSync(pagePath).equals(game));
    assert.deepEqual(await p.evaluate(()=>[readSession('tren.v1',{}).ganados,localStorage.getItem('tallerInventosRemake.manual')]),before);
    network='incompatible';await checkForUpdates();
    await f.locator('#descargaManual:visible').waitFor();assert.equal(indexRequests,1)
   }else{
    await f.locator('#descargaManual:visible').waitFor();assert.equal(indexRequests,0)
   }
   assert(await f.locator('#instalarActualizacion').isHidden());
   assert.equal(installs,2);assert.deepEqual(errors,[]);
   console.log('Update · 1366×'+height,'offline, up to date, stable release, cancellation, invalid and valid signatures, reload, save and portable edition.')
  }finally{await ctx.close();await s.stop()}
 }
 // Interrupt the update after replacement but before startup confirmation.
 fs.copyFileSync(pagePath,pagePath+'.pendiente');fs.writeFileSync(pagePath,'interrupted');
 const s=await startService();
 try{
  assert(fs.readFileSync(pagePath).equals(game));
  checkLog('-','startup','startup');
  // If the old page confirms the wrong version, the rollback must preserve that diagnosis.
  const [port,token]=s.fragment.slice('#taller='.length).split('.');
  const post=async(action,version)=>{
   const r=await fetch('http://127.0.0.1:'+port+'/'+token+'/'+action+'/'+version,{method:'POST',headers:{Origin:'null'}});
   assert.equal(r.status,200);
   return r.json()
  };
  assert.deepEqual(await post('listo',currentVersion),{ok:true});
  assert.deepEqual(await post('instalar',nextVersion),{ok:true});
  assert.deepEqual(await post('listo',currentVersion),{ok:false,code:'startup'});
  checkLog(currentVersion,'startup','startup');
 }finally{await s.stop()}
 checkLog(currentVersion,'startup','startup');
 assert(fs.readFileSync(pagePath).equals(game));
 fs.unlinkSync(errorLog);
 for(const f of [filePath('fixture.html'),filePath('fixture.release'),filePath('fixture.index'),pagePath+'.anterior'])fs.unlinkSync(f)
};
