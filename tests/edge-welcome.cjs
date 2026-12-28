'use strict';
const assert=require('node:assert/strict');
const {join}=require('node:path');
const {pathToFileURL}=require('node:url');

async function welcome(browser,dir){
 const url=pathToFileURL(join(__dirname,'../dist','El taller de los inventos de Santiago.html')).href;
 const options={offline:true,viewport:{width:1366,height:768}};
 const startPoint='bienvenida-inicio',returnTrip='bienvenida-regreso';
 const greeting='¡Bienvenido de vuelta, Santiago! ¿Qué quieres hacer hoy?';
 const errors=[];

 async function enter(context,fieldKey,{terminar:finish=false,bloqueo:lock=false,silencio:silence=false}={}){
  const p=await context.newPage();
  p.setDefaultTimeout(10000);
  p.on('pageerror',e=>errors.push(e.message.slice(0,180)));
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Petición externa')});
  await p.goto(url,{timeout:90000});
  await p.waitForSelector('#intro:visible');
  await p.waitForFunction(()=>average.readyState>=1&&Number.isFinite(average.duration));
  assert.ok(await p.evaluate(([a,b])=>{
   const audios=[howardHints[a]?.[1],howardHints[b]?.[1]];
   return audios.every(x=>typeof x==='string'&&x.length>100)&&audios[0]!==audios[1]&&!audios.some(x=>recording.src.endsWith(x));
  },[startPoint,returnTrip]),'Se necesitan dos grabaciones distintas, sin saludo antes de salir de la intro');
  // Record only the keys. Edge decodes and plays the audio.
  await p.evaluate(({claves:keys,bloqueo:lock})=>{
   window.cargasPrueba=[];
   window.finNatural=false;
   average.addEventListener('ended',()=>{window.finNatural=true},{once:true});
   const src=Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype,'src');
   Object.defineProperty(recording,'src',{configurable:true,get:src.get,set(value){
    const k=keys.find(k=>value.endsWith(howardHints[k][1]));
    if(k)window.cargasPrueba.push(k);
    src.set.call(this,value);
   }});
   if(lock)recording.play=function(){
    delete this.play;
    return Promise.reject(new DOMException('Autoplay bloqueado en la prueba','NotAllowedError'));
   };
  },{claves:[startPoint,returnTrip],bloqueo:lock});
  if(finish){
   // Seek forward and let the video's own ended event close the intro.
   await p.evaluate(async()=>{average.muted=true;average.currentTime=Math.max(0,average.duration-.4);await average.play()});
  }else await p.click('#skip');
  await p.waitForFunction(()=>!lab.inert&&workshop.hidden&&$('intro').hidden);
  assert.equal(await p.evaluate(()=>window.finNatural),finish);
  const text=await p.locator('#parlamento').innerText();
  if(fieldKey===startPoint){
   assert.match(text,/Sigue las luces/);
   const tour=await p.evaluate(()=>stepsGuide.map(x=>x[2]).join(' '));
   assert.equal(tour,await p.evaluate(k=>howardHints[k][0],fieldKey));
   assert.doesNotMatch(tour,/Amanda|Carmen|abuela/);
  }else assert.equal(text,greeting);
  const loads=()=>p.evaluate(()=>window.cargasPrueba);
  if(silence){
   assert.ok(await p.evaluate(()=>!activeVoice&&recording.paused));
   assert.deepEqual(await loads(),[],'La voz apagada no debe cargar el saludo');
  }else{
   assert.deepEqual(await loads(),[fieldKey],'Una sola carga automática por sesión');
   const enPause=await p.evaluate(()=>recording.paused);
   if(lock){
    assert.ok(enPause,'El bloqueo simulado debe interrumpir la reproducción automática');
    await p.locator('#guia').filter({hasText:/escuchar/i}).waitFor({state:'visible'});
   }
   if(!enPause)await p.waitForFunction(()=>recording.currentTime>.1);
   await p.click('#guia');
   await p.waitForFunction(k=>!recording.paused&&recording.currentTime>.1&&recording.src.endsWith(howardHints[k][1]),fieldKey);
   assert.deepEqual(await loads(),[fieldKey,fieldKey],'Howard repite el saludo exacto al pulsar su retrato');
  }
  return p;
 }

 const profile=await browser.newContext(options);
 try{
  const p=await enter(profile,startPoint);
  for(let i=1;i<11;i++){
   await p.click('#siguienteGuia');
   await p.waitForFunction(i=>stepGuide===i&&recording.currentTime>=stepsGuide[i][0]-.05,i);
   assert.ok(await p.evaluate(i=>{
    const [,selector,phrase]=stepsGuide[i],b=lab.querySelector(selector);
    return b.classList.contains('destacada')&&!$('focoGuia').hidden&&$('parlamento').textContent===phrase&&lab.querySelectorAll('.destacada').length===1
   },i));
  }
  await p.click('#anteriorGuia');await p.waitForFunction(()=>stepGuide===9);
  await p.click('#seguir');await p.waitForSelector('#diario[open] [data-historia="cielo"]');
  // The lab tour stops here. Only Howard's separate story chooser may take over.
  await p.waitForFunction(()=>!recording.paused&&recording.src===workshopAudio('guide-stories'));
  assert.ok(await p.evaluate(()=>stepGuide===-1&&$('focoGuia').hidden&&$('pasosGuia').hidden));
  await p.keyboard.press('Escape');await p.waitForSelector('#diario',{state:'hidden'});
  await p.waitForFunction(()=>recording.paused);
  await p.click('#mapa');await p.click('#ver');await p.click('#skip');
  await p.click('#regreso');
  assert.deepEqual(await p.evaluate(()=>window.cargasPrueba),[startPoint,startPoint],'Volver del mapa o repetir la película no genera otro saludo');
  await p.reload({timeout:90000});await p.waitForSelector('#estaciones [data-puerta="0"]');
  assert.ok(await p.evaluate(keys=>$('intro').hidden&&!lab.inert&&keys.every(k=>
   $('parlamento').textContent!==howardHints[k][0]&&!recording.src.endsWith(howardHints[k][1])),[startPoint,returnTrip]),'Recargar la pestaña mantiene la sesión');
  await p.close();

  // Other tabs in the same profile share localStorage but start their own session.
  const lap=await enter(profile,returnTrip);
  await lap.click('#charla');
  assert.ok(await lap.evaluate(()=>!activeVoice&&recording.paused&&readSession('voz',true)===false));
  await lap.close();
  const withoutVoice=await enter(profile,returnTrip,{silencio:true});
  await withoutVoice.click('#seguir');await withoutVoice.waitForSelector('#diario[open] [data-historia="cielo"]');
  assert.ok(await withoutVoice.evaluate(()=>recording.paused&&!window.cargasPrueba.length));
 }finally{await profile.close()}

 const newValue=await browser.newContext(options);
 try{await enter(newValue,startPoint,{terminar:true,bloqueo:true})}finally{await newValue.close()}
 assert.deepEqual(errors,[]);
 console.log('Bienvenida de Howard · fin y salto de intro, dos perfiles, saludo de regreso, recarga, mapa, misión, voz apagada y reintento tras bloqueo.');
}
module.exports=welcome;
