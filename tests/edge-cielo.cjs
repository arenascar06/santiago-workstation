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
 const abrir=async()=>{await page.locator('#mapa').click();await page.locator('#cielo').click();await fr.locator('header').waitFor()};
 try{
 await abrir();await click('#saltarIntroCielo');await fr.locator('[data-personaje="Amanda"] svg').first().waitFor();
 await foto('carta');await click('#repetirCarta');await click('#carta');await click('#repetirCarta');
 await foto('cartaAbierta');await click('#carta');await click('#carta');
 await foto('plaza');
 for(let s of 'MFQPI'){
  await click('[data-portal="'+s+'"]');await click('#entrar');await foto('sala'+s);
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
  await fr.getByRole('button',{name:'Plaza',exact:true}).click()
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
