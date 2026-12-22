'use strict';
// node tests/edge-workshop-locales.cjs [--full] after npm run build. No real requests or saved profiles.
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
 const fields=[['#title','#mission'],['h2','#goal'],['#name','#goal'],['#title','#goal'],
  ['h2','#goal'],['#title','#goal'],['#title','#brief'],['#title','#task']][id];
 const locale=document.documentElement.lang;
 const sharedTitles=new Set(['Carlos','Germán']);
 if(locale==='pt-BR')for(const title of ['Órbita segura','Patos','Mar','Aurora boreal','Indicador de calor','Ventilador','Secador'])sharedTitles.add(title);
 const checkText=(selector,index)=>{
  const node=document.querySelector(selector);
  const text=node.innerText.trim().replace(/\s+/g,' ');
  const source=window.sourceText?.(node)??node.textContent;
  const expected=(window.translateText?.(source)??source).trim().replace(/\s+/g,' ');
  const box=node.getBoundingClientRect();
  const key='Workshop '+id+', mission '+(index+1)+' '+selector;
  if(!text||text!==expected||/undefined|NaN/.test(text))throw Error(key+' · unexpected text '+text);
  if(locale!=='es-419'&&text===source.trim()&&!sharedTitles.has(text))throw Error(key+' · untranslated '+text);
  if(locale==='pt-BR'&&/\b(?:resorte|ahorra|sube|remolca|enciende|carrusel|rescatistas|frena|sobrevuela|tiende)\b/i.test(text))throw Error(key+' · mixed languages '+text);
  if(selector===fields[1]&&((id===1||id===4)&&index>=3||id===6&&index>=10)){
   const values=s=>s.match(/\d+|★|→/g)?.join(' ');
   if(values(text)!==values(source))throw Error(key+' · changed quantities or route markers '+text)
  }
  if(!node.checkVisibility()||box.top< -1||box.left< -1||box.right>innerWidth+1||box.bottom>innerHeight+1||
    node.scrollHeight>node.clientHeight+2||node.scrollWidth>node.clientWidth+2)throw Error(key+' · cropped text '+text)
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
  for(const selector of fields)checkText(selector,index);
  if(id===2){
   const panel=document.querySelector('aside');
   if(panel.scrollHeight>panel.clientHeight+2)throw Error('Route '+(index+1)+' · controls outside the panel')
  }
  sample()
 }
 return [...texts].join('\n')
}

async function controlRoom(game,locale){
 const english=locale==='en-US',spanish=locale==='es-419';
 const click=selector=>game.locator(selector).click();
 await click('[data-page="2"]');
 await game.locator('#textoDiario').fill('Santiago · ¡Hola!');
 await click('[data-page="4"]');
 await click('[data-sub="5"]');
 const term=spanish?'Batería':english?'Battery':'Força';
 await game.locator('#search').fill(spanish?'bateria':english?'battery':'forca');
 await game.locator('#terms').getByText(term,{exact:true}).waitFor();
 await click('[data-sub="6"]');
 for(const button of await game.locator('[data-periodo]').all())await button.click();
 await click('[data-page="8"]');
 for(let index=0;index<3;index++)await click('[data-experimento="'+index+'"]');
 await click('[data-sub="1"]');
 const idea=game.locator('#challenge');
 assert.match(await idea.innerText(),spanish?/^¿Cómo /:english?/^How /:/^Como /);
 await click('[data-sub="7"]');
 await click('#familia');
 await game.locator('#dialog').press('Escape');
 await click('#actualizarJuego');
 await click('#buscarActualizacion');
 await game.locator('#actualizacion[aria-busy="false"]').waitFor();
 assert.match(await game.locator('#textoActualizacion').innerText(),spanish?/sin conexión|no hay conexión/i:english?/offline/i:/sem internet|sem conexão/i);
 await click('#cerrarActualizacion');
 await click('[data-page="2"]');
 assert.equal(await game.locator('#textoDiario').inputValue(),'Santiago · ¡Hola!')
}

