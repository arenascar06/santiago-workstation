'use strict';
// Run after building the portable game. Contexts are temporary and never use a player's data.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
const categories=['outfit','hair','accessory'];
const languages=['es-419','en-US','pt-BR'];
const viewports=[[1366,600],[1024,768],[768,1024]];

// Compare the same animation frame with and without each equipped item.
async function checkPilot(page,airplane){
 await page.click('#mapa');
 await page.click('[data-open="'+(airplane?5:0)+'"]');
 const game=page.frameLocator('#game');
 await game.locator('#probarLibre').click();
 const changed=await game.locator('body').evaluate((_,plane)=>{
  if(!run?.libre)throw Error('Free mode did not start');
  const cv=document.createElement('canvas');cv.width=448;cv.height=308;
  const c=cv.getContext('2d');c.translate(324,264);
  const render=()=>{
   c.clearRect(-324,-264,448,308);drawDriver(c,.25,plane);
   return cv.toDataURL();
  };
  const equipped=parent.currentLook,look=equipped(),image=render();
  try{
   return ['outfit','hair','accessory'].map(category=>{
    parent.currentLook=()=>({...look,[category]:0});
    return image!==render();
   });
  }finally{parent.currentLook=equipped}
 },airplane);
 assert.deepEqual(changed,[true,true,true],(airplane?'Hangar':'Garage')+' pilot should wear all three items');
 await page.keyboard.press('Escape');
 await game.locator(airplane?'#home':'#inicio').click();
 await page.locator('#mapa').waitFor();
}

