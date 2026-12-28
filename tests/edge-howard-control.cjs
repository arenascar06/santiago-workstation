'use strict';
// Exercise the real control room and the parent window in disposable offline contexts.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
const layouts=[['es-419',1366,600],['en-US',1024,768],['pt-BR',768,1024]];

async function exercise(browser,index){
 const [locale,width,height]=layouts[index];
 const ctx=await browser.newContext({offline:true,viewport:{width,height},hasTouch:index!==0,reducedMotion:'reduce'});
 try{
  const page=await ctx.newPage(),errors=[];
  page.setDefaultTimeout(6500);
  page.on('pageerror',e=>errors.push(e.message.slice(0,160)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network access')});
  const room=page.frameLocator('#game');
  const click=button=>index?button.tap():button.click();
  const select=selector=>click(room.locator(selector));
  const layer=page.locator('#howard-guide'),next=page.locator('#howard-next');
  const localized=key=>page.evaluate(([key,i])=>window.howardTours[key].map(row=>row[i+1]),[key,index]);
  const seen=new Set();
  async function guide(id){
   const key=id==='9'?id:'control-'+id;
   const button=room.locator('#howard-tour-button[data-tour="'+key+'"]');
   await click(button);
   await next.waitFor();
   const steps=await localized(key);
   assert(steps.length>=2&&steps.length<=4,key);
   for(const text of steps){
    assert(text&&text.trim());
    assert.equal(await page.locator('#howard-line').textContent(),text,locale+' '+key);
    for(const selector of ['#howard-highlight','#howard-card']){
     const rect=await page.locator(selector).boundingBox();
     assert(rect&&rect.x>=-1&&rect.y>=-1&&rect.x+rect.width<=width+1&&rect.y+rect.height<=height+1,
      locale+' '+key+' '+selector+' '+JSON.stringify(rect));
    }
    await click(next);
   }
   await layer.waitFor({state:'hidden'});
   seen.add(key)
  }

  await page.goto(game,{timeout:90000});
  await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
  await page.locator('#intro [data-language]').selectOption(locale);
  await click(page.locator('#skip'));
  await click(page.locator('#consola'));
  await guide('9');
  await select('[data-page="8"]');
  await guide('gears');
  await select('[data-experimento="1"]');
  await guide('pulley');
  await select('[data-experimento="2"]');
  await guide('belt');
  await select('[data-sub="1"]');
  await guide('ideas');
  await select('[data-sub="7"]');
  await guide('cards');

  await select('[data-page="2"]');
  const entry=room.locator('#textoDiario');
  await entry.fill('Sky · Sol · Céu');
  await guide('journal');
  assert.equal(await entry.inputValue(),'Sky · Sol · Céu');
  await select('#familia');
  await guide('family');
  await select('#transferirPartida');
  await guide('transfer');
  await select('#volverFamilia');
  await select('#ajusteDiario');
  await page.keyboard.press('Escape');
  await guide('journal-off');
  await select('#familia');
  await select('#ajusteDiario');
  await page.keyboard.press('Escape');
  assert.equal(await entry.inputValue(),'Sky · Sol · Céu');

  await select('[data-page="4"]');
  await guide('first-photo');
  await select('[data-sub="5"]');
  await guide('terms');
  await select('[data-sub="6"]');
  await guide('inventions');
  await page.evaluate(()=>photo('Test','<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"></svg>'));
  await select('[data-sub="4"]');
  await guide('photos');

  await select('#misionesNuevas');
  await room.locator('#panelMisiones[data-fase="inicio"]').waitFor();
  await guide('missions');
  await select('#cerrarMisiones');
  await select('#actualizarJuego');
  await guide('update');
  await select('#cerrarActualizacion');
  await select('#familia');
  await select('#borrarPartida');
  await room.locator('#palabraBorrado').waitFor();
  await room.locator('#howard-tour-button').waitFor({state:'hidden'});
  await page.keyboard.press('Escape');
  await select('#salirJuego');
  await room.locator('#confirmarSalida').waitFor();
  await room.locator('#howard-tour-button').waitFor({state:'hidden'});
  await page.keyboard.press('Escape');
  await select('#howard-tour-button');
  await click(page.locator('#howard-dismiss'));
  await layer.waitFor({state:'hidden'});
  await select('#home');
  await page.locator('#lab').waitFor();
  assert.equal(seen.size,16);
  assert.deepEqual(errors,[]);
  console.log(locale,'· 16 control room guides, highlighted steps, journal, dialogs and safe dismissal passed');
 }finally{await ctx.close()}
}

async function run(browser){
 for(let i=0;i<layouts.length;i++)await exercise(browser,i);
}
module.exports=run;
async function standalone(){
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,args:['--mute-audio']});
 try{await run(browser)}finally{await browser.close()}
}
if(require.main===module)standalone().catch(e=>{console.error(e);process.exitCode=1});