// Reuse the same controls, physics and route traces as the individual mission
// tests. Each language gets its own save and must earn every award before reload.
async function playMissions(frame,id,locale){
 if(id===2){
  const {examples,simulate,tracePath}=require('../src/delivery/verify-deliveries.cjs');
  const routes=await frame.evaluate(()=>{
   const wait=window.setTimeout.bind(window);
   window.setTimeout=(fn,ms,...args)=>wait(fn,fn?.name==='step'?0:ms,...args);
   return levels
  });
  for(const [index,program] of examples().entries()){
   await frame.locator('#ruta').selectOption(String(index));
   const result=await simulate(frame,index,program,true);
   const route=routes[index];
   assert.deepEqual(result.visitadas,tracePath(route,program),locale+' · route '+(index+1));
   assert.deepEqual(result.apariciones,route.portal?[route.portal[1]]:[]);
   assert.deepEqual(result.marcadas,[])
  }
 }else{
  const {traverse,models}=require('./verify-vehicles.cjs');
  const {localPlay}=require('./verify-goals.cjs');
  const results=id===0||id===5?await frame.evaluate(traverse,{avion:id===5,modelos:models}):
   await frame.evaluate(localPlay,id);
  const errors=results.filter(item=>!item.ok);
  assert.equal(errors.length,0,locale+' · workshop '+id+' · '+JSON.stringify(errors.slice(0,2)));
  assert.equal(results.length,50)
 }
 // Vehicle workshops store missions 6–50 separately for save compatibility.
 const count=await frame.evaluate(id=>parent.progress(id).filter(Boolean).length+parent.wonExtra(id),id);
 assert.equal(count,50,locale+' · workshop '+id+' · awards');
 console.log(locale,'· workshop',id,'·',count,'wins')
}

async function checkAwards(page,locale){
 await page.reload({timeout:90000});
 await page.waitForFunction(locale=>window.workshopLocale===locale&&window.actualizaciones,locale);
 const stats=await page.evaluate(()=>Array.from({length:8},(_,id)=>progress(id).filter(Boolean).length+wonExtra(id)));
 assert.deepEqual(stats,Array(8).fill(50),locale+' · progress after reload');
 assert.equal(await page.evaluate(()=>totalWon()),400);
 console.log(locale,'· 400 victories preserved after reload')
}

async function run(){
 const full=process.argv.includes('--full');
 const browser=await chromium.launch({headless:true,executablePath:process.env.EDGE_PATH||undefined,
  args:['--disable-gpu','--disable-software-rasterizer','--disable-gpu-compositing','--disable-background-networking','--mute-audio']});
 try{
  for(const locale of ['es-419','en-US','pt-BR']){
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
    if(id===9)await controlRoom(game,locale);
    else{
     const text=await game.locator('body').evaluate(inspectWorkshop,id);
     const checks=locale==='es-419'?['Dúo del muelle','Vuela 145 m','El túnel de luz','solo en los pasos','Recorre 230 m','470 km/h o más','Cinta, Peluquería, Muelle','A sí · B sí']:
      english?['Dock duo','Fly 145 m','The tunnel of light','only on steps','Drive 230 m','at least 470 km/h','Conveyor, Hair salon, Spring','A yes · B yes']:
      ['Dupla do cais','Voe 145 m','O túnel de luz','apenas nos passos','Percorra 230 m','no mínimo 470 km/h','Esteira, Cabeleireiro, Mola','A sim · B sim'];
     assert.ok(text.includes(checks[id]),locale+' '+id+' missing '+checks[id]);
     if(locale!=='es-419')assert.doesNotMatch(text,/in el |in la |of las |Yeah, or less|Vuela \d+ m|solo en los pasos|km\/h o más|En cada ★|A sí · B sí|A no · B sí/)
     if(full){
      const frame=await page.locator('#game').elementHandle().then(el=>el.contentFrame());
      await playMissions(frame,id,locale)
     }
    }
    await page.evaluate(()=>{home();if(cur===0)home()});
    await page.locator('#lab [data-language]').waitFor();
   }
   if(full)await checkAwards(page,locale);
   assert.deepEqual(failures,[]);
   console.log(locale,'· 400 mission selections, 800 visible titles and goals, 150 gadget stages, control room and offline update.');
   await context.close()
  }
 }finally{await browser.close()}
}
run().catch(e=>{console.error(e.message.slice(0,780));process.exitCode=1});