async function session(browser,language,legacy=false){
 const [width,height]=viewports[language],locale=languages[language],touch=language!==0;
 const context=await browser.newContext({offline:true,hasTouch:touch,viewport:{width,height},
  reducedMotion:language===0?'no-preference':'reduce'});
 try{
  if(legacy)await context.addInitScript(()=>{
   if(window===window.top&&location.protocol==='file:'){
    const key='tallerInventosRemake.logros.v1';
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(Array.from({length:17},(_,i)=>i<3)));
   }
  });
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(12000);
  page.setDefaultNavigationTimeout(90000);
  page.on('pageerror',err=>errors.push(err.message.slice(0,160)));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected network request')});
  const activate=target=>touch?target.tap():target.click();
  const button=id=>page.locator('#wardrobe-'+id);
  const dialog=page.locator('#wardrobe'),reward=button('reward');
  const tab=category=>dialog.locator('[data-closet-tab="'+category+'"]');
  const item=id=>dialog.locator('[data-wear="'+id+'"]');
  const look=()=>page.evaluate(()=>window.currentLook());
  const fit=async el=>{
   await el.waitFor();
   const b=await el.boundingBox();
   assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,
    locale+' control outside the viewport '+JSON.stringify(b));
  };
  const enter=async fresh=>{
   if(fresh)await page.goto(game);else await page.reload();
   await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
   if(fresh)await page.locator('#intro [data-language]').selectOption(locale);
   if(await page.locator('#skip').isVisible())await page.locator('#skip').click();
   await fit(button('open'));
   assert.equal(await page.evaluate(()=>window.workshopLocale),locale);
   assert(!await reward.isVisible(),'Old progress must not trigger reward pop-ups');
  };
  const open=async()=>{
   await activate(button('open'));
   await dialog.waitFor();
   assert.deepEqual((await dialog.locator('[data-closet-tab]').evaluateAll(ns=>ns.map(n=>n.dataset.closetTab))).sort(),
    [...categories].sort(),'Only clothes, hair and head accessories can be changed');
  };
  const close=async action=>{
   await activate(button(action));
   await dialog.waitFor({state:'hidden'});
  };
  await enter(true);
  assert.deepEqual(await look(),{outfit:0,hair:0,accessory:0});
  await open();
  for(const category of categories){
   await activate(tab(category));
   await item(3).waitFor();
   const unlocked=await dialog.locator('[data-wear]:not([data-locked])').evaluateAll(ns=>ns.map(n=>Number(n.dataset.wear)).sort((a,b)=>a-b));
   assert.deepEqual(unlocked,legacy?[0,1,2,3]:[0,1,2],locale+' '+category);
   await activate(item(legacy?3:1));
  }
  await fit(button('apply'));
  await close('apply');
  const initial=legacy?{outfit:3,hair:3,accessory:3}:{outfit:1,hair:1,accessory:1};
  assert.deepEqual(await look(),initial);
  await enter(false);
  assert.deepEqual(await look(),initial,'Appearance did not survive a restart');
  await open();
  await activate(tab('hair'));await activate(item(2));await close('close');
  assert.deepEqual(await look(),initial,'Cancel must discard the preview');
  if(legacy){
   assert.equal(await page.evaluate(()=>totalWon()),3);
   await checkPilot(page,false);
   await checkPilot(page,true);
   assert.deepEqual(errors,[]);
   console.log(locale,'· legacy rewards, Garage and Hangar pilot appearance passed');
   return;
  }

  // Open a real Garage mission and make an unsaved change in its undo history.
  const garage=page.frameLocator('#game'),get=selector=>garage.locator(selector);
  await activate(page.locator('#mapa'));
  await activate(page.locator('[data-open="0"]'));
  await activate(get('#missions'));
  await activate(get('[data-act="reto1"]'));
  await activate(get('[data-familia="color"]'));
  const color=()=>get('#items .item.on').getAttribute('data-indice');
  const original=await color();
  await activate(get('#items .item:not(.on)').first());
  const changed=await color();
  assert.notEqual(changed,original);
  const title=await get('#title').innerText();
  const oldDocument=await get('body').elementHandle();
  const preserved=async()=>{
   assert(await oldDocument.evaluate(el=>el===document.body&&el.isConnected),'Mission iframe replaced');
   assert.equal(await get('#title').innerText(),title);
   assert.equal(await color(),changed,'Changing an outfit must not reset the current vehicle');
   assert(await get('#undo').isEnabled());
  };
  const award=i=>page.evaluate(index=>award(0,index),i);
  await award(0);
  await fit(button('view'));
  assert(await reward.isVisible());
  const prize=await page.evaluate(locale=>WardrobeArt.name('outfit',3,locale),locale);
  assert((await reward.innerText()).includes(prize),locale+' reward should identify the new outfit');
  await activate(button('view'));
  await dialog.waitFor();
  await item(3).waitFor();
  assert.equal(await item(3).getAttribute('data-locked'),null);
  await close('apply');
  await reward.waitFor({state:'hidden'});
  const earned={...initial,outfit:3};
  assert.deepEqual(await look(),earned,'The reward button should preview the newly won garment');
  await preserved();
  await award(0);
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  assert(!await reward.isVisible(),'Completing the same mission twice must not award it twice');
  assert.equal(await page.evaluate(()=>totalWon()),1);

  await award(1);
  await fit(button('later'));
  await activate(button('later'));
  await reward.waitFor({state:'hidden'});
  await preserved();
  assert.deepEqual(await look(),earned,'Dismissing a reward must leave the equipped look alone');
  await award(2);
  await activate(button('view'));
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  await preserved();
  assert.deepEqual(await look(),earned);
  await activate(get('#undo'));
  assert.equal(await color(),original,'Undo still works after both reward actions');
  await activate(get('#inicio'));
  await button('open').waitFor();
  assert.deepEqual(await look(),earned);
  await enter(false);
  assert.deepEqual(await look(),earned);
  await open();await activate(tab('hair'));
  await item(3).waitFor();
  assert.equal(await item(3).getAttribute('data-locked'),null,'A dismissed reward must remain available');
  await close('close');
  // The first story milestone is a late-catalog item, surfaced on page one.
  await page.evaluate(()=>saveSession('cielo.v1',{resueltos:['M01-01']}));
  await activate(button('view'));
  assert.equal(await item(80).getAttribute('aria-pressed'),'true');
  await activate(item(4));
  assert(await button('apply').isDisabled(),'Locked previews cannot be saved');
  await activate(item(80));
  await close('apply');
  await page.evaluate(()=>saveSession('cielo.v1',{resueltos:[]}));
  await enter(false);
  assert.equal((await look()).outfit,80,'Replaying a story must keep earned clothes');
  await open();
  const allIds=[];
  do{
   allIds.push(...await dialog.locator('[data-wear]').evaluateAll(nodes=>nodes.map(n=>Number(n.dataset.wear))));
   if(await button('next').isDisabled())break;
   await activate(button('next'));
  }while(allIds.length<110);
  assert.deepEqual(allIds.sort((a,b)=>a-b),Array.from({length:100},(_,i)=>i));
  await page.keyboard.press('Escape');
  await dialog.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);
  console.log(locale,'· offline wardrobe, preview, unlock, duplicates, return to mission, undo and reload passed');
 }finally{await context.close()}
}

async function run(browser){
 for(let i=0;i<languages.length;i++)await session(browser,i);
 await session(browser,0,true);
}
module.exports=run;
async function standalone(){
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,args:['--mute-audio']});
 try{await run(browser)}finally{await browser.close()}
}
if(require.main===module)standalone().catch(error=>{console.error(error);process.exitCode=1});
