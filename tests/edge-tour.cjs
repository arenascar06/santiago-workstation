// The dialog must reflect the save, even after returning from a challenge or creation.
module.exports=async function testTours(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const context=await browser.newContext({offline:true,viewport:{width:1366,height:600},reducedMotion:'reduce'});
 const p=await context.newPage(),errors=[];
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>errors.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Petición externa')});
 const f=p.frameLocator('#game'),w=()=>p.frames()[1];
 const click=s=>f.locator(s).first().click();
 const photo=name=>p.screenshot({path:join(dir,'recorrido-'+name+'.png')});
 async function intro(name){
  const selector=name==='cielo'?'#introCielo[open] video':'#prologo[open] video';
  const video=f.locator(selector);
  await video.waitFor();
  await w().waitForFunction(s=>document.querySelector(s)?.currentTime>.2,selector);
  assert(await video.evaluate(v=>v.currentSrc.startsWith('blob:')&&v.videoWidth>0&&v.duration>15&&v.duration<60&&
   v.controls&&!v.paused&&!v.muted&&v.volume>0&&v.webkitAudioDecodedByteCount>0),name+' · reproducción local con sonido');
  assert(await video.evaluate(v=>{
   const d=v.closest('dialog'),r=d.getBoundingClientRect();
   return r.top>=0&&r.left>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&
    d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1
  }),name+' · video y controles en pantalla');
  return video
 }
 async function completeIntro(name){
  const video=await intro(name);
  await video.evaluate(v=>{v.currentTime=v.duration-.25});
  await video.waitFor({state:'detached'});
  // Only the new section guide may speak, never the lines already in the video.
  assert(await p.evaluate(key=>recording.paused||recording.src===workshopAudio('guide-'+key),
   name==='cielo'?'8':name),name+' · no repetir los diálogos del video')
 }
 async function stepList(selector,facts,total){
  const states=await f.locator(selector).evaluateAll(buttons=>buttons.map(b=>{
   const r=b.getBoundingClientRect();
   if(!r.width||!r.height||r.top<0||r.left<0||r.bottom>innerHeight+1||r.right>innerWidth+1)return '?';
   if(b.disabled)return b.dataset.estado==='bloqueado'?'X':'?';
   return b.getAttribute('aria-current')==='step'?'A':b.dataset.estado==='hecho'?'V':'?'
  }));
  assert.equal(states.join(''),'V'.repeat(facts)+(facts===total?'':'A'+'X'.repeat(total-facts-1)),selector);
 }
 const stepsSky=facts=>stepList('#pasosCielo [data-estado]',facts,7);
 async function verify(facts,total,fromLaboratory=false){
  if(fromLaboratory)await p.click('#recorridoRegalo');else await click('#abrirRecorrido');
  await f.locator('#recorridoHistoria[open]').waitFor();
  await stepList('.pasoRuta',facts,total);
  assert.equal(await f.locator('.postalRuta svg').first().isVisible(),true);
  assert.equal(await f.locator('#ahoraRuta').isVisible(),false);
  const limits=await w().evaluate(()=>['#recorridoHistoria','.trazoRuta','.notasRuta','#irRuta'].filter(s=>{
   const n=document.querySelector(s),r=n.getBoundingClientRect();
   return r.bottom>innerHeight+1||r.top<0||n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2
  }));
  assert.deepEqual(limits,[],'Contenido fuera de la pantalla, paso '+(facts+1)+' de '+total+' en '+limits);
 }
 try{
  await p.goto(url,{timeout:40000});await p.click('#skip');await p.click('#seguir');
  await p.click('[data-historia="cielo"]');
  await completeIntro('cielo');
  await f.locator('#carta').waitFor();
  assert.equal(await f.locator('#vozActual').textContent(),'');
  await stepsSky(0);await verify(0,7);await click('#irRuta');
  await click('#carta');await stepsSky(0);
  await verify(0,7);await click('#cerrarRuta');
  assert.match(await f.locator('#carta').innerText(),/Colocar la tarjeta/);
  await click('#carta');await stepsSky(1);await click('#carta');
  await stepsSky(1);await click('#pasosCielo [data-estado="hecho"]');
  await f.locator('#carta').waitFor();
  await f.getByRole('button',{name:'Plaza',exact:true}).click();
  await click('#volver');await p.click('[data-viaje="cielo"]');
  await p.click('[data-objetivo="0"]');await f.locator('.portales').waitFor();
  await click('#volver');await p.click('[data-viaje="cielo"]');
  await verify(1,7,true);await click('#cerrarRuta');
  assert.equal(await f.locator('[data-portal]').count(),5);
  await click('#pasosCielo [aria-current="step"]');
  await f.locator('#montaje').waitFor();
  await f.getByRole('button',{name:'Plaza',exact:true}).click();
  for(let i=0;i<=5;i++){
   await stepsSky(i+1);
   await verify(i+1,7);
   if(i===1){
    await photo('cielo');await click('.pasoRuta');await click('#ahoraRuta');
    assert.equal(await f.locator('.pasoRuta[aria-pressed=true]').getAttribute('aria-current'),'step');
   }
   await click('#cerrarRuta');
   if(i<5)await w().evaluate(i=>{
    const row=scriptData.juegos['FQPMI'[i]+'01'].misiones[0];
    player.resueltos.push(...row.escenarios);save();square()
   },i)
  }
  await w().evaluate(()=>{confirmPremiere(player);save();square()});
  await stepsSky(7);
  await verify(7,7);
  await click('.pasoRuta:nth-child(2)');await click('.tareaRuta');
  assert.equal(await w().evaluate(()=>current.id),'F01-01');
  const saved=()=>p.evaluate(()=>localStorage.getItem('tallerInventosRemake.cielo.v1'));
  const before=await saved();
  await click('#abrirRecorrido');await click('#verInicioRuta');
  const video=await intro('cielo');
  await p.keyboard.press('Escape');await video.waitFor({state:'detached'});
  assert.equal(await saved(),before);
  assert.equal(await w().evaluate(()=>current.id),'F01-01');
  await click('#volver');
  for(const name of ['tren','tinta']){
   await p.click('[data-viaje="'+name+'"]');
   await completeIntro(name);
   const options=f.locator('[data-eleccion]');
   assert.equal(await options.count(),2);
   await verify(0,12);await click('#cerrarRuta');
   await options.first().click();
   assert(await f.locator('#respuestaLibro').isVisible());
   for(let n=1;n<12;n++){
    await verify(n,12);
    if(n===1){
     await photo(name);
     await click('.pasoRuta');await click('#irRuta');
     assert(await f.locator('#respuestaLibro').isVisible());
     await click('#abrirRecorrido');await click('.tareaRuta');
     assert(await w().evaluate(()=>!!currentBook));
     await click('#abrirRecorrido')
    }
    await click('#irRuta');
    const title=await w().evaluate(i=>{
     const c=chaptersBook[i],q=book.elecciones[c.id];
     for(const id of q.bancos){playChallenge(challengeChapter(id));setValue(currentBook.solucion)}
     if(c.id==='CI12')gameSave.obra.vacia=true;
     chapterView(i);decide(i,q.sugerida);
     return c.titulo
    },n);
    assert.equal(await f.locator('.portadaLibro h1').textContent(),title)
   }
   await verify(12,12);
   const decisions=()=>w().evaluate(()=>gameSave.decisiones),earlierItems=await decisions();
   await click('.pasoRuta:nth-child(2)');await click('#irRuta');
   assert.deepEqual(await decisions(),earlierItems);
   const gameSave=()=>p.evaluate(k=>readSession(k+'.v1'),name);
   const savedValue=await gameSave(),chapter=await f.locator('.portadaLibro h1').innerText();
   await p.setViewportSize({width:1366,height:768});
   await click('#abrirRecorrido');await click('#verInicioRuta');
   await intro(name);await click('#saltarPresentacion');
   assert.equal(await f.locator('.portadaLibro h1').innerText(),chapter);
   assert.deepEqual(await gameSave(),savedValue);
   assert.deepEqual(await decisions(),earlierItems);
   await p.setViewportSize({width:1366,height:600});
   await click('button[onclick="backToWorkshop()"]')
  }
  await p.reload({timeout:40000});await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.deepEqual(await p.evaluate(()=>[readSession('cielo.v1').estreno,summaryStory('tren').capitulos,summaryStory('tinta').capitulos]),[true,12,12]);
  assert.deepEqual(errors,[]);
  console.log('Mi recorrido · 31 pasos, volver a capítulos y retos, candados, 3 videos sin conexión, repetición y progreso al recargar.')
 }catch(e){await photo('fallo');console.error(errors.slice(0,4));throw e}
 finally{await context.close()}
}
