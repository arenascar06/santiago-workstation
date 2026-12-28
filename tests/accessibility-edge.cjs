'use strict';
// Run Edge offline without reading the installed profile or the actual save.
const {chromium}=require(process.env.PW_PATH||'playwright');
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const sourceFile=path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html');
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--js-flags=--jitless']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:600},offline:true,reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{Object.defineProperty(window,'WebAssembly',{value:undefined})});
  await p.goto(pathToFileURL(sourceFile).href,{timeout:60000});
  await p.evaluate(()=>window.addEventListener('click',e=>{
   if(e.target.id==='skip')window.introHasFocus=document.getElementById('intro').contains(document.activeElement)
  },{once:true}));
  await p.click('#skip');
  assert.equal(await p.evaluate(()=>window.introHasFocus),false,'The first Space must jump, even before another frame is painted');
  await p.waitForFunction(()=>!document.getElementById('lab').inert);
  assert.equal(await p.locator('#estaciones [data-puerta]').count(),5);
  assert.equal(await p.evaluate(()=>average.hasAttribute('src')),false);
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>airLab);await p.waitForFunction(()=>!airLab);
  const f=p.frameLocator('#game');
  for(const localPlane of [false,true]){
   await p.locator('[data-puerta="'+Number(localPlane)+'"] span').click();
   await p.click('[data-modo="libre"]');
   const tab=localPlane?'#parts button:last-child':'[data-familia="color"]';
   const option=localPlane?'#choices button':'#items [data-indice]';
   await f.locator(tab).focus();await p.keyboard.press('Enter');
   assert(await f.locator(tab).evaluate(el=>el===el.ownerDocument.activeElement),'El teclado debe seguir en Pintura');
   await p.keyboard.press('Tab');
   assert(await f.locator(option).first().evaluate(el=>el===el.ownerDocument.activeElement),'Tab debe llegar al primer color');
   await p.keyboard.press('Enter');
   assert(await f.locator(option).first().evaluate(el=>el===el.ownerDocument.activeElement),'Se conserva el foco al cambiar de color');
   await f.locator('#probarLibre').click();
   const frame=await (await p.locator('#game').elementHandle()).contentFrame();
   if(localPlane){
    await frame.waitForFunction(()=>!run.despegando&&run.h>0);
    const portrait=()=>frame.evaluate(()=>document.getElementById('santiagoPiloto').toDataURL());
    const initial=await portrait(),km=await frame.evaluate(()=>run.km);
    await frame.waitForFunction(k=>run.km>k+.05,km);
    assert(initial===await portrait(),'La cara y la bufanda deben quedarse quietas')
   }else{
    await p.keyboard.down('ArrowUp');await frame.waitForFunction(()=>run.vel>5);await p.keyboard.up('ArrowUp');
    assert.equal(await frame.evaluate(()=>run.fasePiloto),0)
   }
   await f.locator(localPlane?'#salirVuelo':'#back').click();
   await f.locator('header #inicio,header #home').first().click();
   await p.waitForSelector('#lab:visible')
  }
  assert.deepEqual(errors,[]);
  console.log('Sin WebAssembly · laboratorio, salto, teclado y movimiento reducido de los dos vehículos correctos.')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
