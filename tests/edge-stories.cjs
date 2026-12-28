async function testStories(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const c=await browser.newContext({offline:true,viewport:{width:1366,height:768}}),p=await c.newPage(),err=[];
 await c.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 p.on('pageerror',e=>err.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))err.push('Conexión externa')});
 const photo=n=>p.screenshot({path:join(dir,n+'.png')});
 // In the portable edition the lab can appear before the loader starts the game.
 const waitLaboratory=()=>p.waitForFunction(()=>typeof x==='number'&&lab.offsetWidth>0&&!lab.inert);
 const f=p.frameLocator('#game'),w=()=>p.frames()[1],click=s=>f.locator(s).first().click();
 const openPanel=async k=>{await p.click(`[data-viaje="${k}"]`);await f.locator('#nombreLibro').waitFor();const s=f.locator('#saltarPresentacion');if(await s.isVisible())await s.click()};
 const back=async()=>{await click('.barraLibro button');await p.waitForSelector('#lab:visible')};
 const cues=require('../src/laboratory/voice-catalog.cjs');
 async function farewell(id,actor,theme){
  const fieldKey=(actor+'-voz-'+id).toLowerCase(),{text,file:sourceFile}=cues[fieldKey];
  assert.match(text,/gracias/i);assert.match(text,/Santiago/);assert.match(text,theme);
  const checkVoice=()=>p.waitForFunction(([name,k])=>identityVoice===name&&
   !recording.paused&&recording.currentTime>0&&recording.src.endsWith(howardHints[k][1]),[actor,fieldKey]);
  await click(`[data-eleccion="${id}"]`);
  await checkVoice();
  assert((await f.locator('#dialogoLibro p').innerText()).includes(text),id);
  const mp3=require('node:fs').readFileSync(sourceFile,'base64');
  assert(await p.evaluate(audio=>recording.src==='data:audio/mpeg;base64,'+audio,mp3),id);
  await p.evaluate(()=>recording.pause());
  await click('#avanzarHistoria');
  if(actor==='Vanessa'){
   await click('.radioMarcas button:last-child');
   assert.equal(await f.locator('#radioLinea').innerText(),text);
   await click('.radioBtns button:has-text("Continuar")');
   await checkVoice();
   await p.evaluate(()=>{recording.currentTime=recording.duration-.15});
   await click('button:has-text("Volver a oír a Vanessa")')
  }else{
   await checkVoice();
   await p.evaluate(()=>recording.pause());
   await click('[data-mural=escuchar]')
  }
  await checkVoice();
  await back();await p.reload();await waitLaboratory();
  assert.equal(await p.locator('#guia [data-personaje]').getAttribute('data-personaje'),actor);
  assert.equal(await p.locator('#parlamento').innerText(),text);
  await p.click('#guia');await checkVoice();
  await p.click('#seguir');await f.locator('#nombreLibro').waitFor()
 }
 p.setDefaultTimeout(6500);
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href);
  await waitLaboratory();
  for(const order of [['Space','ArrowLeft'],['ArrowRight','Space']]){
   const x0=await p.evaluate(()=>x);
   await p.keyboard.press(order[0]);await p.keyboard.press(order[1]);
   await p.waitForFunction(startPoint=>Math.abs(x-startPoint)>7&&engineJumps.suelo()===-1&&Number.parseFloat($('santiago').style.bottom)>163,x0);
   await photo('salto-'+order[0]);await p.waitForFunction(()=>!pathway);
   assert(await p.evaluate(()=>!airLab&&engineJumps.suelo()===0&&!$('santiago').style.bottom))
  }
  await openPanel('tren');
  for(const [i,name] of ['Vanessa','Germán','Carlos','Vanessa'].entries()){
   if(i===1){
    await f.locator('#dialogoLibro button:has-text("Oír a Germán")').waitFor();
    await p.evaluate(()=>{recording.currentTime=recording.duration-.15});
    await f.locator('#dialogoLibro [data-personaje="Germán"]').waitFor()
   }else if(i)await click('#dialogoLibro button:has-text("Siguiente")');
   const phrase=await f.locator('#dialogoLibro p').innerText();
   const clip=['vanessa','german','carlos','vanessa-voz-tr01-4'][i];
   assert.equal(phrase,cues[clip].text);
   await p.waitForFunction(([actor,key])=>identityVoice===actor&&!recording.paused&&
    recording.currentTime>0&&recording.src.endsWith(howardHints[key][1]),[name,clip]);
  }
  await click('[data-eleccion="TR01-A"]');
  await p.waitForFunction(()=>identityVoice==='Carlos'&&recording.currentTime>0&&recording.src.endsWith(howardHints['carlos-voz-tr01-a'][1]));
  await click('#avanzarHistoria');
  await click('[data-banco=R01]');await click('#pistaReto');await click('#muestraReto');
  await p.keyboard.press('Escape');
  assert.equal(await w().evaluate(()=>exampleBook||elem('mesaHistoria').inert),false);
  assert.equal(await w().evaluate(()=>summaryBook().puntos),0);
  await w().evaluate(()=>{playChallenge('R01-04');setValue({fila:'XXXXX'});requestHint()});
  await back();await openPanel('tren');
  assert.deepEqual(await w().evaluate(()=>currentGame()),{fila:'XXXXX'});
  await w().evaluate(()=>{setValue(currentBook.solucion);playChallenge('L01-12');setValue(currentBook.solucion);chapterView()});
  await click('[data-eleccion="TR02-A"]');
  const digits=()=>w().evaluate(()=>{const r=summaryBook();return [r.capitulos,r.retos,r.puntos,r.logros.length]});
  assert.deepEqual(await digits(),[2,2,20,3]);
  await w().evaluate(()=>{
   playChallenge('R01-05');setValue({fila:'XXXXX'});
   playChallenge('R01-04',true);setValue({});setValue(currentBook.solucion)
  });
  await back();await openPanel('tren');
  assert.deepEqual(await w().evaluate(()=>[currentBook.id,currentGame()]),['R01-05',{fila:'XXXXX'}]);
  assert.deepEqual(await digits(),[2,2,20,4],'A replay earns its badge without scoring the same challenge twice');
  await w().evaluate(()=>{playChallenge('L01-12');setValue({grupos:[]})});
  await back();await openPanel('tinta');await click('[data-eleccion="CI01-A"]');await click('#avanzarHistoria');
  await click('[data-banco=D01]');await photo('dibujo');
  await w().evaluate(()=>{requestHint();for(let i=1;i<=5;i++){playChallenge('D01-0'+i);setValue(currentBook.solucion)}});
  await p.waitForFunction(()=>recording.currentTime>0&&!recording.paused&&recording.src.endsWith(howardHints['ali-voz-postal-d01-s1'][1]));
  await w().evaluate(()=>{playChallenge('A01-01');setValue(currentBook.solucion);chapterView()});
  await click('[data-eleccion="CI02-B"]');
  assert.deepEqual(await digits(),[2,6,85,4]);
  await back();await openPanel('tren');assert.deepEqual(await w().evaluate(()=>currentGame()),{grupos:[]});
  await w().evaluate(()=>setValue(currentBook.solucion));assert.equal((await digits())[2],20);
  for(const name of ['tren','tinta']){
   if(name==='tinta'){await back();await openPanel('tinta')}
   await w().evaluate(()=>{
    for(let i=2;i<11;i++){
     const c=chaptersBook[i],q=book.elecciones[c.id];
     for(const bench of q.bancos){playChallenge(bench+'-01');setValue(currentBook.solucion)}
     chapterView(i);decide(i,q.sugerida)
    }
    chapterView(11)
   });
   assert.equal((await digits())[0],11);
   await click('#irObra');await photo('obra-'+name);
   if(name==='tinta'){
    await click('[data-mural=tipo][data-v=flor]');await f.locator('#muralHoja').click({position:{x:115,y:80}});
    assert.equal(await w().evaluate(()=>muralReady()),true);
   }
   const train=name==='tren',cap=train?'TR12':'CI12',actor=train?'Vanessa':'Gabriela';
   await click('#irGuion');
   await farewell(cap+'-A',actor,train?/azotea/i:/páginas/i);
   await click('#irGuion');await click('#respuestaLibro button:has-text("Cambiar elección")');
   await farewell(cap+'-B',actor,train?/patio/i:/mural/i);
   assert.equal((await digits())[0],12);await photo('estreno-'+name)
  }
  await back();await p.reload();await waitLaboratory();
  assert(await p.evaluate(()=>['tinta','tren'].every(k=>summaryStory(k).capitulos===12)));
  for(let pieces=0;pieces<=5;pieces++){
   const fieldKey=pieces<5?'cielo-piezas':'cielo-encender';
   await p.evaluate(n=>{
    const solved=[...'MFQPI'].slice(0,n).flatMap(k=>[1,2,3,4,5].map(i=>k+'01-0'+i));
    saveSession('cielo.v1',{abierto:true,resueltos:solved});configureStory('cielo');refreshLab()
   },pieces);
   await p.click('#guia');
   await p.waitForFunction(k=>!recording.paused&&recording.src.endsWith(howardHints[k][1]),fieldKey);
   assert.equal((await p.locator('#parlamento').innerText()).includes('Estrenar'),pieces===5)
  }
  assert.deepEqual(err,[]);
  console.log('Salto combinado, borradores, premios, 24 capítulos y cuatro despedidas con repetición y recarga sin conexión.')
 }catch(e){await photo('fallo-historias');console.log(err.slice(0,3));throw e}
 finally{await c.close()}
}
module.exports=testStories;
