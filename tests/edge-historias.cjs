async function pruebaHistorias(browser,dir){
 const assert=require('node:assert/strict'),{join}=require('node:path'),{pathToFileURL}=require('node:url');
 const c=await browser.newContext({offline:true,viewport:{width:1366,height:768}}),p=await c.newPage(),err=[];
 await c.addInitScript(()=>{try{sessionStorage.setItem('tallerInventosRemake.intro.v2','1')}catch{}});
 p.on('pageerror',e=>err.push(e.message));
 p.on('request',r=>{if(/^https?:/.test(r.url()))err.push('Conexión externa')});
 const foto=n=>p.screenshot({path:join(dir,n+'.png')});
 const f=p.frameLocator('#game'),w=()=>p.frames()[1],click=s=>f.locator(s).first().click();
 const abrir=async k=>{await p.click(`[data-viaje="${k}"]`);await f.locator('#nombreLibro').waitFor();const s=f.locator('#saltarPresentacion');if(await s.isVisible())await s.click()};
 const volver=async()=>{await click('.barraLibro button');await p.waitForSelector('#lab:visible')};
 p.setDefaultTimeout(6500);
 try{
  await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href);
  for(const orden of [['Space','ArrowLeft'],['ArrowRight','Space']]){
   const x0=await p.evaluate(()=>x);
   await p.keyboard.press(orden[0]);await p.keyboard.press(orden[1]);
   await p.waitForFunction(inicio=>Math.abs(x-inicio)>7&&motorSaltos.suelo()===-1&&Number.parseFloat($('santiago').style.bottom)>163,x0);
   await foto('salto-'+orden[0]);await p.waitForFunction(()=>!camino);
   assert(await p.evaluate(()=>!aireLab&&motorSaltos.suelo()===0&&!$('santiago').style.bottom))
  }
  await abrir('tren');
  for(const [i,nombre] of ['Vanessa','Germán','Carlos','Vanessa'].entries()){
   if(i)
    await click('#dialogoLibro button:has-text("Siguiente")');
   const frase=await f.locator('#dialogoLibro p').innerText();
   await p.waitForFunction(([actor,texto])=>identidadVoz===actor&&!grabacion.paused&&
    grabacion.currentTime>0&&grabacion.src.endsWith(vocesGuion.get(actor+'|'+texto)),[nombre,frase]);
  }
  await click('[data-eleccion="TR01-A"]');
  await p.waitForFunction(()=>identidadVoz==='Carlos'&&grabacion.currentTime>0&&grabacion.src.endsWith(pistasHoward['carlos-voz-tr01-a'][1]));
  await click('#avanzarHistoria');
  await click('[data-banco=R01]');await click('#pistaReto');await click('#muestraReto');await click('#muestraReto');
  assert.equal(await w().evaluate(()=>resumenLibro().puntos),0);
  await w().evaluate(()=>{jugarReto('R01-04');poner({fila:'XXXXX'});pedirPista()});
  await volver();await abrir('tren');
  assert.deepEqual(await w().evaluate(()=>juegoActual()),{fila:'XXXXX'});
  await w().evaluate(()=>{poner(actualLibro.solucion);jugarReto('L01-12');poner(actualLibro.solucion);capituloVista()});
  await click('[data-eleccion="TR02-A"]');
  const cifras=()=>w().evaluate(()=>{const r=resumenLibro();return [r.capitulos,r.retos,r.puntos,r.logros.length]});
  assert.deepEqual(await cifras(),[2,2,20,3]);
  await w().evaluate(()=>{jugarReto('L01-12');poner({grupos:[]})});
  await volver();await abrir('tinta');await click('[data-eleccion="CI01-A"]');await click('#avanzarHistoria');
  await click('[data-banco=D01]');await foto('dibujo');
  await w().evaluate(()=>{pedirPista();for(let i=1;i<=5;i++){jugarReto('D01-0'+i);poner(actualLibro.solucion)}});
  await p.waitForFunction(()=>grabacion.currentTime>0&&!grabacion.paused&&grabacion.src.endsWith(pistasHoward['ali-voz-postal-d01-s1'][1]));
  await w().evaluate(()=>{jugarReto('A01-01');poner(actualLibro.solucion);capituloVista()});
  await click('[data-eleccion="CI02-B"]');
  assert.deepEqual(await cifras(),[2,6,85,4]);
  await volver();await abrir('tren');assert.deepEqual(await w().evaluate(()=>juegoActual()),{grupos:[]});
  await w().evaluate(()=>poner(actualLibro.solucion));assert.equal((await cifras())[2],20);
  for(const nombre of ['tren','tinta']){
   if(nombre==='tinta'){await volver();await abrir('tinta')}
   await w().evaluate(()=>{
    for(let i=2;i<11;i++){
     const c=capitulosLibro[i],q=libro.elecciones[c.id];
     for(const banco of q.bancos){jugarReto(banco+'-01');poner(actualLibro.solucion)}
     capituloVista(i);decidir(i,q.sugerida)
    }
    capituloVista(11)
   });
   assert.equal((await cifras())[0],11);
   await click('#irObra');await foto('obra-'+nombre);
   if(nombre==='tinta'){
    await click('[data-mural=tipo][data-v=flor]');await f.locator('#muralHoja').click({position:{x:115,y:80}});
    assert.equal(await w().evaluate(()=>muralListo()),true);
   }
   await click('#irGuion');await click('[data-eleccion$="12-B"]');await click('#avanzarHistoria');
   assert.equal((await cifras())[0],12);await foto('estreno-'+nombre)
  }
  await volver();await p.reload();await p.waitForSelector('#lab:visible');
  assert(await p.evaluate(()=>['tinta','tren'].every(k=>resumenHistoria(k).capitulos===12)));
  assert.deepEqual(err,[]);
  console.log('Salto combinado, borradores, premios, repeticiones, 24 capítulos y ambos estrenos sin conexión.')
 }catch(e){await foto('fallo-historias');console.log(err.slice(0,3));throw e}
 finally{await c.close()}
}
module.exports=pruebaHistorias;
