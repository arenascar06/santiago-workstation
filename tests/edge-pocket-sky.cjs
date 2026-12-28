async function checkPocketSky(browser,dir){
 const {join}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
 const c=await browser.newContext({viewport:{width:1366,height:768},offline:true,reducedMotion:'reduce'});
 await c.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const page=await c.newPage(),errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 await page.goto(url,{timeout:90000});const fr=page.frameLocator('#game');
 const photo=name=>page.screenshot({path:join(dir,name+'.png'),timeout:25000});
 const click=async sel=>fr.locator(sel).first().click();
 const openPanel=async()=>{
  await page.waitForSelector('#estaciones [data-puerta="0"]');
  await page.locator('#mapa').click();await page.locator('#cielo').click();await fr.locator('header').waitFor()
 };
 const square=()=>fr.getByRole('button',{name:'Plaza',exact:true}).click();
 async function enter(s,part='strong'){
  const tent=fr.locator('[data-portal="'+s+'"]'),name=await tent.locator('strong').innerText();
  await tent.locator(part).click();
  assert.equal(await fr.locator('#entrar').count(),0,name+' todavía exige pulsar Entrar');
  const games=await fr.locator('[data-banco]:visible').evaluateAll(bs=>bs.map(b=>b.dataset.banco));
  assert.deepEqual(games,Array.from({length:10},(_,i)=>s+String(i+1).padStart(2,'0')),name+' · catálogo con un clic');
  assert.equal(await fr.locator('.mapaCielo h2').innerText(),name)
 }
 try{
 await openPanel();await click('#saltarIntroCielo');await fr.locator('[data-personaje="Amanda"] svg').first().waitFor();
 await photo('carta');await click('#repetirCarta');await click('#carta');await click('#repetirCarta');
 await photo('cartaAbierta');await click('#carta');await click('#carta');
 await photo('plaza');
 await page.setViewportSize({width:1366,height:600});
 for(const s of 'MFQPI'){
  await enter(s);
  await click('[data-banco="'+s+'01"]');
  assert.equal(await fr.locator('[data-mision]:visible').count(),4);
  assert.equal(await fr.locator('[data-reto]:visible').count(),20);
  await click('[data-mision="'+s+'01-R1"]');
  assert(await fr.locator('#montaje[data-juego="'+s+'01"]').isVisible());
  await click('#escena > .barra button');
  await click('[data-reto="'+s+'01-02"]');
  assert.match(await fr.locator('#escena > .barra h3').innerText(),new RegExp('^'+s+'01-02'));
  await square();
  await enter(s,'svg');
  await square()
 }
 await page.setViewportSize({width:1366,height:768});
 for(let s of 'MFQPI'){
  await enter(s);await photo('sala'+s);
  await click('[data-banco="'+s+'01"]');await photo('banco'+s);await click('[data-reto="'+s+'01-01"]');
  await photo('inicio'+s);
  const before=await fr.locator('#estado').innerText();
  assert.equal(await fr.locator('#probar').count(),0);
  if(s==='M'){
   await click('#demo');assert.equal(await fr.locator('#estado').innerText(),before);
   await page.keyboard.press('Escape');
   assert.equal(await fr.locator('#demo').innerText(),'Ver solución');
   assert.equal(await fr.locator('#estado').innerText(),before);
   await fr.getByRole('button',{name:'×2',exact:true}).click();await click('#previa');await click('#pausa');await click('#pista');await click('#pista');await click('#undo');assert.equal(await fr.locator('#estado').innerText(),before);
   await fr.getByRole('button',{name:'+2',exact:true}).click();
  }
  if(s==='F'){
   let n=fr.locator('#montaje input').first();
   await n.fill('0');await n.press('Tab');assert.equal(await fr.locator('#estado').innerText(),before);await n.fill('1')
  }
  if(s==='Q')await fr.getByRole('button',{name:'fundir',exact:true}).click();
  if(s==='P'){await click('.pieza');await click('.pieza')}
  if(s==='I')for(let i=0;i<4;i++)await fr.locator('#montaje select').nth(i).selectOption({label:i<2?'entra':'fuera'});
  await fr.locator('#guia.completa').waitFor();await fr.locator('#fiesta .confeti').waitFor({state:'attached'});
  assert.equal(await fr.locator('#montaje').getAttribute('inert'),'');
  await photo('resuelto'+s);
  const score=await fr.locator('#estado').innerText();console.log(s,score,await fr.locator('#nota').innerText());
  assert.equal(score,(10*('MFQPI'.indexOf(s)+1))+' puntos');
  if(s==='M'){
   await click('#reset');await fr.getByRole('button',{name:'+2',exact:true}).click();
   await fr.locator('#guia.completa').waitFor();assert.equal(await fr.locator('#estado').innerText(),score);
   assert.equal(await fr.locator('#fiesta .confeti').count(),0)
  }
  await square()
 }
 await page.reload();await openPanel();assert.equal(await fr.locator('#estado').innerText(),'50 puntos');
 let w=page.frames()[1];
 await w.evaluate(()=>board());await photo('logros');
 await w.evaluate(()=>benchView());await click('#proyectar');await photo('mesa');
 const stats=await w.evaluate(()=>{
  let count=0,bad=[],completed=0;
  for(const b of games){
   for(const m of b.misiones)for(const e of m.retos){
    const empty=model(e,{}),r=model(e,e.solucion);
    const cont=document.createElement('div');cont.innerHTML=empty.html;
    if(!r.ok||empty.ok||!cont.querySelector('button,select,input'))bad.push(e.id);
    else count++;
   }
   for(let i of [0,4,2,3,1]){
    const e=b.misiones[0].retos[i];
    localPlay(e.id,true);edit(structuredClone(e.solucion));
    if(!trial.cerrado||!player.resueltos.includes(e.id))bad.push(e.id);else completed++
   }
  }
  const r=summary(player);return {count,bad,completados:completed,pts:r.puntos,modulos:r.modulos.length}
 });
 console.log(stats);assert.equal(stats.count,1000);assert.equal(stats.completados,250);assert.equal(stats.modulos,5);assert.equal(stats.bad.length,0);assert.equal(stats.pts,3750);
 await w.evaluate(()=>{benchView();project();for(let i=0;i<12;i++)advanceLight()});await fr.locator('[data-personaje="Carmen"] svg').first().waitFor();await click('#repetirCarmen');await photo('estreno');
 assert(await w.evaluate(()=>summary(player).logros.includes('G09')));
 for(const s of 'MFQPI')for(let i=1;i<=10;i++){
  const k=s+String(i).padStart(2,'0');
  await w.evaluate(k=>localPlay(k+'-20'),k);await photo('juego'+k)
 }
 await click('#volver');await page.locator('#mapa').click();await page.locator('#sala').click();await fr.locator('body').waitFor();await photo('control');
 console.log('errores de página',errors.slice(0,5));assert.equal(errors.length,0);
 }catch(e){console.error('Edge',errors.slice(0,5));await photo('error').catch(err=>console.error(err.message.slice(0,160)));throw e}finally{await c.close()}
}
module.exports=checkPocketSky;
