'use strict';
// Exercise the distributed HTML with a disposable profile and no network.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const file=path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html');
const ids=['es-419','en-US','pt-BR'];
const labels=['Misiones','Missions','Missões'];
const journal='Garaje · El tren de papel · Mi misión →';
const setting='tallerInventosRemake.language.v1';

// --full renders every challenge and both hints, then solves it using the
// authoring data. Keep these saves separate from the language-switch tests.
async function exerciseCatalog(browser,locale){
 const context=await browser.newContext({viewport:{width:1366,height:680},offline:true,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),failures=[];
  page.on('pageerror',err=>failures.push(err.message.slice(0,200)));
  await page.goto(pathToFileURL(file).href,{timeout:90000});
  await page.locator('#intro [data-language]').selectOption(locale);
  await page.locator('#skip').click();
  await page.evaluate(()=>{muteVoice();refreshLab()});
  const pt=locale==='pt-BR';
  const names=pt?['O CÉU DE BOLSO','O TREM DE PAPEL','A CIDADE DE TINTA']:
   ['A POCKETFUL OF SKY','THE PAPER TRAIN','THE INK CITY'];
  const caption=async expected=>{
   const actual=await page.locator('#capitulo').textContent();
   assert.equal(actual.replace(/\s+/g,' '),expected,locale+' · Howard')
  };
  await page.locator('[data-viaje="cielo"]').click();
  await page.waitForFunction(()=>cur===8);
  await page.evaluate(()=>home());
  await caption(names[0]+' · '+(pt?'UMA CARTA PARA VOCÊ':'A LETTER FOR YOU'));
  for(const id of [0,1,2,3,4,5,6,7,9,10,'tren','tinta',8]){
   await page.evaluate(id=>typeof id==='string'?openBook(id,'inicio'):openGame(id),id);
   await page.waitForFunction(()=>{
    const d=$('game').contentDocument;
    return d?.body?.children.length>2&&d.documentElement.lang===window.workshopLocale
   });
   const frame=page.frames()[1];
   if(id===8||typeof id==='string'){
    const skip=frame.locator('#saltarIntroCielo,#saltarPresentacion').first();
    if(await skip.count())await skip.click();
    const total=await frame.evaluate(verifyStory,id===8);
    assert.equal(total,id===8?1000:400)
   }else if(id<8){
    assert.equal(await frame.evaluate(verifyWorkshop,id),50)
   }else if(id===9){
    assert.equal(await frame.evaluate(async()=>{
     for(const tab of groups.flat()){
      show(tab);
      await Promise.resolve();
      if(!$('page').textContent.trim())throw Error('Empty control room page '+tab)
     }
     return groups.flat().length
    }),8)
   }
   await page.evaluate(()=>{home();if(cur===0)home()});
  }
  await page.evaluate(()=>{saveSession('cielo.v1',{abierto:true,estreno:true});configureStory('cielo');refreshLab()});
  await caption(names[0]+' · '+(pt?'PRESENTE ENTREGUE':'GIFT DELIVERED'));
  for(const [story,key,who,title] of [['tren','TR12','VANESSA',names[1]],['tinta','CI12','GABRIELA',names[2]]]){
   await page.evaluate(([story,key])=>{
    saveSession(story+'.v1',{decisiones:{[key]:key+'-A'}});
    configureStory(story);refreshLab()
   },[story,key]);
   await caption(who+' · '+title)
  }
  assert.deepEqual(failures,[]);
  console.log(locale,'· 400 workshop missions, 1,800 challenges, 3,600 hints and 1,800 solutions')
 }finally{await context.close()}
}

async function verifyWorkshop(index){
 const selected=new Set();
 for(let i=0;i<50;i++){
  switch(index){
   case 0:changeMission(i+1);selected.add(id);break;
   case 1:case 4:change(i);selected.add(stage);break;
   case 2:init(i);selected.add(level);break;
   case 3:begin(i);selected.add(level);break;
   case 5:selectMission(i);selected.add(mission);break;
   case 6:choose(idMission(i));selected.add(id);break;
   case 7:choose(i,'');selected.add(level);break
  }
  await Promise.resolve();
  if(!document.querySelector('button')||!document.body.textContent.trim())throw Error('Empty workshop '+index)
 }
 return selected.size
}

