'use strict';
// node historias/verificar-misiones-tinta.cjs <juego.html> <informe.json>
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require(process.env.PW_PATH||'playwright');
const recorridos=require('./test-tinta.cjs');
const [juego,destino]=process.argv.slice(2);
assert(path.isAbsolute(juego)&&path.isAbsolute(destino),'Usa dos rutas absolutas.');
assert(/\.html$/i.test(juego)&&/\.json$/i.test(destino));
const informe={
  juego:path.basename(juego),
  metodo:'Node comprueba en cada reto las formas, posiciones o marcas del enunciado al inicio y al ganar. Edge usa perfiles desechables sin red. El recorrido contiene solo índices de mandos. Cada paso se realiza en el DOM visible del juego con clic, gesto de teclado de SVG o selección y cambio.',
  alcance:'Comprueba elementos dibujados y medibles, etiquetas, controles y victoria. No compara píxel por píxel ni mide la calidad artística o el rendimiento.',
  resoluciones:[],casos:recorridos.map(({traza,...datos})=>({...datos,pasos:traza.length,edge:{}}))
};
async function medir(browser,height){
 const ctx=await browser.newContext({offline:true,viewport:{width:1366,height},reducedMotion:'reduce'});
 const errores=[];
 try{
  await ctx.addInitScript(()=>sessionStorage.setItem('tallerInventosRemake.intro.v2','1'));
  const p=await ctx.newPage();
  p.on('pageerror',e=>errores.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push('Petición externa')});
  p.on('console',m=>{if(m.type()==='error'&&/path|svg|attribute/i.test(m.text()))errores.push(m.text().slice(0,160))});
  await p.goto(pathToFileURL(juego).href,{timeout:90000});
  await p.click('[data-viaje="tinta"]');
  const f=await (await p.locator('#game').elementHandle()).contentFrame();
  await f.waitForSelector('#nombreLibro');
  if(await f.locator('#saltarPresentacion').isVisible())await f.click('#saltarPresentacion');
  await f.evaluate(()=>document.fonts.ready);
  // Verifica el perro también con el puntero. Deshacer devuelve el reto a su estado inicial.
  await f.evaluate(()=>jugarReto('A02-01'));
  await f.locator('[data-figura="perro"]').click({timeout:5000});
  assert.equal(await f.locator('[data-gris="1-2"]').getAttribute('aria-pressed'),'true');
  assert.match(await f.locator('.tiLuzPaso').innerText(),/Faltan 2/);
  await f.click('#atrasLibro');
  assert.equal(await f.locator('[data-gris="1-1"]').getAttribute('aria-pressed'),'true');
  let pasos=0;
  for(let desde=0;desde<recorridos.length;desde+=20){
   const casos=recorridos.slice(desde,desde+20);
   const datos=await f.evaluate(rutas=>{
    const mesa=()=>document.querySelector('#mesaHistoria .tintaTab');
    const ver=el=>{
      const b=el.getBoundingClientRect();
      return b.width>0&&b.height>0&&getComputedStyle(el).visibility==='visible'&&getComputedStyle(el).opacity!=='0'
    };
    function revisar(){
      const m=mesa(),papel=m.querySelector('.tiPapel');
      if(!ver(papel)||papel.scrollWidth>papel.clientWidth+2)throw Error('Lienzo oculto o recortado');
      const formas=Array.from(m.querySelectorAll('svg path,svg rect,svg circle')).filter(ver);
      if(!formas.length)throw Error('Faltan dibujos en pantalla');
      const iconos=Array.from(m.querySelectorAll('[data-figura],[data-recorte],[data-sello]'));
      if(!iconos.every(ver))throw Error('Hay motivos sin tamaño visible');
      const figuras=[...new Set(iconos.map(g=>g.dataset.figura||g.dataset.recorte||g.dataset.sello))];
      return {formas:formas.length,figuras};
    }
    return rutas.map(({id,traza})=>{
      try{
        jugarReto(id);
        const inicio=revisar();
        if(!document.querySelector('.consigna').textContent.trim()||!document.querySelector('#guiaReto').innerText.trim())throw Error('Falta la consigna o la guía');
        let desplazamientos=0;
        for(const indice of traza){
          const mandos=Array.from(mesa().querySelectorAll('[onclick],select:enabled option[value]'))
             .filter(b=>b.tagName==='OPTION'||/^(?:poner|tiPaso)\(/.test(b.getAttribute('onclick')));
          const b=mandos[indice];
          if(!b)throw Error('No existe el mando '+indice);
          const opcion=b.tagName==='OPTION',control=opcion?b.parentElement:b;
          if(!ver(control)||control.disabled||control.closest('[inert]'))throw Error('Control inactivo '+indice);
          const r=control.getBoundingClientRect();
          if(r.bottom>innerHeight+1||r.top<0){
           control.scrollIntoView({block:'nearest',behavior:'instant'});
           desplazamientos++;
          }
          if(opcion){control.value=b.value;control.dispatchEvent(new Event('change',{bubbles:true}))}
          else if(b.namespaceURI==='http://www.w3.org/2000/svg')b.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true,cancelable:true}));
          else b.click();
        }
        const fin=revisar();
        if(!document.querySelector('#avanzarReto')||!partida.ganados.includes(id))throw Error('No se celebró el reto');
        return {inicio,fin,desplazamientos,ok:true};
      }catch(e){return {ok:false,error:e.message.slice(0,140)}}
    })
   },casos.map(({id,traza})=>({id,traza})));
   datos.forEach((r,i)=>{
     informe.casos[desde+i].edge[height]=r;
     if(r.ok)pasos+=casos[i].traza.length;
   });
  }
  const fallos=informe.casos.filter(c=>!c.edge[height].ok).map(c=>c.id);
  const total=await f.evaluate(()=>resumenLibro().retos);
  informe.resoluciones.push({width:1366,height,total,pasos,fallos,errores});
  console.log(height+' px, '+total+' retos, '+pasos+' acciones. Fallos '+fallos.length+'. Errores '+errores.length);
 }finally{await ctx.close()}
}
(async()=>{
 const browser=await chromium.launch({headless:true,channel:'msedge',executablePath:process.env.EDGE_PATH});
 try{
  informe.edge=browser.version();
  for(const alto of [600,768])await medir(browser,alto);
 }finally{
  await browser.close();
  fs.mkdirSync(path.dirname(destino),{recursive:true});
  fs.writeFileSync(destino,JSON.stringify(informe,null,2)+'\n');
 }
 for(const r of informe.resoluciones){
   assert.deepEqual(r.fallos,[]);assert.deepEqual(r.errores,[]);assert.equal(r.total,400);
 }
})().catch(e=>{console.error(e.stack.slice(0,1200));process.exitCode=1});
