'use strict';
// node tests/edge-transfer.cjs [dist] [optional v2.1.0 desktop HTML] [--webkit]
// Use isolated profiles, a disposable desktop copy and a local-only preview.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url'),preview=require('../scripts/preview-pwa.cjs');
const {chromium,webkit}=require(process.env.PW_PATH||'playwright');
const useWebKit=process.argv.includes('--webkit');
const [folder,previous]=process.argv.slice(2).filter(arg=>arg!=='--webkit');
const dist=path.resolve(folder||path.join(__dirname,'../dist'));
const desktop=path.join(dist,'El taller de los inventos de Santiago.html');
const web=path.join(dist,'pwa');
const prefix='tallerInventosRemake.';
const errors=[];
const frame=page=>page.frameLocator('#game');
const open=async page=>{
 await page.locator('#consola').click();
 const room=frame(page);
 await room.locator('#familia').click();
 await room.locator('#transferirPartida').click();
 return room
};
const state=page=>page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort()));
async function profile(browser,isWeb){
 const context=await browser.newContext({offline:!isWeb,acceptDownloads:true,hasTouch:isWeb,viewport:{width:1024,height:768}});
 context.setDefaultTimeout(15000);
 context.setDefaultNavigationTimeout(90000);
 await context.addInitScript(()=>{
  if(window===parent)sessionStorage.setItem('tallerInventosRemake.intro.v2','1')
 });
 const page=await context.newPage();
 page.on('pageerror',error=>errors.push(error.stack?.slice(0,500)||error.message));
 return page
}
async function exportGame(browser){
 const page=await profile(browser,false);
 const folder=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'santiago-transfer-'));
 const game=path.join(folder,'Santiago.html');
 try{
  fs.copyFileSync(previous||desktop,game);
  await page.goto(pathToFileURL(game).href);
  await page.waitForFunction(()=>typeof saveSession==='function');
  await page.locator('#lab [data-language]').selectOption('pt-BR');
  await page.evaluate(()=>{
   localStorage.setItem('unrelated','private');
   saveSession('misiones-garaje.v1',[6,12]);
   saveSession('misiones-hangar.v1',[50]);
   saveSession('cielo.v1',{version:1,resueltos:['M01-01']});
   saveSession('tren.v1',{ganados:['R01-01']});
   saveSession('tinta.v1',{ganados:['D01-01']});
   saveSession('sala.diario.v1',[{fecha:'2025-03-10',texto:'Hoje vi as estrelas. ¡Qué día!'}]);
   photo('Plano','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><circle cx="5" cy="5" r="4"/></svg>');
   saveGame();closePanel()
  });
  if(previous){
   const oldState=await state(page);
   fs.copyFileSync(desktop,game);
   await page.reload();
   assert.deepEqual(await state(page),oldState)
  }
  const room=await open(page),button=room.locator('#prepararPartida');
  assert.equal((await button.textContent()).trim(),'Preparar arquivo');
  await button.click();
  await room.locator('#prepararPartida:enabled').waitFor();
  assert.equal((await button.textContent()).trim(),'Salvar arquivo',await room.locator('#estadoPartida').textContent());
  const [download]=await Promise.all([page.waitForEvent('download'),button.click()]);
  const file=fs.readFileSync(await download.path(),'utf8');
  const data=JSON.parse(file).datos;
  assert(!Object.hasOwn(data,'unrelated'));
  assert.equal(data[prefix+'language.v1'],'pt-BR');
  assert(data[prefix+'manual']&&data[prefix+'album.v1']&&data[prefix+'sala.diario.v1']);
  return file
 }finally{
  await page.context().close();
  fs.rmSync(game,{force:true});fs.rmdirSync(folder)
 }
}
async function rejectInvalid(page,file){
 // A damaged file, a valid checksum over an unknown key, a modified photo,
 // an invalid locale and an unsigned mission must all be refused before writing.
 const result=await page.evaluate(async({file,prefix})=>{
  const rejected=[];
  async function check(file){
   try{await saveTransfer.prepareImport(file);rejected.push(false)}catch{rejected.push(true)}
  }
  await check(new Blob(['{']));
  await check({size:16*1024*1024+1,text:()=>file});
  await check(new Blob([file.replace('Hoje','Hoje!')]));
  for(const mutate of [
   p=>p.datos.unrelated='false',
   p=>p.datos[prefix+'album.v1']='[{"title":"bad","img":"https://example.invalid"}]',
   p=>p.datos[prefix+'language.v1']='bad',
   p=>p.datos[prefix+'aventura.v1']='{"__proto__":{"bad":1}}',
   p=>p.extras={catalog:{tag_name:'misiones-v1',draft:false,prerelease:true,body:'invalid'},completed:[]}
  ]){
   const p=JSON.parse(file);mutate(p);
   const bytes=new TextEncoder().encode(JSON.stringify([p.fecha,p.origen,p.destino,p.datos,p.extras]));
   const hash=await crypto.subtle.digest('SHA-256',bytes);
   p.sello=Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
   await check(new Blob([JSON.stringify(p)]))
  }
  return rejected
 },{file,prefix});
 assert(result.every(Boolean),JSON.stringify(result))
}
async function testImport(browser,server,file){
 const url='http://127.0.0.1:'+server.address().port+'/';
 const page=await profile(browser,true);
 try{
  await page.goto(url);
  await page.locator('#play').waitFor({timeout:90000});
  // WebKit's network emulation can block service worker navigations.
  // Stop the origin itself so both engines must use the installed copy.
  await new Promise(resolve=>server.close(resolve));
  if(!useWebKit)await page.context().setOffline(true);
  await page.locator('#play').click();
  await page.waitForFunction(()=>window.saveTransfer&&typeof saveSession==='function');
  await page.locator('#lab [data-language]').selectOption('en-US');
  await page.evaluate(()=>{
   localStorage.setItem('unrelated','keep');
   saveSession('sala.diario.v1',[{fecha:'2025-03-12',texto:'My first day.'}])
  });
  const room=await open(page);
  assert.equal((await room.locator('#elegirPartida').textContent()).trim(),'Choose save file');
  const prior=await state(page);
  await rejectInvalid(page,file);
  const choose=()=>room.locator('#archivoPartida').setInputFiles({name:'game.json',mimeType:'application/json',buffer:Buffer.from(file)});
  await choose();
  await room.locator('#cancelarImportacion').click();
  assert.deepEqual(await state(page),prior);
  assert.equal(await page.evaluate(()=>saveTransfer.hasPrevious()),false);

  // Inject a quota failure at the largest entry after earlier writes succeeded.
  await page.evaluate(prefix=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(key,value){
    if(key===prefix+'manual'){Storage.prototype.setItem=set;throw new DOMException('Full','QuotaExceededError')}
    return set.call(this,key,value)
   }
  },prefix);
  await choose();await room.locator('#confirmarImportacion').click();
  await room.locator('#cancelarImportacion:enabled').waitFor();
  assert.deepEqual(await state(page),prior);
  assert.equal(await page.evaluate(()=>saveTransfer.hasPrevious()),false);
  await room.locator('#cancelarImportacion').click();

  await choose();
  await Promise.all([page.waitForEvent('load'),room.locator('#confirmarImportacion').click()]);
  await page.waitForFunction(()=>window.saveTransfer&&typeof saveSession==='function');
  const imported=await state(page);
  assert.deepEqual(imported,{...JSON.parse(file).datos,unrelated:'keep'});
  assert.equal(await page.evaluate(()=>workshopLocale),'pt-BR');
  await open(page);
  await room.locator('#deshacerImportacion').click();
  await Promise.all([page.waitForEvent('load'),room.locator('#confirmarImportacion').click()]);
  await page.waitForFunction(()=>window.saveTransfer&&typeof saveSession==='function');
  assert.deepEqual(await state(page),prior);
  await page.locator('#consola').click();
  await room.locator('#salirJuego').click();
  await room.locator('#confirmarSalida').click();
  await room.locator('#confirmarSalida').waitFor({state:'detached'});
  await room.locator('#tituloSalida').waitFor();
  assert(!page.isClosed());
  assert.equal(server.listening,false);
  if(!useWebKit)assert.equal(await page.evaluate(()=>navigator.onLine),false);
  await Promise.all([page.waitForEvent('load'),page.evaluate(()=>backup.borrar())]);
  await page.waitForFunction(()=>window.saveTransfer&&typeof saveSession==='function');
  assert.equal(await page.evaluate(()=>saveTransfer.hasPrevious()),false);
  assert.equal((await state(page)).unrelated,'keep')
 }finally{await page.context().close()}
}
async function run(){
 const browser=await chromium.launch({headless:true,channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--mute-audio']});
 const server=preview(web);
 try{
  const file=await exportGame(browser);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const target=useWebKit?await webkit.launch({headless:true}):browser;
  try{await testImport(target,server,file)}finally{if(useWebKit)await target.close()}
  assert.deepEqual(errors,[]);
  console.log('Desktop → offline PWA, private fields, language, invalid imports, cancellation, quota rollback, undo, exit and erasure passed.')
 }finally{if(server.listening)server.close();await browser.close()}
}
run().catch(error=>{console.error(error.stack?.slice(0,1500),errors);process.exitCode=1});
