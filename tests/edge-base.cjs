'use strict';
const {chromium}=require(process.env.PW_PATH||'playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path'),fs=require('node:fs');
const assert=require('node:assert/strict');
const viewport={width:1366,height:768};
const file=name=>pathToFileURL(path.join(__dirname,'../dist',name+'.html')).href;
async function tryOut(browser,dir){
 assert.equal(browser.browserType().name(),chromium.name());
 fs.mkdirSync(dir,{recursive:true});
 const failures=[];
 async function isolated(name,fn){
  const context=await browser.newContext({viewport,deviceScaleFactor:1,offline:true});
  try{
   await context.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
   const page=await context.newPage();
   page.on('pageerror',err=>failures.push(String(err).slice(0,350)));
   page.on('request',req=>{if(/^https?:/.test(req.url()))failures.push('Petición externa '+req.url().slice(0,100))});
   await page.goto(file(name),{waitUntil:'load',timeout:90000});
   assert.equal(await page.evaluate(()=>innerWidth===1366&&innerHeight===768),true);
   try{await fn(page)}
   catch(err){
    await page.screenshot({path:path.join(dir,'fallo-'+name+'.png')}).catch(()=>{});
    throw err;
   }
  }finally{await context.close()}
 }
 await isolated('El taller de los inventos de Santiago',async page=>{
  async function map(){
   await page.locator('#estaciones [data-puerta="0"]:visible,#taller:visible').first().waitFor();
   if(!await page.locator('#taller').isVisible())await page.locator('#mapa').click();
   await page.locator('#taller').waitFor();
  }
  const photo=name=>page.screenshot({path:path.join(dir,name+'.png')});
  async function openPanel(j){
   const button=page.locator('[data-open="'+j+'"]').first();
   if(await button.isVisible())await button.click();
   else await page.evaluate(index=>window.openGame(index),j);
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
  async function achieved(j,k){
   await page.waitForFunction(([m,i])=>window.progress(m)[i]===true,[j,k],{timeout:18000});
  }
  await map();
  await page.evaluate(async()=>{await document.fonts.ready});
  await photo('menu');
  for(let j=0;j<8;j++){
   const frame=await openPanel(j);
   await photo('mod'+j);
   if(j===2){
    await frame.locator('#ayuda').click();
    await frame.locator('#pistas[open]').waitFor();
    await page.keyboard.press('Escape');
    await frame.locator('#pistas').waitFor({state:'hidden'});
    assert.equal(await page.evaluate(()=>cur),2,'Escape closes the rules, keeping the route open');
   }
   if(j===3){
    await frame.locator('.pieces button').first().click();
    assert.equal(await frame.locator('.pieces [aria-pressed=true]').count(),1);
    await page.keyboard.press('Escape');
    assert.equal(await page.evaluate(()=>cur),3,'Escape cancels the part, keeping the circuit open');
    assert.equal(await frame.locator('.pieces [aria-pressed=true]').count(),0);
   }
   if(j===5){
    await frame.locator('#missions').click();await frame.locator('[data-flight="3"]').click();
    await frame.locator('#photo').click();
    await frame.locator('#run').click();
    await frame.locator('#skip').click();
    await page.waitForFunction(()=>window.progress(5).some(Boolean),null,{timeout:15000});
   }
   if(j===6){
    const belt=frame.locator('[data-part="cinta"]');
    await belt.click();await belt.click();
    assert.equal(await frame.locator('[data-slot]').count(),5);
    await frame.locator('#play').click();
    await frame.locator('#play').click();
    assert.equal(await frame.locator('#mission').isDisabled(),true);
    assert.equal(await belt.isDisabled(),true);
    await frame.locator('#reset').click();
    assert.equal(await belt.isEnabled(),true);
    for(let i=0;i<25;i++)await frame.locator('#step').click();
    await frame.locator('#next').waitFor({timeout:30000});
    await achieved(6,0);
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
    await achieved(7,0);
    await frame.locator('#photo').click();
   }
   if(j>=5){
    await photo('resultado'+j);
    await page.waitForFunction(n=>window.album().length===n,j-4,{timeout:6000});
    await frame.locator('#home').click();
   }else{
    await page.evaluate(()=>window.home());
    if(j===4){
     await page.waitForFunction(()=>document.getElementById('game').title==='Garaje'&&document.getElementById('game').contentDocument?.getElementById('items')?.children.length===4);
     await page.evaluate(()=>window.home());
    }
   }
   await map();
   await page.locator('#game').waitFor({state:'hidden'});
  }
  const before=await page.evaluate(()=>[5,6,7].map(j=>window.progress(j)));
  assert.deepEqual(before.map(a=>a.filter(Boolean).length),[1,1,1]);
  await page.reload({waitUntil:'load',timeout:90000});
  await map();
  assert.deepEqual(await page.evaluate(()=>[5,6,7].map(j=>window.progress(j))),before);
  const photos=await page.evaluate(async()=>{
   const photos=window.album();
   for(const item of photos){
    const image=new Image();
    image.src=item.img;
    await image.decode();
   }
   return photos.length;
  });
  assert.equal(photos,3);
  const machine=await openPanel(6);
  assert.equal(await machine.locator('[data-slot]').count(),5);
  await machine.locator('#home').click();
  await map();
  async function checkPanel(){
   await page.locator('#taller').waitFor();
   assert.equal(await page.locator('#taller [data-open]:visible').count(),8);
   for(const id of ['#taller','#cards']){
     const measurements=await page.locator(id).evaluate(n=>[n.scrollWidth-n.clientWidth,n.scrollHeight-n.clientHeight]);
     assert.ok(measurements.every(d=>d<=1),id+' se desborda '+measurements.join(' × '));
   }
  }
  async function checkReturnTrip(){
   await page.locator('#taller').waitFor({state:'hidden'});
   await page.locator('#lab').waitFor();
  }
  await checkPanel();
  await page.keyboard.press('Escape');
  await checkReturnTrip();
  await page.locator('#mapa').click();
  await checkPanel();
  await page.locator('#regreso').click();
  await checkReturnTrip();
  await page.locator('[data-viaje="tren"]').click();
  await page.frameLocator('#game').locator('#saltarPresentacion').click();
  await page.frameLocator('#game').locator('.barraLibro button').first().click();
  await checkReturnTrip();
  await page.locator('#mapa').click();
  await checkPanel();
  for(const id of ['#mapaTren','#mapaTinta','#cielo','#mapaLibre','#sala'])assert(await page.locator(id).isVisible(),id);
 });
 // verificar.html creates a synthetic save and requires its own disposable profile.
 await isolated('verificar',async page=>{
  const result=page.locator('#resultado');
  await result.waitFor({timeout:90000});
  const report=await result.textContent();
  fs.writeFileSync(path.join(dir,'verificar.txt'),report);
  await page.screenshot({path:path.join(dir,'verificar.png')});
  assert.match(report,/^PASS/,report);
 });
 assert.deepEqual(failures,[]);
 console.log('Edge · menú, módulos 0 a 7, tres victorias, fotos, recarga y verificar.html en contextos independientes');
}
module.exports=tryOut;
