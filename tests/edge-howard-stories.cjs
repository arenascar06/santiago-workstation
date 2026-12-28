'use strict';
// Exercise the shipped HTML through Howard's buttons. Each language gets an empty offline save.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(join(__dirname,'../dist/El taller de los inventos de Santiago.html')).href;
const layouts=[['es-419',1366,600],['en-US',1024,768],['pt-BR',768,1024]];

async function exercise(browser,index){
 const [locale,width,height]=layouts[index];
 const ctx=await browser.newContext({offline:true,viewport:{width,height},hasTouch:index!==0,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(7000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request')});
  const room=page.frameLocator('#game');
  const click=button=>index?button.tap():button.click();
  const pick=selector=>click(room.locator(selector).first());
  const act=name=>pick('[data-act="'+name+'"]');
  const layer=page.locator('#howard-guide'),next=page.locator('#howard-next');
  let steps=0;
  async function guide(key,follow){
   const button=room.locator('#howard-tour-button[data-tour="'+key+'"]');
   await click(button);
   await next.waitFor();
   const expected=await page.evaluate(([id,i])=>window.howardTours[id].map(row=>[row[0],row[i+1]]),[key,index]);
   const frame=await (await page.locator('#game').elementHandle()).contentFrame();
   for(const [selector,text] of expected){
    const label=locale+' '+key+' '+selector;
    assert.ok(text?.trim(),label);
    assert.equal(await page.locator('#howard-line').textContent(),text,label);
    // Sample the control and its highlight together after any touch scrolling.
    await frame.waitForFunction(selector=>{
     const target=[...document.querySelectorAll(selector)].find(el=>el.getClientRects().length)?.getBoundingClientRect();
     const mark=parent.document.querySelector('#howard-highlight').getBoundingClientRect();
     return target&&mark.width&&mark.left<target.right&&mark.right>target.left&&mark.top<target.bottom&&mark.bottom>target.top
    },selector,{timeout:1800}).catch(e=>assert.fail(label+' missing highlight: '+e.message));
    // Follow a highlighted game control directly, without closing the guide first.
    if(follow===selector)await pick(selector);
    else await click(next);
    steps++
   }
   await layer.waitFor({state:'hidden'});
   assert.equal(await room.locator('#howard-tour-button').getAttribute('aria-expanded'),'false',key)
  }
  async function enter(story){
   await click(page.locator('#lab [data-viaje="'+story+'"]'));
   const skip=room.locator(story==='cielo'?'#saltarIntroCielo':'#saltarPresentacion');
   await skip.waitFor();
   assert.equal(await room.locator('#howard-tour-button').count(),0,'No guide during the movie');
   await click(skip);
   await guide(story==='cielo'?'8':story)
  }

  await page.goto(game,{timeout:90000});
  await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
  await page.locator('#intro [data-language]').selectOption(locale);
  await click(page.locator('#skip'));
  await enter('cielo');
  await pick('.tocarCarta');await guide('skyCard');
  await pick('#carta');await guide('skyPlans');
  await pick('#carta');await guide('skySquare');
  await pick('[data-portal="M"]');await guide('skyRoom');
  await pick('[data-banco="M01"]');await guide('skyRows');
  await pick('[data-reto="M01-01"]');await guide('skyTask');
  await pick('#demo');await guide('skyExample');
  await pick('#demo');await pick('#volver');

  for(const story of ['tren','tinta']){
   await enter(story);
   await pick('#rumboLibro .opcion');await guide('bookDecision');
   await pick('#avanzarHistoria');await guide('bookBenches');
   await pick('#abrirRecorrido');await guide('storyTimeline');
   await pick('#cerrarRuta');
   await pick('#irMapa');await guide('bookMap','#irGuion');
   await guide('bookBenches');
   await pick('.tareas [data-banco]');await guide('bookTask');
   await pick('#muestraReto');await guide('bookExample');
   await pick('#muestraReto');await pick('.barraLibro > button');
  }

  await page.locator('#lab').waitFor();
  await page.keyboard.press('ArrowUp');
  await click(page.locator('#spaceport'));await guide('12');
  await act('build');await guide('spaceBuild');
  for(let i=0;i<4;i++){await act('part-'+i);await act('choice-0')}
  await act('launch');await act('skip');await guide('spaceOrbit');
  await act('land');await guide('spaceSurface');
  const missions=['spaceWalk','spaceSample','spaceAdventure','spaceAdventure','spaceAdventure'];
  for(const [i,key] of missions.entries()){
   await act('task-'+i);await guide(key);await pick('#exit')
  }
  await act('return');await act('skip');await guide('spaceReport');
  await act('map');await pick('#exit');
  await page.locator('#spaceport').waitFor();
  assert.deepEqual(errors,[]);
  console.log(locale,'·',steps,'story and space guide steps passed offline');
 }finally{await ctx.close()}
}

async function run(browser){
 for(let i=0;i<layouts.length;i++)await exercise(browser,i)
}
module.exports=run;
async function standalone(){
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,args:['--mute-audio']});
 try{await run(browser)}finally{await browser.close()}
}
if(require.main===module)standalone().catch(e=>{console.error(e);process.exitCode=1});
