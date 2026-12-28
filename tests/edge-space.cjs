'use strict';
// Exercise the shipped game through the observatory, with independent offline saves.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const {chromium,webkit}=require(process.env.PW_PATH||'playwright');
const {solve}=require('./space-missions.cjs');
const game=pathToFileURL(path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html')).href;
const discoveries=require('node:vm').runInNewContext(
 fs.readFileSync(path.resolve(__dirname,'../src/space/discoveries.js'),'utf8')+'\nwindow.SpaceDiscoveries',{window:{}});
const locales=['es-419','en-US','pt-BR'];
const tablet=process.argv.includes('--webkit');
const viewports=[tablet?{width:768,height:1024}:{width:1366,height:600},{width:1024,height:768},{width:820,height:1180}];
const ids=['mercury','venus','earth','mars','jupiter','saturn','uranus','neptune','proxima','kepler'];

async function exercise(locale,browser){
 const profile=browser?null:fs.mkdtempSync(path.join(os.tmpdir(),'space-smoke-'));
 const errors=[],screens=[],voyages=[],learned=new Set();
 const options={offline:!tablet,hasTouch:true,isMobile:tablet,reducedMotion:'reduce',viewport:viewports[locales.indexOf(locale)]};
 let ctx,page,frame,stage='new game';
 const state=()=>frame.locator('body').evaluate(()=>SpaceRoutes.restore(parent.readSession('space.v1',null)));
 const action=id=>frame.locator('[data-act="'+id+'"]');
 const click=id=>action(id).click();
 const view=name=>frame.locator('body[data-page="'+name+'"]').waitFor();
 const save=async name=>{
  if(!process.argv.includes('--shots')||screens.includes(name))return;
  screens.push(name);
  const folder=path.resolve(__dirname,'../dist/evidence-space');
  fs.mkdirSync(folder,{recursive:true});
  await page.screenshot({path:path.join(folder,locale+'-'+name+'.png')});
 };
 async function layout(label){
  const issues=await frame.locator('body').evaluate(body=>{
   const errors=[];
   if(body.textContent.includes('undefined')||body.textContent.includes('NaN')){
    if(/\b(undefined|NaN)\b/.test(body.innerText))errors.push('Invalid visible text');
   }
   for(const el of body.querySelectorAll('button,.sm-panel,.sm-result,.sm-stage,.sm-tip')){
    const bounds=el.getBoundingClientRect();
    if(!bounds.width||!bounds.height||getComputedStyle(el).visibility==='hidden')continue;
    if(bounds.left < -1||bounds.top < -1||bounds.right>innerWidth+1||bounds.bottom>innerHeight+1)
     errors.push([el.dataset.act||el.id||el.className,Math.round(bounds.left),Math.round(bounds.top),Math.round(bounds.right),Math.round(bounds.bottom)]);
   }
   return errors;
  });
  assert.deepEqual(issues,[],locale+' · '+label+' · controls outside the viewport');
 }
 async function enter(screen){
  await page.locator('#spaceport').click();
  frame=page.frameLocator('#game');
  await view(screen);
  if(!tablet)assert.equal(await frame.locator('body').evaluate(()=>navigator.onLine),false);
 }
 async function start(screen,fresh=false){
  if(browser){
   if(!ctx)ctx=await browser.newContext(options);
   else await page.close();
  }else{
   if(ctx)await ctx.close();
   ctx=tablet?await webkit.launchPersistentContext(profile,{...options,headless:true}):await chromium.launchPersistentContext(profile,{
    ...options,channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,
    args:['--mute-audio','--disable-background-networking','--no-first-run']
   });
  }
  // Windows WebKit blocks file: navigation in offline mode. Reject all HTTP(S) instead.
  if(tablet)await ctx.route(/^https?:/,route=>route.abort('internetdisconnected'));
  page=ctx.pages()[0]||await ctx.newPage();
  assert.equal(ctx.pages().length,1,'Expected one game window');
  page.on('popup',popup=>{errors.push('Unexpected game window');popup.close().catch(()=>{})});
  page.setDefaultTimeout(12000);
  page.on('pageerror',err=>errors.push(err.message.slice(0,160)));
  page.on('request',req=>{if(/^https?:/.test(req.url()))errors.push('Unexpected network request to '+new URL(req.url()).hostname)});
  await page.goto(game,{timeout:90000});
  await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
  const language=page.locator('[data-language]:visible').first();
  if(fresh)await language.selectOption(locale);
  else assert.equal(await language.inputValue(),locale,'Saved language');
  assert.equal(await page.evaluate(()=>window.workshopLocale),locale,'Active language');
  // WebKit may finish the intro between a visibility check and Playwright's click.
  await page.locator('#skip').evaluate(b=>{if(b.getClientRects().length)b.click()});
  await page.waitForFunction(()=>document.getElementById('intro').hidden&&!document.getElementById('lab').inert);
  await page.keyboard.press('ArrowUp');
  await page.locator('#observatorio').waitFor();
  await enter(screen);
 }
 async function reopen(screen){
  const before=await state();
  await start(screen);
  assert.deepEqual(await state(),before,'Reopening changed the expedition');
 }
 async function leave(screen){
  const before=await state();
  await frame.locator('#exit').click();
  await page.locator('#spaceport').waitFor();
  await enter(screen);
  assert.deepEqual(await state(),before,'Returning from the observatory changed the expedition');
 }
 async function skipTravel(){
  // Short animations may already have finished on reduced-motion devices.
  await frame.locator('body').evaluate(el=>el.querySelector('[data-act="skip"]')?.click());
 }
 async function assemble(i){
  const dest=await frame.locator('body').evaluate((body,index)=>{
   const {worlds,kinds,check}=SpaceRoutes,world=worlds[index];
   for(let engine=0;engine<3;engine++)for(let tank=0;tank<3;tank++){
    const parts={hull:world.hull,engine,tank,suit:world.suit};
    const cost=check(world,parts);
    if(cost.ready)return {id:world.id,kinds,parts,...cost};
   }
  },i);
  assert.equal(dest.id,ids[i]);
  assert(dest.energy>=dest.out+dest.back,'Return fuel must be reserved');
  if(i===0||i===8)await click('zone-'+Number(i>=8));
  await click('planet-'+i);
  await click('build');
  await view('build');
  for(const [j,key] of dest.kinds.entries()){
   await click('part-'+j);
   if(!i&&key==='suit'){
    await click('choice-'+((dest.parts.suit+1)%3));
    if(await action('launch').isEnabled())await click('launch');
    await view('build');
    assert(!(await state()).docked,'Wrong suit must prevent launch');
    await click('part-'+j);
   }
   await click('choice-'+dest.parts[key]);
  }
  await layout('build '+dest.id);
  await save('build');
  await click('launch');
  await skipTravel();
  await click('land');
  await view('surface');
  await layout('surface '+dest.id);
  const arrived=await state();
  assert.equal(arrived.id,dest.id);
  assert.deepEqual(arrived.parts,dest.parts);
  assert(arrived.docked);
  assert.equal(arrived.stamps[i],0);
  assert(!arrived.returned[i]);
  await save('surface-'+dest.id);
  return dest;
 }
 try{
  await start('map',true);
  await layout('map');
  assert.deepEqual((await state()).stamps,ids.map(()=>0));
  await save('map');
  for(const [i,id] of ids.entries()){
   stage=id+' · assembly';
   await assemble(i);
   for(let task=0;task<5;task++){
    stage=id+' · task '+task;
    await click('task-'+task);
    const panel=frame.locator('.sm-panel');
    await panel.waitFor();
    const expected=await panel.evaluate((el,[id,task,locale])=>SpaceMissions.describe(id,task,locale),[id,task,locale]);
    assert.equal(await panel.locator('.sm-tip').textContent(),expected.help,'Wrong language for mission instructions');
    const introId=expected.adventure?'adventure-'+expected.adventure:'space-task-'+task;
    assert(await page.evaluate(key=>recording.src===workshopAudio(key),introId),stage+' should play '+introId);
    await layout(stage);
    await save('task-'+task);
    await solve(frame,task,i===0?'tap':'dispatch');
    await view('success');
    const fact=frame.locator('[data-discovery]');
    const expectedFact=discoveries[id][task][locales.indexOf(locale)];
    assert(await fact.isVisible(),stage+' needs a visible discovery');
    assert((await fact.innerText()).includes(expectedFact),stage+' must reveal the matching discovery in '+locale);
    assert(!learned.has(expectedFact),stage+' repeated a discovery');
    learned.add(expectedFact);
    const cue='discovery-'+id+'-'+task;
    assert(await page.evaluate(key=>recording.src===workshopAudio(key),cue),stage+' should play '+cue);
    if(!i&&task===0){
     await frame.locator('#voice').click();
     assert(await page.evaluate(()=>!bookVoiceState()&&recording.paused),'Mute the discovery');
     await click('listen');
     assert(await page.evaluate(key=>bookVoiceState()&&recording.src===workshopAudio(key),cue),'Replay the same discovery');
    }
    await layout(stage+' discovery');
    await save('discovery-'+task);
    const progress=await state();
    assert.equal(progress.stamps[i],(1<<(task+1))-1,stage+' saved exactly the completed missions');
    assert(progress.docked&&!progress.returned[i],'A mission is not a return flight');
    await click('done');
    await view('surface');
    if(!i&&task===1)await reopen('surface');
    if(i===4&&task===3)await leave('surface');
   }
   stage=id+' · return';
   await click('return');
   await skipTravel();
   await view('report');
   await layout(stage);
   const returned=await state();
   assert(!returned.docked);
   assert.deepEqual(returned.returned,ids.map((_,k)=>k<=i));
   assert.deepEqual(returned.stamps,ids.map((_,k)=>k<=i?31:0));
   await save('report');
   await click('map');
   await view('map');
   await layout(stage+' atlas');
   await click('facts');
   await view('review');
   assert.equal(await frame.locator('nav button').count(),5);
   await click('fact-4');
   assert.equal(await frame.locator('[data-discovery]').innerText(),discoveries[id][4][locales.indexOf(locale)]);
   assert.deepEqual(await state(),returned,'Replaying a discovery changed progress');
   await click('map');
   await view('map');
   voyages.push(id);
  }
  stage='completed atlas';
  await leave('map');
  await reopen('map');
  const final=await state();
  assert.equal(learned.size,50,'Howard should reveal a new fact for every mission');
  assert.deepEqual(final.stamps,ids.map(()=>31));
  assert.deepEqual(final.returned,ids.map(()=>true));
  assert.deepEqual(errors,[]);
  console.log(locale,'·',voyages.length,'round trips, 50 missions, 50 discoveries, preserved mid-flight and completed saves, no network');
 }catch(err){
  console.error(locale,stage,errors.slice(0,3));
  if(page&&!page.isClosed()){
   await save('failure').catch(()=>{});
   console.error(await page.evaluate(()=>[window.workshopLocale,document.querySelector('#intro')?.hidden,localStorage.getItem('tallerInventosRemake.language.v1')]).catch(()=>null));
   console.error(await frame?.locator('body').evaluate(el=>[el.dataset.page,el.innerText.slice(0,350)],null,{timeout:1200}).catch(()=>null));
  }
  throw err;
 }finally{
  await ctx?.close();
  if(profile)fs.rmSync(profile,{recursive:true,force:true,maxRetries:4});
 }
}

async function run(browser){
 const selected=process.argv.find(arg=>locales.includes(arg));
 for(const locale of selected?[selected]:locales)await exercise(locale,browser);
}
module.exports=run;
if(require.main===module)run().catch(err=>{console.error(err.stack?.slice(0,1300));process.exitCode=1});
