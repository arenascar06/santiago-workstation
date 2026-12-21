async function probarCielo(browser,dir){
 const {join}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
 const c=await browser.newContext({viewport:{width:1366,height:768},offline:true,reducedMotion:'reduce'});
 await c.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 const page=await c.newPage(),errors=[];
 page.setDefaultTimeout(5000);
 page.on('pageerror',e=>errors.push(e.message));
 page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,200))});
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 await page.goto(url);const fr=page.frameLocator('#game');
 const foto=name=>page.screenshot({path:join(dir,name+'.png')});
 const click=async sel=>fr.locator(sel).first().click();
 const abrir=async()=>{
  await page.waitForSelector('#estaciones [data-puerta="0"]');
  await page.locator('#mapa').click();await page.locator('#cielo').click();await fr.locator('header').waitFor()
 };
 const plaza=()=>fr.getByRole('button',{name:'Plaza',exact:true}).click();
 async function entrar(s,parte='strong'){
  const carpa=fr.locator('[data-portal="'+s+'"]'),nombre=await carpa.locator('strong').innerText();
  await carpa.locator(parte).click();
  assert.equal(await fr.locator('#entrar').count(),0,nombre+' todavía exige pulsar Entrar');
  const juegos=await fr.locator('[data-banco]:visible').evaluateAll(bs=>bs.map(b=>b.dataset.banco));
  assert.deepEqual(juegos,Array.from({length:10},(_,i)=>s+String(i+1).padStart(2,'0')),nombre+' · catálogo con un clic');
  assert.equal(await fr.locator('.mapaCielo h2').innerText(),nombre)
 }
 try{
 await abrir();await click('#saltarIntroCielo');await fr.locator('[data-personaje="Amanda"] svg').first().waitFor();
 await foto('carta');await click('#repetirCarta');await click('#carta');await click('#repetirCarta');
 await foto('cartaAbierta');await click('#carta');await click('#carta');
 await foto('plaza');
 await page.setViewportSize({width:1366,height:600});
 for(const s of 'MFQPI'){
  await entrar(s);
  await click('[data-banco="'+s+'01"]');
  assert.equal(await fr.locator('[data-mision]:visible').count(),4);
  assert.equal(await fr.locator('[data-reto]:visible').count(),20);
  await click('[data-mision="'+s+'01-R1"]');
  assert(await fr.locator('#montaje[data-juego="'+s+'01"]').isVisible());
  await click('#escena > .barra button');
  await click('[data-reto="'+s+'01-02"]');
  assert.match(await fr.locator('#escena > .barra h3').innerText(),new RegExp('^'+s+'01-02'));
  await plaza();
  await entrar(s,'svg');
  await plaza()
 }
 await page.setViewportSize({width:1366,height:768});
 for(let s of 'MFQPI'){
  await entrar(s);await foto('sala'+s);
  await click('[data-banco="'+s+'01"]');await foto('banco'+s);await click('[data-reto="'+s+'01-01"]');
  await foto('inicio'+s);
  const antes=await fr.locator('#estado').innerText();
  assert.equal(await fr.locator('#probar').count(),0);
  if(s==='M'){
   await click('#demo');assert.equal(await fr.locator('#estado').innerText(),antes);await click('#demo');
   await fr.getByRole('button',{name:'×2',exact:true}).click();await click('#previa');await click('#pausa');await click('#pista');await click('#pista');await click('#undo');assert.equal(await fr.locator('#estado').innerText(),antes);
   await fr.getByRole('button',{name:'+2',exact:true}).click();
  }
  if(s==='F'){
   let n=fr.locator('#montaje input').first();
   await n.fill('0');await n.press('Tab');assert.equal(await fr.locator('#estado').innerText(),antes);await n.fill('1')
  }
  if(s==='Q')await fr.getByRole('button',{name:'fundir',exact:true}).click();
  if(s==='P'){await click('.pieza');await click('.pieza')}
  if(s==='I')for(let i=0;i<4;i++)await fr.locator('#montaje select').nth(i).selectOption({label:i<2?'entra':'fuera'});
  await fr.locator('#guia.completa').waitFor();await fr.locator('#fiesta .confeti').waitFor({state:'attached'});
  assert.equal(await fr.locator('#montaje').getAttribute('inert'),'');
  await foto('resuelto'+s);
  const puntaje=await fr.locator('#estado').innerText();console.log(s,puntaje,await fr.locator('#nota').innerText());
  assert.equal(puntaje,(10*('MFQPI'.indexOf(s)+1))+' puntos');
  if(s==='M'){
   await click('#reset');await fr.getByRole('button',{name:'+2',exact:true}).click();
   await fr.locator('#guia.completa').waitFor();assert.equal(await fr.locator('#estado').innerText(),puntaje);
   assert.equal(await fr.locator('#fiesta .confeti').count(),0)
  }
  await plaza()
 }
 await page.reload();await abrir();assert.equal(await fr.locator('#estado').innerText(),'50 puntos');
 let w=page.frames()[1];
 await w.evaluate(()=>tablero());await foto('logros');
 await w.evaluate(()=>mesa());await click('#proyectar');await foto('mesa');
 const stats=await w.evaluate(()=>{
  let count=0,bad=[],completados=0;
  for(const b of juegos){
   for(const m of b.misiones)for(const e of m.retos){
    const vacio=modelo(e,{}),r=modelo(e,e.solucion);
    const cont=document.createElement('div');cont.innerHTML=vacio.html;
    if(!r.ok||vacio.ok||!cont.querySelector('button,select,input'))bad.push(e.id);
    else count++;
   }
   for(let i of [0,4,2,3,1]){
    const e=b.misiones[0].retos[i];
    jugar(e.id,true);editar(structuredClone(e.solucion));
    if(!ensayo.cerrado||!jugador.resueltos.includes(e.id))bad.push(e.id);else completados++
   }
  }
  const r=resumen(jugador);return {count,bad,completados,pts:r.puntos,modulos:r.modulos.length}
 });
 console.log(stats);assert.equal(stats.count,1000);assert.equal(stats.completados,250);assert.equal(stats.modulos,5);assert.equal(stats.bad.length,0);assert.equal(stats.pts,3750);
 await w.evaluate(()=>{mesa();proyectar();for(let i=0;i<12;i++)avanzarLuz()});await fr.locator('[data-personaje="Carmen"] svg').first().waitFor();await click('#repetirCarmen');await foto('estreno');
 assert(await w.evaluate(()=>resumen(jugador).logros.includes('G09')));
 for(const s of 'MFQPI')for(let i=1;i<=10;i++){
  const k=s+String(i).padStart(2,'0');
  await w.evaluate(k=>jugar(k+'-20'),k);await foto('juego'+k)
 }
 await click('#volver');await page.locator('#mapa').click();await page.locator('#sala').click();await fr.locator('body').waitFor();await foto('control');
 console.log('errores de página',errors.slice(0,5));assert.equal(errors.length,0);
 }catch(e){console.error('Edge',errors.slice(0,5));await foto('error');throw e}finally{await c.close()}
}
module.exports=probarCielo;