async function verifyStory(sky){
 const check=(selector,expected,key)=>{
  const text=document.querySelector(selector)?.textContent.trim().replace(/\s+/g,' ');
  if(!text||text!==expected.trim().replace(/\s+/g,' '))throw Error(key+' · '+selector+' · '+text+' != '+expected)
 };
 let count=0;
 for(const [key,item] of (sky?levels:challengeCatalog)){
  if(sky)localPlay(key,true);else playChallenge(key);
  await Promise.resolve();
  const lesson=sky?null:challengeWords(item);
  for(const player of document.querySelectorAll('.trAudio[data-tira]')){
   const melody=JSON.parse(player.dataset.tira);
   const notes=Array.from(player.querySelectorAll('.trNota'),el=>el.textContent);
   if(notes.length!==melody.length||melody.some((note,i)=>
    notes[i]!==String(Array.isArray(note)?note.join('+'):note||'·')))
    throw Error('Note mismatch in '+key)
  }
  if(sky){
   check('.barra h3',key+' · '+translateText(item.nombre),key)
  }else{
   const heading=[stationFor(key).sitio,benchFor(key).nombre,key].map(translateText).join(' · ');
   check('.retoLibro .etiqueta',heading,key);
   check('.retoLibro h2',translateText(item.nombre),key)
  }
  const instruction=sky?item.consigna.replace('y pulsa FIN.','y termina con la última palabra de algún verso del archivo.'):
   lesson?.instruction||item.consigna;
  check(sky?'#consigna':'.consigna',translateText(instruction),key);
  for(const n of [1,2]){
   if(sky)localHint();else requestHint();
   await Promise.resolve();
   const hint=(n===1?lesson?.hint:lesson?.hint2)||item['pista'+n];
   check(sky?'#nota':'#pistaTexto',translateText(hint),key)
  }
  if(sky)edit(structuredClone(item.solucion));else setValue(item.solucion);
  if(!(sky?trial.cerrado:victory))throw Error('Unsolved challenge '+key);
  if(++count%25===0)await new Promise(resolve=>setTimeout(resolve,0))
 }
 return count
}

async function checkTabletLayout(browser){
 const views=[[1024,768],[768,1024],[1280,800],[800,1280],[1366,1024],[1024,1366]];
 const context=await browser.newContext({isMobile:true,hasTouch:true,offline:true,
  viewport:{width:1024,height:768},reducedMotion:'reduce'});
 try{
  const page=await context.newPage();
  await page.goto(pathToFileURL(file).href,{timeout:90000});
  await page.locator('#skip').tap();
  await page.evaluate(()=>{muteVoice();refreshLab()});
  for(const [width,height] of views){
   await page.setViewportSize({width,height});
   await page.waitForFunction(()=>{
    const lab=document.querySelector('#lab').getBoundingClientRect();
    const expected=Math.min(innerWidth,innerHeight*1366/768);
    return Math.abs(lab.width-expected)<1&&lab.x>=-1&&lab.y>=-1
   });
   await page.locator('#consola').tap();
   const room=page.frameLocator('#game');
   await room.locator('button[data-page="2"]').tap();
   await room.locator('#textoDiario').fill('Tablet '+width);
   await page.evaluate(()=>home())
  }
  console.log('Touch emulation · intro, lab, control room and journal at six tablet sizes.')
 }finally{await context.close()}
}

