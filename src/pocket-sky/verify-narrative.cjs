'use strict';
// node verify-narrative.cjs <game.html> <report.json>
// Two fresh profiles per viewport height. Neither path writes a save or calls the game engine directly.
const assert=require('node:assert/strict');
const path=require('node:path'),fs=require('node:fs'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const guests=require('../../locales/es-419/laboratory/cues-guests.json');
const html=path.resolve(process.argv[2]||path.join(__dirname,'../../dist/El taller de los inventos de Santiago.html'));
const output=path.resolve(process.argv[3]||path.join(__dirname,'../../dist/evidencia/relato-cielo.json'));
if(!/\.json$/i.test(output))throw Error('El informe debe terminar en .json');
const report={juego:path.basename(html),version:'',motor:'',recorridos:[],errores:[],
 alcance:'Edge sin conexión. Una partida por camino y altura. Acciones sobre controles visibles, lectura del guardado y del estado de la pantalla. Sin modificar respuestas ni simular el regreso al laboratorio.'};

async function checkOnScreen(control){
 await control.waitFor();
 const b=await control.boundingBox(),v=control.page().viewportSize();
 assert(b&&b.x>=-1&&b.y>=-1&&b.x+b.width<=v.width+1&&b.y+b.height<=v.height+1,'Control fuera de la pantalla '+control+' '+JSON.stringify(b));
}
async function row(page,caseData,group,fair=false){
 const f=page.frameLocator('#game');
 for(let i=0;i<5;i++){
  const id=group+'-0'+(i+1);
  caseData.paso=id;
  await f.locator('.barra h3',{hasText:id}).waitFor();
  const choose=async name=>{
   await f.locator(group==='P01'?'#montaje .pieza':'#montaje button').filter({hasText:name}).first().click();
   caseData.gestos++
  };
  if(group==='M01')await choose(['+2','−4','×3','÷2','−8'][i]);
  if(group==='F01'){await f.locator('#montaje input').first().fill(String(i+1));caseData.gestos++}
  if(group==='F03'){await f.locator('#montaje select[aria-label="Fuerza"]').selectOption({label:[4,4,4,3,6][i]+' N'});caseData.gestos++}
  if(group==='Q01')for(const step of ['fundir','evaporar','condensar','solidificar','fundir evaporar'][i].split(' '))await choose(step);
  if(group==='P01')for(const step of ['→→','↓↓↓','→→↓','↑←←↑','↑↑→→↓'][i])await choose(step);
  if(group==='I01')for(let j=0;j<4;j++){
   await f.locator('#montaje select').nth(j).selectOption({label:['1100','0101','1010','0110','1010'][i][j]==='1'?'entra':'fuera'});
   caseData.gestos++
  }
  await f.locator('#guia.completa').waitFor();
  caseData.retos.push(id);
  const destination=i===4?(fair?'#volverMision':'#seguirCielo'):'#sig';
  if(i===4){
   assert.match(await f.locator('#metaPieza').innerText(),/5\s*\/\s*5/);
   if(fair)assert.match(await f.locator(destination).innerText(),/Volver a mi misión/);
   else assert.equal(await f.locator('#volverMision').count(),0);
   await checkOnScreen(f.locator(destination))
  }
  await f.locator(destination).click()
 }
}
async function gameSave(page,caseData,premiere){
 const data=await page.evaluate(()=>readSession('cielo.v1',null));
 assert.deepEqual([...data.resueltos].sort(),[...caseData.retos].sort());
 assert.equal(data.estreno,premiere);
 return data
}
async function amandaLetter(page,caseData){
 const f=page.frameLocator('#game'),click=selector=>f.locator(selector).click();
 const voice=async(fieldKey,selector)=>{
  const phrase=(await f.locator(selector).first().innerText()).trim();
  const text=await page.evaluate(k=>howardHints[k]?.[0],fieldKey);
  if(fieldKey in guests)assert.equal(text,guests[fieldKey],fieldKey+' en el catálogo integrado');
  if(fieldKey==='howard-voz-bitacora'){
   assert.match(text,/colocar la tarjeta/i);
   assert(phrase.endsWith(text),'La guía escrita debe coincidir con la voz de Howard')
  }else assert.equal(phrase,text,fieldKey+' en pantalla');
  // Wait for the natural handoff from Amanda to Howard. Never advance the clock or start narration manually.
  await page.waitForFunction(k=>!recording.paused&&recording.currentTime>0&&
   recording.currentSrc==='data:audio/mpeg;base64,'+howardHints[k][1],fieldKey,{timeout:fieldKey==='howard-voz-bitacora'?45000:5000});
  caseData.voces.push(fieldKey)
 };
 caseData.voces=[];
 caseData.paso='Sobre de Amanda';
 await voice('amanda-sobre','.mensajeCarta p');
 await click('#carta');
 caseData.paso='Carta de Amanda';
 await f.locator('.tarjetaPendiente').waitFor();
 const narrative=await f.locator('.cuentoCielo').innerText();
 assert.doesNotMatch(narrative,/\bplanta\b/i);
 for(const motif of [/feria/i,/Carmen/i,/proyec|estrellas/i])assert.match(narrative,motif);
 assert.equal(await f.locator('#carta').innerText(),'Colocar la tarjeta');
 await checkOnScreen(f.locator('#carta'));
 await voice('amanda-carta','.mensajeCarta p');
 await voice('howard-voz-bitacora','.bitacoraCarta');
 caseData.paso='Colocar la tarjeta';
 caseData.controlTarjeta=caseData.height===600?'#carta':'.tocarCarta';
 await checkOnScreen(f.locator(caseData.controlTarjeta));
 await click(caseData.controlTarjeta);
 await f.locator('.estrellaPostal').waitFor();
 await f.locator('.tarjetaPuesta').waitFor();
 assert.equal(await f.locator('.tarjetaPendiente').count(),0);
 await voice('amanda-voz-tarjeta','.mensajeCarta p');
 assert.equal(await f.locator('[data-idea]').count(),3);
}
async function gift(page,caseData){
 const f=page.frameLocator('#game'),click=selector=>f.locator(selector).click();
 await amandaLetter(page,caseData);
 caseData.paso='Ensayo';
 // Practice with borrowed parts. Manual mode isolates the test from machine timing.
 await click('[data-idea="mesa"]');
 assert.match(await f.locator('#proyectar').innerText(),/Ensayar/);
 await f.locator('.mesaCielo select').nth(1).selectOption({label:'Paso a paso'});
 await click('#proyectar');
 assert.equal(await f.locator('#repetirLlegada,.camaCarmen').count(),0);
 for(let i=1;i<12;i++)await click('#pasoLuz');
 assert.match(await f.locator('#historia').innerText(),/prestadas/);
 await gameSave(page,caseData,false);
 caseData.ensayo=true;
 await click('#seguirCielo');
 for(const group of ['M01','F01','Q01','P01','I01'])await row(page,caseData,group);
 caseData.paso='Estreno';
 assert.match(await f.locator('#estado').innerText(),/375/);
 assert.match(await f.locator('#proyectar').innerText(),/Estrenar/);
 assert.equal(await f.locator('.piezasProyector rect').count(),5);
 assert.equal(await f.locator('.piezaMesa small',{hasText:'En la caja'}).count(),5);
 await gameSave(page,caseData,false);
 await checkOnScreen(f.locator('#esquinaCarmen'));
 await click('#esquinaCarmen');
 // After practice, check that the rhythm hint can enable one light per tap.
 await f.locator('.mesaCielo select').nth(1).selectOption({label:'Giro lento'});
 await click('#ritmoCarmen');
 for(const id of ['#esquinaCarmen','#ritmoCarmen'])assert.equal(await f.locator(id).getAttribute('aria-pressed'),'true');
 await click('#proyectar');
 await f.locator('#repetirLlegada').waitFor();
 for(let i=1;i<12;i++){
  assert.equal(await f.locator('#cuentaLuz').innerText(),i+' / 12 luces');
  await click('#pasoLuz')
 }
 await f.locator('#repetirCarmen').waitFor();
 await checkOnScreen(f.locator('#repetirCarmen'));
 await f.locator('.camaCarmen .luzNueva').waitFor();
 await f.locator('[data-personaje="Carmen"] svg').first().waitFor();
 assert.match(await f.locator('.metaCumplida').innerText(),/Santiago.*Amanda/);
 const data=await gameSave(page,caseData,true);
 assert.equal(data.opciones.rincon,1);
 assert.equal(data.opciones.F,1);
 assert.equal(data.opciones.P||0,0);
 caseData.estreno=true;
 await click('#volver');
 await page.locator('#lab').waitFor();
 await page.reload({timeout:90000});
 await page.locator('[data-viaje="cielo"]').click();
 assert.match(await page.locator('#contenido h2').innerText(),/Carmen ya ve/);
 await page.locator('[data-objetivo="0"]').click();
 assert.match(await f.locator('#proyectar').innerText(),/Repetir función/);
 await gameSave(page,caseData,true);
 caseData.recuperado=true
}
async function orders(page,caseData){
 const f=page.frameLocator('#game');
 await f.locator('header button',{hasText:'Plaza'}).click();
 await f.locator('[data-portal="M"]').waitFor();
 await f.locator('#volver').click();
 await page.locator('[data-viaje="cielo"]').click();
 await page.locator('#contenido .paso:not([data-objetivo]):not(#recorridoRegalo)').click();
 const journal=page.locator('#diario[open]');
 for(const [chapter,targetValue,group] of [[1,0,'M01'],[4,1,'P01'],[5,2,'F03'],[7,0,'Q01'],[9,0,'I01']]){
  caseData.paso='Feria '+chapter;
  await journal.locator('summary').click();
  await journal.locator('details button').nth(chapter-1).click();
  assert.match(await journal.locator('h2').innerText(),new RegExp('^Feria '+chapter+' '));
  const button=journal.locator('[data-objetivo="'+targetValue+'"]');
  assert.match(await button.innerText(),/0\s*\/\s*5/);
  await button.click();
  await row(page,caseData,group,true);
  caseData.paso='Regreso de '+group;
  await page.locator('#lab').waitFor();
  // The first chapter requires only M01. Finishing it leads to chapter 2. Later chapters still have tasks.
  const lap=chapter===1?2:chapter;
  assert.match(await journal.locator('h2').innerText(),new RegExp('^Feria '+lap+' '));
  if(chapter!==1)assert.match(await button.innerText(),/5\s*\/\s*5\s*✓/);
  assert.equal(await page.locator('#game:visible').count(),0);
  await gameSave(page,caseData,false);
  caseData.regresos.push({grupo:group,capitulo:chapter,vuelta:lap})
 }
 assert.equal(caseData.regresos.length,5)
}
async function tour(browser,height,route){
 const caseData={ruta:route,width:1366,height,paso:'Entrada',retos:[],gestos:0,regresos:[],ok:false};
 report.recorridos.push(caseData);
 const ctx=await browser.newContext({viewport:{width:1366,height},offline:true});
 try{
  await ctx.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
  const page=await ctx.newPage();
  page.setDefaultTimeout(8000);
  page.on('pageerror',e=>report.errores.push(e.message.slice(0,200)));
  page.on('console',m=>{if(m.type()==='error')report.errores.push(m.text().slice(0,200))});
  await page.goto(pathToFileURL(html).href,{timeout:90000});
  report.version=await page.locator('meta[name="taller-version"]').getAttribute('content');
  await page.locator('[data-viaje="cielo"]').click();
  const f=page.frameLocator('#game');
  await f.locator('#saltarIntroCielo').click();
  const startPoint=await f.locator('.cuentoCielo').innerText();
  assert.doesNotMatch(startPoint,/\bplanta\b/i);
  for(const name of ['Amanda','Carmen','Santiago'])assert(startPoint.includes(name),'Falta '+name+' en el inicio');
  if(route==='regalo')await gift(page,caseData);
  else await orders(page,caseData);
  assert.equal(new Set(caseData.retos).size,25);
  caseData.ok=true;caseData.paso='Fin';
  console.log(height,route,caseData.retos.length,'retos',caseData.gestos,'gestos',caseData.regresos.length,'regresos')
 }catch(e){
  const failure=[height,route,caseData.paso,e.stack?.slice(0,1100)||e.message].join(' · ');
  report.errores.push(failure);console.error(failure)
 }finally{await ctx.close()}
}
async function tryOut(){
 const browser=await chromium.launch({channel:'msedge',executablePath:process.env.EDGE_PATH,headless:true,args:['--disable-background-networking','--disable-component-update']});
 try{
  report.motor=browser.version();
  for(const altitude of [600,768])for(const route of ['feria','regalo'])await tour(browser,altitude,route)
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(output),{recursive:true});
  fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');
  console.log(output)
 }
 if(report.errores.length)throw Error(report.errores.length+' fallos del relato de Cielo')
}
tryOut().catch(e=>{console.error(e);process.exitCode=1});
