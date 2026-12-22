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
  console.log('Offline language switching, reload and invalid preference passed.')
 }finally{await context.close();await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
