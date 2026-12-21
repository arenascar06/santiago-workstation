'use strict';
// Edge sin red. No lee el perfil de la instalación ni la partida real.
const {chromium}=require(process.env.PW_PATH||'playwright');
const path=require('node:path'),assert=require('node:assert/strict'),{pathToFileURL}=require('node:url');
const archivo=path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html');
(async()=>{
 const b=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--js-flags=--jitless']});
 try{
  const p=await b.newPage({viewport:{width:1366,height:600},offline:true,reducedMotion:'reduce'});
  const errores=[];p.on('pageerror',e=>errores.push(e.message));p.setDefaultTimeout(12000);
  await p.addInitScript(()=>{Object.defineProperty(window,'WebAssembly',{value:undefined})});
  await p.goto(pathToFileURL(archivo).href,{timeout:60000});
  await p.click('#skip');
  await p.waitForFunction(()=>!document.getElementById('lab').inert);
  assert.equal(await p.locator('#estaciones [data-puerta]').count(),5);
  assert.equal(await p.evaluate(()=>media.hasAttribute('src')),false);
  await p.keyboard.press('Space');
  await p.waitForFunction(()=>aireLab);await p.waitForFunction(()=>!aireLab);
  const f=p.frameLocator('#game');
  for(const avion of [false,true]){
   await p.locator('[data-puerta="'+Number(avion)+'"] span').click();
   await p.click('[data-modo="libre"]');
   const tab=avion?'#parts button:last-child':'[data-familia="color"]';
   const opcion=avion?'#choices button':'#items [data-indice]';
   await f.locator(tab).focus();await p.keyboard.press('Enter');
   assert(await f.locator(tab).evaluate(el=>el===el.ownerDocument.activeElement),'El teclado debe seguir en Pintura');
   await p.keyboard.press('Tab');
   assert(await f.locator(opcion).first().evaluate(el=>el===el.ownerDocument.activeElement),'Tab debe llegar al primer color');
   await p.keyboard.press('Enter');
   assert(await f.locator(opcion).first().evaluate(el=>el===el.ownerDocument.activeElement),'Se conserva el foco al cambiar de color');
   await f.locator('#probarLibre').click();
   const marco=await (await p.locator('#game').elementHandle()).contentFrame();
   if(avion){
    await marco.waitForFunction(()=>!run.despegando&&run.h>0);
    const retrato=()=>marco.evaluate(()=>document.getElementById('santiagoPiloto').toDataURL());
    const inicial=await retrato(),km=await marco.evaluate(()=>run.km);
    await marco.waitForFunction(k=>run.km>k+.05,km);
    assert(inicial===await retrato(),'La cara y la bufanda deben quedarse quietas')
   }else{
    await p.keyboard.down('ArrowUp');await marco.waitForFunction(()=>run.vel>5);await p.keyboard.up('ArrowUp');
    assert.equal(await marco.evaluate(()=>run.fasePiloto),0)
   }
   await f.locator(avion?'#salirVuelo':'#back').click();
   await f.locator('header #inicio,header #home').first().click();
   await p.waitForSelector('#lab:visible')
  }
  assert.deepEqual(errores,[]);
  console.log('Sin WebAssembly · laboratorio, salto, teclado y movimiento reducido de los dos vehículos correctos.')
 }finally{await b.close()}
})().catch(e=>{console.error(e.stack.slice(0,600));process.exitCode=1});
