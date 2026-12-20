'use strict';
const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
module.exports=async(browser,dir)=>{
 const p=await browser.newPage({viewport:{width:1366,height:600},offline:true,reducedMotion:'reduce'});
 const f=p.frameLocator('#game'),errores=[];
 p.on('pageerror',e=>errores.push(e.message));
 p.setDefaultTimeout(7000);
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href,{timeout:40000});
  await p.click('#skip');await p.click('#mapa');
  assert.equal(await p.locator('#listaJuegos svg.simbolo').count(),13);
  assert.equal(await p.locator('#cards [data-juego="6"]').count(),1);
  for(const j of [0,5])assert.equal(await p.locator(`[data-open="${j}"] b`).innerText(),'0 / 50');
  await p.click('#regreso');
  await p.evaluate(()=>{
   window.sonaron=[];
   const anterior=efecto;
   efecto=tipo=>{if(efectosActivos)sonaron.push(tipo);return anterior(tipo)};
   saveSession('misiones-garaje.v1',[6,6,7,0,51]);
   saveSession('misiones-hangar.v1',[9,20]);
  });
  await p.click('#mapa');
  assert.equal(await p.locator('#total').innerText(),'4 / 400');
  assert.deepEqual(await p.evaluate(()=>[avance('g0'),avance('g5')]),[2,2]);
  await p.click('#regreso');
  const volver=async()=>{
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
    const marco=p.frames()[1];
    await marco.waitForFunction(()=>document.querySelector('#prologo video').currentTime>.1);
    const pausa=await video.evaluate(v=>{v.pause();return v.currentTime});
    assert(await video.evaluate(v=>v.controls&&v.paused));
    await video.evaluate(v=>v.play());
    await marco.waitForFunction(t=>document.querySelector('#prologo video').currentTime>t+.1,pausa);
    await f.locator('#saltarPresentacion').click();
    await f.locator('#vozLibro').click();
    await f.locator('.verResumen').click();
    assert(await video.evaluate(v=>v.muted));
    await p.keyboard.press('Escape');
    await f.locator('#vozLibro').click();
   }
   await f.locator('.verResumen').waitFor();
   assert.equal(await f.locator('#prologo').count(),0);
   await volver();
   const abrir=async modo=>{
    await p.locator(`[data-puerta="${i}"] span`).click();
    await p.waitForSelector('#diario[open] [data-modo="libre"]');
    assert.match(await p.locator('[data-modo="historia"]').innerText(),/Historia activa/);
    await p.locator(`[data-modo="${modo}"]`).click();
   };
   await abrir('libre');
   await f.locator('header:visible').first().waitFor();
   await p.waitForFunction(id=>cur===id&&game.contentDocument.readyState==='complete',id);
   if(i===0)await f.locator('#free.active').waitFor();
   if(i===1)await f.locator('#free[aria-pressed=true]').waitFor();
   if(i===2)await p.waitForFunction(()=>game.contentDocument.querySelector('#mission')?.value==='-1');
   if(i<2){
    await f.locator('#missions').click();
    const tabs=i?'[data-group="9"]':'[data-act="grupo9"]';
    await f.locator(tabs).click();
    await f.locator(i?'[data-flight="50"]':'[data-act="reto50"]').click();
   }
   await volver();
   assert.equal(await p.evaluate(()=>activa),k);
   await abrir('historia');
   const area='RLDA'[i];
   await f.locator(`[data-juego="${area}01"]`).waitFor();
   assert.equal(await f.locator('[data-juego]').count(),10);
   await volver()
  }
  assert(await p.evaluate(()=>sonaron.length>=36&&clipsJuego.has('clic')));
  for(const [cap,objetivo,lista] of [[1,1,'[data-ruta]'],[5,2,'[data-contract]']]){
   await p.evaluate(n=>mostrarPlan(n),cap);
   await p.click('[data-objetivo="'+objetivo+'"]');
   await f.locator(lista).first().waitFor();
   assert.equal(await f.locator(lista+' .selloEntrega').count(),18);
   assert(await f.locator(lista).last().evaluate(b=>b.getBoundingClientRect().bottom<=innerHeight+1));
   await f.locator(lista).first().click();await volver()
  }
  await p.click('#efectos');
  const n=await p.evaluate(()=>sonaron.length);
  await p.click('#mapa');await p.click('#regreso');
  assert.equal(await p.evaluate(()=>sonaron.length),n);
  assert.deepEqual(errores,[]);
  console.log('Modos · 4 estaciones libres, 4 actividades de historia, misión 50 en ambos vehículos, iconos, efectos y guardados separados.')
 }catch(e){await p.screenshot({path:join(dir,'fallo-modos.png')});throw e}
 finally{await p.context().close()}
}
