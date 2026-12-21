// El diálogo debe corresponder a la partida, incluso si se vuelve desde un reto u obra.
module.exports=async function probarRecorridos(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const contexto=await browser.newContext({offline:true,viewport:{width:1366,height:600},reducedMotion:'reduce'});
 const p=await contexto.newPage(),errores=[];
 p.setDefaultTimeout(7000);
 p.on('pageerror',e=>errores.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))errores.push('Petición externa')});
 const f=p.frameLocator('#game'),w=()=>p.frames()[1];
 const click=s=>f.locator(s).first().click();
 const foto=nombre=>p.screenshot({path:join(dir,'recorrido-'+nombre+'.png')});
 async function intro(nombre){
  const selector=nombre==='cielo'?'#introCielo[open] video':'#prologo[open] video';
  const video=f.locator(selector);
  await video.waitFor();
  await w().waitForFunction(s=>document.querySelector(s)?.currentTime>.2,selector);
  assert(await video.evaluate(v=>v.currentSrc.startsWith('blob:')&&v.videoWidth>0&&v.duration>15&&v.duration<60&&
   v.controls&&!v.paused&&!v.muted&&v.volume>0&&v.webkitAudioDecodedByteCount>0),nombre+' · reproducción local con sonido');
  assert(await video.evaluate(v=>{
   const d=v.closest('dialog'),r=d.getBoundingClientRect();
   return r.top>=0&&r.left>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1&&
    d.scrollHeight<=d.clientHeight+1&&d.scrollWidth<=d.clientWidth+1
  }),nombre+' · video y controles en pantalla');
  return video
 }
 async function completarIntro(nombre){
  const video=await intro(nombre);
  await video.evaluate(v=>{v.currentTime=v.duration-.25});
  await video.waitFor({state:'detached'});
  assert(await p.evaluate(()=>grabacion.paused),nombre+' · no repetir los diálogos del video')
 }
 async function pasos(selector,hechos,total){
  const estados=await f.locator(selector).evaluateAll(botones=>botones.map(b=>{
   const r=b.getBoundingClientRect();
   if(!r.width||!r.height||r.top<0||r.left<0||r.bottom>innerHeight+1||r.right>innerWidth+1)return '?';
   if(b.disabled)return b.dataset.estado==='bloqueado'?'X':'?';
   return b.getAttribute('aria-current')==='step'?'A':b.dataset.estado==='hecho'?'V':'?'
  }));
  assert.equal(estados.join(''),'V'.repeat(hechos)+(hechos===total?'':'A'+'X'.repeat(total-hechos-1)),selector);
 }
 const pasosCielo=hechos=>pasos('#pasosCielo [data-estado]',hechos,7);
 async function verificar(hechos,total,desdeLaboratorio=false){
  if(desdeLaboratorio)await p.click('#recorridoRegalo');else await click('#abrirRecorrido');
  await f.locator('#recorridoHistoria[open]').waitFor();
  await pasos('.pasoRuta',hechos,total);
  assert.equal(await f.locator('.postalRuta svg').first().isVisible(),true);
  assert.equal(await f.locator('#ahoraRuta').isVisible(),false);
  const limites=await w().evaluate(()=>['#recorridoHistoria','.trazoRuta','.notasRuta','#irRuta'].filter(s=>{
   const n=document.querySelector(s),r=n.getBoundingClientRect();
   return r.bottom>innerHeight+1||r.top<0||n.scrollWidth>n.clientWidth+2||n.scrollHeight>n.clientHeight+2
  }));
  assert.deepEqual(limites,[],'Contenido fuera de la pantalla, paso '+(hechos+1)+' de '+total+' en '+limites);
 }
 try{
  await p.goto(url,{timeout:40000});await p.click('#skip');await p.click('#seguir');
  await p.click('[data-historia="cielo"]');
  await completarIntro('cielo');
  await f.locator('#carta').waitFor();
  assert.equal(await f.locator('#vozActual').textContent(),'');
  await pasosCielo(0);await verificar(0,7);await click('#irRuta');
  await click('#carta');await pasosCielo(0);
  await verificar(0,7);await click('#cerrarRuta');
  assert.match(await f.locator('#carta').innerText(),/Colocar la tarjeta/);
  await click('#carta');await pasosCielo(1);await click('#carta');
  await pasosCielo(1);await click('#pasosCielo [data-estado="hecho"]');
  await f.locator('#carta').waitFor();
  await f.getByRole('button',{name:'Plaza',exact:true}).click();
  await click('#volver');await p.click('[data-viaje="cielo"]');
  await p.click('[data-objetivo="0"]');await f.locator('.portales').waitFor();
  await click('#volver');await p.click('[data-viaje="cielo"]');
  await verificar(1,7,true);await click('#cerrarRuta');
  assert.equal(await f.locator('[data-portal]').count(),5);
  await click('#pasosCielo [aria-current="step"]');
  await f.locator('#montaje').waitFor();
  await f.getByRole('button',{name:'Plaza',exact:true}).click();
  for(let i=0;i<=5;i++){
   await pasosCielo(i+1);
   await verificar(i+1,7);
   if(i===1){
    await foto('cielo');await click('.pasoRuta');await click('#ahoraRuta');
    assert.equal(await f.locator('.pasoRuta[aria-pressed=true]').getAttribute('aria-current'),'step');
   }
   await click('#cerrarRuta');
   if(i<5)await w().evaluate(i=>{
    const fila=guion.juegos['FQPMI'[i]+'01'].misiones[0];
    jugador.resueltos.push(...fila.escenarios);guardar();plaza()
   },i)
  }
  await w().evaluate(()=>{confirmarEstreno(jugador);guardar();plaza()});
  await pasosCielo(7);
  await verificar(7,7);
  await click('.pasoRuta:nth-child(2)');await click('.tareaRuta');
  assert.equal(await w().evaluate(()=>actual.id),'F01-01');
  const guardado=()=>p.evaluate(()=>localStorage.getItem('tallerInventosRemake.cielo.v1'));
  const antes=await guardado();
  await click('#abrirRecorrido');await click('#verInicioRuta');
  const video=await intro('cielo');
  await p.keyboard.press('Escape');await video.waitFor({state:'detached'});
  assert.equal(await guardado(),antes);
  assert.equal(await w().evaluate(()=>actual.id),'F01-01');
  await click('#volver');
  for(const nombre of ['tren','tinta']){
   await p.click('[data-viaje="'+nombre+'"]');
   await completarIntro(nombre);
   const opciones=f.locator('[data-eleccion]');
   assert.equal(await opciones.count(),2);
   await verificar(0,12);await click('#cerrarRuta');
   await opciones.first().click();
   assert(await f.locator('#respuestaLibro').isVisible());
   for(let n=1;n<12;n++){
    await verificar(n,12);
    if(n===1){
     await foto(nombre);
     await click('.pasoRuta');await click('#irRuta');
     assert(await f.locator('#respuestaLibro').isVisible());
     await click('#abrirRecorrido');await click('.tareaRuta');
     assert(await w().evaluate(()=>!!actualLibro));
     await click('#abrirRecorrido')
    }
    await click('#irRuta');
    const titulo=await w().evaluate(i=>{
     const c=capitulosLibro[i],q=libro.elecciones[c.id];
     for(const id of q.bancos){jugarReto(retoCapitulo(id));poner(actualLibro.solucion)}
     if(c.id==='CI12')partida.obra.vacia=true;
     capituloVista(i);decidir(i,q.sugerida);
     return c.titulo
    },n);
    assert.equal(await f.locator('.portadaLibro h1').textContent(),titulo)
   }
   await verificar(12,12);
   const decisiones=()=>w().evaluate(()=>partida.decisiones),previas=await decisiones();
   await click('.pasoRuta:nth-child(2)');await click('#irRuta');
   assert.deepEqual(await decisiones(),previas);
   const partida=()=>p.evaluate(k=>readSession(k+'.v1'),nombre);
   const guardada=await partida(),capitulo=await f.locator('.portadaLibro h1').innerText();
   await p.setViewportSize({width:1366,height:768});
   await click('#abrirRecorrido');await click('#verInicioRuta');
   await intro(nombre);await click('#saltarPresentacion');
   assert.equal(await f.locator('.portadaLibro h1').innerText(),capitulo);
   assert.deepEqual(await partida(),guardada);
   assert.deepEqual(await decisiones(),previas);
   await p.setViewportSize({width:1366,height:600});
   await click('button[onclick="volverTaller()"]')
  }
  await p.reload({timeout:40000});await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.deepEqual(await p.evaluate(()=>[readSession('cielo.v1').estreno,resumenHistoria('tren').capitulos,resumenHistoria('tinta').capitulos]),[true,12,12]);
  assert.deepEqual(errores,[]);
  console.log('Mi recorrido · 31 pasos, volver a capítulos y retos, candados, 3 videos sin conexión, repetición y progreso al recargar.')
 }catch(e){await foto('fallo');console.error(errores.slice(0,4));throw e}
 finally{await contexto.close()}
}
