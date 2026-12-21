'use strict';
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
const assert=require('node:assert/strict');
const viewport={width:1366,height:768};
const file=name=>pathToFileURL(path.join(__dirname,'../dist',name+'.html')).href;
async function probar(browser,dir){
 assert.equal(browser.browserType().name(),chromium.name());
 fs.mkdirSync(dir,{recursive:true});
 const fallos=[];
 async function aislada(nombre,fn){
  const contexto=await browser.newContext({viewport,deviceScaleFactor:1,offline:true});
  try{
   await contexto.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
   const page=await contexto.newPage();
   page.on('pageerror',err=>fallos.push(String(err).slice(0,350)));
   page.on('request',req=>{if(/^https?:/.test(req.url()))fallos.push('Petición externa '+req.url().slice(0,100))});
   await page.goto(file(nombre),{waitUntil:'load',timeout:90000});
   assert.equal(await page.evaluate(()=>innerWidth===1366&&innerHeight===768),true);
   try{await fn(page)}
   catch(err){
    await page.screenshot({path:path.join(dir,'fallo-'+nombre+'.png')}).catch(()=>{});
    throw err;
   }
  }finally{await contexto.close()}
 }
 await aislada('El taller de los inventos de Santiago',async page=>{
  async function mapa(){
   await page.locator('#estaciones [data-puerta="0"]:visible,#taller:visible').first().waitFor();
   if(!await page.locator('#taller').isVisible())await page.locator('#mapa').click();
   await page.locator('#taller').waitFor();
  }
  const foto=nombre=>page.screenshot({path:path.join(dir,nombre+'.png')});
  async function abrir(j){
   const boton=page.locator('[data-open="'+j+'"]').first();
   if(await boton.isVisible())await boton.click();
   else await page.evaluate(indice=>window.openGame(indice),j);
   await page.waitForFunction(()=>{
    const game=document.getElementById('game');
    const doc=game?.contentDocument;
    return game?.offsetWidth>0&&doc?.readyState==='complete'&&doc.body?.children.length>0;
   });
   const frame=await (await page.locator('#game').elementHandle()).contentFrame();
   assert.ok(frame);
   await frame.evaluate(async()=>{await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))});
   return frame;
  }
  async function logrado(j,k){
   await page.waitForFunction(([m,i])=>window.progress(m)[i]===true,[j,k],{timeout:18000});
  }
  await mapa();
  await page.evaluate(async()=>{await document.fonts.ready});
  await foto('menu');
  for(let j=0;j<8;j++){
   const frame=await abrir(j);
   await foto('mod'+j);
   if(j===5){
    await frame.locator('#missions').click();await frame.locator('[data-flight="3"]').click();
    await frame.locator('#photo').click();
    await frame.locator('#run').click();
    await frame.locator('#skip').click();
    await page.waitForFunction(()=>window.progress(5).some(Boolean),null,{timeout:15000});
   }
   if(j===6){
    const cinta=frame.locator('[data-part="cinta"]');
    await cinta.click();await cinta.click();
    assert.equal(await frame.locator('[data-slot]').count(),5);
    await frame.locator('#play').click();
    await frame.locator('#play').click();
    assert.equal(await frame.locator('#mission').isDisabled(),true);
    assert.equal(await cinta.isDisabled(),true);
    await frame.locator('#reset').click();
    assert.equal(await cinta.isEnabled(),true);
    for(let i=0;i<25;i++)await frame.locator('#step').click();
    await frame.locator('#next').waitFor({timeout:30000});
    await logrado(6,0);
    assert.equal(await frame.locator('#energy').textContent(),'30 / 30');
    await frame.locator('#photo').click();
    assert.match(await frame.locator('#log').textContent(),/Foto guardada/);
    await frame.locator('#mission').selectOption('-1');
    assert.equal(await frame.locator('[data-slot]').count(),0);
    await frame.locator('#mission').selectOption('0');
    assert.equal(await frame.locator('[data-slot]').count(),5);
   }
   if(j===7){
    for(const [slot,choice] of [1,2,0].entries())await frame.locator(`[data-slot="${slot}"][data-choice="${choice}"]`).click();
    await frame.locator('#run').click();
    await logrado(7,0);
    await frame.locator('#photo').click();
   }
   if(j>=5){
    await foto('resultado'+j);
    await page.waitForFunction(n=>window.album().length===n,j-4,{timeout:6000});
    await frame.locator('#home').click();
   }else{
    await page.evaluate(()=>window.home());
    if(j===4){
     await page.waitForFunction(()=>document.getElementById('game').title==='Garaje'&&document.getElementById('game').contentDocument?.getElementById('items')?.children.length===4);
     await page.evaluate(()=>window.home());
    }
   }
   await mapa();
   await page.locator('#game').waitFor({state:'hidden'});
  }
  const antes=await page.evaluate(()=>[5,6,7].map(j=>window.progress(j)));
  assert.deepEqual(antes.map(a=>a.filter(Boolean).length),[1,1,1]);
  await page.reload({waitUntil:'load',timeout:90000});
  await mapa();
  assert.deepEqual(await page.evaluate(()=>[5,6,7].map(j=>window.progress(j))),antes);
  const fotos=await page.evaluate(async()=>{
   const fotos=window.album();
   for(const item of fotos){
    const imagen=new Image();
    imagen.src=item.img;
    await imagen.decode();
   }
   return fotos.length;
  });
  assert.equal(fotos,3);
  const maquina=await abrir(6);
  assert.equal(await maquina.locator('[data-slot]').count(),5);
  await maquina.locator('#home').click();
  await mapa();
  async function comprobarPanel(){
   await page.locator('#taller').waitFor();
   assert.equal(await page.locator('#taller [data-open]:visible').count(),8);
   for(const id of ['#taller','#cards']){
     const medidas=await page.locator(id).evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
     assert.ok(medidas.every(d=>d<=1),id+' se desborda '+medidas.join(' × '));
   }
  }
  async function comprobarRegreso(){
   await page.locator('#taller').waitFor({state:'hidden'});
   await page.locator('#lab').waitFor();
  }
  await comprobarPanel();
  await page.keyboard.press('Escape');
  await comprobarRegreso();
  await page.locator('#mapa').click();
  await comprobarPanel();
  await page.locator('#regreso').click();
  await comprobarRegreso();
  await page.locator('[data-viaje="tren"]').click();
  await page.frameLocator('#game').locator('#saltarPresentacion').click();
  await page.frameLocator('#game').locator('.barraLibro button').first().click();
  await comprobarRegreso();
  await page.locator('#mapa').click();
  await comprobarPanel();
  for(const id of ['#mapaTren','#mapaTinta','#cielo','#mapaLibre','#sala'])assert(await page.locator(id).isVisible(),id);
 });
 // verificar.html crea una partida artificial y necesita su propio perfil desechable.
 await aislada('verificar',async page=>{
  const resultado=page.locator('#resultado');
  await resultado.waitFor({timeout:90000});
  const informe=await resultado.textContent();
  fs.writeFileSync(path.join(dir,'verificar.txt'),informe);
  await page.screenshot({path:path.join(dir,'verificar.png')});
  assert.match(informe,/^CORRECTO/,informe);
 });
 assert.deepEqual(fallos,[]);
 console.log('Edge · menú, módulos 0 a 7, tres victorias, fotos, recarga y verificar.html en contextos independientes');
}
module.exports=probar;
