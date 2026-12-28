'use strict';
// Exercise the real offline build. Only the inventions are fixtures, never player data.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const game=pathToFileURL(path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html')).href;

async function checkRecordings(){
 const decoder=new OfflineAudioContext(1,24000,24000);
 const ids=Object.keys(howardHints).concat(voiceovers.map((_,i)=>'howard.'+i));
 for(const id of ids){
  const clip=id.startsWith('howard.')?localizedClip(id,()=>voiceovers[+id.slice(7)]):howardHints[id][1];
  const bytes=Uint8Array.from(atob(clip),c=>c.charCodeAt(0));
  const track=await decoder.decodeAudioData(bytes.buffer);
  if(!Number.isFinite(track.duration)||track.duration<.15||!track.getChannelData(0).some(x=>Math.abs(x)>.005))
   throw Error('Empty or silent recording '+id);
  if(id==='bienvenida-inicio'&&track.duration<=stepsGuide.at(-1)[0])throw Error('Incomplete welcome');
 }
 return ids.length
}

async function tour(page,locale,lines){
 const target=page.locator('#lab [data-language]');
 await page.goto(game,{timeout:90000});
 await page.locator('#intro [data-language]').selectOption(locale);
 await page.click('#skip');
 await page.waitForFunction(()=>!recording.paused&&recording.readyState>=2);
 const steps=await page.evaluate(()=>stepsGuide.map(([_,selector,text])=>[selector,translateText(text)]));
 const script=steps.map(x=>x[1]).join(' ');
 if(lines)assert.equal(script,lines['bienvenida-inicio']);
 for(let i=0;i<steps.length;i++){
  await page.waitForFunction(expected=>stepGuide===expected,i);
  assert.equal(await page.locator('#parlamento').innerText(),steps[i][1]);
  assert.equal(await page.locator(steps[i][0]+'.destacada').count(),1);
  assert.ok(await page.locator('#focoGuia').isVisible());
  assert.ok(await page.evaluate(()=>recording.src===workshopAudio('bienvenida-inicio')));
  await page.click('#siguienteGuia')
 }
 await page.locator('#pasosGuia').waitFor({state:'hidden'});
 await page.keyboard.press('ArrowUp');
 await page.locator('#observatorio').waitFor();
 for(const i of [0,1,3,4]){
  await page.locator('[data-proxima]').nth(i).click();
  await page.waitForFunction(()=>!recording.paused&&recording.src===workshopAudio('observatorio'));
  const text=lines?.observatorio||await page.evaluate(()=>howardHints.observatorio[0]);
  assert.equal(await page.locator('#parlamento').innerText(),text)
 }
 await page.click('#seguir');
 await page.locator('#observatorio').waitFor({state:'hidden'});
 assert.equal(await target.inputValue(),locale)
}

// Plan using the same transitions, then take the path only through enabled buttons.
function solveRound(){
 const queue=[[testCaseData,[]]],seen=new Set();
 for(const [state,steps] of queue){
  const key=JSON.stringify([state.valor,state.lista]);
  if(seen.has(key))continue;
  seen.add(key);
  const panel=document.createElement('template');
  panel.innerHTML=state.panel+state.controles;
  for(const button of panel.content.querySelectorAll('button[data-operar]:enabled')){
   const action=button.dataset.operar;
   const trial=instrument(caseData,stepCaseData,artworkCaseData,{valor:state.valor,lista:[...state.lista]},action);
   const path=[...steps,action];
   if(trial.gana)return path;
   queue.push([trial,path])
  }
 }
 throw Error('No route for mystery '+caseData+' step '+stepCaseData)
}

async function casesAndClues(page,locale,lines){
 await page.evaluate(()=>{
  saveSession('invento.garaje.v1',{chasis:0,cabina:0,motor:0,ruedas:0,carga:0,extra:0,color:'#ef5024'});
  saveSession('invento.hangar.v1',{modelo:Array(10).fill(0)});
  saveSession('invento.maquinas.v1',{m:1,path:['cinta']})
 });
 await page.click('#casos');
 await page.locator('.listaCasos .paso').first().click();
 let moves=0;
 for(let i=0;i<12;i++){
  const label=locale+' · mystery '+(i+1);
  const answers=await page.evaluate(()=>mysteries[caseData].respuesta.map(x=>mysteries[caseData].teclas.indexOf(x)));
  for(let j=0;j<3;j++){
   assert.equal(await page.evaluate(()=>stepCaseData),j,label);
   for(const key of await page.evaluate(solveRound)){
    await page.locator('#instrumento [data-operar="'+key+'"]:enabled').first().click();
    moves++
   }
   assert.equal(await page.locator('#medallasCaso .lista').count(),j+1,label);
   if(j<2)await page.click('#instrumento [onclick="prepareTest()"]')
  }
  await page.click('#diario [onclick="helpCaseData()"]');
  const help='pista-'+i;
  await page.waitForFunction(id=>recording.src===workshopAudio(id),help);
  assert.equal(await page.locator('#codigo').innerText(),lines?.[help]||await page.evaluate(()=>mysteries[caseData].ayuda),label);
  for(const key of answers)await page.locator('#diario [data-tecla="'+key+'"]').click();
  const ending='final-'+i;
  await page.waitForFunction(id=>recording.src===workshopAudio(id),ending);
  const message=lines?.[ending]||await page.evaluate(()=>mysteries[caseData].final);
  assert.ok((await page.locator('#contenido').innerText()).includes(message),label+' · '+message);
  if(i<11){
   await page.evaluate(index=>saveSession('invento.aparatos.v1',{level:tools[index][4]||0}),i+1);
   await page.click('#siguienteCaso')
  }
 }
 await page.reload({timeout:90000});
 await page.locator('#lab [data-language]').waitFor({timeout:60000});
 assert.equal(await page.locator('#lab [data-language]').inputValue(),locale);
 assert.deepEqual(await page.evaluate(()=>readSession('central.v1',{}).casos),Array.from({length:12},(_,i)=>i));
 console.log(locale,'· 36 rounds,',moves,'moves, 12 hints, 12 endings and persistent progress.')
}

(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--mute-audio']});
 try{
  for(const locale of ['en-US','pt-BR','es-419']){
   const page=await browser.newPage({offline:true,reducedMotion:'reduce',viewport:{width:1366,height:600}});
   const failures=[];
   page.setDefaultTimeout(18000);
   page.on('pageerror',err=>failures.push(err.message.slice(0,180)));
   page.on('request',request=>{if(/^https?:/.test(request.url()))failures.push(request.url().slice(0,180))});
   const lines=locale==='es-419'?null:require('../locales/'+locale+'/voices.json');
   try{
    await tour(page,locale,lines);
    assert.equal(await page.evaluate(checkRecordings),830);
    console.log(locale,'· welcome highlights, 4 observatory announcements, 830 decoded recordings.');
    await casesAndClues(page,locale,lines);
    assert.deepEqual(failures,[])
   }catch(e){console.error(locale,failures.slice(0,3));throw e}finally{await page.close()}
  }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack.slice(0,1500));process.exitCode=1});
