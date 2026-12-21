'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
async function testFree(p,f,localPlane){
 const frame=await (await p.locator('#game').elementHandle()).contentFrame();
 const click=sel=>f.locator(sel).click();
 const lookupKey=localPlane?'taller.remake.aviacion.v1':'TallerRemake.garaje.v1';
 const state=()=>frame.evaluate(k=>localStorage.getItem(k),lookupKey);
 // A visible change must stay with the vehicle and be present on the workbench upon return.
 await click(localPlane?'#parts button:last-child':'[data-familia="color"]');
 await click(localPlane?'#choices button:nth-child(2)':'[data-indice="1"]');
 const before=await state();
 // Record the animation phase being drawn without replacing the character or changing the clock.
 await p.emulateMedia({reducedMotion:'no-preference'});
 await frame.evaluate(()=>{
  const original=drawDriver;
  drawDriver=(ctx,phase,flight=false)=>{
   original(ctx,phase,flight);
   const {width,height}=ctx.canvas.getBoundingClientRect();
   window.visiblePilot={phase,flight,visible:width>0&&height>0}
  }
 });
 const checkPause=async()=>{
  const last=await frame.evaluate(()=>window.visiblePilot.phase);
  await frame.evaluate(()=>new Promise(end=>requestAnimationFrame(()=>requestAnimationFrame(()=>end()))));
  assert.equal(await frame.evaluate(()=>window.visiblePilot.phase),last)
 };
 await click('#probarLibre');
 assert.equal(await frame.evaluate(()=>run.libre),true);
 const first=await frame.evaluate(()=>window.visiblePilot);
 assert(first.visible&&first.flight===localPlane&&Number.isFinite(first.phase));
 if(localPlane){
  await frame.waitForFunction(()=>!run.despegando&&run.h>0);
  const altitude=await frame.evaluate(()=>run.h);
  await p.keyboard.down('ArrowUp');
  await frame.waitForFunction(h=>run.h>h+100,altitude);
  await p.keyboard.up('ArrowUp');await click('#pausaLibre');
  assert(await frame.evaluate(()=>run.paused));
  assert.notEqual(await frame.evaluate(()=>window.visiblePilot.phase),first.phase);
  await checkPause();
  await click('#pausaLibre');
  await p.keyboard.down('ArrowDown');
  await frame.waitForFunction(()=>run.h===0&&run.vel===0);
  await p.keyboard.up('ArrowDown');
  assert.match(await f.locator('#faseLibre').innerText(),/Aterrizaste/);
  await click('#repetirLibre');await click('#salirVuelo')
 }else{
  await frame.waitForFunction(()=>!raf);
  await p.keyboard.down('ArrowUp');
  await frame.waitForFunction(()=>run.vel>5);
  assert.notEqual(await frame.evaluate(()=>window.visiblePilot.phase),first.phase);
  await p.keyboard.up('ArrowUp');await p.keyboard.down('ArrowDown');
  await frame.waitForFunction(()=>!run.vel&&!raf);
  await p.keyboard.up('ArrowDown');
  const stopped=await frame.evaluate(()=>run.x);
  await p.keyboard.down('ArrowUp');
  await frame.waitForFunction(x=>run.x>x,stopped);
  await p.keyboard.up('ArrowUp');
  for(let i=1;i<=6;i++){
   assert.equal(await frame.evaluate(()=>run.n),i);
   await click('#cambiarPista')
  }
  // Crossing a zone's finish line must not open results or grant rewards.
  await frame.evaluate(()=>{run.x=run.meta-.01});
  await p.keyboard.down('ArrowUp');await frame.waitForFunction(()=>run.x>run.meta);
  await p.keyboard.up('ArrowUp');await click('#pause');
  assert(await frame.evaluate(()=>paused&&!run.fin));
  await checkPause();
  await click('#rerun');await click('#back')
 }
 await p.emulateMedia({reducedMotion:'reduce'});
 assert.equal(await state(),before);
 await f.locator('#probarLibre').waitFor()
}
module.exports=async(browser,dir)=>{
 const p=await browser.newPage({viewport:{width:1366,height:600},offline:true,reducedMotion:'reduce'});
 const f=p.frameLocator('#game'),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.setDefaultTimeout(7000);
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href,{timeout:40000});
  await p.click('#skip');await p.click('#mapa');
  assert.equal(await p.locator('#listaJuegos svg.simbolo').count(),13);
  assert.equal(await p.locator('#cards [data-juego="6"]').count(),1);
  for(const j of [0,5])assert.equal(await p.locator(`[data-open="${j}"] b`).innerText(),'0 / 50');
  await p.click('#regreso');
  await p.evaluate(()=>{
   window.playedSounds=[];
   const previous=effect;
   effect=type=>{if(effectsActive)window.playedSounds.push(type);return previous(type)};
   saveSession('misiones-garaje.v1',[6,6,7,0,51]);
   saveSession('misiones-hangar.v1',[9,20]);
  });
  await p.click('#mapa');
  assert.equal(await p.locator('#total').innerText(),'4 / 400');
  assert.deepEqual(await p.evaluate(()=>[progressState('g0'),progressState('g5')]),[2,2]);
  await p.click('#regreso');
  const back=async()=>{
   await f.locator('header #inicio,header #home,.barraLibro button').first().click();
   await p.waitForSelector('#lab:visible')
  };
  for(const [i,id] of [0,5,6,7].entries()){
   const k=i<2?'tren':'tinta';
   await p.click(`[data-viaje="${k}"]`);
   await f.locator('#nombreLibro').waitFor();
   if(i%2===0){
    const video=f.locator('#prologo[open] video');
    await video.waitFor();
    const frame=p.frames()[1];
    await frame.waitForFunction(()=>document.querySelector('#prologo video').currentTime>.1);
    const pause=await video.evaluate(v=>{v.pause();return v.currentTime});
    assert(await video.evaluate(v=>v.controls&&v.paused));
    await video.evaluate(v=>v.play());
    await frame.waitForFunction(t=>document.querySelector('#prologo video').currentTime>t+.1,pause);
    await f.locator('#saltarPresentacion').click();
    await f.locator('#vozLibro').click();
    await f.locator('.verResumen').click();
    assert(await video.evaluate(v=>v.muted));
    await p.keyboard.press('Escape');
    await f.locator('#vozLibro').click();
   }
   await f.locator('.verResumen').waitFor();
   assert.equal(await f.locator('#prologo').count(),0);
   await back();
   const openPanel=async mode=>{
    await p.locator(`[data-puerta="${i}"] span`).click();
    await p.waitForSelector('#diario[open] [data-modo="libre"]');
    assert.match(await p.locator('[data-modo="historia"]').innerText(),/Historia activa/);
    await p.locator(`[data-modo="${mode}"]`).click();
   };
   await openPanel('libre');
   await f.locator('header:visible').first().waitFor();
   await p.waitForFunction(id=>cur===id&&game.contentDocument.readyState==='complete',id);
   if(i===0)await f.locator('#free.active').waitFor();
   if(i===1)await f.locator('#free[aria-pressed=true]').waitFor();
   if(i===2)await p.waitForFunction(()=>game.contentDocument.querySelector('#mission')?.value==='-1');
   if(i<2){
    await testFree(p,f,i===1);
    await f.locator('#missions').click();
    const tabs=i?'[data-group="9"]':'[data-act="grupo9"]';
    await f.locator(tabs).click();
    await f.locator(i?'[data-flight="50"]':'[data-act="reto50"]').click();
    const title=await f.locator('#title').innerText();
    await f.locator('#probarLibre').click();await p.keyboard.press('Escape');
    await f.locator('#probarLibre').waitFor();
    assert.equal(await f.locator('#title').innerText(),title,'La prueba libre conserva la misión en curso');
   }
   await back();
   assert.equal(await p.evaluate(()=>isActive),k);
   await openPanel('historia');
   const area='RLDA'[i];
   await f.locator(`[data-juego="${area}01"]`).waitFor();
   assert.equal(await f.locator('[data-juego]').count(),10);
   await back()
  }
  assert(await p.evaluate(()=>window.playedSounds.length>=36&&clipsGame.has('clic')));
  for(const [cap,targetValue,itemList] of [[1,1,'[data-ruta]'],[5,2,'[data-contract]']]){
   await p.evaluate(n=>showPlan(n),cap);
   await p.click('[data-objetivo="'+targetValue+'"]');
   await f.locator(itemList).first().waitFor();
   assert.equal(await f.locator(itemList+' .selloEntrega').count(),18);
   assert(await f.locator(itemList).last().evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
   await f.locator(itemList).first().click();await back()
  }
  await p.click('#efectos');
  const n=await p.evaluate(()=>window.playedSounds.length);
  await p.click('#mapa');await p.click('#regreso');
  assert.equal(await p.evaluate(()=>window.playedSounds.length),n);
  assert.deepEqual(errors,[]);
  console.log('Modos · conducción y vuelo libre, 4 estaciones libres, 4 actividades de historia, misión 50 en ambos vehículos, iconos, efectos y guardados separados.')
 }catch(e){await p.screenshot({path:join(dir,'fallo-modos.png')});throw e}
 finally{await p.context().close()}
}
