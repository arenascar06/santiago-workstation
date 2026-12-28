'use strict';
// Run against the compiled portable HTML with disposable offline Edge profiles.
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html')).href;
const languages=['es-419','en-US','pt-BR'];

async function extraGuides(page,frame,language,id){
 const cases=id===0?[
  ['#missions','vehicleMissions','#panel .close'],
  ['#book','carSlots','#panel .close'],
  ['#test','zones','.zone'],
  [null,'track','#back']
 ]:[
  ['#missions','vehicleMissions','#closeMissions'],
  ['#models','planeSlots','#closeFleet'],
  ['#contracts','contracts','#closeBoard'],
  ['#moreData','flightData','#closeData']
 ];
 let count=0;
 for(const [open,key,close] of cases){
  if(open)await frame.locator(open).click();
  const button=frame.locator('#howard-tour-button[data-tour="'+key+'"]');
  await button.click();
  await page.locator('#howard-next').waitFor();
  const expected=await page.evaluate(([key,i])=>window.howardTours[key].map(row=>row[i+1]),[key,language]);
  const shown=Number((await page.locator('#howard-card small').textContent()).split('/')[1]);
  assert(shown>=2,key);
  for(let i=0;i<shown;i++){
   assert(expected.includes(await page.locator('#howard-line').textContent()),key);
   assert(await page.locator('#howard-highlight').isVisible(),key);
   await page.locator('#howard-next').click();
   count++
  }
  await frame.locator(close).first().click()
 }
 return count
}

async function visit(page,id,language){
 const label=languages[language]+' game '+id;
 const steps=await page.evaluate(id=>{openGame(id);return window.howardTours[id]},id);
 assert(steps?.length>=3,label+' missing tour');
 const frame=page.frameLocator('#game'),button=frame.locator('#howard-tour-button');
 await button.waitFor();
 const body=await frame.locator('body').elementHandle();
 const guide=page.locator('#howard-guide'),next=page.locator('#howard-next');
 await button.click();
 await next.waitFor();
 assert.equal(await button.getAttribute('aria-expanded'),'true',label);
 for(const [index,[selector,...lines]] of steps.entries()){
  assert(lines[language]?.trim(),label+' missing translation');
  assert.equal(await page.locator('#howard-line').innerText(),lines[language],label+' '+selector);
  const target=await frame.locator(selector).first().boundingBox();
  const mark=await page.locator('#howard-highlight').boundingBox();
  assert(target&&mark&&Math.abs(target.x+target.width/2-mark.x-mark.width/2)<7&&
   Math.abs(target.y+target.height/2-mark.y-mark.height/2)<7,label+' misplaced highlight for '+selector);
  if(index===1){
   await page.click('#howard-back');
   assert.equal(await page.locator('#howard-line').innerText(),steps[0][language+1],label);
   await next.click();
  }
  await next.click();
 }
 await guide.waitFor({state:'hidden'});
 assert.equal(await button.getAttribute('aria-expanded'),'false',label);
 await button.click();
 await next.waitFor();
 await page.keyboard.press('Escape');
 await guide.waitFor({state:'hidden'});
 assert(await body.evaluate(el=>el.isConnected&&el.ownerDocument.body===el),label+' replaced the game');
 assert.equal(await page.evaluate(()=>cur),id,label+' escaped to another screen');
 const extra=id===0||id===5?await extraGuides(page,frame,language,id):0;
 await frame.locator('#inicio,#home,header a').first().click();
 if(id===4)await frame.locator('#inicio').click(); // Races return through the Garage.
 await page.locator('#lab').waitFor();
 await page.waitForFunction(()=>!game.contentDocument?.body?.querySelector('button'));
 return steps.length+extra
}

async function labGuides(page,language){
 const click=selector=>page.locator(selector).first().click();
 const close=()=>click('#diario .salir');
 let count=0;
 async function guide(key){
  await click('#howard-tour-button[data-tour="'+key+'"]');
  await page.locator('#howard-next').waitFor();
  const expected=await page.evaluate(([key,i])=>window.howardTours[key].map(row=>row[i+1]),[key,language]);
  const shown=Number((await page.locator('#howard-card small').textContent()).split('/')[1]);
  assert.equal(shown,expected.length,key);
  for(const line of expected){
   assert.equal(await page.locator('#howard-line').textContent(),line,key);
   assert(await page.locator('#howard-highlight').isVisible(),key);
   await click('#howard-next');
   count++
  }
 }
 await click('#disco');await close();await click('#disco');await guide('copy');await close();
 await click('#plan');await guide('stories');await close();
 await page.evaluate(()=>openStation(0));
 await guide('station');await close();
 await page.evaluate(()=>{saveSession('cielo.v1',{abierto:true});myGift()});
 await guide('gift');await click('#contenido .paso:not(.sugerido)');
 await guide('fair');await close();
 await click('#casos');await guide('cases');await click('.listaCasos .paso');
 await guide('buildFirst');await click('#volverCaso');
 await page.evaluate(()=>{
  saveSession('invento.maquinas.v1',{m:1,path:['cinta']});
  enterCaseData(0)
 });
 await guide('investigate');
 await page.evaluate(()=>{record.pistas[0]=[0,1,2];noteCaseData()});
 await guide('clues');await close();await click('#volverCaso');
 await click('#wardrobe-open');await guide('wardrobe');await click('#wardrobe-close');
 await click('#mapa');await guide('games');await click('#regreso');
 return count
}

async function run(browser){
 for(const [language,locale] of languages.entries()){
  const page=await browser.newPage({offline:true,viewport:{width:1366,height:600},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message.slice(0,150)));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected network request')});
  page.setDefaultTimeout(9000);
  try{
   await page.goto(game,{timeout:90000});
   await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
   await page.locator('#intro [data-language]').selectOption(locale);
   if(await page.locator('#skip').isVisible())await page.click('#skip');
   let count=0;
   for(const id of [0,1,2,3,4,5,6,7,10])count+=await visit(page,id,language);
   const lab=await labGuides(page,language);
   assert.deepEqual(errors,[]);
   console.log(locale,lab,'lab steps · 9 offline games,',count,'Howard steps, highlights, back, finish, Escape and return passed');
  }finally{await page.close()}
 }
}
module.exports=run;
async function standalone(){
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,args:['--mute-audio']});
 try{await run(browser)}finally{await browser.close()}
}
if(require.main===module)standalone().catch(err=>{console.error(err);process.exitCode=1});
