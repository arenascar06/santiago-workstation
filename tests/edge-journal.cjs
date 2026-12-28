'use strict';
// A disposable offline context per language. Never read or write a player's profile.
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');
const game=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
const journalKey='tallerInventosRemake.sala.diario.v1';
const earlier='2025-03-10',original='Dibujé un avión.';
const languages=[
 ['es-419','Guardar en mi diario','Me sentí feliz.\nIdea para mañana: un tren solar.'],
 ['en-US','Save in my journal','Today I felt proud.\nMy idea: a boat with wings.'],
 ['pt-BR','Salvar no meu diário','Hoje fiquei feliz.\nMinha ideia: uma casa na árvore.']
];

async function exercise(browser,locale,caption,note){
 const context=await browser.newContext({offline:true,reducedMotion:'reduce',hasTouch:true,viewport:{width:1366,height:600}});
 try{
  const page=await context.newPage(),errors=[];
  page.setDefaultTimeout(12000);
  page.setDefaultNavigationTimeout(90000);
  page.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Unexpected network request')});
  const room=page.frameLocator('#game'),field=room.locator('#textoDiario');
  const day=room.locator('#fechaDiario'),button=room.locator('#guardarDiario');
  const marked=async()=>assert.match(await day.locator('option:checked').innerText(),/✎/);
  const read=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),journalKey);
  const open=async()=>{
   await page.locator('#consola').click();
   await room.locator('button[data-page="2"]').click();
   await room.locator('#textoDiario:not([readonly])').waitFor();
   assert.equal((await button.innerText()).trim(),caption);
  };
  const confirmed={'es-419':'✓ Página guardada en mi diario.','en-US':'✓ Page saved in my journal.','pt-BR':'✓ Página salva no meu diário.'};
  const save=async text=>{
   await button.tap();
   await room.locator('#estadoDiario').filter({hasText:confirmed[locale]}).waitFor();
   assert.equal(await field.inputValue(),text);
   await marked();
  };
  await page.goto(game);
  await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
  await page.locator('#intro [data-language]').selectOption(locale);
  await page.locator('#skip').click();
  // A pre-existing personal page has no corresponding automatic activity.
  await page.evaluate(([key,fecha,texto])=>localStorage.setItem(key,JSON.stringify([{fecha,texto}])),[journalKey,earlier,original]);
  await open();
  const today=await day.inputValue();
  assert.notEqual(today,earlier);
  assert.equal(await field.inputValue(),'');
  await field.fill(note);
  assert.equal((await read()).find(e=>e.fecha===today)?.texto,note,'Autosave must work before pressing Save');
  await save(note);
  await day.selectOption(earlier);
  assert.equal(await field.inputValue(),original);
  await marked();
  const revised=original+'\n</textarea><b>Garaje & Hangar</b>';
  await field.fill(revised);
  await save(revised);
  await room.locator('#home').click();
  await open();
  await day.selectOption(today);
  assert.equal(await field.inputValue(),note);

  // Only personal notes run out of space. Retry without typing the text twice.
  await page.evaluate(key=>{
   const set=Storage.prototype.setItem;
   Storage.prototype.setItem=function(k,v){
    if(k===key)throw new DOMException('Full','QuotaExceededError');
    return set.call(this,k,v);
   };
   window.resumeJournalStorage=()=>{Storage.prototype.setItem=set};
  },journalKey);
  const updated=note+'\n★';
  await field.fill(updated);
  await button.click();
  assert.equal(await field.inputValue(),updated);
  assert.doesNotMatch(await room.locator('#estadoDiario').innerText(),/✓/);
  assert.equal((await read()).find(e=>e.fecha===today)?.texto,note);
  await page.evaluate(()=>window.resumeJournalStorage());
  await save(updated);
  const entries=await read();
  assert.equal(entries.length,2,'A retry must not create duplicate pages');
  assert.equal(entries.find(e=>e.fecha===today)?.texto,updated);
  assert.equal(entries.find(e=>e.fecha===earlier)?.texto,revised);

  await page.reload();
  await page.waitForFunction(()=>typeof document.querySelector('#intro [data-language]')?.onchange==='function');
  if(await page.locator('#skip').isVisible())await page.locator('#skip').click();
  await open();
  assert.equal(await field.inputValue(),updated);
  await marked();
  await day.selectOption(earlier);
  assert.equal(await field.inputValue(),revised);
  await marked();
  assert.deepEqual(errors,[]);
  console.log(locale,'· offline journal, autosave, explicit save, two dated pages, quota retry and reload passed');
 }finally{await context.close()}
}
async function run(browser){
 for(const data of languages)await exercise(browser,...data);
}
module.exports=run;
async function standalone(){
 const {chromium}=require(process.env.PW_PATH||'playwright');
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH||undefined,headless:true,args:['--mute-audio']});
 try{await run(browser)}finally{await browser.close()}
}
if(require.main===module)standalone().catch(error=>{console.error(error);process.exitCode=1});
