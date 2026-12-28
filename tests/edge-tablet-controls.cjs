'use strict';
// Run against a disposable, offline browser profile. No real saves are touched.
const assert=require('node:assert/strict');
const path=require('node:path');
const preview=require('../scripts/preview-pwa.cjs');
const {chromium,webkit}=require(process.env.PW_PATH||'playwright');
const site=path.resolve(__dirname,'../dist/pwa');

async function touchGesture(session,start,end=start,pressed){
 const point=async element=>{
  await element.scrollIntoViewIfNeeded();
  const box=await element.boundingBox();
  return {x:box.x+box.width/2,y:box.y+box.height/2}
 };
 const a=await point(start),b=await point(end);
 const send=(type,p)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:p?[p]:[]});
 await send('touchStart',a);
 try{
  if(pressed)assert(await start.evaluate((el,k)=>el.classList.contains(k),pressed));
  if(end!==start)await send('touchMove',b)
 }finally{await send('touchEnd')}
 if(pressed)assert(!await start.evaluate((el,k)=>el.classList.contains(k),pressed))
}

// The service worker is the only source of recordings during these checks.
async function guide(page,root,key,{voice=false,rotate=false}={}){
 const button=root.locator('#howard-tour-button[data-tour="'+key+'"]');
 await button.tap();
 const text=page.locator('#howard-line');
 const copy=await page.evaluate(key=>{
  const i=['es-419','en-US','pt-BR'].indexOf(workshopLocale)+1;
  return howardTours[key].map(row=>row[i])
 },key);
 const index=page.locator('#howard-card small');
 await page.locator('#howard-next').waitFor();
 const count=Number((await index.textContent()).split('/')[1]);
 assert(count>0,key);
 if(voice){
  const id='guide-'+key.toLowerCase();
  await page.waitForFunction(id=>recording.src===workshopAudio(id),id);
  if(page.context().browser()?.browserType().name()==='chromium'){
   await page.waitForFunction(()=>!recording.paused&&recording.currentTime>0)
  }
 }
 for(let i=0;i<count;i++){
  if(i===1&&rotate)await page.setViewportSize({width:960,height:600});
  const line=await text.textContent();
  assert(copy.includes(line),key+' '+line);
  const marker=page.locator('#howard-highlight');
  assert(await marker.isVisible(),key);
  if(key==='stories'&&i>0){
   const selector=await page.evaluate(i=>howardTours.stories[i][0],i);
   const box=await page.locator('#diario '+selector).boundingBox();
   const mark=await marker.boundingBox();
   assert(box&&Math.abs(mark.y+mark.height/2-box.y-box.height/2)<8&&
    Math.abs(mark.height-box.height)<17,'Expected a single highlighted story on step '+i);
  }
  await page.locator('#howard-next').tap()
 }
 await page.locator('#howard-guide').waitFor({state:'hidden'});
 if(rotate)await page.setViewportSize({width:768,height:1024})
}

