// node tests/save-compatibility.cjs path/to/previous.html path/to/current.html
// Exercise the same file URL and Edge profile through an update and a rollback.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const [previous,current]=process.argv.slice(2);
assert(previous&&current,'Pass the previous desktop HTML and the current HTML in order.');
const version=require('../package.json').version;
const header=Buffer.alloc(1024),file=fs.openSync(previous,'r');
try{fs.readSync(file,header)}finally{fs.closeSync(file)}
const previousVersion=header.toString().match(/name="taller-version" content="([\d.]+)"/)?.[1];
assert(['2.0.0','2.1.0','2.2.0','2.3.0'].includes(previousVersion),'Use a 2.0.0, 2.1.0, 2.2.0 or 2.3.0 save');
const prefix='tallerInventosRemake.';
const firstEntry='Armé una lámpara y escuché el tren. ¡Qué día!';
const secondEntry=firstEntry+'\nTambién entregué mi primer paquete.';
const game=page=>page.frameLocator('#game');
const button=(scope,name)=>scope.getByRole('button',{name,exact:true});
const back=page=>game(page).getByText('Volver al laboratorio',{exact:true}).click();

async function session(folder,source,version,play){
 const file=path.join(folder,'Santiago.html');
 fs.copyFileSync(source,file);
 const context=await chromium.launchPersistentContext(path.join(folder,'profile'),{
  channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,offline:true,
  viewport:{width:1366,height:768},ignoreDefaultArgs:['about:blank'],serviceWorkers:'block',
  args:['--app='+pathToFileURL(file).href,'--mute-audio','--no-first-run','--disable-background-mode',
   '--no-default-browser-check','--autoplay-policy=no-user-gesture-required']
 });
 const failures=[];
 try{
  const page=context.pages()[0]||await context.waitForEvent('page');
  page.on('pageerror',error=>failures.push(error.message));
  page.on('request',request=>{if(/^https?:/.test(request.url()))failures.push('Unexpected network request')});
  page.setDefaultTimeout(20000);
  assert.equal(await page.locator('meta[name="taller-version"]').getAttribute('content'),version);
  await page.locator('#skip').click();
  await page.locator('#lab').waitFor();
  assert.equal(await page.evaluate(()=>navigator.onLine),false);
  await play(page);
  await button(game(page),'Guardar y salir').click();
  await Promise.all([page.waitForEvent('close'),button(game(page).getByRole('dialog'),'Guardar y salir').click()]);
  assert.deepEqual(failures,[]);
  console.log(version,'saved and exited offline');
 }finally{await context.close()}
}

async function snapshot(page){
 const data=await page.evaluate(prefix=>{
  const read=key=>JSON.parse(localStorage.getItem(prefix+key));
  return {wins:read('logros.v1'),missions:read('misiones.v1'),album:read('album.v1'),
   train:read('tren.v1'),journal:read('sala.diario.v1'),activity:read('sala.bitacora.v1'),backup:read('manual')}
 },prefix);
 assert.equal(data.album.length,1);
 assert.equal(data.train.decisiones.TR01,'TR01-B');
 assert(data.missions.includes('BD7300'));
 assert(data.backup.copia[prefix+'album.v1']);
 for(const key of ['sala.diario.v1','sala.bitacora.v1'])assert(!Object.hasOwn(data.backup.copia,prefix+key));
 return data;
}

async function checkSave(page,expected,count){
 assert.deepEqual(await snapshot(page),expected);
 await page.click('#mapa');
 assert.equal(await page.locator('#total').innerText(),count+' / 400');
 await page.click('#regreso');
 await page.click('#consola');
 const frame=game(page);
 await frame.locator('[data-page="4"]').click();
 const photo=frame.getByAltText('Diseño guardado');
 await photo.evaluate(img=>img.decode());
 assert.equal(await photo.getAttribute('src'),expected.album[0].img);
 await frame.locator('[data-page="2"]').click();
 await frame.getByLabel('Ver día').selectOption(expected.journal[0].fecha);
 const field=frame.locator('textarea');
 assert.equal(await field.inputValue(),expected.journal[0].texto);
 await frame.getByText('Aparatos',{exact:true}).waitFor();
}

async function createSave(page){
 const frame=game(page);
 await page.click('#mapa');
 await page.click('[data-open="7"]');
 for(const [slot,choice] of [1,2,0].entries())await frame.locator(`[data-slot="${slot}"][data-choice="${choice}"]`).click();
 await frame.locator('#run').click();
 await frame.locator('#next').waitFor();
 await frame.locator('#photo').click();
 await back(page);
 await page.click('[data-viaje="tren"]');
 await frame.locator('#saltarPresentacion').click();
 await frame.locator('[data-eleccion="TR01-B"]').click();
 await back(page);
 await page.click('#consola');
 await frame.locator('[data-page="2"]').click();
 await frame.locator('textarea').fill(firstEntry);
 await back(page);
 await page.click('#disco');
 await page.getByText('Partida guardada',{exact:true}).waitFor();
 await button(page,'Seguir jugando').click();
 await page.click('#consola');
}

async function extendSave(page){
 const frame=game(page);
 await frame.locator('textarea').fill(secondEntry);
 await back(page);
 await page.click('#mapa');
 await page.click('[data-open="2"]');
 // The first delivery earns a flag in the original 17-element progress array.
 for(const [direction,tiles] of [['U',[33,25]],['R',[17,18,19,20,21,22]]]){
  await frame.locator(`#tools button[value="${direction}"]`).click();
  for(const tile of tiles)await frame.locator('.tile').nth(tile).click()
 }
 await frame.locator('#play').click();
 await page.waitForFunction(key=>JSON.parse(localStorage.getItem(key))?.[8]===true,prefix+'logros.v1');
 await back(page);
 await page.click('#consola');
}

async function run(){
 const temp=fs.realpathSync(os.tmpdir());
 const folder=fs.mkdtempSync(path.join(temp,'taller-save-'));
 let before,after;
 try{
  await session(folder,previous,previousVersion,async page=>{
   await createSave(page);
   before=await snapshot(page);
   assert.equal(before.journal[0].texto,firstEntry);
  });
  await session(folder,current,version,async page=>{
   await checkSave(page,before,1);
   await extendSave(page);
   after=await snapshot(page);
   assert.equal(after.journal[0].texto,secondEntry);
   assert.deepEqual(after.backup,before.backup);
   assert.deepEqual(after.album,before.album);
   assert.deepEqual(after.train,before.train);
  });
  await session(folder,previous,previousVersion,page=>checkSave(page,after,2));
  console.log('Pass',previousVersion,'→',version,'→',previousVersion,'including diary, activity, story, wins, photo and manual backup.');
 }finally{
  assert.equal(path.dirname(fs.realpathSync(folder)),temp);
  fs.rmSync(folder,{recursive:true,force:true,maxRetries:8,retryDelay:250});
 }
}
run().catch(error=>{console.error(error);process.exitCode=1});
