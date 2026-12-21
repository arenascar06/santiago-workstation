async function probar(browser,dir){
 const fs=require('node:fs'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
 const c=await browser.newContext({viewport:{width:1366,height:768},offline:true}),p=await c.newPage(),errores=[];
 p.on('pageerror',err=>errores.push(err.message));p.setDefaultTimeout(6500);
 const foto=k=>p.screenshot({path:join(dir,k+'.png')});
 try{
 await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href);
 await p.waitForSelector('#intro:visible');
 await p.waitForFunction(()=>!$('intro').hidden&&media.currentTime>0);
 await p.click('#skip');
 assert(await p.evaluate(()=>$('intro').hidden&&!lab.inert&&taller.hidden));
 await p.waitForSelector('[data-puerta="4"]');await p.waitForSelector('#disco svg[data-icono="guardar"]');
 assert.equal(await p.locator('.cabecera button:has(svg[data-icono])').count(),6);
 await foto('laboratorio');
 assert.equal(await p.locator('.cabecera small').textContent(),'El taller de los inventos');
 assert.equal(await p.locator('.cabecera strong').textContent(),'Laboratorio de Santiago');
 assert.match(await p.locator('#capitulo').textContent(),/CONOCE TU TALLER/);
 const datosAudio=await p.evaluate(async()=>{
  const contexto=new OfflineAudioContext(1,32000,32000);
  const clips=[];
  for(const mp3 of locuciones){
   const blob=Uint8Array.from(atob(mp3),c=>c.charCodeAt(0));
   const audio=await contexto.decodeAudioData(blob.buffer);
   const pcm=audio.getChannelData(0);
   let max=0,suma=0;
   for(const x of pcm){max=Math.max(max,Math.abs(x));suma+=x*x}
   clips.push({duracion:audio.duration,pico:max,rms:Math.sqrt(suma/pcm.length)})
  }
  return {clips,distintos:new Set(locuciones).size}
 });
 assert.equal(datosAudio.distintos,13);
 assert(datosAudio.clips.every(c=>c.duracion>2&&c.duracion<30&&c.pico<1&&c.rms>.005));
 console.log('Howard · 13 audios distintos y decodificados. Duración total',datosAudio.clips.reduce((n,c)=>n+c.duracion,0).toFixed(1),'s');
 const catalogo=require('../src/laboratorio/catalogo-pistas.cjs');
 const voces=await p.evaluate(async()=>{
  const ctx=new OfflineAudioContext(1,32000,32000);
  const claves=Object.keys(pistasHoward),duraciones=[];
  for(const clave of claves){
   const blob=Uint8Array.from(atob(pistasHoward[clave][1]),c=>c.charCodeAt(0));
   const clip=await ctx.decodeAudioData(blob.buffer);
   if(!clip.getChannelData(0).some(v=>Math.abs(v)>.03))throw Error('Audio vacío '+clave);
   duraciones.push(clip.duration)
  }
  return {claves,duraciones}
 });
 assert.deepEqual(voces.claves,Object.keys(catalogo));
 assert(voces.claves.length>=65&&voces.duraciones.every((d,i)=>d>(voces.claves[i].includes('-voz-')?.25:.8)&&d<(voces.claves[i]==='bienvenida-inicio'?35:30)));
 await p.evaluate(()=>pistaHoward('ap-pila'));
 await p.waitForFunction(()=>grabacion.currentTime>.1);
 assert(await p.evaluate(()=>grabacion.src.endsWith(pistasHoward['ap-pila'][1])));
 console.log('Voces y pistas comprobadas sin conexión',voces.claves.length);
 await p.click('#guia');await p.waitForFunction(()=>grabacion.currentTime>.1);
 await p.click('#charla');
 assert(await p.evaluate(()=>pistaHoward('mq-meta')===pistasHoward['mq-meta'][0]&&grabacion.paused));
 await p.keyboard.press('ArrowLeft');await p.waitForFunction(()=>!camino&&seleccion===1);
 await p.keyboard.press('Space');await p.waitForFunction(()=>motorSaltos.suelo()<0);await p.waitForFunction(()=>!camino);
 await p.click('#efectos');
 assert(await p.evaluate(()=>!efectosActivos&&!readSession('efectos.v1',true)));
 await p.click('#efectos');
 await p.click('#casos');await p.locator('.listaCasos .paso').first().click();
 assert.equal(await p.locator('[data-operar]').count(),0);
 await p.click('#fabricar');
 const maquina=p.frameLocator('#game');
 for(let i=0;i<2;i++)await maquina.locator('[data-part="cinta"]').click();
 for(let i=0;i<25;i++)await maquina.locator('#step').click();
 await maquina.locator('#next').waitFor({timeout:30000});
 assert(await p.evaluate(()=>readSession('invento.maquinas.v1',{}).path.length===5&&clipsJuego.has('cinta')&&clipsJuego.has('ducha')));
 await maquina.locator('#home').click();
 assert.match(await p.locator('#contadorCasos').textContent(),/Retomar caso 1/);
 await p.click('#casos');await foto('misterio');
 for(const [n,orden] of ['00','0001','001'].entries()){
  for(const k of orden)await p.click('[data-operar="'+k+'"]');
  assert(await p.evaluate(n=>registro.pistas[0].includes(n),n));
  if(n<2)await p.click('#instrumento .encender');
 }
 await p.waitForSelector('#diario[open] [data-tecla]');await foto('panel');
 for(const k of [0,1,2])await p.click('[data-tecla="'+k+'"]');
 assert.equal(await p.locator('#secuencia .incorrecta').count(),1);
 for(const k of [1,2,0])await p.click('[data-tecla="'+k+'"]');
 await p.waitForSelector('#siguienteCaso');await foto('primera-luz');
 assert.equal(await p.locator('.vistaFeria [data-bombilla]').count(),12);
 await p.click('#siguienteCaso');await p.click('#volverCaso');
 await p.click('#disco');await p.waitForSelector('#contenido');await foto('guardar');assert.match(await p.locator('#contenido').textContent(),/Partida guardada/);await p.click('.salir');
 await p.click('#charla');
 await p.evaluate(()=>localStorage.setItem('estadoAjeno','se conserva'));
 await p.click('#disco');await p.getByText('Recuperar copia',{exact:true}).click();
 await p.getByText('Cancelar',{exact:true}).click();
 assert.equal(await p.evaluate(()=>vozActiva),true);
 await p.click('#disco');await p.getByText('Recuperar copia',{exact:true}).click();
 await Promise.all([p.waitForEvent('load'),p.getByText('Sí, recuperar',{exact:true}).click()]);
 await p.waitForSelector('#estaciones [data-puerta="0"]');
 await p.waitForSelector('#casos');
 assert(await p.locator('#intro').isHidden());
 assert.deepEqual(await p.evaluate(()=>[vozActiva,localStorage.getItem('estadoAjeno')]),[false,'se conserva']);
 assert(await p.evaluate(()=>registro.casos.includes(0)));
 await p.keyboard.press('ArrowLeft');await p.waitForFunction(()=>!camino&&seleccion===0);
 await foto('puerta-garaje');
 await p.click('#libre');const frame=await (await p.locator('#game').elementHandle()).contentFrame();
 await frame.waitForSelector('#board');await foto('planos');
 await frame.click('#clear');if(await frame.isVisible('#clearYes'))await frame.click('#clearYes');
 const medida=await frame.evaluate(async()=>{
  const piezas=Array.from({length:10000},(_,i)=>[0,i%100,Math.floor(i/100),i%4,0]);
  const t=performance.now();window.planos.agregar(piezas);window.planos.encuadrar();
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  return {total:window.planos.total(),ms:Math.round(performance.now()-t)}
 });
 console.log('Mesa libre',medida);assert.equal(medida.total,10000);await foto('planos-10000');
 await frame.click('#undo');await frame.click('#redo');
 assert.equal(await frame.evaluate(()=>window.planos.total()),10000);
 await frame.click('#models');await frame.fill('#name','Invento de Amanda');
 await frame.click('[data-save="0"]');if(await frame.isVisible('#modelsDialog'))await frame.click('#modelsDialog [data-close]');
 await frame.click('#home');await p.waitForSelector('#lab');await p.click('#libre');
 const otra=p.frameLocator('#game');await otra.locator('#board').waitFor();
 assert.equal(await p.frames()[1].evaluate(()=>window.planos.total()),10000);
 await otra.locator('#home').click();await p.click('[data-viaje="cielo"]');
 await p.frameLocator('#game').locator('#saltarIntroCielo').click();
 await p.frameLocator('#game').locator('#carta').waitFor();
 await foto('capitulos');
 assert.deepEqual(errores,[]);
 fs.writeFileSync(join(dir,'aventura.json'),JSON.stringify({medida,errores},null,2));console.log('Santiago, voces, saltos, pistas, recuperación y mesa libre comprobados');
 }catch(err){await foto('fallo-aventura');console.error(errores.slice(0,5));throw err}finally{await c.close()}
}
module.exports=probar;