async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||undefined,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--mute-audio','--autoplay-policy=no-user-gesture-required']});
 const context=await browser.newContext({viewport:{width:1366,height:650},offline:true,reducedMotion:'reduce'});
 try{
  const page=await context.newPage(),failures=[];
  page.setDefaultTimeout(16000);
  page.setDefaultNavigationTimeout(90000);
  page.on('pageerror',err=>failures.push(err.message.slice(0,200)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))failures.push(r.url().slice(0,200))});
  await page.goto(pathToFileURL(file).href);
  await page.locator('#skip').waitFor();
  assert.equal(await page.locator('#intro select').inputValue(),ids[0]);
  await page.locator('#intro select').selectOption(ids[1]);
  await page.locator('#intro [data-movie="intro"]').waitFor();
  await page.locator('#skip').click();
  const select=page.locator('#lab [data-language]');
  const checkGuide=async locale=>{
   await page.waitForFunction(()=>!recording.paused&&recording.readyState>=2);
   const info=await page.evaluate(locale=>{
    const key='bienvenida-inicio';
    return {audio:recording.src===window.workshopAudio(key)&&recording.src.endsWith($('clip-'+locale+'-'+key).textContent),
     steps:stepsGuide.map(s=>s[0]),text:$('parlamento').innerText,active:stepGuide};
   },locale);
   assert.ok(info.audio);
   assert.equal(info.active,0);
   assert.deepEqual(info.steps,require('../assets/audio/'+locale+'/manifest.json').guideStarts);
   assert.ok(require('../locales/'+locale+'/voices.json')['bienvenida-inicio'].startsWith(info.text));
  };
  await checkGuide(ids[1]);
  await select.selectOption(ids[2]);
  await checkGuide(ids[2]);
  await page.evaluate(()=>{muteVoice();refreshLab();openGame(2);award(2,17);home();openGame(9)});
  const game=page.frameLocator('#game');
  await game.locator('button[data-page="2"]').click();
  await game.locator('#textoDiario').fill(journal);
  await page.waitForFunction(value=>localStorage.getItem(journalKey)?.includes(value),journal);
  await page.evaluate(()=>home());
  const snapshot=()=>page.evaluate(()=>[localStorage.getItem(journalKey),localStorage.getItem(newKey)]);
  const original=await snapshot();
  for(const i of [1,2,0]){
   const locale=ids[i];
   await select.selectOption(locale);
   assert.equal(await page.locator('html').getAttribute('lang'),locale);
   assert.equal(await page.locator('#plan').innerText(),labels[i]);
   assert.deepEqual(await snapshot(),original);
   assert.ok(await page.evaluate(()=>progress(2)[17]));
   const clips=await page.evaluate(locale=>{
    const available=Object.entries(howardHints).filter(([id,v],index)=>{
     const el=locale==='es-419'?$('pista-'+index):$('clip-'+locale+'-'+id);
     return el&&v[1].length>100&&v[1]===el.textContent
    });
    for(let i=0;i<voiceovers.length;i++){
     playChapter(i);
     const mp3=locale==='es-419'?voiceovers[i]:$('clip-'+locale+'-howard.'+i).textContent;
     if(!recording.src.endsWith(mp3))return -1;
     muteVoice()
    }
    return available.length+voiceovers.length
   },locale);
   assert.equal(clips,664);
   for(const id of [0,1,2,3,4,5,6,7,8,9,10,'tren','tinta']){
    await page.evaluate(id=>typeof id==='string'?openBook(id,'inicio'):openGame(id),id);
    await page.waitForFunction(()=>{
     const d=$('game').contentDocument;
     return d?.body?.children.length>2&&d.documentElement.lang===window.workshopLocale
    });
    if(id===9){
     await game.locator('button[data-page="2"]').click();
     assert.equal(await game.locator('#textoDiario').inputValue(),journal);
     await game.locator('#familia').click();
     await game.locator('#borrarPartida').click();
     const phrase=['BORRAR','DELETE','APAGAR'][i];
     const word=game.locator('#palabraBorrado');
     assert.ok((await game.locator('#content label').innerText()).includes(phrase));
     await word.fill('wrong');
     assert.ok(await game.locator('#confirmarBorrado').isDisabled());
     await word.fill(phrase);
     assert.ok(await game.locator('#confirmarBorrado').isEnabled());
     await game.locator('#cancelarBorrado').click()
    }
    if(id===0){
     assert.equal(await game.locator('#inicio').innerText(),['Volver al laboratorio','Back to the lab','Voltar ao laboratório'][i]);
     await game.locator('#missions').click();
     await game.locator('#panel .close').click();
     await game.locator('#free').click()
    }
    if(id===8||typeof id==='string'){
     const skip=game.locator('#saltarIntroCielo,#saltarPresentacion');
     if(await skip.count())await skip.click();
     const first=id===8?'amanda-sobre':id==='tren'?'vanessa':'gabriela';
     if(i){
      const line=require('../locales/'+locale+'/voices.json')[first];
      await game.getByText(line,{exact:true}).first().waitFor()
     }
    }
    await page.evaluate(()=>{home();if(cur===0)home()});
    await select.waitFor();
   }
   assert.deepEqual(await snapshot(),original);
   console.log(locale,'· 12 modules, 3 stories, 664 voice references, diary and progress');
  }
  await select.selectOption(ids[1]);
  await page.reload();
  await select.waitFor();
  assert.equal(await select.inputValue(),ids[1]);
  assert.deepEqual(await snapshot(),original);
  await page.evaluate(key=>localStorage.setItem(key,'invalid'),setting);
  await page.reload();
  await select.waitFor();
  assert.equal(await select.inputValue(),ids[0]);
  assert.deepEqual(await snapshot(),original);
  assert.deepEqual(failures,[]);
  console.log('Offline language switching, reload and invalid preference passed.');
  if(process.argv.includes('--full')){
   await checkTabletLayout(browser);
   for(const locale of ids.slice(1))await exerciseCatalog(browser,locale)
  }
 }finally{await context.close();await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
