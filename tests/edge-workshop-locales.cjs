'use strict';
// node tests/edge-workshop-locales.cjs after npm run build. No real requests or saved profiles.
const assert=require('node:assert/strict');
const path=require('node:path'),{pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const file=path.resolve(__dirname,'../dist/El taller de los inventos de Santiago.html');

async function inspectWorkshop(body,id){
 const select=['','#prueba','#ruta','#mission','#prueba','','#mission'][id];
 const frame=()=>new Promise(done=>requestAnimationFrame(done));
 const click=async selector=>{
  const button=document.querySelector(selector);
  if(!button||button.disabled)throw Error('Unavailable control '+selector);
  button.click();
  await frame()
 };
 const choose=async(selector,index)=>{
  const field=document.querySelector(selector);
  field.selectedIndex=index;
  field.dispatchEvent(new Event('change',{bubbles:true}));
  await frame();
  if(document.querySelector(selector).selectedIndex!==index)throw Error('Selection lost '+selector+' '+index)
 };
 const texts=new Set();
 const sample=()=>{
  const walker=document.createTreeWalker(body,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const node=walker.currentNode;
   if(!node.parentElement.closest('script,style,textarea,noscript,[data-player-text]')&&/[a-záéíóúñ]/i.test(node.data))texts.add(node.data.trim())
  }
 };
 for(let index=0;index<50;index++){
  if(id===0||id===5){
   await click('#missions');
   const group=Math.floor(index/5);
   const target=id===0?'[data-act="reto'+(index+1)+'"]':'[data-flight="'+(index+1)+'"]';
   if(!document.querySelector(target))await click(id===0?'[data-act="grupo'+group+'"]':'[data-group="'+group+'"]');
   await click(target)
  }else if(id===7){
   if(index%10===0)await choose('#grupo',index/10);
   await click('[data-level="'+index+'"]');
   for(let n=0;n<3;n++){
    await click('[data-stage="'+n+'"]');
    sample()
   }
  }else await choose(select,index);
  sample()
 }
 return [...texts].join('\n')
}

async function controlRoom(game,english){
 const click=selector=>game.locator(selector).click();
 await click('[data-page="2"]');
 await game.locator('#textoDiario').fill('Santiago · ¡Hola!');
 await click('[data-page="4"]');
 await click('[data-sub="5"]');
 const term=english?'Battery':'Força';
 await game.locator('#search').fill(english?'battery':'forca');
 await game.locator('#terms').getByText(term,{exact:true}).waitFor();
 await click('[data-sub="6"]');
 for(const button of await game.locator('[data-periodo]').all())await button.click();
 await click('[data-page="8"]');
 for(let index=0;index<3;index++)await click('[data-experimento="'+index+'"]');
 await click('[data-sub="1"]');
 const idea=game.locator('#challenge');
 assert.match(await idea.innerText(),english?/^How /:/^Como /);
 await click('[data-sub="7"]');
 await click('#familia');
 await game.locator('#dialog').press('Escape');
 await click('#actualizarJuego');
 await click('#buscarActualizacion');
 await game.locator('#actualizacion[aria-busy="false"]').waitFor();
 assert.match(await game.locator('#textoActualizacion').innerText(),english?/offline/i:/sem internet|sem conexão/i);
 await click('#cerrarActualizacion');
 await click('[data-page="2"]');
 assert.equal(await game.locator('#textoDiario').inputValue(),'Santiago · ¡Hola!')
}

async function run(){
 const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||undefined,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--disable-background-networking','--mute-audio']});
 try{
  for(const locale of ['en-US','pt-BR']){
   const english=locale==='en-US';
   const context=await browser.newContext({locale,viewport:{width:1366,height:650},offline:true,reducedMotion:'reduce'});
   const page=await context.newPage(),failures=[];
   page.setDefaultTimeout(12000);
   page.on('pageerror',e=>failures.push(e.message.slice(0,150)));
   await page.addInitScript(locale=>{
    if(window===top&&location.protocol==='file:'){
     sessionStorage.setItem('tallerInventosRemake.intro.v2','1');
     localStorage.setItem('tallerInventosRemake.language.v1',locale)
    }
   },locale);
   await page.goto(pathToFileURL(file).href,{timeout:90000});
   await page.waitForFunction(locale=>window.workshopLocale===locale&&window.actualizaciones,locale,{timeout:36000});
   const game=page.frameLocator('#game');
   for(const id of [9,0,1,2,3,4,5,6,7]){
    await page.evaluate(id=>{muteVoice();openGame(id)},id);
    await page.waitForFunction(()=>{
     const d=$('game').contentDocument;
     return d?.body?.children.length>2&&d.documentElement.lang===window.workshopLocale
    });
    if(id===9)await controlRoom(game,english);
    else{
     const text=await game.locator('body').evaluate(inspectWorkshop,id);
     const checks=english?['Dock duo','Fly 145 m','The tunnel of light','only on steps','Drive 230 m','at least 470 km/h','Conveyor, Hair salon, Spring','A yes · B yes']:
      ['Dupla do cais','Voe 145 m','O túnel de luz','apenas nos passos','Percorra 230 m','no mínimo 470 km/h','Esteira, Cabeleireiro, Mola','A sim · B sim'];
     assert.ok(text.includes(checks[id]),locale+' '+id+' missing '+checks[id]);
     assert.doesNotMatch(text,/in el |in la |of las |Yeah, or less|Vuela \d+ m|solo en los pasos|km\/h o más|En cada ★|A sí · B sí|A no · B sí/)
    }
    await page.evaluate(()=>{home();if(cur===0)home()});
    await page.locator('#lab [data-language]').waitFor();
   }
   assert.deepEqual(failures,[]);
   console.log(locale,'· 400 mission selections, 150 gadget stages, control room and offline update.');
   await context.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,780));process.exitCode=1});
