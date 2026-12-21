'use strict';
// node stories/verify-missions-ink.cjs <game.html> <report.json>
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const tours=require('./test-ink.cjs');
const [game,destination]=process.argv.slice(2);
assert(path.isAbsolute(game)&&path.isAbsolute(destination),'Usa dos rutas absolutas.');
assert(/\.html$/i.test(game)&&/\.json$/i.test(destination));
const report={
  juego:path.basename(game),
  metodo:'Node comprueba en cada reto las formas, posiciones o marcas del enunciado al inicio y al ganar. Edge usa perfiles desechables sin red. El recorrido contiene solo índices de mandos. Cada paso se realiza en el DOM visible del juego con clic, gesto de teclado de SVG o selección y cambio.',
  alcance:'Comprueba elementos dibujados y medibles, etiquetas, controles y victoria. No compara píxel por píxel ni mide la calidad artística o el rendimiento.',
  resoluciones:[],casos:tours.map(({traza:trace,...data})=>({...data,pasos:trace.length,edge:{}}))
};
async function measure(browser,height){
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height},reducedMotion:'reduce'});
 const errors=[];
 try{
  await ctx.addInitScript(()=>sessionStorage.setItem('tallerInventosRemake.intro.v2','1'));
  const p=await ctx.newPage();
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Petición externa')});
  p.on('console',m=>{if(m.type()==='error'&&/path|svg|attribute/i.test(m.text()))errors.push(m.text().slice(0,160))});
  await p.goto(pathToFileURL(game).href,{timeout:90000});
  await p.click('[data-viaje="tinta"]');
  const f=await (await p.locator('#game').elementHandle()).contentFrame();
  await f.waitForSelector('#nombreLibro');
  if(await f.locator('#saltarPresentacion').isVisible())await f.click('#saltarPresentacion');
  await f.evaluate(()=>document.fonts.ready);
  // Also test the dog using the pointer. Undo restores the initial challenge state.
  await f.evaluate(()=>playChallenge('A02-01'));
  await f.locator('[data-figura="perro"]').click({timeout:5000});
  assert.equal(await f.locator('[data-gris="1-2"]').getAttribute('aria-pressed'),'true');
  assert.match(await f.locator('.tiLuzPaso').innerText(),/Faltan 2/);
  await f.click('#atrasLibro');
  assert.equal(await f.locator('[data-gris="1-1"]').getAttribute('aria-pressed'),'true');
  let stepList=0;
  for(let from=0;from<tours.length;from+=20){
   const cases=tours.slice(from,from+20);
   const data=await f.evaluate(routes=>{
    const benchView=()=>document.querySelector('#mesaHistoria .tintaTab');
    const see=el=>{
      const b=el.getBoundingClientRect();
      return b.width>0&&b.height>0&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).opacity!=='0'
    };
    function review(){
      const m=benchView(),paper=m.querySelector('.tiPapel');
      if(!see(paper)||paper.scrollWidth>paper.clientWidth+2)throw Error('Lienzo oculto o recortado');
      const shapes=Array.from(m.querySelectorAll('svg path,svg rect,svg circle')).filter(see);
      if(!shapes.length)throw Error('Faltan dibujos en pantalla');
      const icons=Array.from(m.querySelectorAll('[data-figura],[data-recorte],[data-sello]'));
      if(!icons.every(see))throw Error('Hay motivos sin tamaño visible');
      const figures=[...new Set(icons.map(g=>g.dataset.figura||g.dataset.recorte||g.dataset.sello))];
      return {formas:shapes.length,figuras:figures};
    }
    return routes.map(({id,traza:trace})=>{
      try{
        playChallenge(id);
        const startPoint=review();
        if(!document.querySelector('.consigna').textContent.trim()||!document.querySelector('#guiaReto').innerText.trim())throw Error('Falta la consigna o la guía');
        let offsets=0;
        for(const index of trace){
          const inputs=Array.from(benchView().querySelectorAll('[onclick],select:enabled option[value]'))
             .filter(b=>b.tagName==='OPTION'||/^(?:setValue|tiStep)\(/.test(b.getAttribute('onclick')));
          const b=inputs[index];
          if(!b)throw Error('No existe el mando '+index);
          const option=b.tagName==='OPTION',control=option?b.parentElement:b;
          if(!see(control)||control.disabled||control.closest('[inert]'))throw Error('Control inactivo '+index);
          const r=control.getBoundingClientRect();
          if(r.bottom>innerHeight+1||r.top<0){
           control.scrollIntoView({block:'nearest',behavior:'instant'});
           offsets++;
          }
          if(option){control.value=b.value;control.dispatchEvent(new Event('change',{bubbles:true}))}
          else if(b.namespaceURI==='http://www.w3.org/2000/svg')b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
          else b.click();
        }
        const end=review();
        if(!document.querySelector('#avanzarReto')||!gameSave.ganados.includes(id))throw Error('No se celebró el reto');
        return {inicio:startPoint,fin:end,desplazamientos:offsets,ok:true};
      }catch(e){return {ok:false,error:e.message.slice(0,140)}}
    })
   },cases.map(({id,traza:trace})=>({id,traza:trace})));
   data.forEach((r,i)=>{
     report.casos[from+i].edge[height]=r;
     if(r.ok)stepList+=cases[i].traza.length;
   });
  }
  const failures=report.casos.filter(c=>!c.edge[height].ok).map(c=>c.id);
  const total=await f.evaluate(()=>summaryBook().retos);
  report.resoluciones.push({width:1366,height,total,pasos:stepList,fallos:failures,errores:errors});
  console.log(height+' px, '+total+' retos, '+stepList+' acciones. Fallos '+failures.length+'. Errores '+errors.length);
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge',executablePath:process.env.EDGE_PATH});
 try{
  report.edge=browser.version();
  for(const height of [600,768])await measure(browser,height);
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(destination),{recursive:true});
  fs.writeFileSync(destination,JSON.stringify(report,null,2)+'\n');
 }
 for(const r of report.resoluciones){
   assert.deepEqual(r.fallos,[]);assert.deepEqual(r.errores,[]);assert.equal(r.total,400);
 }
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1});