// The opening movie must have finished and the lab must be visible.
async function checkBlueprint(page,frame){
 const total=()=>frame.locator('#board').evaluate(board=>board.ownerDocument.defaultView.planos.total());
 const parts=new Set(),groups=frame.locator('#categories button');
 const count=await groups.count();
 for(let i=0;i<count;i++){
  await groups.nth(i).tap();
  const tiles=await frame.locator('#tray [data-piece]').evaluateAll(buttons=>buttons.map(b=>{
   const cv=b.querySelector('canvas'),ctx=cv.getContext('2d');
   const visible=ctx.getImageData(0,0,cv.width,cv.height).data.some((v,j)=>j%4===3&&v>0);
   return [b.dataset.piece,b.textContent.trim(),visible]
  }));
  assert(tiles.length,'Each family should offer parts');
  for(const [id,name,visible] of tiles){
   assert(name&&visible,'Missing name or drawing on part '+id);
   assert(!parts.has(id),'Duplicate part '+id);
   parts.add(id)
  }
 }
 assert.equal(parts.size,225);
 const part=frame.locator('#tray [data-piece]').first(),id=await part.getAttribute('data-piece');
 await frame.locator('#query').fill(await part.innerText());
 await frame.locator('[data-piece="'+id+'"]').waitFor();
 if(await total()){
  await frame.locator('#clear').tap();
  await frame.locator('#clearYes').tap()
 }
 await frame.locator('[data-piece="'+id+'"]').tap();
 await frame.locator('#board').tap();
 assert.equal(await total(),1,'A tap places one part');
 await page.setViewportSize({width:1024,height:768});
 await frame.locator('#undo').tap();
 assert.equal(await total(),0);
 await frame.locator('#redo').tap();
 assert.equal(await total(),1);
 await page.setViewportSize({width:768,height:1024})
}
async function checkTouch(page){
 const context=page.context(),initial=page.viewportSize();
 const tap=selector=>page.locator(selector).tap();
 const session=context.browser()?.browserType().name()==='chromium'?await context.newCDPSession(page):null;
 try{
  for(const [width,height] of [[600,960],[960,600],[1024,768],[768,1024]]){
   await page.setViewportSize({width,height});
   await page.waitForFunction(()=>Math.abs(document.querySelector('#lab').getBoundingClientRect().width-innerWidth)<1);
   for(const selector of ['#mapa','#disco','#jumpTouch','#seguir','[data-puerta="4"]']){
    const box=await page.locator(selector).boundingBox();
    assert(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,selector+' '+width)
   }
  }
  await tap('#plan');
  await guide(page,page,'stories',{voice:true,rotate:true});
  await tap('#diario .salir');
  await tap('#wardrobe-open');
  const place=await page.evaluate(()=>x);
  await tap('#howard-tour-button[data-tour="wardrobe"]');
  await page.locator('#howard-next').waitFor();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowUp');
  assert.equal(await page.evaluate(()=>x),place);
  await page.keyboard.press('Escape');
  assert(await page.locator('#wardrobe').isVisible());
  await guide(page,page,'wardrobe');
  await tap('#wardrobe-close');
  await tap('[data-walk="-1"]');
  await tap('#jumpTouch');
  await page.waitForFunction(()=>document.querySelector('#santiago').style.bottom);
  await tap('[data-puerta="4"]');
  await page.locator('#lab.enCupula').waitFor();
  assert(await page.locator('#enterTouch .touchEnter').isVisible());
  assert(!await page.locator('#enterTouch .touchListen').isVisible());
  await tap('[data-walk="1"]');
  assert(await page.locator('#enterTouch .touchListen').isVisible());
  await tap('#enterTouch');
  const port=page.locator('#spaceport');
  await port.waitFor();
  const lang=await page.evaluate(()=>window.workshopLocale);
  const label={'es-419':'Puerto espacial','en-US':'Spaceport','pt-BR':'Porto espacial'}[lang];
  assert((await port.textContent()).includes(label),lang+' spaceport sign');
  await port.tap();
  const space=page.frameLocator('#game');
  await space.locator('[data-act="zone-1"]').tap();
  await space.locator('[data-act="planet-8"]').tap();
  await space.locator('[data-act="build"]').tap();
  await space.locator('[data-act="part-0"]').tap();
  await space.locator('[data-act="choice-2"]').tap();
  await page.setViewportSize({width:1024,height:768});
  assert.equal(await page.evaluate(()=>readSession('space.v1',null).parts.hull),2);
  await space.locator('#exit').tap();
  await space.locator('body[data-page="map"] #exit').tap();
  await port.waitFor();
  await page.setViewportSize({width:768,height:1024});
  await tap('#seguir');
  await page.locator('#lab:not(.enCupula)').waitFor();

  for(const j of [0,5,1,4,2,3,6,7,10,8,9,11]){
   await tap('#mapa');
   if(j===0)await guide(page,page,'games',{voice:true});
   const link=({8:'#cielo',9:'#sala',10:'#mapaLibre',11:'#mapaTren'})[j]||'[data-open="'+j+'"]';
   await tap(link);
   const frame=page.frameLocator('#game'),get=s=>frame.locator(s).first();
   await get('button:visible').waitFor();
   if([0,1,2,3,4,7].includes(j)){
    const stage=get('body > :is(#cabina,#app,#desk)');
    await page.waitForFunction(()=>document.querySelector('#game').contentDocument.documentElement.style.getPropertyValue('--stage-height'));
    assert((await stage.boundingBox()).height>960,'Portrait board '+j)
   }
   if(j===0){
    const first=get('#items .item:not(.on)');
    if(session)await touchGesture(session,first,get('#vehicle'));
    else await first.tap();
    assert(await get('#undo').isEnabled());
    await get('#undo').tap();
    await get('#probarLibre').tap();
    await get('#gas').waitFor();
    await guide(page,frame,'drive',{voice:true});
    if(session){
     await touchGesture(session,get('#gas'),undefined,'down');
     await touchGesture(session,get('#brake'),undefined,'down')
    }else await get('#gas').tap();
    await get('#back').tap()
   }
   if(j===5){
    await get('#probarLibre').tap();
    await get('#subir').waitFor();
    await guide(page,frame,'pilot',{voice:true});
    const pause=get('#pausaLibre');
    const running=await pause.textContent();
    await pause.tap();
    const paused=await pause.textContent();
    assert.notEqual(paused,running);
    await guide(page,frame,'pilot');
    assert.equal(await pause.textContent(),paused,'Howard must respect an existing pause');
    await pause.tap();
    if(session){
     await touchGesture(session,get('#subir'),undefined,'pulsado');
     await touchGesture(session,get('#bajar'),undefined,'pulsado')
    }else await get('#subir').tap();
    await get('#salirVuelo').tap()
   }
   if(j===1||j===4)await get('.options button').tap();
   if(j===2){
    await get('#tools [value="R"]').tap();
    await frame.locator('#board button').nth(33).tap();
    assert(await get('#undo').isEnabled());
    await get('#undo').tap()
   }
   if(j===3)await get('.pieces button').tap();
   if(j===6){
    if(session)await touchGesture(session,get('[data-slot="0"]'),get('[data-slot="1"]'));
    await get('#parts button').tap();
    assert(await get('#undo').isEnabled())
   }
   if(j===7){
    await get('[data-choice]').tap();
    assert.equal(await get('#stages button').getAttribute('class'),'puesta')
   }
   if(j===10){
    await checkBlueprint(page,frame);
    await get('#basePart').tap();
    assert.equal(await get('#basePart').getAttribute('aria-pressed'),'true');
    await get('#pan').tap();
    await get('#fit').tap()
   }
   await page.setViewportSize({width:1024,height:768});
   await get('button:visible').waitFor();
   await page.evaluate(()=>home());
   if(j===4)await get('#inicio').tap();
   await page.locator('#mapa').waitFor();
   await page.setViewportSize({width:768,height:1024})
  }
 }finally{
  await session?.detach();
  if(initial)await page.setViewportSize(initial)
 }
}
async function verify(browser,locale){
 const context=await browser.newContext({isMobile:true,hasTouch:true,viewport:{width:768,height:1024}});
 const server=preview(site);
 try{
  const page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(25000);
  const tap=selector=>page.locator(selector).tap();
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  await page.goto('http://127.0.0.1:'+server.address().port+'/');
  await page.locator('#play').waitFor({timeout:90000});
  await page.locator('#language').selectOption(locale);
  await new Promise(resolve=>{server.close(resolve);server.closeAllConnections()});
  await tap('#play');
  await tap('#skip');
  await checkTouch(page);
  assert.deepEqual(errors,[]);
  console.log(locale,'touch controls and all 13 modules passed')
 }finally{if(server.listening)server.close();await context.close()}
}
async function run(){
 const useWebKit=process.argv.includes('--webkit');
 const browser=useWebKit?await webkit.launch():await chromium.launch({executablePath:process.env.EDGE_PATH||undefined,args:['--disable-gpu','--mute-audio']});
 try{
  for(const locale of ['es-419','en-US','pt-BR'])await verify(browser,locale)
 }finally{await browser.close()}
}
module.exports={checkTouch};
if(require.main===module)run().catch(err=>{console.error(err);process.exitCode=1});
