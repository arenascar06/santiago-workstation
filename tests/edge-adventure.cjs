async function tryOut(browser,dir){
 const fs=require('node:fs'),{join}=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
 const c=await browser.newContext({viewport:{width:1366,height:768},offline:true}),p=await c.newPage(),errors=[];
 p.on('pageerror',err=>errors.push(err.message));p.setDefaultTimeout(6500);
 const photo=k=>p.screenshot({path:join(dir,k+'.png')});
 try{
 await p.goto(pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href);
 await p.waitForSelector('#intro:visible');
 await p.waitForFunction(()=>!$('intro').hidden&&average.currentTime>0);
 await p.click('#skip');
 assert(await p.evaluate(()=>$('intro').hidden&&!lab.inert&&workshop.hidden));
 await p.waitForSelector('[data-puerta="4"]');await p.waitForSelector('#disco svg[data-icono="guardar"]');
 assert.equal(await p.locator('.cabecera button:has(svg[data-icono])').count(),6);
 await photo('laboratorio');
 assert.equal(await p.locator('.cabecera small').textContent(),'El taller de los inventos');
 assert.equal(await p.locator('.cabecera strong').textContent(),'Laboratorio de Santiago');
 assert.match(await p.locator('#capitulo').textContent(),/CONOCE TU TALLER/);
 const dataAudio=await p.evaluate(async()=>{
  const context=new OfflineAudioContext(1,32000,32000);
  const clips=[];
  for(const mp3 of voiceovers){
   const blob=Uint8Array.from(atob(mp3),c=>c.charCodeAt(0));
   const audio=await context.decodeAudioData(blob.buffer);
   const pcm=audio.getChannelData(0);
   let max=0,sum=0;
   for(const x of pcm){max=Math.max(max,Math.abs(x));sum+=x*x}
   clips.push({duracion:audio.duration,pico:max,rms:Math.sqrt(sum/pcm.length)})
  }
  return {clips,distintos:new Set(voiceovers).size}
 });
 assert.equal(dataAudio.distintos,13);
 assert(dataAudio.clips.every(c=>c.duracion>2&&c.duracion<30&&c.pico<1&&c.rms>.005));
 console.log('Howard · 13 audios distintos y decodificados. Duración total',dataAudio.clips.reduce((n,c)=>n+c.duracion,0).toFixed(1),'s');
 const catalog=require('../src/laboratory/voice-catalog.cjs');
 const voices=await p.evaluate(async()=>{
  const ctx=new OfflineAudioContext(1,32000,32000);
  const keys=Object.keys(howardHints),durations=[];
  for(const fieldKey of keys){
   const blob=Uint8Array.from(atob(howardHints[fieldKey][1]),c=>c.charCodeAt(0));
   const clip=await ctx.decodeAudioData(blob.buffer);
   if(!clip.getChannelData(0).some(v=>Math.abs(v)>.03))throw Error('Audio vacío '+fieldKey);
   durations.push(clip.duration)
  }
  return {claves:keys,duraciones:durations}
 });
 assert.deepEqual(voices.claves,Object.keys(catalog));
 assert(voices.claves.length>=65&&voices.duraciones.every((d,i)=>d>(voices.claves[i].includes('-voz-')?.25:.8)&&d<(voices.claves[i]==='bienvenida-inicio'?35:30)));
 await p.evaluate(()=>howardHint('ap-pila'));
 await p.waitForFunction(()=>recording.currentTime>.1);
 assert(await p.evaluate(()=>recording.src.endsWith(howardHints['ap-pila'][1])));
 console.log('Voces y pistas comprobadas sin conexión',voices.claves.length);
 await p.click('#guia');await p.waitForFunction(()=>recording.currentTime>.1);
 await p.click('#charla');
 assert(await p.evaluate(()=>howardHint('mq-meta')===howardHints['mq-meta'][0]&&recording.paused));
 await p.keyboard.press('ArrowLeft');await p.waitForFunction(()=>!pathway&&selection===1);
 await p.keyboard.press('Space');await p.waitForFunction(()=>engineJumps.suelo()<0);await p.waitForFunction(()=>!pathway);
 await p.click('#efectos');
 assert(await p.evaluate(()=>!effectsActive&&!readSession('efectos.v1',true)));
 await p.click('#efectos');
 await p.click('#casos');await p.locator('.listaCasos .paso').first().click();
 assert.equal(await p.locator('[data-operar]').count(),0);
 await p.click('#fabricar');
 const machine=p.frameLocator('#game');
 for(let i=0;i<2;i++)await machine.locator('[data-part="cinta"]').click();
 for(let i=0;i<25;i++)await machine.locator('#step').click();
 await machine.locator('#next').waitFor({timeout:30000});
 assert(await p.evaluate(()=>readSession('invento.maquinas.v1',{}).path.length===5&&clipsGame.has('cinta')&&clipsGame.has('ducha')));
 await machine.locator('#home').click();
 assert.match(await p.locator('#contadorCasos').textContent(),/Retomar caso 1/);
 await p.click('#casos');await photo('misterio');
 for(const [n,order] of ['00','0001','001'].entries()){
  for(const k of order)await p.click('[data-operar="'+k+'"]');
  assert(await p.evaluate(n=>record.pistas[0].includes(n),n));
  if(n<2)await p.click('#instrumento .encender');
 }
 await p.waitForSelector('#diario[open] [data-tecla]');await photo('panel');
 for(const k of [0,1,2])await p.click('[data-tecla="'+k+'"]');
 assert.equal(await p.locator('#secuencia .incorrecta').count(),1);
 for(const k of [1,2,0])await p.click('[data-tecla="'+k+'"]');
 await p.waitForSelector('#siguienteCaso');await photo('primera-luz');
 assert.equal(await p.locator('.vistaFeria [data-bombilla]').count(),12);
 await p.click('#siguienteCaso');await p.click('#volverCaso');
 await p.click('#disco');await p.waitForSelector('#contenido');await photo('guardar');assert.match(await p.locator('#contenido').textContent(),/Partida guardada/);await p.click('.salir');
 await p.click('#charla');
 await p.evaluate(()=>localStorage.setItem('estadoAjeno','se conserva'));
 await p.click('#disco');await p.getByText('Recuperar copia',{exact:true}).click();
 await p.getByText('Cancelar',{exact:true}).click();
 assert.equal(await p.evaluate(()=>activeVoice),true);
 await p.click('#disco');await p.getByText('Recuperar copia',{exact:true}).click();
 await Promise.all([p.waitForEvent('load'),p.getByText('Sí, recuperar',{exact:true}).click()]);
 await p.waitForSelector('#estaciones [data-puerta="0"]');
 await p.waitForSelector('#casos');
 assert(await p.locator('#intro').isHidden());
 assert.deepEqual(await p.evaluate(()=>[activeVoice,localStorage.getItem('estadoAjeno')]),[false,'se conserva']);
 assert(await p.evaluate(()=>record.casos.includes(0)));
 await p.keyboard.press('ArrowLeft');await p.waitForFunction(()=>!pathway&&selection===0);
 await photo('puerta-garaje');
 await p.click('#libre');const frame=await (await p.locator('#game').elementHandle()).contentFrame();
 await frame.waitForSelector('#board');await photo('planos');
 await frame.click('#clear');if(await frame.isVisible('#clearYes'))await frame.click('#clearYes');
 const dimension=await frame.evaluate(async()=>{
  const pieces=Array.from({length:10000},(_,i)=>[0,i%100,Math.floor(i/100),i%4,0]);
  const t=performance.now();window.planos.agregar(pieces);window.planos.encuadrar();
  await new Promise(ok=>requestAnimationFrame(()=>requestAnimationFrame(ok)));
  return {total:window.planos.total(),ms:Math.round(performance.now()-t)}
 });
 console.log('Mesa libre',dimension);assert.equal(dimension.total,10000);await photo('planos-10000');
 await frame.click('#undo');await frame.click('#redo');
 assert.equal(await frame.evaluate(()=>window.planos.total()),10000);
 await frame.click('#models');await frame.fill('#name','Invento de Amanda');
 await frame.click('[data-save="0"]');if(await frame.isVisible('#modelsDialog'))await frame.click('#modelsDialog [data-close]');
 await frame.click('#home');await p.waitForSelector('#lab');await p.click('#libre');
 const another=p.frameLocator('#game');await another.locator('#board').waitFor();
 assert.equal(await p.frames()[1].evaluate(()=>window.planos.total()),10000);
 await another.locator('#home').click();await p.click('[data-viaje="cielo"]');
 await p.frameLocator('#game').locator('#saltarIntroCielo').click();
 await p.frameLocator('#game').locator('#carta').waitFor();
 await photo('capitulos');
 assert.deepEqual(errors,[]);
 fs.writeFileSync(join(dir,'aventura.json'),JSON.stringify({medida:dimension,errores:errors},null,2));console.log('Santiago, voces, saltos, pistas, recuperación y mesa libre comprobados');
 }catch(err){await photo('fallo-aventura');console.error(errors.slice(0,5));throw err}finally{await c.close()}
}
module.exports=tryOut;
